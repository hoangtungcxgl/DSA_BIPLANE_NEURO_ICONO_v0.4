# ANATOMY_REFERENCE — v0.4

Đối chiếu ngày 31/10/2026. Mô hình người lớn tổng hợp, nằm ngửa, hai tay dọc thân, cẳng tay ngửa; quay ở phía ngón cái, xa đường giữa hơn trụ. Không có dữ liệu CTA/MRA/DSA/DICOM bệnh nhân. Tất cả centerline, chiều dài, bán kính, góc và mốc cơ thể trong source là giá trị thiết kế giáo dục, không phải đo đạc trên bệnh nhân hoặc atlas số.

## Tài liệu đã mở và nội dung dùng

Đã đọc nội dung qua HTTP và API Europe PMC khi công cụ tìm kiếm web không trả kết quả. Không dùng ảnh AI làm bằng chứng. Các tài liệu Siemens/DICOM đã đối chiếu ở v0.3 được giữ trong GEOMETRY_REFERENCE.md, không coi là đã kiểm lại toàn bộ ở v0.4.

| Mã | Tài liệu đã đọc | Đối chiếu trong mô hình |
|---|---|---|
| OPENSTAX | OpenStax/Rice University, *Anatomy and Physiology 2e* (2022), [20.5 Circulatory Pathways](https://openstax.org/books/anatomy-and-physiology-2e/pages/20-5-circulatory-pathways), hình 20.24, 20.25, 20.27, 20.30–33 | Các phần của chủ; thứ tự ba nhánh cung điển hình; chuỗi động mạch chi; ICA/ECA; đốt sống–thân nền và Willis. Đã trực tiếp xem hình hệ thống, vòng Willis, chi trên; đọc text/caption phần chậu–đùi. |
| ICA1996 | Bouthillier A, van Loveren HR, Keller JT. *Segments of the internal carotid artery: a new classification*. Neurosurgery 38(3), 425–432 (1996). [PMID 8837792](https://pubmed.ncbi.nlm.nih.gov/8837792/), DOI 10.1097/00006123-199603000-00001. Đọc abstract gốc. | C1 cổ, C2 đá, C3 lacerum, C4 xoang hang, C5 clinoid, C6 mắt, C7 thông. Không lấy sơ đồ NYU làm nhãn Bouthillier. |
| MCA1981 | Gibo H, Carver CC, Rhoton AL, Lenkey C, Mitchell RJ. *Microsurgical anatomy of the middle cerebral artery*. J Neurosurg 54, 151–169 (1981). [PMID 7452329](https://pubmed.ncbi.nlm.nih.gov/7452329/), DOI 10.3171/jns.1981.54.2.0151. Đọc abstract nghiên cứu 50 bán cầu qua Europe PMC. | M1 sphenoidal; M2 insular; M3 opercular; M4 cortical. Hai thân trên/dưới là cấu hình minh họa, không bao phủ các biến thể chia ba/chia sớm. |
| ACA1978 | Perlmutter D, Rhoton AL. *Microsurgical anatomy of the distal anterior cerebral artery*. J Neurosurg 49, 204–228 (1978). [PMID 671075](https://pubmed.ncbi.nlm.nih.gov/671075/), DOI 10.3171/jns.1978.49.2.0204. Đọc abstract 50 bán cầu qua Europe PMC. | ACA xa chia A2–A5; frontopolar từ A2, callosomarginal thường A3; các nhánh quanh thể chai và mặt trong. Không suy ra số đo model từ abstract. |
| NEURO | Michael Shapiro và cộng sự, Neuroangio.org, atlas giáo dục trực tuyến, các trang [ICA](https://neuroangio.org/anatomy-and-variants/internal-carotid-artery-and-its-aneurysms/), [ACA](https://neuroangio.org/anatomy-and-variants/anterior-cerebral-artery/), [MCA](https://neuroangio.org/anatomy-and-variants/middle-cerebral-artery/), [PCA](https://neuroangio.org/anatomy-and-variants/posterior-cerebral-artery/), [VA](https://neuroangio.org/anatomy-and-variants/vertebral-artery/), [BA](https://neuroangio.org/anatomy-and-variants/basilar-artery/) (không ghi năm xuất bản chung) | Siphon, thứ tự ophthalmic/PCom/AChA; ACA quanh thể chai; PCA vòng quanh trung não; VA xuất phát dưới đòn, lên C6, vòng C1, hợp BA; PICA/AICA/SCA và biến thể. |
| VA2025 | Wang X, Duan Q, Wu Y. *Bilateral and Multilevel Vertebral Artery Loop Formation Causing Cervical Radiculopathy: A Case Report and Literature Review* (2025), DOI [10.7759/cureus.98705](https://doi.org/10.7759/cureus.98705), [PMC12777630](https://europepmc.org/articles/PMC12777630). Đọc full text. | Định nghĩa được bài dùng: V1 từ nguyên ủy đến C6, V2 C6–C2, V3 C2 đến màng cứng, V4 nội màng cứng đến hợp lưu BA. Chỉ dùng phân đoạn thông thường ở phần giải phẫu, không đưa vòng mạch bệnh lý của ca vào mô hình. |
| ARM2026 | Bishnoi M, Baxla M, Yadav S, Dhawan V. *Unilateral unusual branching pattern of the axillary artery: a case report* (2026), [PMC13560621](https://europepmc.org/articles/PMC13560621). Đọc full text. | Phần giải phẫu chuẩn: ngoài xương sườn I đổi dưới đòn→nách; dưới cơ tròn lớn đổi nách→cánh tay. Không đưa biến thể của ca vào model. |
| FEM2024 | Sato T, Mori S, Hanna P và cộng sự. *Understanding Cardiac Anatomy and Imaging to Improve Safety of Procedures: The Femoral Artery and Vein: Part 1*. JACC Case Reports (2024), DOI [10.1016/j.jaccas.2024.102807](https://doi.org/10.1016/j.jaccas.2024.102807), [PMC11646876](https://europepmc.org/articles/PMC11646876). Đọc full text và mô tả hình 1–8. | Dây chằng bẹn, tam giác đùi, đùi chung trước chia đùi sâu/đùi tiếp tục; mức chia thay đổi. Mốc bẹn trong model được đặt cùng mức chỗ đổi tên chậu ngoài–CFA, phía trước tâm mạch 10 mm (khoảng cách tổng hợp, không phải số đo bệnh nhân); vị trí puncture là điểm minh họa, không hướng dẫn chọn vị trí chọc. |

`reference=OPENSTAX/NEURO` trong từng record là khóa nhóm; các nguồn phân đoạn và mốc bổ sung ở bảng trên áp dụng cho các record liên quan. Không có nguồn nào chứng thực mọi tọa độ hoặc bán kính cụ thể trong source.

## Cấu hình và phần giản lược

| Nhóm | Cấu hình thực hiện | Phần ước lệ / chưa thực hiện |
|---|---|---|
| Chủ | Chủ lên → cung → chủ xuống ngực → chủ bụng; cánh tay đầu trước cảnh chung trái, rồi dưới đòn trái; chủ xuống lệch trái/sau | Không tim, van, coronary, nhánh tạng/thận; mức L4 là mốc ước lệ, chưa có mesh cột sống ngực–thắt lưng chi tiết. |
| Chi dưới | Hai chậu chung, chậu trong gần, chậu ngoài, CFA, profunda và SFA | Chưa khoeo/cẳng chân; các mạch tận bị cắt có chủ ý; ligament/pelvis là nét tham chiếu. |
| Chi trên | Dưới đòn, nách, cánh tay, quay/trụ và đoạn bàn tay hai bên | Không xoay sấp/ngửa động, chưa cung gan tay hoặc gian cốt; ngón tay/cơ tròn lớn không dựng bề mặt, có mốc mức đổi tên. |
| ICA/ECA | CCA chia ICA/ECA; C1–C7 riêng; ECA có facial, maxillary, temporal, occipital | Không ống carotid/xoang hang/vòng màng cứng dạng mesh; C3, C5 ngắn và ranh giới theo mốc ước lệ. C7 bắt đầu tại PCom, AChA sau PCom; ophthalmic ở C6 gần vòng màng cứng xa. |
| VA–BA | Hai nguyên ủy dưới đòn; V2 sau CCA cạnh cột sống; V3 vòng C1; V4 hợp lưu BA; PICA, AICA, SCA | Không foramen thật/perforator đầy đủ; hai VA gần đối xứng, không mô hình hóa ưu thế hoặc biến thể nguyên ủy. |
| Willis | ACom nối hai A1/A2; PCom nối ICA với P1/P2; MCA là nhánh ra | Vòng điển hình hoàn chỉnh; chưa thiểu sản/mất đoạn/fetal PCA. Nút thông không được dùng để làm đường catheter tắt thông thường. |
| ACA | A1–A5; A2 tiến trước, A3 vòng gối, A4/A5 ra sau; frontopolar, callosomarginal | Ranh giới A4/A5 chỉ là mặt phẳng quy ước tổng hợp, chưa khớp đường khớp vành của sọ cá thể. Không đủ mọi nhánh quanh thể chai. |
| MCA | M1 đến chia đôi; M2 trên đảo; M3 hướng ngoài qua nắp; M4 đại diện trán/trung tâm/thái dương/đỉnh | Không mesh rãnh Sylvius/đảo/nắp có độ phân giải atlas; không coi ellipsoid não là biên nhu mô để ép mạch vào sâu. |
| PCA | P1 đến PCom, P2 quanh trung não, P3 củ não sinh tư, P4 cựa; đỉnh–chẩm và thái dương | Các nhánh vỏ là đại diện, không đủ sulcus/perforator hoặc biến thể. |
| Nhánh xuyên | Nhóm M1 hai bên và nhóm cầu não | Một centerline đại diện mỗi nhóm, không phải từng arteriole; không dùng để định lượng tưới máu. |

## Tỷ lệ, hình học và kiểm trực tiếp

RAS mm, origin mục tiêu Willis. Bán kính, không phải đường kính: chủ khoảng 7–14 mm; chậu 2,6–6 mm; CFA 4–4,3 mm; ICA 1,9–2,8 mm; VA 1,6–1,9 mm; quay 1,25–1,8 mm; M1 1,5–1,8 mm. Đây là giả định thiết kế được công khai, không phải khoảng tham chiếu dân số hoặc trị số đo mạch. Nhánh nhỏ taper theo arclength.

Shared junction dùng cùng tọa độ/nút. Nội suy Hermite bảo toàn bounds từng khoảng, không overshoot từng trục. Tube dùng các vòng tiết diện chung, không tạo hạt cầu ở mọi junction. Lưới giao nhánh còn là các ống chồng nhau; chưa union lumen hoặc kiểm chất lượng mesh cho CFD. Canvas2D có nét tối thiểu 0,65 px, vì vậy mạch rất nhỏ được phóng đại về mặt thị giác; slider 1–2× chỉ đổi 3D, không đổi projection hoặc dữ liệu mm.

Đã rà trực tiếp các ảnh `qa/anatomy-all-final.jpg`, `arch-{front,side}-final.jpg`, `neck-front-final.jpg`, `willis-{axial,side}-final.jpg`, `pelvis-final.jpg`, `arm-{left,right}-final.jpg` và đường catheter đùi/quay. Rà topology bằng 40 tuyến không thay cho đánh giá hình 3D. Chưa có duyệt độc lập của chuyên gia hoặc đăng ký với volume CT/MR; không coi 126 đoạn là tái tạo atlas đầy đủ.

## Quyền sử dụng

Source tạo hình bằng primitive và tọa độ tự thiết kế; không nhập mesh, ảnh atlas hoặc dữ liệu bệnh nhân vào ứng dụng/ZIP. Chỉ dẫn nguồn để người dùng đối chiếu. Các ảnh QA là ảnh chụp ứng dụng. OpenStax và các bài open access có giấy phép riêng; không phân phối lại hình gốc trong gói này (FEM2024 là CC BY-NC-ND 4.0). Các trang không truy cập được không được dùng làm bằng chứng.
