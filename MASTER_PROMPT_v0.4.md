# PROMPT NÂNG CẤP DSA BIPLANE NEURO LAB v0.3 → v0.4

**Mục tiêu:** hoàn thiện hệ động mạch não và các đường động mạch từ đùi/quay lên não trên bệnh nhân ảo; cho C-arm và bàn phản hồi ngay trong lúc kéo điều khiển.

**Nền tảng:** `DSA_BIPLANE_NEURO_ICONO_v0.3.zip`, phiên bản package `0.3.0`. Tiếp tục dự án này, không tạo ứng dụng khác từ đầu. Ngày soạn: 31/10/2026.

## PROMPT THỰC THI

Bạn là kỹ sư mô phỏng 3D, chuyên gia giải phẫu mạch máu phục vụ giáo dục can thiệp thần kinh và kỹ sư tương tác thời gian thực. Hãy trực tiếp nâng cấp source đính kèm thành **DSA BIPLANE NEURO LAB v0.4 — VASCULAR ANATOMY + LIVE CONTROLS**.

Tôi muốn hai kết quả sử dụng được:

1. Bệnh nhân ảo có mạng động mạch liên tục, có cấu trúc giải phẫu hợp lý: hệ động mạch não, cung động mạch chủ, các mạch cổ, hệ dưới đòn–nách–cánh tay–quay–trụ và đường chủ–chậu–đùi ở cả hai bên.
2. Khi tôi đang kéo góc C-arm, SID hoặc vị trí/chiều cao bàn, thiết bị bắt đầu chuyển động và hình chiếu xem trước thay đổi ngay, không đợi tôi thả thanh trượt mới thi hành.

Thực hiện trong source, chạy kiểm thử, xem bản build thật và xuất gói chạy được. Không dừng ở bản mô tả, bản vẽ tĩnh hoặc một demo tách rời. Tự giải quyết lựa chọn kỹ thuật hợp lý trong phạm vi yêu cầu.

## 1. Khôi phục đúng nền tảng và giữ các chức năng đã có

Đọc `PROJECT_CHECKPOINT.md`, `CHECKPOINT_STATE.json`, `MASTER_PROMPT_v0.3.md`, `README.md`, `TEST_REPORT.md`, `GEOMETRY_REFERENCE.md`, source `app/`, tests, script build/package và báo cáo `qa/`.

Bản nền là **WebGL2 trực tiếp + JavaScript ES Modules + Canvas2D fallback**, chưa phải React/Three.js. Giữ cấu trúc đang dùng nếu đáp ứng được yêu cầu; chỉ đổi công nghệ khi có lợi cụ thể và vẫn bảo đảm offline. `app/` là source, `dist/` và HTML phải build lại sau khi sửa.

Checkpoint v0.3 ghi 65/65 Node tests và 16/16 browser tests trên mỗi bản local/HTML. Đây là kết quả lịch sử: chạy lại để biết tình trạng thực tế. Không nhận các kết quả đó là đã chạy trong phiên mới. Nếu workspace mất, khôi phục ZIP mới nhất trước, không giả định server cũ vẫn chạy.

Giữ hoạt động: hai C-arm A/B độc lập và phối hợp; SID/FOV/collimation/zoom; bàn X/Y/Z; Neuro/Home, Access, Park B; collision; E-STOP; chọn mạch; catheter; contrast; mask/subtraction; LIH; roadmap 2D và overlay 3D riêng; bài tập; phóng monitor; camera; HTML tự chứa.

Giữ bản vá Canvas2D floor → grid → equipment và pixel test cung A. Giữ sửa lỗi thanh trượt không trở về giá trị thực khi collision từ chối. Không gỡ các cơ chế này để đổi lấy cảm giác kéo nhanh.

## 2. Kiểm tra nguyên nhân trong source hiện tại

Các điểm đã xác định ở v0.3 cần kiểm tra lại:

