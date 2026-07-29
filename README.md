## Demo

<p align="center">
  <img
    src="./FluidCursor/demo.gif"
    width="900"
    alt="Fluid Cursor Engine demo"
  />
</p>
# Fluid Cursor Engine for React

> English documentation. [Đọc bản Tiếng Việt](#fluid-cursor-engine-cho-react)

Fluid Cursor Engine is a reusable React component that creates an interactive, pointer-following fluid effect using WebGL2.

The engine renders directly inside the parent section, supports customizable colors and fluid physics, automatically responds to section resizing, and can disable itself on touch devices or when reduced motion is enabled.

## Table of contents

- [Features](#features)
- [How it works](#how-it-works)
- [Requirements](#requirements)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Required layout](#required-layout)
- [Props](#props)
- [Fluid engine options](#fluid-engine-options)
- [Ready-to-use presets](#ready-to-use-presets)
- [How to tune the effect](#how-to-tune-the-effect)
- [Layout and styling rules](#layout-and-styling-rules)
- [Accessibility and responsive behavior](#accessibility-and-responsive-behavior)
- [Performance](#performance)
- [Troubleshooting](#troubleshooting)

## Features

- Interactive fluid simulation that follows the pointer.
- Powered by WebGL2.
- Customizable colors, motion, pressure, curl, radius, and force.
- Automatically fills the parent element.
- Supports transparent and solid backgrounds.
- Automatically updates when the parent size changes.
- Can be disabled on touch-only devices.
- Respects `prefers-reduced-motion`.
- Automatically pauses rendering when the section is outside the viewport.
- Does not block buttons, links, or other interactions.
- No runtime dependency other than React.

## How it works

`FluidCursor` renders an absolutely positioned `<canvas>` inside its parent element.

Pointer coordinates are calculated relative to the parent section and sent to a WebGL2 fluid simulation. Pointer movement adds velocity and color into the simulation, producing the visible fluid trail.

The effect uses several simulation passes, including:

1. Velocity calculation.
2. Advection.
3. Curl and vorticity.
4. Divergence.
5. Pressure calculation.
6. Gradient subtraction.
7. Dye rendering.

The component also observes the parent element using `ResizeObserver`, so the canvas and simulation buffers are updated when the section changes size.

## Requirements

- React 18 or newer.
- A browser with WebGL2 support.
- A build setup that supports JSX and CSS imports, such as Vite, Create React App, Next.js client components, or a similar bundler.
- No additional npm package is required.

## Installation

### Step 1: Copy the component

Copy the entire `FluidCursor` directory into your project.

For example:

```text
src/
└── components/
    └── Common/
        └── FluidCursor/
            ├── FluidCursor.jsx
            ├── FluidCursor.css
            └── fluidEngine.js
```

Keep the three files together unless you also update their import paths.

### Step 2: Import the component

```jsx
import FluidCursor from "../../Common/FluidCursor/FluidCursor";
```

`FluidCursor.jsx` already imports `FluidCursor.css`, so you do not need to import the CSS file separately.

### Step 3: Add it to a section

```jsx
<section className="content-section">
  <FluidCursor />

  <div className="content-container">
    <h2>Interactive fluid effect</h2>
  </div>
</section>
```

## Quick start

```jsx
import FluidCursor from "../../Common/FluidCursor/FluidCursor";
import "./ContentSection.css";

function ContentSection() {
  return (
    <section className="content-section">
      <FluidCursor
        palette={["#39cd5f", "#22d3ee", "#2633a9", "#7c3aed"]}
        opacity={0.95}
      />

      <div className="content-container">
        <h2>Move your pointer</h2>
        <p>The fluid effect is rendered behind this content.</p>
      </div>
    </section>
  );
}

export default ContentSection;
```

```css
.content-section {
  position: relative;
  isolation: isolate;
  min-height: 600px;
  overflow: hidden;
  background: #000000;
}

.content-container {
  position: relative;
  z-index: 2;
}
```

## Required layout

The parent element must create the positioning area for the canvas.

```css
.content-section {
  position: relative;
  isolation: isolate;
  overflow: hidden;
}
```

The main content should be placed above the canvas:

```css
.content-container {
  position: relative;
  z-index: 2;
}
```

Place `FluidCursor` near the beginning of the section:

```jsx
<section className="content-section">
  <FluidCursor />
  <div className="content-container">...</div>
</section>
```

`FluidCursor` automatically uses its parent element as the rendering area.

## Props

| Prop | Default | Description |
| --- | --- | --- |
| `className` | `""` | Additional class applied to the canvas. |
| `disabled` | `false` | Prevents the engine from being initialized. |
| `disabledOnTouch` | `true` | Disables the effect on devices without a fine pointer. |
| `respectReducedMotion` | `true` | Disables the effect when the user enables reduced motion. |
| `opacity` | `1` | Controls the opacity of the canvas. |
| `zIndex` | `0` | Controls the canvas stacking order. |
| `simResolution` | `128` | Resolution of the fluid velocity simulation. |
| `dyeResolution` | `768` | Resolution of the visible fluid colors. |
| `densityDissipation` | `1.8` | Controls how quickly the visible fluid fades. |
| `velocityDissipation` | `1.35` | Controls how quickly movement loses velocity. |
| `pressure` | `0.8` | Controls pressure persistence in the simulation. |
| `pressureIterations` | `20` | Number of pressure calculation passes. |
| `curl` | `24` | Controls the strength of swirling motion. |
| `splatRadius` | `0.22` | Radius of the fluid added by pointer movement. |
| `splatForce` | `4200` | Force applied by pointer movement. |
| `shading` | `true` | Enables lighting-style shading on the fluid. |
| `transparent` | `true` | Enables transparent canvas rendering. |
| `backgroundColor` | `[0, 0, 0]` | Background color expressed as normalized RGB values. |
| `palette` | Default color palette | List of colors used by the fluid. |
| `colorUpdateSpeed` | `1.25` | Controls how quickly the pointer color changes. |
| `dprCap` | `1.5` | Limits the device pixel ratio used by the canvas. |
| `hover` | `true` | Enables pointer interaction. |
| `idleSplat` | `false` | Automatically creates fluid splashes while idle. |
| `idleSplatInterval` | `1500` | Delay between automatic splashes in milliseconds. |

## Fluid engine options

### `simResolution`

Controls the resolution used for velocity, pressure, divergence, and curl calculations.

```jsx
<FluidCursor simResolution={128} />
```

- Lower values improve performance.
- Higher values create more detailed movement.
- Recommended range: `64` to `256`.

### `dyeResolution`

Controls the resolution of the visible fluid color.

```jsx
<FluidCursor dyeResolution={768} />
```

- Lower values may look softer or more pixelated.
- Higher values produce sharper fluid details.
- Recommended range: `384` to `1024`.

### `densityDissipation`

Controls how quickly the colored fluid disappears.

```jsx
<FluidCursor densityDissipation={1.4} />
```

- Lower values keep the fluid visible longer.
- Higher values make it fade faster.

### `velocityDissipation`

Controls how quickly fluid movement slows down.

```jsx
<FluidCursor velocityDissipation={1.1} />
```

- Lower values create longer, smoother movement.
- Higher values stop the motion sooner.

### `pressureIterations`

Controls how many pressure-solving passes are performed per frame.

```jsx
<FluidCursor pressureIterations={24} />
```

More iterations can produce a smoother simulation but require more GPU work.

### `curl`

Controls the amount of swirling and turbulence.

```jsx
<FluidCursor curl={30} />
```

- Lower values produce calmer motion.
- Higher values create stronger curls and vortices.

### `splatRadius`

Controls the size of each fluid input created by pointer movement.

```jsx
<FluidCursor splatRadius={0.28} />
```

- Smaller values create narrow trails.
- Larger values create wide, soft clouds.

### `splatForce`

Controls how strongly pointer movement pushes the fluid.

```jsx
<FluidCursor splatForce={5200} />
```

- Lower values produce subtle movement.
- Higher values create faster and more energetic motion.

### `palette`

Defines the colors used by the fluid.

```jsx
<FluidCursor
  palette={["#39cd5f", "#22d3ee", "#2633a9", "#7c3aed"]}
/>
```

Use at least one valid hex color.

### `dprCap`

Limits the device pixel ratio used for the canvas.

```jsx
<FluidCursor dprCap={1.5} />
```

Reducing this value can significantly improve performance on high-resolution screens.

## Ready-to-use presets

### Default

```jsx
<FluidCursor
  palette={["#39cd5f", "#22d3ee", "#2633a9", "#7c3aed"]}
  simResolution={128}
  dyeResolution={768}
  densityDissipation={1.8}
  velocityDissipation={1.35}
  pressure={0.8}
  pressureIterations={20}
  curl={24}
  splatRadius={0.22}
  splatForce={4200}
  opacity={0.95}
/>
```

### Soft smoke

```jsx
<FluidCursor
  palette={["#39cd5f", "#15c8d1", "#2633a9", "#6d28d9"]}
  simResolution={128}
  dyeResolution={1024}
  densityDissipation={1.4}
  velocityDissipation={1.1}
  pressure={0.8}
  pressureIterations={24}
  curl={30}
  splatRadius={0.28}
  splatForce={5200}
  shading
  transparent
/>
```

### Silky fluid

```jsx
<FluidCursor
  palette={["#39cd5f", "#22d3ee", "#2633a9", "#7c3aed"]}
  simResolution={150}
  dyeResolution={1024}
  densityDissipation={1}
  velocityDissipation={0.5}
  pressure={0.8}
  pressureIterations={28}
  curl={42}
  splatRadius={0.4}
  splatForce={6800}
  colorUpdateSpeed={1.4}
  opacity={1}
/>
```

### Performance

```jsx
<FluidCursor
  simResolution={64}
  dyeResolution={384}
  pressureIterations={12}
  curl={18}
  dprCap={1}
/>
```

### Idle animation

```jsx
<FluidCursor
  hover={false}
  idleSplat
  idleSplatInterval={1500}
/>
```

### Disable the engine

```jsx
<FluidCursor disabled />
```

## How to tune the effect

Change one group of values at a time.

### 1. Choose the visual resolution

Start with:

```jsx
simResolution={128}
dyeResolution={768}
```

Reduce both values if performance is slow.

### 2. Adjust how long the fluid remains visible

```jsx
densityDissipation={1.4}
velocityDissipation={1.1}
```

For softer and longer trails, reduce both values gradually.

### 3. Adjust the shape

```jsx
curl={30}
splatRadius={0.28}
```

Increase `curl` for more swirling. Increase `splatRadius` for wider clouds.

### 4. Adjust pointer strength

```jsx
splatForce={5200}
```

Increase the force if the fluid reacts too weakly. Reduce it if the movement looks unstable.

### 5. Optimize for the target device

Reduce these first:

```jsx
dyeResolution={384}
simResolution={64}
pressureIterations={12}
dprCap={1}
```

### Recommended tuning order

1. Set `simResolution` and `dyeResolution`.
2. Adjust `densityDissipation`.
3. Adjust `velocityDissipation`.
4. Tune `curl`.
5. Tune `splatRadius`.
6. Tune `splatForce`.
7. Adjust `pressureIterations`.
8. Adjust `dprCap` last.

## Layout and styling rules

### The parent must be positioned

The canvas uses `position: absolute` and `inset: 0`.

```css
.section {
  position: relative;
}
```

Without a positioned parent, the canvas may use the wrong containing block.

### The parent needs a visible size

The effect follows the actual width and height of the parent.

```css
.section {
  min-height: 500px;
}
```

A parent with zero height produces an invisible canvas.

### The canvas fills the parent

The built-in CSS applies:

```css
.fluid-cursor {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  user-select: none;
  touch-action: none;
}
```

### Keep content above the canvas

```css
.section-content {
  position: relative;
  z-index: 2;
}
```

You may also increase the canvas `zIndex` prop if your layout requires a different stacking order.

### Use `overflow: hidden`

Fluid splashes can reach the edge of the canvas. Use:

```css
.section {
  overflow: hidden;
}
```

This also ensures the effect follows rounded corners when the section has a border radius.

### Avoid transparent text-only sections

The engine can use a transparent canvas, but the effect still needs contrast behind it. Dark backgrounds usually provide the clearest result.

## Accessibility and responsive behavior

- The canvas is marked with `aria-hidden="true"`.
- The effect is decorative and should not contain important information.
- Buttons and links remain usable because the canvas uses `pointer-events: none`.
- The effect is disabled by default on touch-only devices.
- The effect respects `prefers-reduced-motion` by default.
- Content should remain readable and usable when the effect is disabled.
- Do not rely on fluid color alone to communicate meaning.

To force the effect on touch devices:

```jsx
<FluidCursor disabledOnTouch={false} />
```

To ignore reduced motion preferences:

```jsx
<FluidCursor respectReducedMotion={false} />
```

Only disable these protections when there is a clear reason.

## Performance

WebGL fluid simulation can use significant GPU resources, especially on large sections and high-resolution displays.

For better performance:

- Reduce `dyeResolution`.
- Reduce `simResolution`.
- Reduce `pressureIterations`.
- Reduce `dprCap`.
- Avoid using several large instances on the same page.
- Keep `idleSplat` disabled unless needed.
- Test on an actual mid-range laptop and mobile device.
- Avoid rendering the effect behind content where it is not visible.

The engine pauses its animation work when the section is outside the viewport.

## Troubleshooting

### The effect does not appear

Check the following:

1. The browser supports WebGL2.
2. The parent section has a visible width and height.
3. The parent uses `position: relative`.
4. `FluidCursor.css` is imported.
5. `disabled` is not enabled.
6. You are not testing on a touch-only device while `disabledOnTouch` is enabled.
7. Reduced motion is not enabled while `respectReducedMotion` is enabled.

### The canvas covers the content

Place the content above the canvas:

```css
.content {
  position: relative;
  z-index: 2;
}
```

Or reduce the canvas stacking order:

```jsx
<FluidCursor zIndex={0} />
```

### The effect appears outside the section

Add:

```css
.section {
  overflow: hidden;
}
```

### The effect has the wrong size

Make sure the parent has finished receiving its layout size and that it is not collapsed.

The engine uses `ResizeObserver`, but the parent still needs a valid rendered width and height.

### The effect looks blurry

Increase:

```jsx
dyeResolution={1024}
dprCap={1.5}
```

This improves sharpness but increases GPU usage.

### Performance is slow

Use the performance preset:

```jsx
<FluidCursor
  simResolution={64}
  dyeResolution={384}
  pressureIterations={12}
  curl={18}
  dprCap={1}
/>
```

### The pointer does not affect the fluid

Check that:

```jsx
hover={true}
```

Also confirm that the browser detects a fine pointer and that the component is not disabled.

---

# Fluid Cursor Engine cho React

> Đây là bản Tiếng Việt. [Back to English](#fluid-cursor-engine-for-react)

Fluid Cursor Engine là một component React có thể tái sử dụng, dùng để tạo hiệu ứng chất lỏng tương tác đi theo vị trí con trỏ bằng WebGL2.

Engine hiển thị trực tiếp bên trong section cha, cho phép thay đổi màu sắc và các thông số mô phỏng, tự cập nhật khi kích thước section thay đổi và có thể tự tắt trên thiết bị cảm ứng hoặc khi người dùng bật Reduce Motion.

## Mục lục

- [Tính năng](#tính-năng)
- [Nguyên lý hoạt động](#nguyên-lý-hoạt-động)
- [Yêu cầu](#yêu-cầu)
- [Cài đặt](#cài-đặt)
- [Bắt đầu nhanh](#bắt-đầu-nhanh)
- [Bố cục CSS cần có](#bố-cục-css-cần-có)
- [Danh sách props](#danh-sách-props)
- [Các thông số mô phỏng](#các-thông-số-mô-phỏng)
- [Các preset có thể dùng ngay](#các-preset-có-thể-dùng-ngay)
- [Cách chỉnh hiệu ứng](#cách-chỉnh-hiệu-ứng)
- [Quy tắc về bố cục và CSS](#quy-tắc-về-bố-cục-và-css)
- [Accessibility và responsive](#accessibility-và-responsive)
- [Tối ưu hiệu năng](#tối-ưu-hiệu-năng)
- [Xử lý lỗi thường gặp](#xử-lý-lỗi-thường-gặp)

## Tính năng

- Hiệu ứng chất lỏng tương tác theo vị trí con trỏ.
- Sử dụng WebGL2.
- Có thể tùy chỉnh màu sắc, chuyển động, áp suất, độ xoáy, kích thước và lực đẩy.
- Tự động phủ toàn bộ phần tử cha.
- Hỗ trợ nền trong suốt hoặc nền màu.
- Tự cập nhật khi kích thước phần tử cha thay đổi.
- Có thể tự tắt trên thiết bị chỉ sử dụng cảm ứng.
- Hỗ trợ `prefers-reduced-motion`.
- Tự dừng render khi section không còn nằm trong viewport.
- Không chặn button, link hoặc các thao tác khác.
- Không cần dependency runtime nào ngoài React.

## Nguyên lý hoạt động

`FluidCursor` tạo một thẻ `<canvas>` có vị trí tuyệt đối bên trong phần tử cha.

Vị trí con trỏ được tính theo kích thước của section cha rồi truyền vào mô phỏng WebGL2. Chuyển động con trỏ sẽ thêm vận tốc và màu sắc vào mô phỏng, từ đó tạo ra vệt chất lỏng.

Mô phỏng sử dụng nhiều bước xử lý:

1. Tính vận tốc.
2. Advection.
3. Curl và vorticity.
4. Divergence.
5. Tính áp suất.
6. Gradient subtraction.
7. Render màu chất lỏng.

Component cũng theo dõi phần tử cha bằng `ResizeObserver`, nhờ đó canvas và các buffer của mô phỏng được cập nhật khi kích thước section thay đổi.

## Yêu cầu

- React 18 trở lên.
- Trình duyệt hỗ trợ WebGL2.
- Project hỗ trợ JSX và import CSS, ví dụ Vite, Create React App, Next.js client component hoặc bundler tương tự.
- Không cần cài thêm package npm.

## Cài đặt

### Bước 1: Copy component

Copy toàn bộ thư mục `FluidCursor` vào project.

Ví dụ:

```text
src/
└── components/
    └── Common/
        └── FluidCursor/
            ├── FluidCursor.jsx
            ├── FluidCursor.css
            └── fluidEngine.js
```

Nên giữ ba file trong cùng thư mục, trừ khi bạn cập nhật lại các đường dẫn import.

### Bước 2: Import component

```jsx
import FluidCursor from "../../Common/FluidCursor/FluidCursor";
```

`FluidCursor.jsx` đã tự import `FluidCursor.css`, vì vậy không cần import CSS thêm lần nữa.

### Bước 3: Thêm vào section

```jsx
<section className="content-section">
  <FluidCursor />

  <div className="content-container">
    <h2>Hiệu ứng chất lỏng tương tác</h2>
  </div>
</section>
```

## Bắt đầu nhanh

```jsx
import FluidCursor from "../../Common/FluidCursor/FluidCursor";
import "./ContentSection.css";

function ContentSection() {
  return (
    <section className="content-section">
      <FluidCursor
        palette={["#39cd5f", "#22d3ee", "#2633a9", "#7c3aed"]}
        opacity={0.95}
      />

      <div className="content-container">
        <h2>Di chuyển con trỏ</h2>
        <p>Hiệu ứng chất lỏng được hiển thị phía sau nội dung này.</p>
      </div>
    </section>
  );
}

export default ContentSection;
```

```css
.content-section {
  position: relative;
  isolation: isolate;
  min-height: 600px;
  overflow: hidden;
  background: #000000;
}

.content-container {
  position: relative;
  z-index: 2;
}
```

## Bố cục CSS cần có

Phần tử cha cần tạo vùng định vị cho canvas:

```css
.content-section {
  position: relative;
  isolation: isolate;
  overflow: hidden;
}
```

Nội dung chính cần nằm phía trên canvas:

```css
.content-container {
  position: relative;
  z-index: 2;
}
```

Nên đặt `FluidCursor` ở đầu section:

```jsx
<section className="content-section">
  <FluidCursor />
  <div className="content-container">...</div>
</section>
```

`FluidCursor` sẽ tự lấy phần tử cha làm khu vực hiển thị hiệu ứng.

## Danh sách props

| Prop | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `className` | `""` | Class bổ sung được gắn vào canvas. |
| `disabled` | `false` | Không khởi tạo engine khi được bật. |
| `disabledOnTouch` | `true` | Tắt hiệu ứng trên thiết bị không có con trỏ chính xác. |
| `respectReducedMotion` | `true` | Tắt hiệu ứng khi người dùng bật Reduce Motion. |
| `opacity` | `1` | Điều chỉnh độ trong suốt của canvas. |
| `zIndex` | `0` | Điều chỉnh thứ tự hiển thị của canvas. |
| `simResolution` | `128` | Độ phân giải của phần mô phỏng vận tốc. |
| `dyeResolution` | `768` | Độ phân giải của phần màu chất lỏng. |
| `densityDissipation` | `1.8` | Điều chỉnh tốc độ màu chất lỏng biến mất. |
| `velocityDissipation` | `1.35` | Điều chỉnh tốc độ chuyển động giảm dần. |
| `pressure` | `0.8` | Điều chỉnh độ duy trì áp suất trong mô phỏng. |
| `pressureIterations` | `20` | Số lần tính toán áp suất. |
| `curl` | `24` | Điều chỉnh độ xoáy của dòng chất lỏng. |
| `splatRadius` | `0.22` | Kích thước vùng chất lỏng được tạo bởi con trỏ. |
| `splatForce` | `4200` | Lực tác động của chuyển động con trỏ. |
| `shading` | `true` | Bật hiệu ứng đổ sáng trên chất lỏng. |
| `transparent` | `true` | Bật canvas trong suốt. |
| `backgroundColor` | `[0, 0, 0]` | Màu nền ở dạng RGB chuẩn hóa. |
| `palette` | Bảng màu mặc định | Danh sách màu được sử dụng. |
| `colorUpdateSpeed` | `1.25` | Tốc độ thay đổi màu của con trỏ. |
| `dprCap` | `1.5` | Giới hạn device pixel ratio của canvas. |
| `hover` | `true` | Bật tương tác bằng con trỏ. |
| `idleSplat` | `false` | Tự tạo vệt chất lỏng khi không di chuyển chuột. |
| `idleSplatInterval` | `1500` | Khoảng thời gian giữa các vệt tự động, tính bằng mili giây. |

## Các thông số mô phỏng

### `simResolution`

Điều chỉnh độ phân giải dùng để tính vận tốc, áp suất, divergence và curl.

```jsx
<FluidCursor simResolution={128} />
```

- Giá trị thấp giúp tăng hiệu năng.
- Giá trị cao tạo chuyển động chi tiết hơn.
- Khoảng nên thử: `64` đến `256`.

### `dyeResolution`

Điều chỉnh độ phân giải của phần màu chất lỏng nhìn thấy được.

```jsx
<FluidCursor dyeResolution={768} />
```

- Giá trị thấp có thể làm hiệu ứng mềm hoặc ít chi tiết hơn.
- Giá trị cao giúp vệt chất lỏng sắc nét hơn.
- Khoảng nên thử: `384` đến `1024`.

### `densityDissipation`

Điều chỉnh tốc độ phần màu biến mất.

```jsx
<FluidCursor densityDissipation={1.4} />
```

- Giá trị thấp giúp vệt màu tồn tại lâu hơn.
- Giá trị cao làm màu tan nhanh hơn.

### `velocityDissipation`

Điều chỉnh tốc độ chuyển động chậm dần.

```jsx
<FluidCursor velocityDissipation={1.1} />
```

- Giá trị thấp tạo chuyển động dài và mềm hơn.
- Giá trị cao làm hiệu ứng dừng nhanh hơn.

### `pressureIterations`

Điều chỉnh số vòng tính áp suất trong mỗi frame.

```jsx
<FluidCursor pressureIterations={24} />
```

Nhiều vòng tính hơn có thể làm chuyển động mượt hơn nhưng sẽ tăng tải GPU.

### `curl`

Điều chỉnh độ xoáy và độ hỗn loạn.

```jsx
<FluidCursor curl={30} />
```

- Giá trị thấp tạo chuyển động nhẹ.
- Giá trị cao tạo nhiều vòng xoáy hơn.

### `splatRadius`

Điều chỉnh kích thước vùng màu được tạo khi di chuyển con trỏ.

```jsx
<FluidCursor splatRadius={0.28} />
```

- Giá trị nhỏ tạo vệt hẹp.
- Giá trị lớn tạo vùng màu rộng và mềm.

### `splatForce`

Điều chỉnh lực con trỏ tác động lên chất lỏng.

```jsx
<FluidCursor splatForce={5200} />
```

- Giá trị thấp tạo chuyển động nhẹ.
- Giá trị cao tạo chuyển động nhanh và mạnh hơn.

### `palette`

Danh sách màu được sử dụng cho hiệu ứng.

```jsx
<FluidCursor
  palette={["#39cd5f", "#22d3ee", "#2633a9", "#7c3aed"]}
/>
```

Nên sử dụng ít nhất một mã màu hex hợp lệ.

### `dprCap`

Giới hạn device pixel ratio của canvas.

```jsx
<FluidCursor dprCap={1.5} />
```

Giảm giá trị này có thể cải thiện hiệu năng đáng kể trên màn hình có độ phân giải cao.

## Các preset có thể dùng ngay

### Mặc định

```jsx
<FluidCursor
  palette={["#39cd5f", "#22d3ee", "#2633a9", "#7c3aed"]}
  simResolution={128}
  dyeResolution={768}
  densityDissipation={1.8}
  velocityDissipation={1.35}
  pressure={0.8}
  pressureIterations={20}
  curl={24}
  splatRadius={0.22}
  splatForce={4200}
  opacity={0.95}
/>
```

### Hiệu ứng khói mềm

```jsx
<FluidCursor
  palette={["#39cd5f", "#15c8d1", "#2633a9", "#6d28d9"]}
  simResolution={128}
  dyeResolution={1024}
  densityDissipation={1.4}
  velocityDissipation={1.1}
  pressure={0.8}
  pressureIterations={24}
  curl={30}
  splatRadius={0.28}
  splatForce={5200}
  shading
  transparent
/>
```

### Hiệu ứng silky

```jsx
<FluidCursor
  palette={["#39cd5f", "#22d3ee", "#2633a9", "#7c3aed"]}
  simResolution={150}
  dyeResolution={1024}
  densityDissipation={1}
  velocityDissipation={0.5}
  pressure={0.8}
  pressureIterations={28}
  curl={42}
  splatRadius={0.4}
  splatForce={6800}
  colorUpdateSpeed={1.4}
  opacity={1}
/>
```

### Tối ưu hiệu năng

```jsx
<FluidCursor
  simResolution={64}
  dyeResolution={384}
  pressureIterations={12}
  curl={18}
  dprCap={1}
/>
```

### Tự tạo hiệu ứng khi không di chuột

```jsx
<FluidCursor
  hover={false}
  idleSplat
  idleSplatInterval={1500}
/>
```

### Tắt engine

```jsx
<FluidCursor disabled />
```

## Cách chỉnh hiệu ứng

Nên thay đổi từng nhóm thông số một.

### 1. Chọn độ phân giải

Bắt đầu với:

```jsx
simResolution={128}
dyeResolution={768}
```

Giảm cả hai giá trị nếu hiệu năng chưa tốt.

### 2. Điều chỉnh thời gian vệt chất lỏng tồn tại

```jsx
densityDissipation={1.4}
velocityDissipation={1.1}
```

Muốn vệt dài và mềm hơn thì giảm từ từ hai giá trị này.

### 3. Điều chỉnh hình dạng

```jsx
curl={30}
splatRadius={0.28}
```

Tăng `curl` để có nhiều vòng xoáy hơn. Tăng `splatRadius` để tạo vùng màu rộng hơn.

### 4. Điều chỉnh lực con trỏ

```jsx
splatForce={5200}
```

Tăng lực nếu hiệu ứng phản ứng quá nhẹ. Giảm nếu chuyển động quá mạnh hoặc thiếu ổn định.

### 5. Tối ưu theo thiết bị

Nên giảm các giá trị này trước:

```jsx
dyeResolution={384}
simResolution={64}
pressureIterations={12}
dprCap={1}
```

### Thứ tự chỉnh khuyên dùng

1. Chỉnh `simResolution` và `dyeResolution`.
2. Chỉnh `densityDissipation`.
3. Chỉnh `velocityDissipation`.
4. Chỉnh `curl`.
5. Chỉnh `splatRadius`.
6. Chỉnh `splatForce`.
7. Chỉnh `pressureIterations`.
8. Cuối cùng mới chỉnh `dprCap`.

## Quy tắc về bố cục và CSS

### Phần tử cha phải có position

Canvas sử dụng `position: absolute` và `inset: 0`.

```css
.section {
  position: relative;
}
```

Nếu phần tử cha không có position, canvas có thể lấy sai khu vực định vị.

### Phần tử cha cần có kích thước

Hiệu ứng sử dụng đúng chiều rộng và chiều cao thật của phần tử cha.

```css
.section {
  min-height: 500px;
}
```

Nếu phần tử cha có chiều cao bằng `0`, canvas sẽ không hiển thị.

### Canvas phủ toàn bộ phần tử cha

CSS mặc định của engine:

```css
.fluid-cursor {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  user-select: none;
  touch-action: none;
}
```

### Đặt nội dung phía trên canvas

```css
.section-content {
  position: relative;
  z-index: 2;
}
```

Bạn cũng có thể thay đổi prop `zIndex` của canvas nếu bố cục cần thứ tự khác.

### Sử dụng `overflow: hidden`

```css
.section {
  overflow: hidden;
}
```

Thuộc tính này giữ hiệu ứng bên trong section và giúp canvas đi theo góc bo tròn của phần tử cha.

### Đảm bảo nền có đủ độ tương phản

Canvas có thể trong suốt, nhưng hiệu ứng vẫn cần nền đủ tương phản để nhìn rõ. Nền tối thường cho kết quả tốt nhất.

## Accessibility và responsive

- Canvas có `aria-hidden="true"`.
- Hiệu ứng chỉ mang tính trang trí, không nên chứa thông tin quan trọng.
- Canvas có `pointer-events: none`, vì vậy button và link vẫn hoạt động bình thường.
- Engine mặc định tự tắt trên thiết bị chỉ sử dụng cảm ứng.
- Engine mặc định tôn trọng `prefers-reduced-motion`.
- Nội dung vẫn phải đọc và sử dụng được khi hiệu ứng bị tắt.
- Không nên dùng màu chất lỏng làm cách duy nhất để truyền đạt thông tin.

Muốn bật hiệu ứng trên thiết bị cảm ứng:

```jsx
<FluidCursor disabledOnTouch={false} />
```

Muốn bỏ qua Reduce Motion:

```jsx
<FluidCursor respectReducedMotion={false} />
```

Chỉ nên tắt hai cơ chế bảo vệ này khi thực sự cần.

## Tối ưu hiệu năng

Mô phỏng chất lỏng WebGL có thể sử dụng nhiều tài nguyên GPU, đặc biệt với section lớn và màn hình có độ phân giải cao.

Để cải thiện hiệu năng:

- Giảm `dyeResolution`.
- Giảm `simResolution`.
- Giảm `pressureIterations`.
- Giảm `dprCap`.
- Hạn chế dùng nhiều instance lớn trên cùng một trang.
- Không bật `idleSplat` nếu không cần.
- Test trên laptop tầm trung và thiết bị thật.
- Không render hiệu ứng ở nơi bị nội dung che hoàn toàn.

Engine sẽ tự dừng xử lý animation khi section không còn nằm trong viewport.

## Xử lý lỗi thường gặp

### Hiệu ứng không xuất hiện

Kiểm tra:

1. Trình duyệt có hỗ trợ WebGL2.
2. Section cha có chiều rộng và chiều cao.
3. Section cha có `position: relative`.
4. `FluidCursor.css` đã được import.
5. Prop `disabled` không được bật.
6. Bạn không test trên thiết bị cảm ứng trong khi `disabledOnTouch` đang bật.
7. Reduce Motion không được bật trong khi `respectReducedMotion` đang bật.

### Canvas che nội dung

Đặt nội dung lên trên canvas:

```css
.content {
  position: relative;
  z-index: 2;
}
```

Hoặc giảm thứ tự của canvas:

```jsx
<FluidCursor zIndex={0} />
```

### Hiệu ứng tràn ra ngoài section

Thêm:

```css
.section {
  overflow: hidden;
}
```

### Hiệu ứng sai kích thước

Kiểm tra section cha đã có kích thước thật và không bị collapse.

Engine có sử dụng `ResizeObserver`, nhưng phần tử cha vẫn phải có chiều rộng và chiều cao hợp lệ.

### Hiệu ứng bị mờ

Tăng:

```jsx
dyeResolution={1024}
dprCap={1.5}
```

Cách này giúp hình ảnh nét hơn nhưng cũng tăng tải GPU.

### Hiệu năng chậm

Dùng preset tối ưu:

```jsx
<FluidCursor
  simResolution={64}
  dyeResolution={384}
  pressureIterations={12}
  curl={18}
  dprCap={1}
/>
```

### Con trỏ không tác động lên hiệu ứng

Kiểm tra:

```jsx
hover={true}
```

Đồng thời kiểm tra component không bị tắt và trình duyệt nhận diện được con trỏ chính xác.
