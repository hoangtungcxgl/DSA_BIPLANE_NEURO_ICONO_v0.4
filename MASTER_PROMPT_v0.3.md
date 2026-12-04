# PROMPT NÂNG CẤP MÔ PHỎNG DSA NÃO HAI BÌNH DIỆN — ICONO v0.3

Soạn ngày 30/10/2026, dựa trên mã nguồn trong `DSA_BIPLANE_3D_ICONO_v0.2(2).zip`, ảnh preview đi kèm và tài liệu chính thức ở cuối prompt.

**Cách dùng:** đính kèm file ZIP gốc trong cuộc trò chuyện có khả năng đọc, sửa và xuất file; sao chép toàn bộ phần “Prompt” bên dưới. Có thể đính kèm trực tiếp file Markdown này cùng ZIP và yêu cầu thực hiện nội dung prompt.

## Prompt

Bạn là kỹ sư phần mềm mô phỏng 3D, kỹ sư hình học hệ thống X-quang can thiệp và chuyên gia giáo dục giải phẫu mạch não. Hãy trực tiếp nâng cấp dự án đính kèm thành **DSA BIPLANE NEURO LAB v0.3**, giao diện tiếng Việt, ưu tiên học vị trí thiết bị và quan hệ hình chiếu cho bác sĩ can thiệp thần kinh.

**Ưu tiên cao nhất: sửa bố trí, cơ cấu chuyển động và hình học hai bình diện theo cấu hình Siemens ARTIS icono biplane dành cho chụp não.** Sau đó hoàn thiện điều khiển, ảnh chiếu và chất lượng hiển thị. Hãy tạo phần mềm chạy được và kiểm tra kết quả, không dừng ở kế hoạch hoặc mã minh họa.

### 1. Đọc dự án và xác định đúng phần cần sửa

Giải nén, đọc `README.md`, `package.json`, `TEST_REPORT.md`, `app/`, `tests/`, `scripts/build.mjs` và xem `preview.png`. Dự án hiện sử dụng **WebGL2 trực tiếp + JavaScript ES Modules + Canvas2D fallback**, chưa sử dụng React/Three.js. `app/` là mã nguồn; `dist/` và HTML offline là sản phẩm build, phải được tạo lại sau khi sửa.

Giữ lại tính năng đang hoạt động: hai monitor, điều khiển A/B độc lập, dịch bàn, chọn mạch, catheter, contrast, fluoro, roadmap, ca học tập và bản offline. Có thể tái cấu trúc hoặc dùng Three.js khi có lợi rõ ràng, nhưng phải bảo đảm bản bàn giao chạy được, có đủ dependency cục bộ và giữ khả năng offline.

Tái kiểm tra các phát hiện từ bản v0.2 dưới đây; sửa nguyên nhân và bổ sung kiểm thử hành vi phù hợp:

| Vị trí | Phát hiện cần xử lý |
|---|---|
| `app/geometry.js:getGeometry` | Nguồn–isocenter = 1.55, isocenter–detector = 0.48, SID = 2.03 trong hệ world được khai báo là mét; đây là các giá trị hard-code chưa được xác thực theo hãng. |
| `app/geometry.js:rasToWorld` | Dữ liệu giải phẫu tổng hợp bị nhân hệ số 0.13; cần phân biệt đơn vị dữ liệu gốc, đơn vị world và kích thước minh họa. |
| `app/carm.js:getCArmAssembly` | Dùng `g.right` của mặt phẳng ảnh làm hướng lồi của cả hai cung. Ở góc mặc định, hai cung đều có Z = 0. Cần dựng riêng cấu trúc A tại đầu bàn và B lateral theo cấu hình tham chiếu. |
| `app/carm.js` | `pedestal` và `overhead` lấy X/Z từ `crown`, làm vị trí đế hoặc xe treo đổi theo góc; đây chưa phải mô hình động học các khớp của máy. |
| `app/renderer.js` và `app/fallback.js` | Cả chân đế bàn cũng nhận phép tịnh tiến `s.table`; cần tách đế cố định, cột nâng và mặt bàn trượt. |
| `app/geometry.js` và `app/renderer.js` | Cơ sở `[right, up, beam]` của A ở PA có định thức −1 nhưng được dùng cho mesh. Tách biến đổi lật ảnh khỏi hệ trục vật thể để tránh lỗi winding/culling khi render WebGL. |
| `app/main.js`, nút `btn-park` | “Park cả hai” chỉ đặt góc về 0; chưa đưa thiết bị tới vị trí đỗ. |
| `app/state.js` và preset trong `app/main.js` | E-STOP chặn `changeAngle()` nhưng preset/center/home gọi trực tiếp `store.set()`, có thể thay đổi hình học khi đang khóa. |
| `app/imaging.js` | `imageHold` chưa giữ bộ đệm ảnh chụp; ảnh vẫn được dựng lại theo trạng thái hiện tại. Roadmap hiện là tái chiếu mạch 3D tổng hợp, cần phân biệt với roadmap 2D đã thu nhận. |