- `app/main.js`: `[data-motion]` và `[data-table]` gọi `store.move()` trong `change`; `input` của góc/SID chủ yếu đổi text. Vì vậy thiết bị chờ thả mới bắt đầu.
- `app/state.js`: `moveSequence()` kiểm tra quỹ đạo và `beginNext()` dùng chuyển động smoothstep, thời lượng tối thiểu 0,30 s. Không gọi lại nguyên cơ chế này ở từng input nếu làm reset gia tốc liên tục hoặc tính lại quỹ đạo dài đến mức giật.
- `app/anatomy.js`: dữ liệu mạch là control points tổng hợp không đơn vị rồi nhân 85 và đổi sang RAS/world; cung chủ/cánh tay đầu còn rút gọn; đường catheter hiện chủ yếu bắt đầu từ cảnh/đốt sống, chưa phải đường vào liên tục từ đùi hoặc quay.
- `app/scene.js`: thay bàn/thiết bị có thể làm tạo lại nhiều primitive. Mạng mạch toàn thân dày hơn cần cache/transform hợp lý.
- `app/imaging.js`: hai hình chiếu phải tiếp tục dùng cùng mô hình mạch; LIH là raster đã lưu, không được vẽ lại theo tư thế hiện tại.

Lập bảng ngắn phần giữ, phần sửa và rủi ro hồi quy, rồi bắt tay lập trình.

## 3. Nguồn giải phẫu và giới hạn mô hình

Đối chiếu atlas giải phẫu, tài liệu giải phẫu mạch thần kinh và nghiên cứu/tài liệu y khoa đáng tin cậy trước khi chốt vị trí, nguyên ủy, phân đoạn và kích thước. Ưu tiên nguồn gốc, atlas học thuật và nguồn có hình minh họa đối chiếu được. Ghi tên, tác giả/tổ chức, năm, trang/hình hoặc URL, cùng thông số đã xác minh và phần còn ước lệ vào `ANATOMY_REFERENCE.md`.

Không lấy ảnh AI sinh hoặc một cây mạch trông đẹp làm bằng chứng giải phẫu. Không chép tài nguyên thiếu quyền sử dụng vào gói; ghi giấy phép khi dùng mesh/dataset ngoài.

Đây là **giải phẫu tổng hợp của bệnh nhân ảo**, chưa có CTA/MRA/DSA/DICOM bệnh nhân thật. Không gọi là tái tạo cá thể hóa hoặc chính xác OEM. Không bịa số đo rồi ghi như số đo bệnh nhân. Dùng cấu hình giải phẫu điển hình có khai báo; biến thể chỉ thêm thành preset riêng sau khi cấu hình chính ổn định.

“Hoàn thiện” trong phiên này nghĩa là đủ các thân mạch, phân đoạn và nhánh chính nêu dưới đây, đúng kết nối và quan hệ không gian. Không tuyên bố tái hiện mọi tiểu động mạch/nhánh vi thể. Nhánh nhỏ được minh họa phải ghi rõ mức giản lược.

## 4. Phạm vi mạng động mạch bắt buộc

### 4.1. Động mạch chủ và các nhánh cung chủ

Dựng rõ đoạn chủ lên, cung chủ, chủ xuống ngực, chủ bụng và chỗ chia đôi để nối đường vào đùi.

Ở cấu hình cung chủ điển hình được chọn:

- Thân cánh tay đầu tách cảnh chung phải và dưới đòn phải.
- Cảnh chung trái và dưới đòn trái có nguyên ủy riêng từ cung chủ.
- Thể hiện đúng thứ tự nhánh và quan hệ trước/sau, trái/phải, trên/dưới khi đối chiếu atlas; không dựng cung chủ như một đường cong đơn rồi cho chạy tiếp thành cảnh trái.
- Hình cong cung chủ và đoạn chủ xuống phải hợp với lồng ngực, không đối xứng máy móc hai bên, không xuyên sọ hoặc nằm ở vùng cổ do sai tỷ lệ.

Chưa cần dựng mọi nhánh tạng nếu không phục vụ đường vào, nhưng đoạn chủ ngực–bụng phải liên tục.

### 4.2. Đường chủ–chậu–đùi, hai bên

