# Fluid Cursor Engine (React + WebGL2)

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