Bộ kiểm thử hiện có đã được chạy và đạt 28/28. Điều đó chưa xác nhận độ chính xác cơ khí hoặc quy ước hãng. Không giữ một kỳ vọng kiểm thử cũ nếu nó đang củng cố hành vi sai.

### 2. Sử dụng nguồn tham chiếu có thể kiểm chứng

Ưu tiên tài liệu chính thức Siemens: **ARTIS icono biplane System introduction**, **Move the C-arms using the Pilot control module**, **Basic Planning Information** và bản vẽ **19075**. Xem cả hình nhìn trên và hình nhìn bên, không chỉ đọc mô tả chữ. Dùng DICOM PS3.3 C.8.7.5 làm tham chiếu quy ước góc hình học; đối chiếu riêng với cách máy Siemens hiển thị góc.

Lập bảng ngắn: thông số/cấu trúc, nguồn, phiên bản hoặc ngày tài liệu, đã xác minh hay giả định. Không đo kích thước bằng pixel trên bản vẽ ghi “not to scale”. Không trộn cấu hình ARTIS icono, ARTIS icono.vision và phiên bản tùy chọn mà không giải thích.

Nếu thiếu CAD/IFU hoặc kích thước cơ khí, dùng mô hình có tham số và ghi rõ phần ước lệ. Mục tiêu là bố trí và hình học giáo dục nhất quán; chỉ gọi là “đúng kích thước/động học OEM” khi có dữ liệu đủ để kiểm chứng.

### 3. Đặt đúng hai cặp nguồn tia–detector

“Hai đầu đèn” trong yêu cầu này là **hai cụm phát tia X của hai bình diện**. Mỗi bình diện có một nguồn và một detector riêng, tổng cộng bốn bộ phận cần nhận diện rõ. Không nhầm detector với đầu phát hoặc đèn chiếu sáng phòng.

Chọn preset mặc định **Neuro biplane – bệnh nhân nằm ngửa, đầu ở đầu bàn**, cùng một mục tiêu mạch não được đưa tới isocenter:

| Bộ phận | Bố trí mặc định cần thể hiện |
|---|---|
| Plane A — frontal, giá đỡ sàn | Nguồn X-quang ở phía sau/dưới vùng đầu và bàn đỡ đầu; detector ở phía trước/trên đầu. Theo hướng truyền tia, đây là P→A ở tư thế này. |
| Cung A | Dựng theo cấu hình từ đầu bàn trong tài liệu tham chiếu: phần cong và giá đỡ bố trí về phía đầu bệnh nhân, cung mở về phía bàn. Không lấy trục ngang màn hình làm hướng cung một cách máy móc. |
| Plane B — lateral, giá treo trần | Nguồn và detector ở hai bên đối diện của đầu, trục tia đi ngang qua cùng mục tiêu. Giữ nguồn bên phải–detector bên trái làm một preset được khai báo rõ, hoặc chọn phía phù hợp với cấu hình Siemens đã kiểm chứng. |
| Cung B | Có hệ ray trần, xe trượt, khớp/giá treo và cung lateral riêng; không phải bản sao của cung A chỉ xoay vật thể cho đẹp. |
| Isocenter | Phân biệt tâm cơ khí với tâm đầu và mục tiêu giải phẫu, ví dụ vòng Willis. Đưa mục tiêu tới tâm bằng dịch bàn hợp lệ. |

Ở preset thẳng–nghiêng chuẩn, hai trục tia giao tại isocenter và vuông góc. Khi đổi góc độc lập, hiển thị góc thực giữa hai trục; không ép mọi tư thế oblique luôn bằng 90°.

Siemens có cấu hình lateral đưa detector sang hai bên. Không coi một phía là chuẩn duy nhất cho mọi phòng. Nhãn B phải ghi rõ **tia phải→trái hoặc trái→phải** và phía detector; không suy tên “right lateral” chỉ từ phía đặt nguồn.