Dựng chủ bụng → chậu chung → chậu ngoài → đùi chung → nhánh đùi sâu và đùi nông/động mạch đùi tiếp tục, với đoạn gần chậu trong để nhận diện chỗ phân nhánh. Gắn nhãn đùi chung, đùi sâu, đùi nông rõ ràng.

Đối chiếu mốc bẹn và chỗ chia nhánh đùi với khung chậu. Không nối động mạch đùi trực tiếp lên cung chủ bằng đường tắt bỏ chậu và chủ bụng. Mở rộng tới khoeo/cẳng chân chỉ sau khi phần bắt buộc ổn định.

### 4.3. Hệ dưới đòn–nách–cánh tay–quay–trụ, hai bên

Dựng liên tục dưới đòn → nách → cánh tay → quay và trụ đến vùng cổ tay/bàn tay. Đối chiếu các mốc đổi tên ở xương sườn I, cơ tròn lớn và hố khuỷu với tài liệu, thay vì đổi tên tại tọa độ tùy ý.

Phân biệt quay ở phía ngón cái và trụ ở phía ngón út theo tư thế chi. Không gán hai mạch chỉ theo trái/phải màn hình, nhất là khi cẳng tay xoay. Nêu rõ tư thế tay của bệnh nhân ảo. Có thể thêm các cung gan tay và nhánh gian cốt ở mức minh họa, nhưng phải khai báo cấu hình/biến thể và không dùng chúng để tạo đường thông giả.

### 4.4. Mạch cổ và hệ đốt sống–thân nền

- Cảnh chung hai bên chia cảnh trong và cảnh ngoài; có chỗ chia nhánh thật, không chỉ hai ống đặt chạm nhau.
- Dựng cảnh trong từ đoạn cổ đến tận, đối chiếu hệ phân đoạn C1–C7 được sử dụng và đường đi trong nền sọ; làm rõ carotid siphon. Nếu chỉ một phần các đoạn được hiển thị, nhãn phải phản ánh đúng phần đó.
- Cảnh ngoài có đoạn gần và một số nhánh chính đủ nhận diện vùng ngoài sọ; không gán các nhánh cảnh ngoài thành mạch não bình thường.
- Đốt sống hai bên có nguyên ủy từ dưới đòn trong cấu hình điển hình; thể hiện V1–V4 và đường đi tương ứng với cột sống cổ/C1, vào sọ, hợp lưu thành thân nền. Đối chiếu ranh giới phân đoạn với nguồn đã chọn.
- Nhận diện PICA, AICA, SCA, thân nền và hai PCA; thể hiện quan hệ với hành não, cầu não và trung não bằng mốc tham chiếu giản lược.

### 4.5. Hệ động mạch nội sọ

Hoàn thiện các hệ hai bên, giữ đường cong và nhánh theo mốc não:

- ICA tận; động mạch mắt, thông sau và mạch mạc trước ở mức có thể nhận diện, với nguyên ủy được đối chiếu.
- ACA A1–A5, động mạch quanh thể chai và bờ thể chai ở cấu hình được chọn; các nhánh theo khe liên bán cầu/mặt trong bán cầu.
- MCA M1–M4, các thân nhánh trên/dưới và nhánh vỏ chính. Rà lại phân biệt đoạn đảo M2 với đoạn nắp M3; không giữ nhãn cũ sai chỉ để test cũ pass.
- PCA P1–P4 và nhánh vỏ chính, theo quan hệ quanh trung não và vùng chẩm.
- ACom và PCom nối đúng các cấu trúc tương ứng; vòng Willis phải là mạng có thông nối thật. MCA là nhánh đi ra, không được biến thành cạnh nối sai của vòng Willis.
- Các nhánh xuyên có thể minh họa theo nhóm, với mức giản lược và độ phóng đại được ghi rõ.

Không cho mạch đi xuyên nhu mô/bán cầu tùy tiện để nối cho tiện. Mạch lớn ở bể nền, khe/rãnh và bề mặt não cần có quan hệ hợp lý; không viết test bắt mọi mạch nội sọ phải nằm sâu trong nhu mô.

