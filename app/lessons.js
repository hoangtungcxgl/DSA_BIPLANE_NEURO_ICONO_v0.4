import {vesselCenter} from './anatomy.js';
import {dist,geometrySignature} from './geometry.js';
export const lessons=[
 ['Nhận diện thiết bị','Bấm đúng nhãn Nguồn A trên mô hình. Đầu phát tia khác detector thu nhận ảnh.'],
 ['Đưa mục tiêu vào tâm','Chọn M1 trái rồi dịch bàn để mục tiêu trùng isocenter trên cả hai bình diện. Đưa mạch chọn vào tâm cũng là một lệnh dịch bàn hợp lệ.'],
 ['Dự đoán ảnh khi dịch bàn','Ở Neuro, dịch bàn ít nhất 2 cm sang −X (bên phải bệnh nhân). Chọn dự đoán hướng mạch trên ảnh A. B giữ lateral: dịch gần theo trục tia chủ yếu đổi độ phóng đại.'],
 ['LAO / cranial','Đặt A ở LAO 20°, cranial 10°. Giữ nguyên góc B; tắt phối hợp nếu đang bật.'],
 ['Thu hai bình diện','Chọn plane A + B và Thu ảnh sau khi máy dừng. Mỗi plane phải có ảnh thu mới.'],
 ['Đỗ bình diện B','Dùng Park B và chờ kết thúc. Cụm nguồn–detector B phải ra khỏi vùng đầu, không chỉ đổi góc về 0°.'],
 ['Roadmap mất đăng ký','Về Neuro. Trong Thuốc, mask & ảnh trừ, chọn thời điểm thuốc 2,5 s → Thu ảnh → Roadmap 2D. Sau đó dịch bàn vài cm và nhận biết cảnh báo mất đăng ký.']
];
export function evaluateLesson(index,s,b,prediction){
 if(!b)return [false,'Bấm Bắt đầu bài để ghi lại trạng thái ban đầu.'];
 let ok=false,reason='';
 if(index===0){ok=s.actions.slice(b.actions.length).includes('identify:Nguồn A');reason='Nguồn A là cụm vỏ dày dưới đầu ở Neuro. Nhãn vàng; detector là tấm phẳng phía trên.';}
 if(index===1){ok=s.selectedVessel==='m1--1'&&dist(vesselCenter(s.selectedVessel,s.table),[0,0,0])<.002&&!s.moving&&Math.abs(s.bParkZ)<.001;reason='Tâm mạch M1 cần cách isocenter dưới 2 mm trong mô hình và B phải ở vị trí làm việc.';}
 if(index===2){ok=s.table[0]-b.table[0]<=-.019&&prediction==='left'&&Math.abs(s.aPrimary)<1&&!s.moving;reason='Ảnh A theo quy ước hiển thị R bên trái: bệnh nhân dịch sang phải (−X) thì mạch dịch trái ảnh. Camera phòng không đổi quy tắc này.';}
 if(index===3){ok=Math.abs(s.aPrimary-20)<.1&&Math.abs(s.aCran-10)<.1&&Math.abs(s.bPrimary-b.bPrimary)<.1&&Math.abs(s.bCran-b.bCran)<.1&&!s.moving;reason='DICOM +primary là LAO; +secondary là cranial. Góc B cần giữ độc lập.';}
 if(index===4){ok=s.actions.slice(b.actions.length).includes('acquire:AB')&&s.exposures.A>b.exposures.A&&s.exposures.B>b.exposures.B;reason='Chỉ chế độ A + B mới ghi ảnh đồng thời trên cả hai plane. Xem trước không được tính.';}
 if(index===5){ok=s.bParkZ<=-2.14&&!s.moving;reason='Park B dịch xe treo 2,15 m về phía đầu trong mô hình; Home vẫn ở isocenter.';}
 if(index===6){ok=s.roadmap&&['A','B'].some(p=>s.roadmaps[p]&&s.roadmaps[p].signature!==geometrySignature(s,p));reason='Roadmap 2D là raster đã thu. Đổi bàn, góc, SID, FOV hoặc collimation sẽ mất đăng ký; cần thu lại.';}
 return [ok,(ok?'✓ Đạt. ':'Chưa đạt. ')+reason];
}