Thêm nhãn **Nguồn A, Detector A, Nguồn B, Detector B, Isocenter**, màu nhận diện ổn định. Cho phép bật tia trung tâm và hình chóp chùm tia từ nguồn tới vùng detector đang dùng; đây là minh họa hình học, không phải bản đồ liều.

### 4. Chuẩn hóa tọa độ, góc và phép chiếu

Giữ hoặc chuyển đổi có kiểm soát quy ước bệnh nhân RAS: +R phải, +A trước, +S đầu. Nếu dùng world hiện tại, +X phải, +Y trước/lên khi nằm ngửa, +Z chân. Khai báo đơn vị rõ và chuyển đổi dữ liệu giải phẫu đúng một lần.

Dùng một nguồn trạng thái hình học cho mesh 3D, ảnh 2D, nhãn, tính va chạm và preset. Tách ba lớp: tọa độ bệnh nhân, tư thế thiết bị, cách hiển thị ảnh. Xoay camera quan sát chỉ thay đổi góc nhìn phòng.

Với góc nội bộ theo DICOM: primary dương LAO, âm RAO; secondary dương cranial, âm caudal. UI có thể hiển thị chữ hướng và độ lớn thay cho dấu, nhưng phải có phép ánh xạ rõ. Không giữ quy tắc cũ “RAO dương = nguồn đi sang phải” rồi coi đó là quy ước hãng. Nếu chọn quy ước Siemens khác cho UI, viết hàm chuyển đổi và kiểm tra bằng các tư thế tham chiếu.

Mỗi plane phải có source, detector center, isocenter, beam, hệ trục detector, SID và khoảng cách nguồn–isocenter riêng. Kiểm tra nguồn, isocenter, tâm detector thẳng hàng; mặt detector vuông góc tia trung tâm; mặt thu hướng về nguồn. Phép lật/rotate màn hình phải xử lý sau phép chiếu, không dùng để phản chiếu mesh cơ khí.

Khi mô hình coi nguồn–isocenter cố định, thay đổi SID phải làm detector di chuyển dọc tia và thay đổi độ phóng đại tương ứng. Tách SID, FOV vật lý, collimation và zoom số. Nếu FOV tính ở mặt detector hay tại isocenter, phải ghi rõ. Không tạo hai monitor bằng cách xoay cùng một ảnh 2D.

### 5. Sửa cơ cấu chuyển động và kiểm tra va chạm

Dựng cây khớp hoặc các phép biến đổi cha–con rõ ràng: neo sàn cố định → các khớp đỡ A → cung A → nguồn và detector; ray trần cố định → xe trượt đúng ray → khớp treo B → cung B → nguồn và detector.

Không gán lại vị trí chân đế sàn theo `crown`. Xe treo chỉ di chuyển theo các bậc tự do được mô hình hóa. Tách mặt bàn trượt, cột nâng và đế bàn; khi dịch mặt bàn, bệnh nhân và mạch đi theo, đế không trượt trên sàn.

Trong thao tác xoay quanh tâm và dịch bàn, isocenter thiết bị giữ nguyên; nếu thêm chuyển động tịnh tiến giá máy, phải mô hình hóa riêng thay đổi isocenter và sự phối hợp A/B.

Các bộ phận cứng không co giãn để nối nguồn–detector. Điều chỉnh SID dùng cơ cấu trượt phù hợp. Chuyển động có nội suy theo thời gian, không nhảy xuyên qua đầu bệnh nhân khi bấm preset. Không đảo nguồn từ dưới lên trên chỉ để đổi chữ PA/AP.

Phân biệt **Home/Neuro**, **Access** và **Park B**. Park phải đưa B ra khỏi vùng thao tác theo quỹ đạo được kiểm tra. Nếu mô phỏng dịch ngang giá A theo tài liệu Pilot control module đã nêu, áp dụng điều kiện B ở parking position. Không khóa dịch ngang mặt bàn do nhầm hai thao tác.

Dùng thể tích bao phù hợp cho đầu bệnh nhân, mặt bàn, detector, vỏ nguồn, cung và giá đỡ; kiểm tra cả đường di chuyển của preset. Báo rõ hai phần nào va chạm. E-STOP phải đi qua bộ điều phối lệnh chung và khóa tất cả đường điều khiển chuyển động/phát tia, gồm slider, preset, home, park và center. Vẫn cho phép xoay camera để quan sát.

### 6. Nâng cấp trải nghiệm học tập theo thứ tự ưu tiên

**P0 — hoàn thành trước:** bố trí hai bình diện, tỉ lệ không gian, nhãn và góc, hai ảnh chiếu từ một mô hình 3D, cơ cấu bàn/đế, va chạm, E-STOP, Home/Access/Park.

