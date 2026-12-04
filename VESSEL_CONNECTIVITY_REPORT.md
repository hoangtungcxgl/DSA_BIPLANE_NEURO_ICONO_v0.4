# VESSEL_CONNECTIVITY_REPORT — v0.4

Tạo từ source bằng `node scripts/anatomy-report.mjs`. Đơn vị tọa độ, bán kính và chiều dài: mm. Đây là kiểm tra mô hình tổng hợp, không xác nhận giải phẫu bệnh nhân.

## Kết quả tính toán

| Chỉ số | Giá trị |
|---|---:|
| vessels | 126 |
| nodes | 147 |
| edges | 150 |
| cycleRank | 4 |
| accessSites | 4 |
| targets | 10 |
| routes | 40 |
| validRoutes | 40 |
| maxJunctionErrorMm | 0 |

Graph có một thành phần liên thông; vòng thông nối không bị ép thành cây. 126 đoạn giải phẫu được chia thành 150 cạnh tại các nút nhánh/đường vào. Tolerance kiểm junction: 10⁻⁶ mm; sai lệch đo được ở trên. Kiểm kết nối, taper, bounds và 40 tuyến bằng tests/vascular.test.mjs.

## Tuyến catheter

Dijkstra hai chiều theo chiều dài centerline; được đi ngược chiều lưu edge. Không sử dụng ACom/PCom làm đường tắt sang bên đối diện trừ khi chính cạnh thông là target. Đường tới target dừng ở cuối đoạn được chọn. Chọn ACom chỉ minh họa topology, không phải khuyến cáo luồn catheter.

| Ngõ vào | Target | Cạnh | Dài mm | Kết nối |
|---|---|---:|---:|---|
| femoral-right | m1--1 | 18 | 1120.1 | Đạt |
| femoral-right | m1-1 | 20 | 1163.2 | Đạt |
| femoral-right | ica-oph--1 | 16 | 1089.7 | Đạt |
| femoral-right | ica-oph-1 | 18 | 1132.8 | Đạt |
| femoral-right | basilar | 16 | 1058.0 | Đạt |
| femoral-right | vert--1 | 12 | 1031.8 | Đạt |
| femoral-right | vert-1 | 12 | 1031.8 | Đạt |
| femoral-right | acom | 18 | 1120.7 | Đạt |
| femoral-right | a2--1 | 19 | 1158.0 | Đạt |
| femoral-right | a2-1 | 21 | 1201.1 | Đạt |
| femoral-left | m1--1 | 18 | 1120.1 | Đạt |
| femoral-left | m1-1 | 20 | 1163.2 | Đạt |
| femoral-left | ica-oph--1 | 16 | 1089.7 | Đạt |
| femoral-left | ica-oph-1 | 18 | 1132.8 | Đạt |
| femoral-left | basilar | 16 | 1058.0 | Đạt |
| femoral-left | vert--1 | 12 | 1031.8 | Đạt |
| femoral-left | vert-1 | 12 | 1031.8 | Đạt |
| femoral-left | acom | 18 | 1120.7 | Đạt |
| femoral-left | a2--1 | 19 | 1158.0 | Đạt |
| femoral-left | a2-1 | 21 | 1201.1 | Đạt |
| radial-right | m1--1 | 18 | 1185.5 | Đạt |
| radial-right | m1-1 | 16 | 1053.6 | Đạt |
| radial-right | ica-oph--1 | 16 | 1155.1 | Đạt |
| radial-right | ica-oph-1 | 14 | 1023.3 | Đạt |
| radial-right | basilar | 13 | 971.7 | Đạt |
| radial-right | vert--1 | 9 | 945.5 | Đạt |
| radial-right | vert-1 | 9 | 945.5 | Đạt |
| radial-right | acom | 15 | 1047.0 | Đạt |
| radial-right | a2--1 | 19 | 1223.3 | Đạt |
| radial-right | a2-1 | 17 | 1091.5 | Đạt |
| radial-left | m1--1 | 17 | 1157.9 | Đạt |
| radial-left | m1-1 | 19 | 1201.0 | Đạt |
| radial-left | ica-oph--1 | 15 | 1127.6 | Đạt |
| radial-left | ica-oph-1 | 17 | 1170.7 | Đạt |
| radial-left | basilar | 13 | 972.2 | Đạt |
| radial-left | vert--1 | 9 | 945.9 | Đạt |
| radial-left | vert-1 | 9 | 945.9 | Đạt |
| radial-left | acom | 17 | 1158.6 | Đạt |
| radial-left | a2--1 | 18 | 1195.8 | Đạt |
| radial-left | a2-1 | 20 | 1238.9 | Đạt |

