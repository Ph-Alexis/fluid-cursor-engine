const DEFAULTS = {
  simResolution: 128,
  dyeResolution: 768,
  densityDissipation: 1.8,
  velocityDissipation: 1.35,
  pressure: 0.8,
  pressureIterations: 20,
  curl: 24,
  splatRadius: 0.22,
  splatForce: 4200,
  shading: true,
  transparent: true,
  backgroundColor: [0, 0, 0],
  palette: ["#39cd5f", "#22d3ee", "#2633a9", "#7c3aed"],
  colorUpdateSpeed: 1.25,
  dprCap: 1.5,
  hover: true,
  idleSplat: false,
  idleSplatInterval: 1500,
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function hexToRgb01(hex) {
  const normalized = hex.replace("#", "").trim();
  const value =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(value)) return [1, 1, 1];

  return [
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255,
  ];
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message =
      gl.getShaderInfoLog(shader) || "Unknown shader compile error";
    gl.deleteShader(shader);
    throw new Error(message);
  }

  return shader;
}

function createProgram(gl, vertexSource, fragmentSource) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);

  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message =
      gl.getProgramInfoLog(program) || "Unknown program link error";
    gl.deleteProgram(program);
    throw new Error(message);
  }

  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);

  for (let index = 0; index < count; index += 1) {
    const info = gl.getActiveUniform(program, index);
    uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }

  return { program, uniforms };
}

function createTextureFBO(
  gl,
  width,
  height,
  internalFormat,
  format,
  type,
  filtering,
) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtering);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtering);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    internalFormat,
    width,
    height,
    0,
    format,
    type,
    null,
  );

  const framebuffer = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    texture,
    0,
  );

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    throw new Error(`Framebuffer incomplete: ${status}`);
  }

  return {
    texture,
    framebuffer,
    width,
    height,
    texelSizeX: 1 / width,
    texelSizeY: 1 / height,
    attach(unit) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      return unit;
    },
    destroy() {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(framebuffer);
    },
  };
}

function createDoubleFBO(
  gl,
  width,
  height,
  internalFormat,
  format,
  type,
  filtering,
) {
  let read = createTextureFBO(
    gl,
    width,
    height,
    internalFormat,
    format,
    type,
    filtering,
  );
  let write = createTextureFBO(
    gl,
    width,
    height,
    internalFormat,
    format,
    type,
    filtering,
  );

  return {
    get read() {
      return read;
    },
    get write() {
      return write;
    },
    swap() {
      const temp = read;
      read = write;
      write = temp;
    },
    destroy() {
      read.destroy();
      write.destroy();
    },
  };
}

const BASE_VERTEX = `#version 300 es
precision highp float;
layout (location = 0) in vec2 aPosition;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const COPY_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTexture;
void main () { fragColor = texture(uTexture, vUv); }`;

const CLEAR_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTexture;
uniform float value;
void main () { fragColor = value * texture(uTexture, vUv); }`;

const SPLAT_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main () {
  vec2 p = vUv - point;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat, 1.0);
}`;

const ADVECTION_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform vec2 dyeTexelSize;
uniform float dt;
uniform float dissipation;
void main () {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  vec4 result = texture(uSource, coord);
  float decay = 1.0 + dissipation * dt;
  fragColor = result / decay;
}`;

const DIVERGENCE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x;
  if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y;
  if (vB.y < 0.0) B = -C.y;
  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}`;

const CURL_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  fragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}`;

const VORTICITY_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main () {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity += force * dt;
  velocity = min(max(velocity, vec2(-1000.0)), vec2(1000.0));
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

const PRESSURE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  float pressure = (L + R + B + T - divergence) * 0.25;
  fragColor = vec4(pressure, 0.0, 0.0, 1.0);
}`;

const GRADIENT_SUBTRACT_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 fragColor;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B);
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