**P1 — hoàn thiện phiên bản bàn giao:**

- Camera nhanh: nhìn từ chân bàn, từ đầu bàn, nhìn ngang, từ trên xuống, cận nguồn A/B và cận isocenter; không cắt mất bốn bộ phận ở góc nhìn tổng quan.
- Điều khiển tách riêng A/B; SID, góc, FOV được cập nhật nhất quán. Có chế độ đồng bộ được định nghĩa rõ, không ngầm buộc hai góc giống nhau.
- Hai monitor hiển thị cùng đối tượng mạch, catheter và thời điểm contrast; có dấu định hướng và góc đúng. Thu/phát tia A, B hoặc cả hai phải khớp trạng thái và bộ đếm.
- Last-image hold lưu ảnh thật của lần thu nhận mô phỏng gần nhất; dịch bàn sau khi ngừng chiếu không làm ảnh lưu tự cập nhật. Chế độ xem trước hình học liên tục phải được gọi tên riêng.
- Tách roadmap 2D đã lưu với overlay 3D tái chiếu. Với roadmap 2D, kiểm tra biến đổi hình học/đăng ký và cảnh báo hoặc yêu cầu thu lại; không mô tả việc tái chiếu cây mạch 3D là roadmap 2D thông thường.
- Nếu gọi là DSA subtraction, có bước mask và phép trừ ảnh tổng hợp. Nếu chỉ ẩn xương, ghi đúng mức mô phỏng.
- Giải phẫu mạch giữ ở mức tổng hợp nhưng cải thiện tính liên tục, đường cong và tỉ lệ; liên kết chọn một mạch giữa 3D và hai monitor. Nhận diện ICA, ACA, MCA, PCA, ACom, PCom và hệ sống–nền. Nếu có ca tắc M1, các nhánh phía xa không được tự đổ thuốc như bình thường trừ khi mô hình có đường bàng hệ được giải thích.
- Bài tập ngắn: nhận diện nguồn/detector; đưa mục tiêu vào tâm; dự đoán ảnh khi dịch bàn; phân biệt LAO/RAO và cranial/caudal; thu hai bình diện; park B; nhận biết roadmap mất đăng ký. Chấm theo hành vi và giải thích lỗi.

**P2 — chỉ thêm sau khi P0/P1 ổn định:** chuyển động rotational angiography và hiển thị mạch 3D. Nếu chỉ quay quanh cây mạch có sẵn, gọi là minh họa quy trình; không tuyên bố đã tái tạo 3D từ ảnh chiếu hoặc tái tạo DynaCT.

### 7. Giao diện, hiệu năng và vận hành

Giữ giao diện tiếng Việt gọn, vùng 3D đủ lớn, hai monitor dễ phóng to và panel có thể thu gọn. Giảm nhãn chồng lấp, tăng tương phản, làm rõ hình dáng detector so với vỏ nguồn. Bố trí thiết bị phụ không che đầu bệnh nhân hoặc trục tia.

Ưu tiên desktop/MacBook; hỗ trợ thao tác cảm ứng và bố cục tablet. Tối ưu bằng tái sử dụng mesh/buffer và chỉ cập nhật cần thiết. Đo hiệu năng trong môi trường thực sự kiểm tra, không tự công bố FPS trên thiết bị chưa dùng.

Bản offline phải tự chứa mã và tài nguyên, không phụ thuộc CDN. Nếu mở bằng `file://` gặp giới hạn, cung cấp local server hoạt động và hướng dẫn ngắn. Kiểm tra riêng renderer WebGL và fallback; báo rõ chế độ đang chạy.

### 8. Tiêu chí nghiệm thu bắt buộc