Đùi đi qua CFA → chậu ngoài → chậu chung → chủ bụng → chủ ngực → cung chủ. Quay đi ngược qua cánh tay → nách → dưới đòn, qua cung chủ khi cần. Cảnh chung → ICA C1–C7 → MCA/ACA; dưới đòn → VA V1–V4 → thân nền. Mỗi cạnh dùng đúng centerline của mesh; không dựng đoạn tắt nối điểm đầu/cuối.

## Đầu tận chủ ý

Các đầu tận sau được cắt ở giới hạn phạm vi, không phải junction bị đứt: aorta-asc, radial-hand--1, ulnar-hand--1, iliac-internal--1, femoral-deep--1, femoral-superficial--1, facial--1, maxillary--1, temporal--1, occipital--1, oph--1, achoroid--1, m4frontal--1, m4central--1, m4temporal--1, m4parietal--1, a5--1, callosomarginal--1, frontopolar--1, lenticulo--1, pica--1, aica--1, sca--1, p4--1, parieto-occipital--1, pca-temporal--1, radial-hand-1, ulnar-hand-1, iliac-internal-1, femoral-deep-1, femoral-superficial-1, facial-1, maxillary-1, temporal-1, occipital-1, oph-1, achoroid-1, m4frontal-1, m4central-1, m4temporal-1, m4parietal-1, a5-1, callosomarginal-1, frontopolar-1, lenticulo-1, pica-1, aica-1, sca-1, p4-1, parieto-occipital-1, pca-temporal-1, pontine. Đặc biệt chủ lên chưa nối tâm thất; chậu trong chỉ đoạn gần; SFA chưa tới khoeo; quay/trụ bàn tay chưa có cung gan tay; nhánh vỏ, xuyên và ECA là đại diện.

## Rà hình 3D trực tiếp

Đã quan sát build Canvas2D: toàn mạng; cung chủ trước/nghiêng; cảnh–đốt sống phía trước và nền sọ ở góc nghiêng; Willis dọc trục/nghiêng; chậu–đùi; hai tay; catheter đùi phải và quay trái ở 100%. Xem qa/*-final.jpg và qa/catheter-ui.json. Đã sửa camera “Nhìn từ đầu” từ phía chân sang phía đầu, và mốc bẹn ở cùng mức junction chậu ngoài–CFA nhưng phía trước tâm mạch 10 mm, để mạch đi phía sau dây chằng.

Không thấy đầu centerline tách rời tại các nhánh đã rà; các hình chiếu có chồng mạch do độ sâu. Đây là rà mô hình với atlas, chưa có bác sĩ độc lập xác nhận từng nhánh, kiểm va chạm giữa mọi thành mạch hoặc đối chiếu CTA 3D. Tube chồng lấp ở junction; không phải lưới lumen hợp nhất watertight.

## Schema và ID

Source chuẩn: app/vascular-data.js; data/vascular-network.json là bản xuất để kiểm và khôi phục, không nhập ngược lúc chạy. Mỗi artery có ID, tên Việt, thuật ngữ, bên bệnh nhân, vùng, phân đoạn, loại nhánh, pointsMm, radiusMm=[đầu,cuối], node đầu/cuối, edgeIds, reference, assumption. Edge có centerline lấy mẫu, đơn vị mm. Node ID chính là bộ tọa độ chuẩn, không so theo gần nhau để tạo thông nối giả.

Giữ ID v0.3: ica-cerv=C1, ica-pet=C2, ica-cav=C4, ica-oph=C7 (nhãn mới phản ánh phạm vi); thêm ica-lac=C3, ica-clin=C5, ica-c6=C6. vert-v1=V1, vert=V4; thêm V2/V3. m3a/m3b giữ ID và sửa nhãn nắp, m2sup/m2inf là đảo. aca-dist nay A4; thêm A3/A5. m1--1/m1-1 vẫn là M1 trái/phải. Tất cả selector/lesson/case/route dùng ID này.

Tọa độ RAS mm đổi world một lần [R/1000,A/1000,-S/1000]; +R phải, +A trước, +S đầu. Taper theo arclength; factor phóng mạch chỉ 3D không thay dữ liệu hoặc projection.
