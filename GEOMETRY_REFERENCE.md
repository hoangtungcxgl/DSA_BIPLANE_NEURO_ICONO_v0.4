# GEOMETRY_REFERENCE — v0.4

Nguồn cơ khí được đối chiếu ở v0.3 ngày 30/10/2026; phần live/data cập nhật 31/10/2026. Phạm vi **bố trí và hình học giáo dục**, chưa xác nhận kích thước/động học OEM.

## Nguồn và mức xác nhận

| Hạng mục | Nguồn / phiên bản | Sử dụng |
|---|---|---|
| A floor, B top/lateral; tube và detector riêng | [Siemens Academy — System introduction](https://academy.siemens-healthineers.com/_/en-us/artis-icono-biplane-system-introduction/), 25/03/2022 | Đã đối chiếu topology; không thay IFU. |
| Chuyển động dọc; A transverse cần B parking | [Pilot control module](https://academy.siemens-healthineers.com/_/en-us/artis-icono-biplane-move-c-arms-using-the-pilot-control-module-usa/), 25/03/2022 | Điều kiện dành cho **giá A**. v0.3 không có transverse stand A; không khóa dịch ngang mặt bàn bằng điều kiện này. |
| Layout nhìn trên/ngang, ray trần | [Basic Planning Information, 693145](https://content.doclib.siemens-healthineers.com/rest/v1/view?document-id=693145), 30/01/2026, p3/p5–6 | Đã mở PDF và xem hình. Tài liệu chung icono/icono.vision chỉ dùng layout, không nhập tính năng riêng vision. Không đo pixel bản vẽ “not to scale”. |
| Chiều cao phòng 2.905 m | Cùng tài liệu, p5–6 | Giá trị khuyến nghị được ghi; isocenter cao 1.12 m là giả định riêng. |
| Bản vẽ 19075 | [Site Planning](https://www.siemens-healthineers.com/en-us/equipment-services/implementation-and-site-planning/angio), Artis Icono Biplane | Xác minh được liên kết 19075.pdf; Autodesk không tải nội dung qua công cụ tra cứu. Không coi đã xem CAD/đo kích thước. |
| Detector lateral ở hai phía | [Neuro brochure](https://cdn0.scrvt.com/39b415fb07de4d9656c7b516d8e2d907/915078c27934a3ec/5635da2e1e06/siemens-healthineers_br_artis-icono-breakthrough-neuro-interventions-8177.pdf), ©2019, p15 | Chỉ tham chiếu khả năng đổi phía; v0.3 có preset source R/detector L, chưa swivel đổi phía. Không lấy option/tốc độ 2019 làm cấu hình hiện hành. |
| Góc, SID/SOD | [DICOM PS3.3 C.8.7.5](https://dicom.nema.org/medical/Dicom/current/output/chtml/part03/sect_C.8.7.5.html), bản truy xuất 2026d | +primary LAO, +secondary cranial; magnification SID/SOD. Chưa xác minh ánh xạ console Siemens. |

## Tọa độ

RAS bệnh nhân **mm**, world **m** (hệ thuận tay phải): `[−R/1000,A/1000,−S/1000]`. World +X trái bệnh nhân, +Y trước/lên, +Z chân (−Z đầu). Đây là quy ước biểu diễn, không phải hệ tọa độ lắp đặt OEM.

A/B làm việc cùng isocenter `(0,0,0)`. B parking có tâm `(0,0,bParkZ)` và bị khóa phát tia. Willis tổng hợp tại origin; tâm hình đầu `(0,0.005,−0.018)` m. M1 không mặc định tại isocenter: phải dịch bàn.

v0.4 thay dữ liệu mạch cũ bằng `vascular-data.js` với control points và bán kính mm tường minh. Bỏ hệ số 85; đổi RAS → world đúng một lần. Xem ANATOMY_REFERENCE.md; không phải số đo bệnh nhân.

## Góc, frame và phép chiếu

Với primary p và secondary c (radian):

```text
beam = [+sin(p)cos(c), cos(p)cos(c), −sin(c)]
up = [−sin(p)sin(c), −cos(p)sin(c), −cos(c)]
right = normalize(up × beam)
source = isocenter − SOD × beam
detector = isocenter + (SID − SOD) × beam
```

Mesh dùng `[right,up,beam]`, determinant +1. Mặt thu hướng `−beam`. Ảnh dùng `displayRight=right`, `displayUp=up` (không lật gương giữa 3D và 2D).

```text
depth = dot(point−source,beam)
hit = source + (point−source) × SID/depth
image x = dot(hit−detector,displayRight)
image y = dot(hit−detector,displayUp)
```

PA: R trái/L phải ảnh; lateral R→L: A trái/P phải; S trên/I dưới. Oblique có nhãn phối hợp. Test dùng điểm bất đối xứng. Góc hai trục là `acos(dot(beamA,beamB))`, không luôn 90°.

## Tham số giả định — không phải thông số hãng

| Tham số | A | B |
|---|---:|---:|
| SOD | 0.75 m | 0.80 m |
| SID mặc định | 1.20 m | 1.25 m |
| SID cho phép | 1.12–1.45 m | 1.16–1.50 m |
| Source Neuro | (0,−0.75,0) m | (−0.80,0,0) m |
| Detector Neuro | (0,+0.45,0) m | (+0.45,0,0) m |
| Bán kính cung | 0.94 m | 1.12 m |
| Primary | −65…+65° | +55…+125° |
| Secondary | −28…+28° | −25…+25° |
| FOV vuông tại detector | 20–32 cm | 20–32 cm |

Vỏ/focal point và mặt thu là các vị trí riêng. SID trượt detector dọc beam, không đổi source hoặc bán kính cung. Zoom số không đổi máy/FOV/raster lưu.

## Cơ cấu và đường đi

A: neo sàn → shoulder cố định → hai link cứng 0.61 m/khớp lý tưởng → crown/cung hướng đầu → source + detector trượt. B: hai ray cố định → carriage dọc Z → shoulder → hai link cứng 0.42 m → cung lateral. Nghiệm link giữ độ dài nhưng không tái tạo motor/khớp OEM.

Bàn: base cố định → cột nâng Y → mặt bàn/headrest X/Y/Z → bệnh nhân/mạch. Không gán lại anchor theo crown.

Park B: retract detector → neutral lateral → Z=−2.15 m. Access thêm retract A. Home đưa về chung tâm và table origin. Các giai đoạn được kiểm tra trước; nội suy smoothstep. Tốc độ danh nghĩa mô phỏng: góc 22°/s; SID/bàn 0.14 m/s; carriage 0.65 m/s. Tốc độ tức thời thay đổi theo smoothstep; không dùng cho máy thật.

## Va chạm và E-STOP

OBB cho source/detector/table/body, sphere bảo thủ cho đầu, capsule cho từng ray cung/link/khớp/thanh trượt. SAT và khoảng cách capsule; quỹ đạo lấy mẫu tối đa 1°/6 mm, margin 4 mm ở kiểm tra liên quan. Không phải continuous collision detection hoặc mọi chi tiết CAD. Liên kết cùng cơ cấu được phép tiếp xúc. Không kiểm tra người vận hành, dây điện, phụ kiện phòng hoặc mọi tự va chạm trong cùng cơ cấu. Có thể false positive/negative ngoài phạm vi thử.

E-STOP hủy queue, dừng chiếu và chặn preset/center/reset/direct-set motion; không có public force bypass. State trả về được freeze. Camera và replay phần mềm không làm máy chuyển động.

## Ảnh

Raster LIH 448×448/plane cùng metadata. Mask không thuốc; subtraction cường độ tổng hợp có gain/clamp, không detector physics, scatter/noise hoặc logarithmic calibration. Roadmap là raster mạch của trạng thái thu, kiểm tra chữ ký hình học; overlay 3D là lớp riêng.

Sọ là ellipsoid rings chiếu 3D; thuốc theo thứ tự nhánh, không huyết động. Chưa có tái tạo 3D, DynaCT, DICOM hoặc đo mạch lâm sàng.

## Bổ sung renderer 31/10/2026

Scene chung có metadata lượt vẽ sàn/lưới. Canvas2D từ camera trên sàn dùng lượt nền riêng trước equipment để tránh lỗi độ sâu trung bình của một mặt sàn lớn. WebGL vẫn dùng cùng primitive và depth buffer. Toạ độ, SOD/SID, khớp và các phép chiếu không đổi vì bản vá này. Xếp lớp thiết bị trong Canvas2D vẫn là painter xấp xỉ, nhất là giao cắt và trong suốt.


## Live controller v0.4

Range input đặt desiredPose, RAF cập nhật actualPose bằng servo có giới hạn vận tốc/gia tốc; không xếp queue cho từng input. Giới hạn góc/SID/bàn giữ từ v0.3. Tốc độ tối đa servo 22°/s hoặc 0,14 m/s, gia tốc bằng tốc độ tối đa × 6/s; giá trị phục vụ giáo dục. Preset giữ đường staged smoothstep kiểm trước. Manual input thay preset từ actualPose, preset hợp lệ thay live.

Mỗi bước live đi qua validate và checkPath ≤1°/6 mm. Collision hủy target và dừng tại bước an toàn cuối. E-STOP hủy cả live/preset, khóa input, reset không bypass; mở khóa không phát lại target. Pointercancel/blur/hidden hủy live.

Cùng snapshot actual dùng cho mesh, nhãn, beam A/B và preview. Patient mesh cache ở local coordinates, offset bằng table; cache hình chiếu phụ thuộc chữ ký geometry và dữ liệu liên quan. Ảnh LIH là raster thu cũ. Canvas2D giữ floor → grid → equipment và pixel regression đối chứng. WebGL2 dùng tube ring và patient buffer riêng; đã kiểm mesh số học, chưa có GPU để kiểm render thực tế.
