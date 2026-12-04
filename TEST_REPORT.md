# TEST_REPORT — DSA BIPLANE NEURO LAB v0.4

Chốt báo cáo ngày 05/11/2026. Kết quả chức năng chạy ngày 31/10/2026 được đối chiếu đúng buildId, không chạy lại hay đổi timestamp khi source không thay đổi; tiếp tục source v0.3. Không dùng số liệu v0.3 làm kết quả v0.4.

## Danh tính và môi trường

- Source không có Git repository/commit; dùng buildId SHA-256 để xác định mã đã kiểm.
- Package **0.4.0**, buildId `7bec5272fdb914e87a8c2bc66af7255554889834e91ffc560387fcbe5d4a2857`. Cả hai báo cáo browser và native-final cùng buildId.
- Node v24.22.1 / Linux. Chrome 155 Linux, viewport 1363×936, **Canvas2D**. Môi trường không cấp WebGL2 context; bản mặc định đã tự chuyển renderer dự phòng.
- HTML kiểm qua HTTP tại preview của bản build. Chưa thử trực tiếp file://, macOS, Safari/Firefox hoặc cảm ứng thật. Không đánh dấu các môi trường chưa thử là pass.
- Node mới nhất: `2026-10-31T13:55:11.289Z` UTC; module: `2026-10-31T13:44:55.598Z`; HTML: `2026-10-31T13:44:15.602Z`. Các lần baseline trước sửa giữ riêng, không tính gộp.

## Kết quả tự động

**Node: 86/86 đạt; 0 fail, 0 skipped, 0 cancelled.** Log `qa/final-node.log` và `test-output.txt`.

| Bộ Node | Số test | Phạm vi |
|---|---:|---|
| geometry | 18 | frame tia X, projection, trục, isocenter, giới hạn, nhãn hướng |
| carm | 13 | cung cứng, đế/ray, SID, bàn, collision, tabletop/đầu bệnh nhân, Park/Home |
| state | 19 | nội suy, E-STOP, exposure, LIH metadata, preset, center, reset |
| imaging_anatomy | 8 | mạng, catheter, hình học ảnh và ca mô phỏng |
| lessons | 7 | điều kiện đạt/chưa đạt bảy bài học |
| live | 7 | target mới nhất, đổi chiều, collision/rút lui, hủy, interlock |
| vascular | 14 | mm, shared nodes, 40 tuyến, phân đoạn, bounds, taper/mesh, mốc bẹn |

| Bản browser | Đạt | Fail | Skipped | Renderer | Median 12 lần gọi render | Min–max |
|---|---:|---:|---:|---|---:|---:|
| Module local | 28/28 | 0 | 0 | Canvas2D | 20 ms | 14–72.4 ms |
| HTML tự chứa | 28/28 | 0 | 0 | Canvas2D | 20.8 ms | 14–77.1 ms |

Hai lần chạy cùng **28 ca** gồm 9 slider chuyển động: góc chính/phụ và SID của A/B, bàn X/Y/Z. Mỗi ca ghi trước input, nhiều frame với pointer còn giữ, sau pointerup; kiểm pose **và raster 3D/monitor**. Đây là PointerEvent/input do test tạo qua handler UI thật, không giả nhận là phần cứng. Native input được kiểm riêng bên dưới.

Cú pháp: 28 file JS/MJS + `bash -n RUN_ON_MAC.command` = **29/29**. Dự án JavaScript, không có TypeScript để chạy typecheck. Build thành công; app/ và dist/ khớp từng byte. HTML 153.168 byte, CSS/JS nhúng, không script module hoặc asset src/href bên ngoài (`qa/assets-final.json`). Không cần npm install.

## Kéo chuột thật và bằng chứng pixel

`qa/native-final.json` được ghi bởi UI diagnostic trên HTML cuối. Input/pointer có `isTrusted=true`. Có 5 lượt kéo có frame (A live, A E-STOP, bàn LIH, A đến collision, A rút lui); 2 click để đưa slider vào vùng nhìn thấy có 0 frame, **không tính là drag test**. Recorder đọc pixel canvas đã render và tư thế nguồn/detector/trục tia; không chỉ đọc giá trị range.

