# PROJECT_CHECKPOINT — DSA BIPLANE NEURO LAB

Phiên bản: **0.4.0**

Cập nhật: lúc 09:58:54 GMT+7 Thứ Năm, 5 tháng 11, 2026 (Asia/Ho_Chi_Minh).

Chặng: **v0.4.0: functional Canvas2D checkpoint; Node 86/86; browser 28 local + 28 standalone; native held-pointer evidence; GPU/Mac/performance limits documented**. Đây là trạng thái công việc đã lưu, không phải một tiến trình nền sẽ tự tiếp tục.

## 1. Nền tảng và nguồn chuẩn

Tiếp tục từ ZIP v0.3 người dùng đính kèm trong phiên; giữ kiến trúc WebGL2 + ES Modules + Canvas2D. Master Prompt: `MASTER_PROMPT_v0.4.md`. Đã đối chiếu checkpoint v0.3 ngày 30/10/2026: giữ v0.3, xuất riêng v0.4. Source hiện tại trong `app/` là chuẩn; không dùng lại dist/ hoặc preview v0.3.

## 2. Đã hoàn thành và file chỉnh sửa

- Tiếp tục source v0.3 thành package 0.4.0; giữ gói v0.3 riêng, không dựng lại dự án.
- vascular-data.js/anatomy.js: 126 đoạn, graph 147 nút / 150 cạnh, mm/RAS, 4 ngõ vào × 10 target (40 routes), taper; ICA C1–C7, vertebral V1–V4, ACA/MCA/PCA.
- state.js/main.js: desiredPose và actualPose, servo có giới hạn vận tốc/gia tốc, latest target, input trước release; collision từng bước; hủy E-STOP/blur/cancel.
- patient-scene.js/scene.js/renderer.js/fallback.js/imaging.js: mô hình toàn thân, region/camera/isolate/search, catheter từ đùi/quay, cache patient/GPU, FOV đúng, LIH tách preview.
- selftest.js/interaction-evidence.js/tests/live.test.mjs/tests/vascular.test.mjs: kiểm pixel UI và topology; renderer fallback/collision cache vừa tối ưu.
- Mốc dây chằng bẹn ra phía trước junction chậu ngoài–CFA 10 mm tổng hợp, mạch đi phía sau; test clearance hai bên.
- Camera Nhìn từ đầu đã sửa đúng phía đầu; mốc bẹn ở phía trước mạch; header nhỏ hết tràn ngang.
- README.md, ANATOMY_REFERENCE.md, GEOMETRY_REFERENCE.md, VESSEL_CONNECTIVITY_REPORT.md, TEST_REPORT.md, CHANGELOG.md đã cập nhật; data/vascular-network.json xuất đủ schema và 40 routes.
- qa/responsive-matrix.html: kiểm 4 kích thước × 4 workspace; scripts/build.mjs đóng kèm harness; scripts/package.py từ chối gói thiếu/khác buildId/không đạt ma trận.

### Cấu trúc mã nguồn

- app/geometry.js, carm.js, collision.js: toán học, cơ cấu, interlock hình học.
- app/state.js, main.js: servo, target, UI và acquisition state.
- app/vascular-data.js, anatomy.js: dữ liệu RAS mm, graph và catheter.
- app/patient-scene.js, scene.js, renderer.js, fallback.js: mesh và hai renderer.
- app/imaging.js: projection, preview, mask/subtraction, roadmap và LIH.
- tests/, app/selftest.js, app/interaction-evidence.js, qa/: kiểm thử và bằng chứng.
- scripts/: test/build/checkpoint/package; dist/ và HTML là bản sinh từ app/.

### Danh sách file thay đổi so với v0.3

- `app/anatomy.js`
- `app/build-info.js`
- `app/collision.js`
- `app/fallback.js`
- `app/imaging.js`
- `app/index.html`
- `app/interaction-evidence.js`
- `app/main.js`
- `app/patient-scene.js`
- `app/renderer.js`
- `app/scene.js`
- `app/selftest.js`
- `app/state.js`
- `app/styles.css`
- `app/vascular-data.js`
- `scripts/anatomy-report.mjs`
- `scripts/build.mjs`
- `scripts/checkpoint.mjs`
- `scripts/package.py`
- `tests/carm.test.mjs`
- `tests/live.test.mjs`
- `tests/vascular.test.mjs`
- `README.md`
- `TEST_REPORT.md`
- `ANATOMY_REFERENCE.md`
- `GEOMETRY_REFERENCE.md`
- `VESSEL_CONNECTIVITY_REPORT.md`
- `CHANGELOG.md`
- `CHECKPOINT_STATE.json`
- `PROJECT_CHECKPOINT.md`
- `qa/`
- `data/vascular-network.json`
- `RUN_ON_MAC.command`
- `package.json`
- `qa/responsive-matrix.html`
- `qa/responsive-matrix.json`
- `qa/performance-summary.json`

## 3. Kiểm thử có bằng chứng

- Node 86/86, fail/skip/cancel 0; chạy 2026-10-31T13:55:11.289Z, qa/final-node.log; không gán thành một lần chạy mới khi resume.
- Module và HTML tự chứa đều 28/28, fail/skip 0, cùng buildId 7bec5272fdb914e87a8c2bc66af7255554889834e91ffc560387fcbe5d4a2857; qa/browser-local.json và qa/browser-offline.json.
- qa/native-final.json cùng buildId: A có 8 rendered frames trước pointerup, A/mesh đổi, B giữ; E-STOP giữa kéo dừng 1.577°, reset bị chặn, mở khóa không replay.
- Native LIH kéo Y: 7 frame trước release, mesh/bàn đổi, hai monitor giữ pixel; collision chặn 43.377°, kéo lùi trước release tới 28.6° thoát chặn.
- 126 đoạn, 147 nút, 150 cạnh, 40/40 routes; sai junction 0 mm. Quan sát các vùng 3D, camera và UI bốn ngõ vào; không thay thế thẩm định chuyên gia.
- 29/29 kiểm cú pháp JS/MJS/Bash; app/dist và hai HTML khớp byte; HTML không cần asset ngoài. Console ứng dụng không có lỗi trong log thu được; extension của môi trường được tách riêng.
- 05/11/2026: 16/16 CSS viewport/workspace cases; scene + hai monitor có pixel, không tràn ngang, E-STOP hit-test không bị che; qa/responsive-matrix.json. Không phải thiết bị cảm ứng thật.