## 5. Dữ liệu, tỷ lệ và kết nối hình học

Dùng một mô hình **graph mạch**, không ép thành cây không chu trình vì có các vòng thông nối. Có thể tách thành module dữ liệu, topology, mesh và đường catheter.

Mỗi đoạn cần: ID ổn định, tên Việt + thuật ngữ/viết tắt, bên bệnh nhân, vùng giải phẫu, node đầu/cuối, centerline, bán kính hoặc đường kính theo chiều dài với đơn vị rõ, loại nhánh và nguồn/giả định. Nếu có parentId, không dùng nó thay mọi thông nối graph.

Yêu cầu:

1. Tọa độ giải phẫu khai báo bằng mm; quy đổi RAS → world m đúng một lần. Giữ quy ước v0.3 hoặc viết migration được kiểm thử. Không kéo dài cả thân người bằng hệ số 85 của dữ liệu sọ cũ rồi nhận là đúng tỷ lệ toàn thân.
2. Điểm phân nhánh dùng cùng junction/node hoặc cùng tọa độ tham chiếu. Không có đầu mạch lơ lửng hay hai ống lệch nhau tại chỗ nối.
3. Bán kính có taper và tương quan hợp lý giữa chủ, chậu, đùi, cảnh, đốt sống, quay/trụ và mạch nội sọ. Tách kích thước giải phẫu khỏi chế độ phóng đại để nhìn rõ mạch nhỏ.
4. Tube mesh đủ mượt, tiết diện ổn định, không xoắn bất thường, không phồng như hạt chuỗi ở junction, không để spline overshoot tạo vòng gấp/xuyên mốc giải phẫu.
5. Giữ ID cũ đang dùng hoặc cung cấp bảng ánh xạ và cập nhật mọi selector, case, lesson, catheter, test. Không làm hỏng M1 trái/phải và các target đang có.
6. Bệnh nhân, toàn bộ mạch, catheter và mốc giải phẫu đi cùng transform của bàn. Cơ thể không trượt khỏi hệ mạch khi đổi X/Y/Z. Đế bàn và neo thiết bị vẫn cố định đúng cơ cấu.

Có mô hình cơ thể trong suốt và các mốc sọ/não, nền sọ/cột sống cổ, xương đòn, lồng ngực, khung chậu, chi trên đủ để đánh giá vị trí mạch. Có thể dùng mốc giản lược có chú giải; không biến việc dựng atlas cơ quan đầy đủ thành điều kiện cản trở hai mục tiêu chính.

## 6. Khám phá giải phẫu và đường catheter

Thêm chế độ nhìn toàn mạng mạch, nhóm theo não/cổ/ngực–cung chủ/tay phải/tay trái/chậu–đùi và focus camera theo vùng. Có bật/tắt nhóm, làm mờ mô, cô lập mạch chọn, nhãn chọn lọc và tìm theo tên. Màu/legend phải nhất quán.

Làm rõ camera giải phẫu với tư thế máy: chọn mạch đùi để quan sát chỉ đổi camera khi cần; không tự kéo bàn vượt giới hạn để đưa đùi vào isocenter của preset chụp não. Nếu mạch ngoài FOV, báo “ngoài trường thu”; không ép nó xuất hiện trên monitor bằng phép chiếu giả. Lệnh đưa mạch vào tâm vẫn phải kiểm hành trình và collision.

Mở rộng minh họa catheter theo centerline liên tục từ ít nhất bốn ngõ vào: đùi phải, đùi trái, quay phải, quay trái, tới các target ICA/MCA và hệ đốt sống–thân nền có tuyến hợp lệ theo graph. Chọn ngõ vào và mục tiêu; đổi target phải tính lại tuyến. Hỗ trợ đi ngược chiều lưu trữ của một edge khi cần, không nối nhảy giữa hai mạch xa nhau.

Tách đường di chuyển catheter khỏi mô hình hướng dòng máu: catheter có thể đi ngược dòng, nhưng điều đó không có nghĩa thuốc tự đổ ngược ra toàn mạng. Đây là minh họa đường đi, chưa có lực thành mạch, ma sát hay độ cứng dụng cụ; không tự mở rộng sang triển khai stent/coil.