| Plane A | Trước kéo | Giữa kéo, chưa pointerup | Sau thao tác |
|---|---|---|---|
| Góc thực A | 0° | 14.77725° | Bám đến 20° sau release |
| Góc B | 90° | 90° | 90° |
| Hash cảnh 3D | `9019ab77` | `5babef25` | Lưu releasePixels/afterRelease trong JSON |
| Hash monitor A | `5a566de2` | `ccddd486` | Tiếp tục đổi theo actualPose |
| Hash monitor B | `7bf8602d` | `7bf8602d` | Giữ nguyên |

**8 frame** được render trước pointerup của lượt A; beam/source/detector A đổi cùng actualPose. Ảnh `qa/live-before-final.jpg`, `qa/live-after-final.jpg` là trước/sau gesture; bằng chứng giữa gesture nằm trong pixel hashes và timestamps, không giả gọi ảnh sau release là ảnh giữa kéo.

- **E-STOP giữa drag:** checkbox QA đã được bật chủ động; ở input thứ ba nó gọi nút E-STOP thật. Dừng A ở **1,57725348°**, hủy desiredPose, khóa slider, ảnh A/B không đổi từ frame dừng tới release. Đây là native drag + trigger E-STOP tự động, không phải hai thao tác chuột phần cứng đồng thời. Reset khi khóa bị chặn; mở khóa giữ góc 2° hiển thị, không chạy lại target. Test browser còn gửi ba input mới khi khóa để kiểm guard, cùng pixel/pose bất biến.
- **LIH:** sau thu A+B, kéo Y bàn; 7 frame trước release, Y thực lên **48,4 mm**, hash cảnh đổi `9019ab77` → `49d78d43`. A giữ `aabddf96`, B giữ `43730815` trong mọi frame. Ảnh chỉ đổi khi acquisition hợp lệ.
- **Collision A/B:** target A=65°, controller đi các bước an toàn rồi dừng **43,37725348°**, báo Detector A ↔ Detector B, xóa target. Kéo ngược: A về **28,6° trước release**, hết cảnh báo; không tắt collision. Native JSON chứa cả afterRelease của lượt bị chặn.
- **Các trục khác:** `qa/native-live-controls.json` lưu 6 lượt native của chặng trước trên controller v0.4: A/B chính, SID A, bàn X/Y/Z; 8 frame trước release mỗi lượt. Không gán các log chặng trước cho buildId cuối. Cả 9 slider đã kiểm lại bằng suite browser trên build cuối.

Không hứa độ trễ bằng 0 hoặc 30 FPS. Trong native A cuối, input→render đo được khoảng 108–171 ms; một số frame bàn chịu RAF cloud bị throttling ~1,08 giây. Median render ở bảng chỉ đo hàm renderer, không phải FPS cả ứng dụng.

P50/P95 từ 36 frame của 9 ca kéo tự động, nội suy tuyến tính trên mẫu đã lưu (qa/performance-summary.json):

| Build | Input → paint p50 / p95 | Công việc mỗi frame p50 / p95 |
|---|---:|---:|
| browser-local.json | 967.15 / 985.7 ms | 43.4 / 62.92 ms |
| browser-offline.json | 955.5 / 995.8 ms | 53.95 / 78.75 ms |

 Việc ảnh đổi **trước release** đã chứng minh; hiệu năng trên Mac/GPU cần đo tiếp.

## Ma trận tích hợp