Test tự động gần nhất: {"at":"2026-10-31T13:55:11.289Z","node":"v24.22.1","total":86,"passed":86,"failed":0,"exitCode":0}.

Build gần nhất: {"at":"2026-11-05T02:58:53.701Z","status":"passed","offline":"DSA_BIPLANE_NEURO_OFFLINE.html"}.

## 4. Đang dở / chưa xác nhận

- Chưa kiểm WebGL2 GPU, file://, MacBook/Safari/Firefox và phần cứng cảm ứng; 30 FPS toàn ứng dụng chưa chứng minh.
- Giải phẫu tổng hợp, chưa thẩm định từng nhánh bởi chuyên gia/CTA; mô hình va chạm chưa đủ phụ kiện/chi hoặc CAD OEM.
- Catheter chưa lực/ma sát/guidewire; contrast chưa bơm chọn lọc/huyết động; chưa rotational angiography tái tạo, coil/stent và clinical assessment đầy đủ.

## 5. Bước tiếp theo theo thứ tự

1. Ưu tiên kiểm HTML trên MacBook và GPU WebGL2, đo hiệu năng thực; giữ log và ảnh đối chiếu Canvas2D.
2. Thẩm định đường đi/đường kính mạch với chuyên gia, bổ sung cung gan tay và các nhánh đại diện còn thiếu theo phạm vi giáo dục.
3. Kiểm các giới hạn C-arm/collision theo tài liệu cơ khí, cải thiện phép chiếu và catheter theo centerline.
4. Sau khi xác minh các nền tảng trên, phát triển contrast chọn lọc, roadmap, rotational acquisition và tình huống huấn luyện.

## 6. File khôi phục

Source root: `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4`.

- `app/` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/app`
- `dist/` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/dist`
- `DSA_BIPLANE_NEURO_OFFLINE.html` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/DSA_BIPLANE_NEURO_OFFLINE.html`
- `README.md` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/README.md`
- `TEST_REPORT.md` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/TEST_REPORT.md`
- `GEOMETRY_REFERENCE.md` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/GEOMETRY_REFERENCE.md`
- `ANATOMY_REFERENCE.md` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/ANATOMY_REFERENCE.md`
- `VESSEL_CONNECTIVITY_REPORT.md` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/VESSEL_CONNECTIVITY_REPORT.md`
- `data/vascular-network.json` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/data/vascular-network.json`
- `qa/native-final.json` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/qa/native-final.json`
- `qa/responsive-matrix.json` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/qa/responsive-matrix.json`
- `qa/browser-local.json` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/qa/browser-local.json`
- `qa/browser-offline.json` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/qa/browser-offline.json`
- `qa/responsive-final.json` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/qa/responsive-final.json`
- `preview.jpg` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/preview.jpg`
- `qa/willis-axial-final.jpg` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/qa/willis-axial-final.jpg`
- `qa/pelvis-final.jpg` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/qa/pelvis-final.jpg`
- `MANIFEST.sha256` → `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4/MANIFEST.sha256`

ZIP phiên này: `/workspace/scratch/493e63507542/DSA_BIPLANE_NEURO_ICONO_v0.4.zip`. Đã xuất tại chặng này; đọc MANIFEST.sha256 để kiểm tra gói.

## 7. Khôi phục và tiếp tục

Giải nén ZIP mới nhất vào thư mục riêng; kiểm MANIFEST.sha256 bằng `shasum -a 256 -c MANIFEST.sha256` từ thư mục vừa giải nén. Đọc checkpoint/TEST_REPORT trước. Source không có Git commit; buildId trong app/build-info.js và các báo cáo browser xác định phiên bản đã kiểm.

`npm test` → `npm run build` → `npm run dev`; mở localhost theo README. Nếu chưa đổi source liên quan, giữ các kết quả đã xác minh, không đổi timestamp thành lần chạy mới.

### Prompt tiếp tục

> Tiếp tục DSA BIPLANE NEURO LAB từ PROJECT_CHECKPOINT.md và MASTER_PROMPT_v0.4.md trong ZIP mới nhất. Kiểm tra source app/, CHECKPOINT_STATE.json, TEST_REPORT.md, qa/ và chạy npm test trước. Không dựng lại dự án. Ưu tiên các việc chưa xác nhận theo checkpoint; WebGL2 GPU/OEM chưa được xác thực nếu chưa có bằng chứng mới. Sửa source, chạy npm run build, kiểm tra HTML offline, cập nhật checkpoint và xuất ZIP. Không tự nhận đã chạy trên MacBook/iPad hoặc hứa chạy tiếp sau reset quota.

## 8. Duy trì checkpoint tự động

`npm test` chạy scripts/test.mjs và cập nhật kết quả thật vào checkpoint, kể cả thất bại. `npm run build` cập nhật trạng thái build sau khi tạo file. `npm run checkpoint` làm mới thời điểm/đường dẫn từ CHECKPOINT_STATE.json. Chặng tính năng và hạn chế cần được cập nhật trong CHECKPOINT_STATE.json bằng bằng chứng thực tế.