const DISPLAY_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform sampler2D uTexture;
uniform vec2 texelSize;
uniform bool shading;
uniform bool transparent;
uniform vec3 backgroundColor;
void main () {
  vec3 color = texture(uTexture, vUv).rgb;
  if (shading) {
    vec3 lc = texture(uTexture, vUv - vec2(texelSize.x, 0.0)).rgb;
    vec3 rc = texture(uTexture, vUv + vec2(texelSize.x, 0.0)).rgb;
    vec3 tc = texture(uTexture, vUv + vec2(0.0, texelSize.y)).rgb;
    vec3 bc = texture(uTexture, vUv - vec2(0.0, texelSize.y)).rgb;
    float dx = length(rc) - length(lc);
    float dy = length(tc) - length(bc);
    vec3 normal = normalize(vec3(dx, dy, length(texelSize)));
    vec3 light = vec3(0.0, 0.0, 1.0);
    float diffuse = clamp(dot(normal, light) + 0.7, 0.7, 1.0);
    color *= diffuse;
  }
  float alpha = max(color.r, max(color.g, color.b));
  if (transparent) {
    fragColor = vec4(color, alpha);
  } else {
    fragColor = vec4(mix(backgroundColor, color, alpha), 1.0);
  }
}`;

export function createFluidEngine(canvas, userOptions = {}) {
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new TypeError("createFluidEngine requires a canvas element.");
  }

  const config = { ...DEFAULTS, ...userOptions };
  const palette = (
    config.palette?.length ? config.palette : DEFAULTS.palette
  ).map(hexToRgb01);
  const parent = canvas.parentElement;

  if (!parent) throw new Error("Fluid canvas must have a parent element.");

  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    premultipliedAlpha: false,
  });

  if (!gl) {
    return {
      supported: false,
      destroy() {},
      resize() {},
      splat() {},
      updateOptions() {},
    };
  }

  const halfFloatExt = gl.getExtension("EXT_color_buffer_float");
  if (!halfFloatExt) {
    console.warn("FluidCursor: EXT_color_buffer_float is unavailable.");
  }

  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const programs = {
    copy: createProgram(gl, BASE_VERTEX, COPY_FRAGMENT),
    clear: createProgram(gl, BASE_VERTEX, CLEAR_FRAGMENT),
    splat: createProgram(gl, BASE_VERTEX, SPLAT_FRAGMENT),
    advection: createProgram(gl, BASE_VERTEX, ADVECTION_FRAGMENT),
    divergence: createProgram(gl, BASE_VERTEX, DIVERGENCE_FRAGMENT),
    curl: createProgram(gl, BASE_VERTEX, CURL_FRAGMENT),
    vorticity: createProgram(gl, BASE_VERTEX, VORTICITY_FRAGMENT),
    pressure: createProgram(gl, BASE_VERTEX, PRESSURE_FRAGMENT),
    gradientSubtract: createProgram(
      gl,
      BASE_VERTEX,
      GRADIENT_SUBTRACT_FRAGMENT,
    ),
    display: createProgram(gl, BASE_VERTEX, DISPLAY_FRAGMENT),
  };

  const quadVAO = gl.createVertexArray();
  const quadVBO = gl.createBuffer();
  gl.bindVertexArray(quadVAO);
  gl.bindBuffer(gl.ARRAY_BUFFER, quadVBO);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const pointer = {
    x: 0.5,
    y: 0.5,
    previousX: 0.5,
    previousY: 0.5,
    deltaX: 0,
    deltaY: 0,
    moved: false,
    down: false,
    color: palette[0],
  };

  let velocity;
  let dye;
  let divergence;
  let curl;
  let pressure;
  let frameId = 0;
  let lastTime = performance.now();
  let colorTimer = 0;
  let colorIndex = 0;
  let visible = true;
  let destroyed = false;
  let lastIdleSplat = performance.now();

  function getResolution(base) {
    const rect = parent.getBoundingClientRect();
    const aspect = rect.width / Math.max(rect.height, 1);
    if (aspect < 1)
      return { width: Math.round(base), height: Math.round(base / aspect) };
    return { width: Math.round(base * aspect), height: Math.round(base) };
  }

  function blit(target = null) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
    if (target) gl.viewport(0, 0, target.width, target.height);
    else gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindVertexArray(quadVAO);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.bindVertexArray(null);
  }

  function setProgram(wrapper, texelX, texelY) {
    gl.useProgram(wrapper.program);
    if (wrapper.uniforms.texelSize)
      gl.uniform2f(wrapper.uniforms.texelSize, texelX, texelY);
  }

  function initFramebuffers() {
    velocity?.destroy();
    dye?.destroy();
    divergence?.destroy();
    curl?.destroy();
    pressure?.destroy();

    const sim = getResolution(config.simResolution);
    const dyeRes = getResolution(config.dyeResolution);
    const type = gl.HALF_FLOAT;

    velocity = createDoubleFBO(
      gl,
      sim.width,
      sim.height,
      gl.RG16F,
      gl.RG,
      type,
      gl.LINEAR,
    );
    dye = createDoubleFBO(
      gl,
      dyeRes.width,
      dyeRes.height,
      gl.RGBA16F,
      gl.RGBA,
      type,
      gl.LINEAR,
    );
    divergence = createTextureFBO(
      gl,
      sim.width,
      sim.height,
      gl.R16F,
      gl.RED,
      type,
      gl.NEAREST,
    );
    curl = createTextureFBO(
      gl,
      sim.width,
      sim.height,
      gl.R16F,
      gl.RED,
      type,
      gl.NEAREST,
    );
    pressure = createDoubleFBO(
      gl,
      sim.width,
      sim.height,
      gl.R16F,
      gl.RED,
      type,
      gl.NEAREST,
    );
  }

  function resize() {
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, config.dprCap);
    const width = Math.max(2, Math.round(rect.width * dpr));
    const height = Math.max(2, Math.round(rect.height * dpr));

    if (canvas.width === width && canvas.height === height) return false;

    canvas.width = width;
    canvas.height = height;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    initFramebuffers();
    return true;
  }

  function splat(x, y, dx, dy, color = pointer.color) {
    const aspect = canvas.width / Math.max(canvas.height, 1);
    const radius = config.splatRadius / 100;

    setProgram(
      programs.splat,
      velocity.read.texelSizeX,
      velocity.read.texelSizeY,
    );
    gl.uniform1i(programs.splat.uniforms.uTarget, velocity.read.attach(0));
    gl.uniform1f(programs.splat.uniforms.aspectRatio, aspect);
    gl.uniform2f(programs.splat.uniforms.point, x, y);
    gl.uniform3f(programs.splat.uniforms.color, dx, dy, 0);
    gl.uniform1f(programs.splat.uniforms.radius, radius);
    blit(velocity.write);
    velocity.swap();

    setProgram(programs.splat, dye.read.texelSizeX, dye.read.texelSizeY);
    gl.uniform1i(programs.splat.uniforms.uTarget, dye.read.attach(0));
    gl.uniform1f(programs.splat.uniforms.aspectRatio, aspect);
    gl.uniform2f(programs.splat.uniforms.point, x, y);
    gl.uniform3f(programs.splat.uniforms.color, color[0], color[1], color[2]);
    gl.uniform1f(programs.splat.uniforms.radius, radius);
    blit(dye.write);
    dye.swap();
  }

  function updateColor(dt) {
    colorTimer += dt * config.colorUpdateSpeed;
    if (colorTimer < 1) return;
    colorTimer = 0;
    colorIndex = (colorIndex + 1) % palette.length;
    pointer.color = palette[colorIndex];
  }

  function step(dt) {
    gl.disable(gl.BLEND);

    setProgram(
      programs.curl,
      velocity.read.texelSizeX,
      velocity.read.texelSizeY,
    );
    gl.uniform1i(programs.curl.uniforms.uVelocity, velocity.read.attach(0));
    blit(curl);

    setProgram(
      programs.vorticity,
      velocity.read.texelSizeX,
      velocity.read.texelSizeY,
    );
    gl.uniform1i(
      programs.vorticity.uniforms.uVelocity,
      velocity.read.attach(0),
    );
    gl.uniform1i(programs.vorticity.uniforms.uCurl, curl.attach(1));
    gl.uniform1f(programs.vorticity.uniforms.curl, config.curl);
    gl.uniform1f(programs.vorticity.uniforms.dt, dt);
    blit(velocity.write);
    velocity.swap();

    setProgram(
      programs.divergence,
      velocity.read.texelSizeX,
      velocity.read.texelSizeY,
    );
    gl.uniform1i(
      programs.divergence.uniforms.uVelocity,
      velocity.read.attach(0),
    );
    blit(divergence);

    setProgram(
      programs.clear,
      pressure.read.texelSizeX,
      pressure.read.texelSizeY,
    );
    gl.uniform1i(programs.clear.uniforms.uTexture, pressure.read.attach(0));
    gl.uniform1f(programs.clear.uniforms.value, config.pressure);
    blit(pressure.write);
    pressure.swap();

    setProgram(
      programs.pressure,
      pressure.read.texelSizeX,
      pressure.read.texelSizeY,
    );
    gl.uniform1i(programs.pressure.uniforms.uDivergence, divergence.attach(0));
    for (let index = 0; index < config.pressureIterations; index += 1) {
      gl.uniform1i(
        programs.pressure.uniforms.uPressure,
        pressure.read.attach(1),
      );
      blit(pressure.write);
      pressure.swap();
    }

    setProgram(
      programs.gradientSubtract,
      velocity.read.texelSizeX,
      velocity.read.texelSizeY,
    );
    gl.uniform1i(
      programs.gradientSubtract.uniforms.uPressure,
      pressure.read.attach(0),
    );
    gl.uniform1i(
      programs.gradientSubtract.uniforms.uVelocity,
      velocity.read.attach(1),
    );
    blit(velocity.write);
    velocity.swap();

    setProgram(
      programs.advection,
      velocity.read.texelSizeX,
      velocity.read.texelSizeY,
    );
    gl.uniform1i(
      programs.advection.uniforms.uVelocity,
      velocity.read.attach(0),
    );
    gl.uniform1i(programs.advection.uniforms.uSource, velocity.read.attach(0));
    gl.uniform2f(
      programs.advection.uniforms.dyeTexelSize,
      velocity.read.texelSizeX,
      velocity.read.texelSizeY,
    );
    gl.uniform1f(programs.advection.uniforms.dt, dt);
    gl.uniform1f(
      programs.advection.uniforms.dissipation,
      config.velocityDissipation,
    );
    blit(velocity.write);
    velocity.swap();

    setProgram(programs.advection, dye.read.texelSizeX, dye.read.texelSizeY);
    gl.uniform1i(
      programs.advection.uniforms.uVelocity,
      velocity.read.attach(0),
    );
    gl.uniform1i(programs.advection.uniforms.uSource, dye.read.attach(1));
    gl.uniform2f(
      programs.advection.uniforms.dyeTexelSize,
      dye.read.texelSizeX,
      dye.read.texelSizeY,
    );
    gl.uniform1f(programs.advection.uniforms.dt, dt);
    gl.uniform1f(
      programs.advection.uniforms.dissipation,
      config.densityDissipation,
    );
    blit(dye.write);
    dye.swap();
  }

  function render() {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    setProgram(programs.display, dye.read.texelSizeX, dye.read.texelSizeY);
    gl.uniform1i(programs.display.uniforms.uTexture, dye.read.attach(0));
    gl.uniform1i(programs.display.uniforms.shading, config.shading ? 1 : 0);
    gl.uniform1i(
      programs.display.uniforms.transparent,
      config.transparent ? 1 : 0,
    );
    gl.uniform3f(
      programs.display.uniforms.backgroundColor,
      config.backgroundColor[0],
      config.backgroundColor[1],
      config.backgroundColor[2],
    );
    blit(null);
  }

  function processPointer() {
    if (!pointer.moved) return;
    pointer.moved = false;
    splat(
      pointer.x,
      pointer.y,
      pointer.deltaX * config.splatForce,
      pointer.deltaY * config.splatForce,
      pointer.color,
    );
  }

  function tick(now) {
    if (destroyed) return;
    frameId = requestAnimationFrame(tick);
    if (!visible) return;

    resize();
    const dt = Math.min((now - lastTime) / 1000, 0.016666);
    lastTime = now;
    updateColor(dt);
    processPointer();

    if (config.idleSplat && now - lastIdleSplat > config.idleSplatInterval) {
      lastIdleSplat = now;
      const x = 0.15 + Math.random() * 0.7;
      const y = 0.2 + Math.random() * 0.6;
      splat(
        x,
        y,
        (Math.random() - 0.5) * 700,
        (Math.random() - 0.5) * 700,
        palette[colorIndex],
      );
    }

    step(dt);
    render();
  }

  function updatePointer(event) {
    const rect = parent.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const y = clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1);
    pointer.deltaX = x - pointer.x;
    pointer.deltaY = y - pointer.y;
    pointer.previousX = pointer.x;
    pointer.previousY = pointer.y;
    pointer.x = x;
    pointer.y = y;
    pointer.moved = true;
  }

  function onPointerEnter(event) {
    pointer.down = true;
    pointer.x = clamp(
      (event.clientX - parent.getBoundingClientRect().left) /
        parent.clientWidth,
      0,
      1,
    );
    pointer.y = clamp(
      1 -
        (event.clientY - parent.getBoundingClientRect().top) /
          parent.clientHeight,
      0,
      1,
    );
  }

  function onPointerMove(event) {
    if (!config.hover && !pointer.down) return;
    updatePointer(event);
  }

  function onPointerLeave() {
    pointer.down = false;
  }

  function onPointerDown(event) {
    pointer.down = true;
    updatePointer(event);
  }

  function onPointerUp() {
    pointer.down = false;
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(parent);

  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
    },
    { threshold: 0.01 },
  );
  intersectionObserver.observe(parent);

  parent.addEventListener("pointerenter", onPointerEnter, { passive: true });
  parent.addEventListener("pointermove", onPointerMove, { passive: true });
  parent.addEventListener("pointerleave", onPointerLeave, { passive: true });
  parent.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });

  resize();
  frameId = requestAnimationFrame(tick);

  return {
    supported: true,
    resize,
    splat,
    updateOptions(nextOptions = {}) {
      Object.assign(config, nextOptions);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      parent.removeEventListener("pointerenter", onPointerEnter);
      parent.removeEventListener("pointermove", onPointerMove);
      parent.removeEventListener("pointerleave", onPointerLeave);
      parent.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);

      velocity?.destroy();
      dye?.destroy();
      divergence?.destroy();
      curl?.destroy();
      pressure?.destroy();

      Object.values(programs).forEach(({ program }) =>
        gl.deleteProgram(program),
      );
      gl.deleteBuffer(quadVBO);
      gl.deleteVertexArray(quadVAO);
    },
  };
}