1. Ở preset Neuro, nguồn A dưới/sau đầu, detector A trên/trước đầu; nguồn B và detector B đối bên. Có ảnh nhìn trên, nhìn ngang và từ chân bàn chứng minh bố trí.
2. Nguồn–isocenter–detector thẳng hàng ở mỗi plane; trục tia A/B vuông góc tại preset chuẩn. Mục tiêu đã đưa vào tâm xuất hiện tại tâm cả hai ảnh.
3. Đổi góc A giữ B độc lập khi không bật chế độ phối hợp, và ngược lại. Mọi chuyển động phải giữ cấu trúc cơ khí hợp lý.
4. Góc LAO/RAO, cranial/caudal, bên bệnh nhân và hướng màn hình đúng với quy ước đã công bố; kiểm tra các điểm 3D bất đối xứng để phát hiện lật ảnh.
5. Neo sàn/ray trần không trôi khi đổi góc. Dịch mặt bàn không kéo cả chân đế hoặc hai nguồn đi theo.
6. Thay đổi SID làm detector di chuyển đúng trục và thay đổi phóng đại; zoom số chỉ tác động hiển thị. Không dùng kiểm thử bắt mọi dịch chuyển song song tia tạo dịch ngang lớn trên ảnh.
7. Mesh A/B có hệ trục vật thể nhất quán, không biến mất mặt do winding/culling; kết quả WebGL và fallback giữ cùng hình học.
8. Park thực sự khác Home; preset không xuyên qua bệnh nhân, bàn hoặc cung còn lại. E-STOP khóa cả đường gọi trực tiếp từ các nút preset.
9. Last-image hold không đổi pixel ảnh lưu khi dịch bàn hoặc quay máy sau ngừng chiếu; overlay/crosshair hiện thời nếu có phải tách khỏi ảnh lưu.
10. Quy tắc roadmap, mask, chọn plane phát tia và reset được kiểm tra. Camera phòng không làm thay đổi ảnh thu nhận.
11. Chạy unit test, build, smoke test tương tác bản offline và bản local server. Mở bản build cuối, không chỉ kiểm tra source hoặc dùng lại ảnh preview cũ.
12. Báo cáo rõ môi trường, kiểm thử đạt/thất bại và phần chưa thể xác nhận. Không coi test pass là chứng nhận độ chính xác của thiết bị thật.

### 9. Sản phẩm bàn giao

Xuất `DSA_BIPLANE_NEURO_ICONO_v0.3.zip` gồm source đầy đủ, tests, script build, tài nguyên cục bộ, bản HTML offline và hướng dẫn chạy trên MacBook. Kèm ảnh preview mới, `CHANGELOG.md`, `TEST_REPORT.md` và `GEOMETRY_REFERENCE.md` ghi hệ tọa độ, góc, khoảng cách, bậc tự do, giả định và nguồn.

Trong câu trả lời cuối, đưa link tải, cách mở ngắn gọn, những lỗi đã sửa và hạn chế còn lại. Dùng một nhãn ngắn trong ứng dụng: **“Mô phỏng giáo dục; chưa xác thực để vận hành hoặc lập kế hoạch lâm sàng.”** Các giá trị liều nếu còn là điểm giả lập phải giữ nguyên bản chất đó.

Hãy bắt đầu bằng đọc dự án, chốt cấu hình tham chiếu, rồi sửa P0 → P1 → kiểm thử → xem lại hình → chỉnh đến khi đạt. Tự xử lý lựa chọn kỹ thuật hợp lý trong phạm vi yêu cầu; khi nguồn còn thiếu, ghi giả định minh bạch và tiếp tục phần có đủ cơ sở.

### Nguồn chính thức cần mở và đối chiếu

1. Siemens Healthineers Academy — ARTIS icono biplane System introduction: https://academy.siemens-healthineers.com/_/en-us/artis-icono-biplane-system-introduction/
2. Siemens Healthineers Academy — Move the C-arms using the Pilot control module: https://academy.siemens-healthineers.com/_/en-us/artis-icono-biplane-move-c-arms-using-the-pilot-control-module-usa/
3. Siemens Healthineers — ARTIS icono biplane / ARTIS icono.vision biplane, Basic Planning Information, bản được đối chiếu ngày 30/01/2026, nhất là trang 3 và 5–6: https://content.doclib.siemens-healthineers.com/rest/v1/view?document-id=693145
4. Siemens Healthineers — Angiography Implementation and Site Planning, dòng Artis Icono Biplane / 19075: https://www.siemens-healthineers.com/en-us/equipment-services/implementation-and-site-planning/angio
5. Siemens Healthineers — ARTIS icono neuro interventions brochure, tài liệu 2019; dùng tham khảo cấu hình lateral hai phía, không mặc định mọi tính năng còn áp dụng cho mọi phiên bản: https://cdn0.scrvt.com/39b415fb07de4d9656c7b516d8e2d907/915078c27934a3ec/5635da2e1e06/siemens-healthineers_br_artis-icono-breakthrough-neuro-interventions-8177.pdf
6. DICOM PS3.3 — C.8.7.5 XA Positioner Module, nhất là C.8.7.5.1.2: https://dicom.nema.org/medical/Dicom/current/output/chtml/part03/sect_C.8.7.5.html
