# DSA BIPLANE NEURO LAB v0.4

Tiếp tục source v0.3, giữ WebGL2 trực tiếp + JavaScript ES Modules + Canvas2D dự phòng. Hai C-arm và bàn đáp ứng khi đang kéo; mạng 126 đoạn mạch tổng hợp nối từ đùi/quay đến não. Không cần CDN hoặc cài thư viện để dùng.

**Mô phỏng giáo dục; chưa xác thực để vận hành hoặc lập kế hoạch lâm sàng.** Tham chiếu bố trí ARTIS icono biplane ở mức giáo dục; không phải CAD, console hay bộ điều khiển Siemens.

## Mở trên MacBook

1. Giải nén `DSA_BIPLANE_NEURO_ICONO_v0.4.zip`.
2. Mở `DSA_BIPLANE_NEURO_OFFLINE.html` bằng Chrome, Firefox hoặc Safari. Mã/CSS nằm trong một file, không cần Internet/npm.
3. Nếu trình duyệt không chạy file trực tiếp, mở Terminal tại thư mục dự án:

```bash
bash RUN_ON_MAC.command
```

Script dùng Python 3 hoặc Node.js đã có và mở `http://127.0.0.1:8765/`. Giữ Terminal; Ctrl+C để dừng. Chạy thủ công:

```bash
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
# hoặc
node scripts/serve.mjs --directory dist --host 127.0.0.1 --port 8765
```

Không mở `app/index.html` trực tiếp qua file:// vì đây là bản ES Modules. HTML tự chứa dành cho cách mở đó. Đã thử HTML tự chứa qua HTTP; chưa thử file:// hoặc MacBook thật trong môi trường kiểm thử. Nếu máy báo Canvas2D, ứng dụng dùng CPU và có thể chậm hơn WebGL2.

## Điều khiển đang kéo

- Kéo góc chính/phụ hoặc SID của A/B, bàn X/Y/Z: thiết bị bám yêu cầu ngay khi con trỏ còn giữ. Số **thực** là tư thế máy, **đích** là yêu cầu; máy có giới hạn vận tốc/gia tốc nên có thể chưa đến đích ngay.
- Thả chuột chốt yêu cầu cuối, không nhảy ngay đến đích. Đổi hướng thay target cũ, không xếp hàng. Mất focus/chuyển tab/pointercancel hủy bám và dừng. Phím mũi tên, Home/End dùng range control tiêu chuẩn.
- **Collision** kiểm từng bước từ tư thế thực. Khi bị chặn, slider trở về tư thế an toàn và nêu hai bộ phận. Kéo lùi để rời vùng chặn; không có nút bỏ qua collision.
- **E-STOP** hủy target/queue, dừng chuyển động/chiếu và khóa điều khiển. **Đặt lại** không mở E-STOP. Bấm **MỞ KHÓA E-STOP**, rồi đưa yêu cầu mới; lệnh cũ không chạy lại.
- A/B độc lập. Checkbox **Phối hợp** áp dụng cùng độ đổi góc. FOV/collimation/zoom cập nhật trong lúc kéo theo bản chất từng thông số.
- Bàn dịch bệnh nhân, mạch, catheter cùng nhau. Đế cố định, cột chỉ nâng Y. Camera phòng không thay hình chiếu DSA.

## Hai C-arm, isocenter và ảnh

**Neuro/Home:** A nguồn dưới/sau đầu → detector trên/trước; B nguồn bên phải → detector bên trái. A primary 0°, B +90°. Góc DICOM +LAO/−RAO, +cranial/−caudal. Đây là một cấu hình giáo dục; ánh xạ console và giới hạn OEM chưa xác nhận.

**SID** đổi detector và độ phóng đại; **FOV** là cạnh vùng thu tại detector tính bằng cm. **Collimation** cắt khẩu độ. **Zoom số** chỉ thay hiển thị. Park B retract → neutral → lùi về phía đầu 2,15 m; Access thêm retract A. B đang đỗ không được phát tia; chọn chỉ A nếu cần.

**Xem trước hình học:** hai phép chiếu dùng cùng mạng 3D và snapshot tư thế, cập nhật khi máy/bàn chuyển động, không phát tia/tăng bộ đếm.

**Thu ảnh/LIH:** lưu raster 448×448 và thông số ở lần thu cho từng plane được chọn. Chuyển bàn/xoay máy không cập nhật ảnh lưu. Giữ Space để fluoro; thả để ngắt. Nút fluoro bật/tắt có tự ngắt 8 giây. Không thu khi đang chuyển động, E-STOP hoặc B rời tâm mà vẫn chọn B. Điểm giả lập không phải mGy/KAP.

**Bơm + DSA** thu mask rồi phát chuỗi có thuốc và trừ pixel tổng hợp. Roadmap 2D giữ raster thu, mất đăng ký khi đổi hình học. **Overlay 3D hiện thời** là lớp nét đứt riêng; tắt khi kiểm LIH bất biến. Zoom/đảo xám là hậu xử lý được phép thay hiển thị ảnh lưu.