| Chức năng | Bằng chứng thực tế | Kết quả/phạm vi |
|---|---|---|
| Phòng 3D, hai C-arm | browser scene + preview.jpg; carm/geometry | Có hình, giữ cung/ray/đế, SID không biến bán kính cung |
| Lỗi sàn che cung A | browser floorOcclusion | 3/3 mẫu RGB trùng đối chứng bỏ sàn, delta 0; queue cũ sai crown tới 177 |
| Projection A/B | browser xoay từng plane, đổi bàn, center target | Ảnh độc lập; cả hai phản ánh cùng bệnh nhân; tâm mục tiêu trùng cả hai ảnh |
| Nhãn hướng/khung tọa độ | geometry phantom bất đối xứng; monitor | R/L theo bệnh nhân, frame determinant +1; camera không đổi phép chiếu |
| Điều khiển live | 9 authored gestures + native log | Pose, mesh và pixel đổi trước release; không xếp hàng target cũ |
| Bàn/bệnh nhân | vascular transform + pixel hai ảnh | Bệnh nhân/mạch/catheter cùng transform, không rescale graph |
| Collision | Node OBB/capsule/swept path, native detector pair | Chặn, trả slider về actual, cho rút lui; explicit test phân biệt bàn/đầu bệnh nhân |
| E-STOP/reset khóa | state/live, browser, native | Hủy chuyển động/phát tia; reset không mở khóa; không replay |
| LIH/thu riêng A | browser raw+display, native table | Giữ frame; thu A không ghi đè B hoặc tăng counter B |
| Mask/roadmap | browser raster subtraction + invalidation | Mask và roadmap lưu raster, mất đăng ký sau đổi geometry |
| Reset simulation | browser + nút native | Về pose ban đầu, xóa ảnh/mask/map; chịu E-STOP guard |
| Mạng/catheter | Node + data/vascular-network.json | 126 đoạn, 147 nút, 150 cạnh, 40/40 route, sai junction 0 mm |
| Camera giải phẫu | click thật trước/nghiêng/từ đầu | Đã rà toàn thân, cung, cổ, Willis, chậu–đùi và hai tay |

## Giải phẫu và lỗi đã sửa

Đối chiếu nguồn được ghi cụ thể ở ANATOMY_REFERENCE.md: OpenStax, Bouthillier C1–C7, Gibo MCA, Perlmutter/Rhoton ACA, atlas Neuroangio và các bài giải phẫu VA, nách, bẹn–đùi. Không dùng ảnh atlas làm texture hoặc nhận centerline là dữ liệu bệnh nhân.

- Khôi phục đúng source v0.3 rồi nối mạng 126 đoạn; giữ các chức năng cũ. Các tuyến đùi/quay qua các junction thực, không nối tắt bằng đường thẳng. Mỗi vị trí phân nhánh chung chính xác trong graph và sampled centerline.
- M2 là **đảo**, M3 là **nắp**; ICA C1–C7, VA V1–V4; bán kính/taper là giá trị tổng hợp. 4 ngõ vào × 10 đích = **40/40**; ACA A2 hai bên nằm trong tập đích, không chỉ ICA/MCA/BA.
- Camera “Nhìn từ đầu” trước đây ở phía chân: sửa yaw thành π, xác nhận UI và hình Willis từ đầu; ảnh `qa/willis-axial-final.jpg`.
- Mốc bẹn ban đầu lệch mức, sau đó cắt tâm mạch: sửa cùng mức junction chậu ngoài–CFA và **10 mm phía trước**. Khoảng cách tổng hợp; động mạch ở phía sau, có clearance bán kính hai phía. Node test hai bên, ảnh trước/nghiêng `qa/pelvis*-final.jpg`. Centerline và graph không bị tách/chèn liên kết giả.
- Sửa vòng tube/normal hướng ra ngoài, taper và cache cảnh bệnh nhân; kiểm mesh hữu hạn, ring liên tục. Điều này chưa thay thế kiểm GPU thật.
- Sửa vòng cập nhật idle dư thừa và tối ưu Canvas2D/collision cache; không bỏ interlock để đạt hiệu năng.
- Sửa header nhỏ bị tràn 6 px. CSS iframe 390/768 đã đo không tràn trang; nav có cuộn ngang riêng theo thiết kế.

Các ảnh toàn mạng/cung/cổ/tay và `qa/catheter-ui.json` là bằng chứng chặng v0.4 trước bản vá mốc bẹn cuối; patch cuối không đổi centerline. UI đã chọn đủ bốn ngõ vào tới M1 trái ở 100%; không tuyên bố đã thao tác tay đủ 40 tuyến. 40 tuyến được kiểm bằng Node/graph và xuất thành bảng VESSEL_CONNECTIVITY_REPORT.md. Không thấy đầu centerline hở ở các vùng đã rà từ nhiều hướng; chưa thẩm định mọi giao cắt/thành mạch bằng chuyên gia hoặc CTA.