## 7. Điều khiển C-arm và bàn ngay trong lúc kéo — BẮT BUỘC

Đây là tiêu chí nghiệm thu cốt lõi, không phải hiệu ứng trang trí.

### 7.1. Luồng cập nhật

- Dùng `input` của range và luồng pointer/touch/keyboard phù hợp để phát yêu cầu liên tục. `change`/`pointerup` chỉ dùng chốt thao tác, ghi log/undo hoặc lưu cấu hình; không là thời điểm đầu tiên bắt đầu di chuyển.
- Áp dụng cho primary/secondary A/B, SID A/B, bàn X/Y/Z, đặc biệt chiều cao Y. FOV/collimation/zoom cũng phải phản hồi trong lúc chỉnh theo đúng bản chất từng thông số.
- Tách **desiredPose** và **actualPose**. Mỗi khung hình dùng yêu cầu mới nhất; không xếp hàng hàng chục lệnh cũ. Không khởi động lại smoothstep từ vận tốc 0 ở mỗi input.
- Trong khoảng 1–2 khung hình khi môi trường cho phép, máy phải bắt đầu phản hồi dù người dùng chưa thả. Đây là độ trễ bắt đầu, khác thời gian đi hết quãng đường theo giới hạn tốc độ mô phỏng.
- Có thể dùng servo/follow controller hoặc bước cập nhật có giới hạn tốc độ/gia tốc. Nếu target và tư thế thực khác nhau, hiển thị rõ “yêu cầu” và “thực tế”, không đổi số mà mesh đứng yên.
- Coalesce input qua `requestAnimationFrame` hoặc cách tương đương; không debounce tới khi hết kéo. Chuyển động phải đảo hướng mượt khi đổi hướng kéo; thả không giật đến đích và không tiếp tục các target cũ đã bị thay.
- `pointercancel`, mất focus, chuyển tab và E-STOP có hành vi dừng/hủy tương tác được quy định rõ; không để controller còn chạy ngầm do bỏ sót kết thúc gesture.

### 7.2. Collision và E-STOP

Mọi đường cập nhật vẫn qua bộ điều phối chung; không gọi `store.set()`/sửa mesh trực tiếp để vượt guard.

Kiểm tra trạng thái hợp lệ và đường từ actualPose tới bước tiếp theo, dùng swept volume hoặc chia bước có cận bảo thủ. Tối ưu broad phase/cache, không bỏ qua kiểm tra để đạt tốc độ. Không chỉ kiểm endpoint rồi cho nhảy xuyên bộ phận ở giữa.

Gần vật cản, dừng ở trạng thái an toàn đã xác nhận hoặc từ chối bước, báo rõ hai phần liên quan và đồng bộ lại control. Không rung qua lại/đi xuyên sau khi người dùng đổi hướng. Tách target bị chặn khỏi actualPose để không tích lũy chuyển động muộn.

E-STOP giữa lúc đang kéo phải dừng motion, hủy target/queue và khóa mọi route kể cả input vẫn phát tiếp. Mở khóa không được phát lại lệnh cũ. Manual stream xen vào preset hoặc ngược lại phải hủy/thay thế có quy tắc và kiểm quỹ đạo từ tư thế thực; không phá các giai đoạn an toàn của Park/Access.

Không thay đổi giới hạn góc/hành trình/collision một cách âm thầm để khiến test dễ đạt. Các thay đổi giả định cần ghi nguồn hoặc lý do.

### 7.3. Hai monitor và ảnh lưu

Mỗi khung hình dùng một snapshot hình học chung cho mesh, label, collision và hai phép chiếu. Điều khiển độc lập thì A đổi không kéo B; phối hợp giữ quy tắc delta đã công bố. Camera phòng không thay ảnh DSA.

Ở **Xem trước hình học**, cả hai monitor cập nhật ngay khi bàn/thiết bị đang thay đổi; không tăng bộ đếm phát tia. Giữ chính sách điều kiện phát tia của hệ thống và mô tả nếu thay đổi.