Thuốc chỉ minh họa mạch não/cổ theo thứ tự nhánh, chưa bơm chọn lọc/huyết động. Ca tắc M1 trái không làm sáng M2/M3/M4 xa; chưa có tuần hoàn bàng hệ. Phát lại chỉ xem mô hình thời gian, không phải cine archive.

## Mạng mạch và catheter

Tab **Mạng động mạch 3D** có toàn mạng và focus não, cổ, cung chủ, từng tay, chậu–đùi; camera trước/nghiêng/từ đầu; bật/tắt vùng, mờ mô, cô lập, tìm mạch và phóng bán kính 1–2× chỉ trong 3D.

126 đoạn, 147 nút, 150 cạnh graph. Cung chủ ba nhánh; chủ–chậu–đùi hai bên; dưới đòn–nách–cánh tay–quay/trụ; cảnh chung/ngoài/trong; ICA C1–C7; VA V1–V4; ACA A1–A5, MCA M1–M4, PCA P1–P4 và vòng Willis. M2 là đoạn đảo, M3 là đoạn nắp. Mốc sọ/não/cột sống/xương đòn/sườn I/khung chậu/chi là giản lược.

Mục **Catheter & ca mô phỏng** chọn đùi/quay trái/phải và 10 đích (M1, ICA tận, ACA A2, V4 hai bên, thân nền, ACom): 40 tuyến liên tục. Tiến/lùi theo chiều dài centerline. Chỉ minh họa topology, chưa có lực, ma sát, độ cứng hoặc chỉ định luồn dụng cụ.

Chọn mạch ngoài FOV không tự kéo bàn; monitor báo **NGOÀI TRƯỜNG**. Lệnh **Đưa mạch chọn vào tâm** vẫn bị giới hạn hành trình/collision. Đưa đùi vào isocenter neuro có thể bị từ chối đúng thiết kế.

Đọc ANATOMY_REFERENCE.md và VESSEL_CONNECTIVITY_REPORT.md để xem nguồn, schema, giả định và đầu tận cắt chủ ý. Chưa đủ nhánh tạng, khoeo/cẳng chân, cung gan tay, mọi nhánh xuyên/vỏ hoặc dữ liệu cá thể.

## Phát triển và kiểm thử

Node.js 20+; Python 3 cho đóng gói; không cần npm install.

```bash
npm test
npm run build
node scripts/anatomy-report.mjs
npm run checkpoint
# Sau khi có bằng chứng browser đúng buildId:
npm run package
```

Mở `?selftest=1&fallback=1` trên local hoặc HTML tự chứa để chạy browser regression. JSON có buildId, pass/fail, trước/giữa/sau pointerup và pixel hashes. Khi RAF bị giới hạn ở môi trường nền, có thể mất khoảng một phút. Bấm bảng kết quả để đóng.

Trang `responsive-matrix.html` trong dist cho kiểm 16 bố cục (desktop/tablet ngang, dọc/màn hình nhỏ × bốn workspace). Đây là kiểm CSS, chưa thay thế thử cảm ứng thật.

`?diagnostics=1` ghi các lượt kéo thật vào bảng **Bằng chứng tương tác (QA)**. Checkbox thử E-STOP chỉ có ở chế độ QA và gọi nút E-STOP thật ở input thứ ba; không bỏ qua guard. Không cần bật chế độ này khi học.

| Thành phần | Source |
|---|---|
| Toán học/cơ khí | app/geometry.js, carm.js, collision.js |
| Servo/interlock/UI handler | state.js, main.js |
| Dữ liệu mm, graph, catheter | vascular-data.js, anatomy.js; bản xuất data/vascular-network.json |
| Mesh, transform, cache | patient-scene.js, scene.js, renderer.js, fallback.js |
| Projection, acquisition, LIH | imaging.js |
| UI/bảy bài tập | index.html, styles.css, main.js, lessons.js |
| Bằng chứng | tests/, selftest.js, interaction-evidence.js, qa/, TEST_REPORT.md |
| Tiếp tục | MASTER_PROMPT_v0.4.md, PROJECT_CHECKPOINT.md, CHECKPOINT_STATE.json |

Test/build tự cập nhật checkpoint, kể cả test thất bại. Nội dung chặng/hạn chế nằm trong CHECKPOINT_STATE.json. Package kiểm kết quả Node, browser đúng version/buildId, dist khớp app, manifest và CRC/SHA ZIP. Xem TEST_REPORT.md cho kết quả và giới hạn.

Canvas2D đã kiểm thực tế; GPU WebGL2, file:// trên Mac, Safari/Firefox và cảm ứng chưa xác minh. Collision là mô hình thiết bị/bàn/đầu/thân người, chưa đủ mọi phụ kiện, chi hoặc tự va chạm CAD. Mục tiêu 30 FPS toàn ứng dụng chưa được chứng minh trên CPU kiểm thử.
