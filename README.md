# Fluid Cursor Engine (React + WebGL2)

## English

## 1. Add the component to your project

Copy the `FluidCursor` folder to the following path:

```text
src/components/Common/FluidCursor/
```

---

## 2. Usage

Import the component:

```jsx
import FluidCursor from "../../Common/FluidCursor/FluidCursor";
```

Then add it inside the section where you want the effect to appear.

```jsx
<section className="content-section">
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

  <div className="content-container">...</div>
</section>
```

> **Note:** Place `FluidCursor` at the beginning of the section so the effect stays behind the content.

---

## 3. Required CSS

```css
.content-section {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: #000;
}

.content-container {
  position: relative;
  z-index: 2;
}
```

`FluidCursor` automatically uses its **parent section** as the rendering area.

---

## 4. Smoke-like preset

Use the following settings to create a softer, smoke-like effect:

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

---

## 5. Performance preset

Use the following settings for lower-end devices or to reduce GPU usage:

```jsx
<FluidCursor
  simResolution={64}
  dyeResolution={384}
  pressureIterations={12}
  curl={18}
  dprCap={1}
/>
```

---

## 6. Props

| Props                  | Description                                                                                  |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `palette`              | A list of colors used by the effect.                                                         |
| `simResolution`        | The resolution of the fluid simulation. Higher values look smoother but use more resources. |
| `dyeResolution`        | The resolution of the rendered fluid colors.                                                |
| `densityDissipation`   | Controls how quickly the fluid fades. Higher values make it disappear faster.               |
| `velocityDissipation`  | Controls how quickly the movement slows down. Higher values make the effect stop sooner.     |
| `pressureIterations`   | The number of pressure calculation passes. More passes look smoother but use more resources. |
| `curl`                 | Controls the amount of swirling in the fluid.                                                |
| `splatRadius`          | The size of the fluid area created by pointer movement.                                      |
| `splatForce`           | The strength of the pointer interaction.                                                     |
| `disabledOnTouch`      | Disables the effect on touch devices.                                                        |
| `respectReducedMotion` | Disables or reduces the effect when the user enables Reduce Motion.                          |
| `idleSplat`            | Automatically creates fluid effects while the pointer is idle.                              |

---

## 7. Notes

- The engine uses **WebGL2**, so the browser must support WebGL2 for the effect to work.
- The canvas uses `pointer-events: none`, so it does not block buttons or links.
- The engine automatically pauses when the section is outside the viewport to save resources.
- The engine automatically updates when the section size changes using `ResizeObserver`.

---

## Tiếng Việt

## 1. Thêm component vào project

Copy thư mục `FluidCursor` vào đường dẫn:

```ví dụ
src/components/Common/FluidCursor/
```

---

## 2. Cách sử dụng

Import component:

```jsx
import FluidCursor from "../../Common/FluidCursor/FluidCursor";
```

Sau đó thêm vào trong section muốn có hiệu ứng.

```jsx
<section className="content-section">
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

  <div className="content-container">...</div>
</section>
```

> **Lưu ý:** Nên đặt `FluidCursor` ở đầu section để hiệu ứng nằm phía sau nội dung.

---

## 3. CSS cần có

```css
.content-section {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: #000;
}

.content-container {
  position: relative;
  z-index: 2;
}
```

`FluidCursor` sẽ tự lấy **section cha** làm khu vực hiển thị hiệu ứng.

---

## 4. Preset tạo hiệu ứng giống khói

Nếu muốn hiệu ứng mềm và giống khói hơn thì có thể dùng các thông số sau:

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

---

## 5. Preset tối ưu hiệu năng

Nếu máy yếu hoặc muốn giảm tải cho GPU thì có thể dùng:

```jsx
<FluidCursor
  simResolution={64}
  dyeResolution={384}
  pressureIterations={12}
  curl={18}
  dprCap={1}
/>
```

---

## 6. Giải thích các props

| Props                  | Ý nghĩa                                                                                 |
| ---------------------- | --------------------------------------------------------------------------------------- |
| `palette`              | Danh sách màu của hiệu ứng.                                                             |
| `simResolution`        | Độ chính xác của phần mô phỏng chuyển động. Càng cao càng mượt nhưng tốn hiệu năng hơn. |
| `dyeResolution`        | Độ nét của phần màu khói.                                                               |
| `densityDissipation`   | Khói tan nhanh hay chậm. Giá trị càng cao thì khói biến mất càng nhanh.                 |
| `velocityDissipation`  | Tốc độ chuyển động giảm dần. Giá trị càng cao thì hiệu ứng dừng nhanh hơn.              |
| `pressureIterations`   | Số lần tính toán áp suất. Nhiều hơn sẽ mượt hơn nhưng nặng hơn.                         |
| `curl`                 | Độ xoáy của dòng khói.                                                                  |
| `splatRadius`          | Kích thước vùng khói khi di chuột.                                                      |
| `splatForce`           | Lực đẩy của chuột lên hiệu ứng.                                                         |
| `disabledOnTouch`      | Tắt hiệu ứng trên thiết bị cảm ứng.                                                     |
| `respectReducedMotion` | Tự tắt hoặc giảm hiệu ứng nếu người dùng bật chế độ Reduce Motion.                      |
| `idleSplat`            | Tự tạo hiệu ứng khi không di chuyển chuột.                                              |

---

## 7. Một số lưu ý

- Engine sử dụng **WebGL2**, vì vậy trình duyệt phải hỗ trợ WebGL2 thì hiệu ứng mới hoạt động.
- Canvas được đặt `pointer-events: none` nên sẽ không chặn việc bấm vào button hoặc link.
- Khi section không còn nằm trên màn hình, engine sẽ tự dừng để tiết kiệm tài nguyên.
- Khi kích thước section thay đổi, engine sẽ tự cập nhật bằng `ResizeObserver`.