Ở **Ảnh đã thu/LIH**, raster và thông số lần thu giữ nguyên; không làm ảnh lưu tự chạy theo máy để giả realtime. Overlay hiện thời phải là lớp riêng có nhãn. Mask và roadmap 2D mất đăng ký theo hình học mới đúng như trước.

Bảo đảm network mạch mở rộng được chiếu đúng FOV, không lấy một ảnh 2D rồi xoay làm ảnh thứ hai. Nếu thêm thuốc chọn lọc theo điểm bơm, dùng topology và quy tắc lan truyền được giải thích; không tự làm toàn thân sáng lên như chụp chọn lọc. Ca tắc M1 không tự đổ thuốc đoạn xa khi chưa có mô hình bàng hệ cụ thể.

## 8. Hiệu năng và khả năng chạy offline

Mạng mạch dài và nhiều nhánh phải có phân mức chi tiết, lấy mẫu theo độ cong, cache geometry và culling hợp lý. Không rebuild toàn bộ ống mạch, tạo buffer GPU hoặc dựng lại raster không liên quan ở mỗi input. Dùng transform bệnh nhân/bàn cho dữ liệu tĩnh khi có thể; giữ chất lượng mạch não ở góc cận.

Tối ưu WebGL và Canvas2D dựa trên cùng mô hình nguồn. Fallback được phép giảm chi tiết/nhãn có kiểm soát, nhưng không bỏ mất mạch chính hoặc đổi topology.

Đo độ trễ input → thay đổi tư thế hiển thị, số khung cập nhật khi đang kéo, thời gian render và độ tải trong môi trường thực sự chạy. Mục tiêu ưu tiên ≥30 FPS và độ trễ cảm nhận thấp; nếu chưa đạt, ghi số đo/độ trễ p50/p95 và nguyên nhân, không công bố FPS trên MacBook/iPad chưa dùng.

Bản HTML phải tự chứa mã/tài nguyên, không CDN. Có local server dự phòng và hướng dẫn MacBook. Không nhận WebGL2, cảm ứng hoặc file:// là đã kiểm khi môi trường không hỗ trợ.

## 9. Kiểm thử và tiêu chí nghiệm thu

Không chỉ test state API rồi tuyên bố thanh trượt đã realtime. Test phải đi qua handler input thật của UI, ghi rõ dùng thao tác native hay event tự động.

### Giải phẫu và graph

- Các mạch bắt buộc có tên/bên/đơn vị và kết nối đúng; nguyên ủy cung chủ phải/trái đúng cấu hình.
- Có đường liên tục từ mỗi ngõ vào đùi/quay đến các target neuro được khai báo; không có đường tắt qua khoảng không.
- Junction khớp tọa độ trong dung sai mô hình đã công bố; radius hữu hạn/dương, taper hợp lý, không NaN. Các vòng Willis/thông nối hợp lệ không bị test xem là lỗi chu trình.
- Vị trí cảnh/đốt sống, ACA/MCA/PCA và các đoạn được rà theo mốc giải phẫu; không chỉ xem hình đẹp.
- Dịch bàn giữ tương quan mạch–sọ–cơ thể–catheter; phép đổi mm/m/RAS không nhân hai lần.

### Điều khiển và hình chiếu

- Giữ pointer xuống và kéo qua nhiều giá trị: chứng minh góc A, SID và chiều cao bàn thay đổi **trước pointerup**; mesh và preview A/B đã đổi trong giai đoạn đó.
- Đổi hướng nhanh và phát nhiều input: target mới nhất chi phối, không chạy hết queue cũ; tốc độ/gia tốc không bị reset làm thiết bị gần như đứng yên.
- Hai plane độc lập, chế độ phối hợp, nút/bàn phím/touch được kiểm đúng phạm vi có thiết bị.
- Kéo vào vật cản, kéo nhanh qua vùng có vật cản, rồi lùi lại: không xuyên vật; giá trị thực/control và thông báo nhất quán.
- E-STOP khi đang kéo/preset, input tiếp sau E-STOP, mở khóa, reset và đổi preset: không có chuyển động muộn/bypass.
- LIH bất biến pixel khi dịch bàn/xoay máy; preview live đổi; camera không thay ảnh; mask/roadmap/counters và reset đúng.
- Hình học A/B, SID/FOV/zoom, đế/ray, đường Park/Access, pixel test cung A và chọn mạch vẫn đạt. Chỉ sửa kỳ vọng cũ nếu chính kỳ vọng đó giữ một sai sót giải phẫu/hành vi; giải thích bằng bằng chứng.

