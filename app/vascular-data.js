/* Synthetic adult, supine, arms beside body, forearms supinated (palms anterior).
 * All control coordinates and radii are millimetres in patient RAS, origin Willis.
 * Schema and reference keys: ANATOMY_REFERENCE.md. No patient dataset/mesh used. */
export const vascularSchema={version:1,units:'mm',coordinates:'RAS',origin:'Willis target',patient:'synthetic adult',forearms:'supinated',source:'OpenStax 20.5; Neuroangio; see ANATOMY_REFERENCE.md'};
export const vascularData=[];
function V(id,label,side,region,pointsMm,radiusMm,order=0,group='systemic',segment=''){
 vascularData.push({id,label,term:segment||id,side,region,pointsMm,radiusMm:Array.isArray(radiusMm)?radiusMm:[radiusMm,radiusMm*.82],order,group,segment,branchType:['acom','pcom--1','pcom-1'].includes(id)?'communicating':'artery',reference:region==='brain'?'NEURO':'OPENSTAX',assumption:'Synthetic centerline and radii; not measured patient anatomy'});
}
V('aorta-asc','ĐM chủ lên','Giữa','arch',[[16,20,-430],[20,24,-395],[16,25,-360]],[14,13]);
V('aortic','Cung động mạch chủ','Giữa','arch',[[16,25,-360],[4,20,-332],[-15,6,-324],[-32,-12,-330],[-44,-34,-355],[-42,-42,-390]],[13,11]);
V('aorta-thoracic','ĐM chủ xuống ngực','Trái','arch',[[-42,-42,-390],[-30,-44,-470],[-18,-43,-555],[-10,-42,-635]],[11,9]);
V('aorta-abdominal','ĐM chủ bụng → chia đôi L4','Giữa','pelvis',[[-10,-42,-635],[-8,-40,-685],[-6,-38,-735],[-4,-34,-795],[0,-28,-850]],[9,7]);
V('celiac','ĐM thân tạng · giản lược','Giữa','pelvis',[[-8,-40,-685],[-3,-24,-690],[5,-13,-694]],[3.8,2.6],1,'visceral');
V('sma','ĐM mạc treo tràng trên · giản lược','Giữa','pelvis',[[-6,-38,-735],[-1,-18,-748],[2,-8,-774]],[3.5,2.2],1,'visceral');
V('brachio','Thân ĐM cánh tay đầu','Phải','arch',[[4,20,-332],[18,20,-305],[32,14,-280]],[7,6]);
for(const [s,side]of [[-1,'Trái'],[1,'Phải']]){
 const P=p=>[p[0]*s,p[1],p[2]], path=ps=>ps.map(P),id=x=>`${x}-${s}`,arm=s===1?'arm-right':'arm-left';
 V(id('renal'),`ĐM thận ${side} · giản lược`,side,'pelvis',[[-6,-38,-735],P([24,-36,-733]),P([56,-32,-736]),P([72,-28,-740])],[3.1,2.2],1,'visceral');
 const subPath=s===1?[[32,14,-280],[52,4,-264],[80,-4,-256],[110,-6,-260]]:[[-32,-12,-330],[-44,-4,-290],[-64,-2,-262],[-88,-4,-256],[-110,-6,-260]];
 V(id('subclavian'),`ĐM dưới đòn ${side}`,side,arm,subPath,[5,4]);
 V(id('axillary'),`ĐM nách ${side}`,side,arm,path([[110,-6,-260],[155,0,-285],[182,7,-325],[192,10,-360]]),[4,3.3]);
 V(id('brachial'),`ĐM cánh tay ${side}`,side,arm,path([[192,10,-360],[204,14,-440],[214,20,-530],[222,24,-565]]),[3.3,2.4]);
 V(id('radial'),`ĐM quay ${side} · phía ngón cái`,side,arm,path([[222,24,-565],[243,28,-625],[260,29,-720],[271,30,-808]]),[1.8,1.25]);
 V(id('ulnar'),`ĐM trụ ${side} · phía ngón út`,side,arm,path([[222,24,-565],[210,19,-600],[222,26,-700],[235,28,-808]]),[2,1.4]);
 V(id('radial-hand'),`ĐM quay vùng bàn tay ${side}`,side,arm,path([[271,30,-808],[277,18,-835],[266,12,-858]]),[1.25,.9]);
 V(id('ulnar-hand'),`ĐM trụ vùng bàn tay ${side}`,side,arm,path([[235,28,-808],[237,29,-835],[243,27,-856]]),[1.4,1]);
 vascularData.push({id:id('palmar-arch'),label:`Cung gan tay nông ${side}`,term:'Palmar arch',side,region:arm,pointsMm:path([[243,27,-856],[250,25,-870],[260,20,-868],[266,12,-858]]),radiusMm:[1,.85],order:2,group:'systemic',segment:'',branchType:'communicating',reference:'OPENSTAX',assumption:'Synthetic palmar arch; not used for catheter shortcut'});
 V(id('digital-index'),`Nhánh ngón trỏ ${side}`,side,arm,path([[260,20,-868],[262,20,-892],[263,19,-918]]),[.65,.4]);
 V(id('digital-mid'),`Nhánh ngón giữa ${side}`,side,arm,path([[250,25,-870],[250,25,-898],[250,24,-924]]),[.65,.4]);
 V(id('iliac-common'),`ĐM chậu chung ${side}`,side,'pelvis',[[0,-28,-850],P([24,-15,-876]),P([43,0,-900])],[6,5]);
 V(id('iliac-internal'),`ĐM chậu trong đoạn gần ${side}`,side,'pelvis',path([[43,0,-900],[38,-22,-926],[31,-32,-949]]),[3.5,2.6]);
 V(id('iliac-external'),`ĐM chậu ngoài ${side}`,side,'pelvis',path([[43,0,-900],[62,18,-928],[76,28,-949]]),[4.7,4.3]);
 V(id('femoral-common'),`ĐM đùi chung ${side}`,side,'pelvis',path([[76,28,-949],[79,27,-966],[82,22,-990]]),[4.3,4]);
 V(id('femoral-deep'),`ĐM đùi sâu ${side}`,side,'pelvis',path([[82,22,-990],[105,-5,-1023],[108,-13,-1100]]),[3.1,2.2]);
 V(id('femoral-superficial'),`ĐM đùi nông ${side}`,side,'pelvis',path([[82,22,-990],[87,20,-1070],[86,8,-1170],[73,-9,-1260]]),[3.6,2.8]);
 V(id('popliteal'),`ĐM khoeo ${side}`,side,'pelvis',path([[73,-9,-1260],[69,-21,-1330],[70,-24,-1395]]),[2.8,2.3]);
 V(id('tibial-ant'),`ĐM chày trước ${side}`,side,'pelvis',path([[70,-24,-1395],[81,2,-1448],[84,14,-1570],[82,25,-1675]]),[1.7,1.1]);
 V(id('tibial-post'),`ĐM chày sau ${side}`,side,'pelvis',path([[70,-24,-1395],[65,-21,-1480],[62,-16,-1595],[64,-10,-1680]]),[1.8,1.15]);
 const ccaOrigin=s===1?[32,14,-280]:[-15,6,-324];
 V(id('cca'),`ĐM cảnh chung ${side}`,side,'neck',[ccaOrigin,P([28,10,-235]),P([26,9,-170]),P([27,10,-114])],[3.5,3.1]);
 V(id('eca'),`ĐM cảnh ngoài ${side}`,side,'neck',path([[27,10,-114],[24,18,-96],[28,25,-75],[36,24,-52]]),[2.7,2],1,'external');
 V(id('facial'),`ĐM mặt ${side}`,side,'neck',path([[24,18,-96],[38,44,-82],[46,58,-48],[32,74,-16]]),[1.4,.8],2,'external');
 V(id('maxillary'),`ĐM hàm ${side}`,side,'neck',path([[36,24,-52],[38,42,-40],[30,58,-34]]),[1.6,1],2,'external');
 V(id('temporal'),`ĐM thái dương nông ${side}`,side,'neck',path([[36,24,-52],[62,24,-18],[70,24,32],[64,26,68]]),[1.5,.7],2,'external');
 V(id('occipital'),`ĐM chẩm ${side}`,side,'neck',path([[28,25,-75],[38,-22,-68],[46,-64,-40],[42,-84,-2]]),[1.4,.8],2,'external');
 V(id('ica-cerv'),`ICA C1 cổ ${side}`,side,'neck',path([[27,10,-114],[32,2,-92],[30,-8,-68],[24,-14,-44]]),[2.8,2.5],1,'anterior','C1');
 V(id('ica-pet'),`ICA C2 đá ${side}`,side,'brain',path([[24,-14,-44],[24,-13,-34],[18,-6,-30],[13,0,-29]]),[2.5,2.4],2,'anterior','C2');
 V(id('ica-lac'),`ICA C3 lacerum ${side}`,side,'brain',path([[13,0,-29],[14,2,-25],[15,1,-21]]),[2.4,2.35],2,'anterior','C3');
 V(id('ica-cav'),`ICA C4 xoang hang ${side}`,side,'brain',path([[15,1,-21],[16,-3,-17],[18,9,-15],[21,18,-12],[22,21,-7]]),[2.35,2.3],3,'anterior','C4');
 V(id('ica-clin'),`ICA C5 clinoid ${side}`,side,'brain',path([[22,21,-7],[21,20,-4],[19,16,-2]]),[2.3,2.25],3,'anterior','C5');
 V(id('ica-c6'),`ICA C6 mắt ${side}`,side,'brain',path([[19,16,-2],[18,10,-1],[19,5,1]]),[2.25,2.1],4,'anterior','C6');
 V(id('ica-oph'),`ICA C7 thông / tận ${side}`,side,'brain',path([[19,5,1],[20,3,3],[21,1,5]]),[2.1,1.9],4,'anterior','C7');
 V(id('oph'),`ĐM mắt ${side}`,side,'brain',path([[19,16,-2],[24,34,-2],[29,52,-1]]),[.9,.6],5,'anterior');
 V(id('pcom'),`ĐM thông sau ${side}`,side,'brain',path([[19,5,1],[20,-8,-1],[21,-22,-4]]),[.8,.75],5,'anterior');
 V(id('achoroid'),`ĐM mạch mạc trước ${side}`,side,'brain',path([[20,3,3],[24,-4,0],[28,-14,1],[29,-25,8]]),[.6,.4],5,'anterior');
 V(id('m1'),`M1 ${side} — ĐM não giữa`,side,'brain',path([[21,1,5],[32,0,4],[43,2,5],[51,5,8]]),[1.8,1.5],5,'anterior','M1 sphenoidal');
 V(id('m2sup'),`M2 đảo · nhánh trên ${side}`,side,'brain',path([[51,5,8],[53,12,22],[55,21,35],[57,26,43]]),[1.35,1],6,'anterior','M2 insular');
 V(id('m2inf'),`M2 đảo · nhánh dưới ${side}`,side,'brain',path([[51,5,8],[54,-9,13],[57,-24,23],[60,-36,28]]),[1.25,.95],6,'anterior','M2 insular');
 V(id('m3a'),`M3 nắp · nhánh trên ${side}`,side,'brain',path([[57,26,43],[65,28,45],[72,24,48]]),[1,.85],7,'anterior','M3 opercular');
 V(id('m3b'),`M3 nắp · nhánh dưới ${side}`,side,'brain',path([[60,-36,28],[68,-39,32],[75,-35,37]]),[.95,.8],7,'anterior','M3 opercular');
 V(id('m4frontal'),`M4 nhánh vỏ trán ${side}`,side,'brain',path([[72,24,48],[71,38,61],[64,44,77],[49,40,90]]),[.85,.45],8,'anterior','M4 cortical');
 V(id('m4central'),`M4 nhánh trung tâm ${side}`,side,'brain',path([[72,24,48],[76,10,62],[68,4,86],[51,0,103]]),[.85,.45],8,'anterior','M4 cortical');
 V(id('m4temporal'),`M4 nhánh thái dương ${side}`,side,'brain',path([[75,-35,37],[77,-20,14],[71,-13,-7],[60,-3,-16]]),[.8,.45],8,'anterior','M4 cortical');
 V(id('m4parietal'),`M4 nhánh đỉnh ${side}`,side,'brain',path([[75,-35,37],[72,-46,56],[61,-51,77],[43,-47,92]]),[.8,.45],8,'anterior','M4 cortical');
 V(id('a1'),`A1 ${side} — ĐM não trước`,side,'brain',path([[21,1,5],[12,9,6],[3.5,16,7]]),[1.4,1.25],5,'anterior','A1');
 V(id('a2'),`A2 dưới gối thể chai ${side}`,side,'brain',path([[3.5,16,7],[4,28,14],[4.5,41,25],[5,46,37]]),[1.25,1.1],6,'anterior','A2');
 V(id('a3'),`A3 quanh gối thể chai ${side}`,side,'brain',path([[5,46,37],[5,48,48],[5,40,59],[5,29,63]]),[1.1,1],7,'anterior','A3');
 V(id('aca-dist'),`A4 quanh thể chai ${side}`,side,'brain',path([[5,29,63],[5,12,66],[5,-8,66],[5,-26,63]]),[1,.85],8,'anterior','A4 pericallosal');
 V(id('a5'),`A5 quanh thể chai xa ${side}`,side,'brain',path([[5,-26,63],[5,-44,57],[5,-56,46],[5,-58,34]]),[.85,.5],9,'anterior','A5');
 V(id('callosomarginal'),`ĐM bờ thể chai ${side}`,side,'brain',path([[5,46,37],[7,56,56],[8,45,82],[9,15,100],[10,-14,104]]),[.95,.5],8,'anterior');
 V(id('frontopolar'),`ACA nhánh trán cực ${side}`,side,'brain',path([[4.5,41,25],[9,63,28],[14,75,41],[14,68,64]]),[.7,.4],7,'anterior');
 V(id('lenticulo'),`Nhóm xuyên M1 ${side} · giản lược`,side,'brain',path([[32,0,4],[28,-1,16],[24,-2,30]]),[.3,.16],6,'anterior');
 const v1Origin=s===1?[52,4,-264]:[-64,-2,-262];
 V(id('vert-v1'),`ĐM đốt sống V1 ${side}`,side,'neck',[v1Origin,P([36,-16,-230]),P([25,-26,-194])],[1.9,1.8],0,'posterior','V1');
 V(id('vert-v2'),`ĐM đốt sống V2 C6–C2 ${side}`,side,'neck',path([[25,-26,-194],[24,-29,-162],[23,-31,-128],[23,-34,-92]]),[1.8,1.7],1,'posterior','V2');
 V(id('vert-v3'),`ĐM đốt sống V3 vòng C1 ${side}`,side,'neck',path([[23,-34,-92],[32,-40,-78],[34,-56,-68],[24,-60,-61],[14,-46,-55]]),[1.7,1.65],2,'posterior','V3');
 V(id('vert'),`ĐM đốt sống V4 nội sọ ${side}`,side,'brain',path([[14,-46,-55],[13,-38,-42],[8,-32,-31],[0,-29,-26]]),[1.65,1.6],2,'posterior','V4');
 V(id('pica'),`PICA ${side}`,side,'brain',path([[13,-38,-42],[16,-46,-47],[25,-62,-44],[36,-68,-32],[42,-55,-22]]),[.95,.55],3,'posterior');
 V(id('aica'),`AICA ${side}`,side,'brain',[[0,-27,-16],P([17,-29,-18]),P([33,-36,-25]),P([42,-45,-22])],[.8,.5],4,'posterior');
 V(id('sca'),`SCA ${side}`,side,'brain',[[0,-24,-3],P([16,-26,-4]),P([33,-35,-6]),P([41,-48,-7])],[.95,.55],5,'posterior');
 V(id('p1'),`P1 ${side} — ĐM não sau`,side,'brain',[[0,-23,0],P([12,-25,-1]),P([21,-22,-4])],[1.5,1.35],5,'posterior','P1');
 V(id('p2'),`P2 quanh trung não ${side}`,side,'brain',path([[21,-22,-4],[30,-29,0],[31,-43,7],[25,-55,9]]),[1.35,1.1],6,'posterior','P2');
 V(id('p3'),`P3 bể củ não sinh tư ${side}`,side,'brain',path([[25,-55,9],[20,-65,13],[16,-72,19]]),[1.1,.9],7,'posterior','P3');
 V(id('p4'),`P4 nhánh cựa ${side}`,side,'brain',path([[16,-72,19],[13,-85,21],[12,-96,29],[14,-101,42]]),[.9,.45],8,'posterior','P4 cortical');
 V(id('parieto-occipital'),`PCA nhánh đỉnh–chẩm ${side}`,side,'brain',path([[16,-72,19],[15,-79,42],[17,-78,61],[19,-65,79]]),[.9,.45],8,'posterior');
 V(id('pca-temporal'),`PCA nhánh thái dương dưới ${side}`,side,'brain',path([[31,-43,7],[40,-47,-5],[49,-39,-15],[57,-26,-14]]),[.8,.4],7,'posterior');
}
V('acom','ĐM thông trước','Giữa','brain',[[-3.5,16,7],[0,17,7],[3.5,16,7]],[.8,.8],6,'anterior','ACom');
V('basilar','ĐM thân nền','Giữa','brain',[[0,-29,-26],[0,-27,-16],[0,-25,-8],[0,-24,-3],[0,-23,0]],[1.9,1.7],3,'posterior');
V('pontine','Nhóm xuyên cầu não · giản lược','Giữa','brain',[[0,-25,-8],[0,-37,-9],[0,-44,-10]],[.35,.2],4,'posterior');
export const accessSites=[
 {id:'femoral-right',name:'Đùi phải',pointMm:[79,27,-966],vessel:'femoral-common-1'},
 {id:'femoral-left',name:'Đùi trái',pointMm:[-79,27,-966],vessel:'femoral-common--1'},
 {id:'radial-right',name:'Quay phải',pointMm:[271,30,-808],vessel:'radial-1'},
 {id:'radial-left',name:'Quay trái',pointMm:[-271,30,-808],vessel:'radial--1'}
];
export const regions=[['all','Toàn mạng'],['brain','Não / Willis'],['neck','Cảnh–đốt sống'],['arch','Ngực / cung chủ'],['arm-right','Tay phải'],['arm-left','Tay trái'],['pelvis','Chậu–đùi']];
