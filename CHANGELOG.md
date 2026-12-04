# v0.4.0 — 31/10/2026

- Tiếp tục source v0.3; không thay framework hay cơ cấu A/B đã có.
- Live controller latest target, bounded velocity/acceleration, input qua UI trước pointerup; collision mỗi bước, E-STOP hủy live/preset, blur/cancel dừng.
- 126 đoạn mạch RAS/mm, 147 nodes/150 edges; 4 ngõ vào × 10 target = 40 tuyến. Bổ sung ACA A2 hai bên theo yêu cầu resume.
- Đầy đủ thân mạch bắt buộc và phân đoạn ICA C1–C7/VA V1–V4; sửa M2 đảo/M3 nắp; cập nhật tắc M1 cho M4.
- Mô hình toàn thân, focus/nhóm/cô lập/search; catheter đi centerline liên tục từ đùi/quay. FOV không tự kéo bàn, LIH vẫn giữ raster.
- Cache patient geometry/GPU, collision volumes, projection; Canvas2D giảm LOD mô ở xa nhưng giữ topology. Tube có rings và taper.
- Rà visual sửa camera “Nhìn từ đầu”, mốc bẹn, bổ sung mốc dưới cơ tròn lớn; sửa tràn header trên màn hẹp.
- Giữ floor→grid→equipment và negative-control pixel test cung A.
- Unit/browser/native evidence, source build fingerprint, checkpoint tự cập nhật, báo cáo giải phẫu/schema và package version động.

## Thay đổi có chủ đích so với v0.3

Dữ liệu mạch cũ dùng hệ số 85 được thay bằng mm tường minh. Các ID lesson/target cũ giữ nhưng nhãn phân đoạn được sửa; xem VESSEL_CONNECTIVITY_REPORT. Giá trị slider nay là đích khi đang kéo, label hiển thị giá trị thực; thả không còn là thời điểm bắt đầu chuyển động. Không giảm collision margin/giới hạn góc hay mở guard để test pass.

## Hạn chế còn lại

Chưa xác minh GPU WebGL2, file://, MacBook/iPad/touch; chưa đạt chứng minh ≥30 FPS toàn ứng dụng trong cloud CPU. Giải phẫu tổng hợp, cơ khí tham số, collision xấp xỉ, thuốc không chọn lọc và catheter không vật lý. Không có đăng ký CTA hay chứng nhận OEM.

---

## Lịch sử trước v0.4

# Tiếp nối ổn định 31/10/2026 — v0.3

- Vá floor/grid Canvas2D che nhầm cung A ở góc xa; giữ geometry chung với WebGL.
- Pixel test đối chứng trên cùng equipment; đối chứng âm tái hiện queue cũ, log RGB từng điểm.
- Rollback thanh trượt góc/bàn khi collision từ chối, thêm browser regression focused control.
- Giữ 65 Node tests, hoàn thiện 16 browser tests, báo cáo/ảnh mới/checkpoint và packaging có kiểm toàn vẹn.

# CHANGELOG

## 0.3.0 — 30/10/2026

- Góc DICOM +LAO/+cranial; tách frame mesh và flip ảnh.
- Neo A cố định, cung mở về bàn; B ray/carriage riêng; cung cứng, detector trượt theo SID.
- Tách đế/cột/mặt bàn, target theo bệnh nhân, isocenter cố định.
- Bộ điều phối/nội suy/kiểm tra quỹ đạo và cặp va chạm; E-STOP chặn motion/exposure route.
- Neuro/Access/Park B có vị trí và đường đi khác nhau.
- Raster LIH bất biến; mask và subtraction thật ở mức raster tổng hợp; roadmap 2D và live overlay riêng.
- Thu plane thống nhất buffer/counter; camera không đổi ảnh chiếu.
- Mạch làm mượt/nối liên tục; tắc M1 chặn thuốc M2/M3; catheter theo chiều dài, giữ endpoint.
- UI Việt, camera đa góc, phóng monitor, panel gọn, 7 bài tập.
- HTML classic-script tự chứa, không CDN/nested data-URL imports.
- Checkpoint tự ghi sau test/build; phát lại xem trước không tăng phát tia.

Giới hạn: mô phỏng tổng hợp, không CAD/IFU, DICOM, physics catheter hoặc reconstruction/DynaCT.