### Bằng chứng giao diện

Mở build cuối và kiểm trên local lẫn HTML tự chứa. Cung cấp ảnh toàn mạng mạch, cung chủ nhìn trước/nghiêng, cảnh–đốt sống, vòng Willis trên/nghiêng, đường chủ–chậu–đùi và quay–trụ; có trạng thái giữa lúc kéo điều khiển hoặc log/video tương đương chứng minh cập nhật trước khi thả.

Lập ma trận yêu cầu → chức năng/file → test → đạt/chưa đạt. Ghi rõ phần chưa triển khai, thất bại hoặc chưa xác nhận; không dùng số test pass để chứng nhận giải phẫu lâm sàng/cơ khí OEM.

## 10. Checkpoint, phiên bản và bàn giao

Cập nhật `PROJECT_CHECKPOINT.md` sau từng chặng: phiên bản/thời điểm, source đã sửa, kết quả test thật, phần dang dở/lỗi, bước tiếp theo, đường dẫn source/ZIP/HTML mới nhất và prompt tiếp tục ngắn. Giữ cơ chế cập nhật tự động sau test/build, điều chỉnh script package cho bộ test mới thay vì cố định số cũ.

Nếu bị gián đoạn/quota: lưu source đã sửa, cập nhật checkpoint và xuất gói trạng thái hiện tại trước; không gọi bản đó ổn định nếu chưa kiểm. Không hứa tự chạy nền khi quota reset.

Xuất **`DSA_BIPLANE_NEURO_ICONO_v0.4.zip`** riêng, giữ nguyên gói v0.3 làm mốc. ZIP gồm:

- Source, dữ liệu mạch có schema, tests và script build/package.
- HTML chạy độc lập, README hướng dẫn MacBook, tài nguyên cục bộ/giấy phép nếu có.
- `TEST_REPORT.md`, `CHANGELOG.md`, `GEOMETRY_REFERENCE.md`, `ANATOMY_REFERENCE.md`, `VESSEL_CONNECTIVITY_REPORT.md`, `PROJECT_CHECKPOINT.md` và manifest kiểm toàn vẹn.
- Ảnh/bằng chứng thao tác từ build mới; không tái dùng ảnh v0.3 để nghiệm thu v0.4.

Giữ nhãn trong ứng dụng: **“Mô phỏng giáo dục; chưa xác thực để vận hành hoặc lập kế hoạch lâm sàng.”**

Bắt đầu ngay bằng đọc source và chạy baseline, sau đó ưu tiên: **live controls an toàn → graph/giải phẫu và tỷ lệ → dựng hình/đường catheter → tối ưu, test và xem lại build → bàn giao**. Hai mục tiêu chính đều là phạm vi bắt buộc; không kết thúc chỉ sau khi thay sự kiện thanh trượt.

## Nguồn kỹ thuật cần mở khi triển khai

- MDN, `input` event: https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event
- MDN, `input type=range`: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range
- MDN, `requestAnimationFrame`: https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- MDN, Pointer Events: https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events
- Các nguồn Siemens/DICOM đã ghi trong `GEOMETRY_REFERENCE.md` của v0.3; chỉ cập nhật kết luận sau khi thật sự kiểm tra.

Các nguồn giải phẫu phải được tìm, mở, đọc và ghi trong ANATOMY_REFERENCE.md của phiên triển khai. Danh sách yêu cầu trong prompt không thay thế việc xác minh atlas hoặc dữ liệu cá thể.