## Bố cục, console và đóng gói

Kiểm bổ sung ngày 05/11/2026: **16/16 bố cục đạt**, 0 fail/skip (qa/responsive-matrix.json). Cùng buildId với bộ kiểm chức năng, không thay app/ sau các lần chạy đó.

| Khung CSS | Workspace đã kiểm | Kết quả |
|---|---|---|
| Desktop 1363×936 | lab, images, anatomy, training | 4/4 |
| Tablet ngang 1024×768 | lab, images, anatomy, training | 4/4 |
| Tablet dọc 768×1024 | lab, images, anatomy, training | 4/4 |
| Màn hình nhỏ 390×844 | lab, images, anatomy, training | 4/4 |

Mỗi ca bấm chuyển workspace qua handler ứng dụng trong iframe, đợi render, kiểm client/scroll width, kích thước canvas và màu pixel của cảnh + hai monitor; E-STOP nằm trong viewport và hit-test không bị lớp khác che. Cũng đã xem ảnh tablet ngang trực tiếp. Không tràn trang ngang; panel dài cuộn riêng, nav nhỏ có cuộn ngang theo thiết kế. Đây là kiểm CSS bằng Chrome desktop, **không phải kiểm cảm ứng thật**. Các phép đo 390/768 của chặng trước vẫn giữ ở qa/responsive-final.json.

Bổ sung qa/responsive-matrix.html và sao chép harness qua build; giữ nguyên CSS/app đã kiểm. Khi mở rộng script sinh checkpoint, phát hiện lỗi escape backtick, đã sửa và chạy node --check cùng npm run checkpoint thành công; lỗi này không thuộc runtime của ứng dụng.

`qa/console-final.json`: không có warn/error ứng dụng trong phần log thu được. Có 269 thông báo lỗi gửi metadata từ extension của môi trường, tách khỏi lỗi ứng dụng. Không giả coi lỗi extension là lỗi DSA hoặc hứa toàn bộ lịch sử console không lỗi.

Package chặn bằng chứng browser/native khác buildId, test fail/skip, dist khác source hoặc thiếu tài liệu. ZIP chứa README, TEST_REPORT, ANATOMY_REFERENCE, VESSEL_CONNECTIVITY_REPORT, checkpoint, source, build, HTML và bằng chứng QA; không cần dependency bên ngoài. Script kiểm CRC và SHA-256 từng mục theo MANIFEST.sha256. Chỉ checkpoint có zipReady=true sau chặng đóng gói thành công mới được dùng để bàn giao.

## Chưa hoàn thành / chưa xác nhận

- WebGL2 GPU và pixel parity WebGL/Canvas2D; file://, MacBook/Safari, Firefox/iPad/touch. Có hướng dẫn localhost bằng Python hoặc Node và RUN_ON_MAC.command.
- Động học/giới hạn/kích thước OEM Siemens, mọi phụ kiện/chi và tự va chạm CAD. Collision là OBB/capsule lấy mẫu có margin; chưa bảo đảm không false positive/negative.
- Giải phẫu cá thể hoặc thẩm định chuyên gia; nhánh tạng, cung gan tay hoàn chỉnh, khoeo/cẳng chân và toàn bộ mạch xuyên/vỏ chưa có. Mesh nhánh là ống chồng, chưa union lòng mạch watertight.
- Catheter chưa có lực, ma sát, độ cứng, guidewire hoặc thủ thuật; DSA/thuốc tổng hợp chưa huyết động hoặc bơm chọn lọc. Chưa DICOM/DynaCT, coil/stent hay triển khai tình huống lâm sàng đầy đủ.
- 30 FPS toàn ứng dụng chưa được chứng minh. Mô phỏng giáo dục; các test này không chứng nhận dùng để điều trị hoặc vận hành máy thật.
