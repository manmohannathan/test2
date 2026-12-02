// Original vector character animation. Illustrative scenes, not surveyed interiors.
// Pure frame renderer shared by the browser gallery and optional film export.
export function renderStoryFrame(c,{target,point,time=0,variant=0,language='en'}){
 const W=960,H=600,t=time%12,phase=Math.floor(t/4),u=(t%4)/4;
 const P={ink:'#32313f',paper:'#e8dcc8',wall:'#d5d6c7',shadow:'#a6aca3',teal:'#548b86',deep:'#375d61',blue:'#758caa',cream:'#fff0d5',wood:'#b68063',light:'#f7cc89',red:'#bb7065',skin:'#dbaa86',navy:'#3c4c66',purple:'#857798'};
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 const col=x=>P[x]||x;
 function path(points,fill,stroke='ink',width=2){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));if(fill){c.closePath();c.fillStyle=col(fill);c.fill()}if(stroke){c.strokeStyle=col(stroke);c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke()}}
 function box(x,y,w,h,fill,stroke='ink',r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col(fill);c.fill();if(stroke){c.strokeStyle=col(stroke);c.lineWidth=2;c.stroke()}}
 function ellipse(x,y,rx,ry,fill,stroke=null){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col(fill);c.fill();if(stroke){c.strokeStyle=col(stroke);c.lineWidth=2;c.stroke()}}
 function line(p,color='ink',w=2){path(p,null,color,w)}
 function curve(p,color='ink',w=2){c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));c.strokeStyle=col(color);c.lineWidth=w;c.lineCap='round';c.stroke()}
 function text(s,x,y,size=20,color='ink',align='left'){c.fillStyle=col(color);c.textAlign=align;c.font=`500 ${size}px Manrope, sans-serif`;c.fillText(s,x,y);}
 function tree(x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);line([[0,0],[2,-100]],'deep',6);ellipse(-18,-105,32,48,'teal');ellipse(15,-125,31,48,'deep');ellipse(37,-91,30,35,'teal');c.restore()}
 function plant(x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);path([[-20,0],[20,0],[15,34],[-14,34]],'wood');for(let i=0;i<5;i++){const dx=(i-2)*19;curve([0,0,dx/3,-20,dx,-35,dx,-65+(i%2)*18],'deep',3);c.save();c.translate(dx,-57+(i%2)*18);c.rotate((i-2)*.4);ellipse(0,0,10,25,i%2?'deep':'teal');c.restore()}c.restore()}
 function room(){
  box(0,0,960,600,'paper',null);box(0,0,960,405,'wall',null);
  path([[0,0],[110,65],[110,405],[0,475]],'#bdc5b9',null);path([[960,0],[860,65],[860,405],[960,475]],'#b5b9ac',null);
  path([[0,0],[960,0],[860,65],[110,65]],'#e8e4d6',null);line([[110,65],[860,65],[860,405],[110,405],[110,65]],'shadow');
  path([[110,405],[860,405],[960,600],[0,600]],'#c2a68f',null);
  for(let i=0;i<8;i++)line([[110+i*108,405],[-200+i*195,600]],'#9e897e',1);
  for(const y of [437,479,531,593])line([[0,y],[960,y]],'#a58e7c',1);
  box(580,102,235,231,'deep');box(592,114,211,206,'cream',null);
  const sky=c.createLinearGradient(0,114,0,320);sky.addColorStop(0,'#9fbcc3');sky.addColorStop(1,'#e4dec5');c.fillStyle=sky;c.fillRect(598,120,199,194);
  ellipse(755,153,26,26,'light');tree(632,321,.65);tree(777,339,.8);box(592,289,211,25,'blue',null);
  line([[697,114],[697,320]],'deep',7);line([[592,207],[803,207]],'deep',6);box(575,329,246,11,'wood');
  path([[597,320],[802,320],[911,546],[506,546]],'#fce9b63a',null);
  box(173,112,205,104,'paper','shadow',2);box(188,124,175,80,'cream',null);
  line([[215,185],[241,149],[271,172],[303,141],[334,168]],'teal',4);
  for(const x of [310,620]){line([[x,0],[x,66]],'ink',2);path([[x-48,66],[x+48,66],[x+65,83],[x-65,83]],'deep');box(x-47,83,94,6,'light',null)}
  plant(837,370,.9);
 }
 function chair(x,y){box(x-25,y-57,50,46,'teal','ink',9);box(x-30,y-3,60,10,'deep','ink',4);line([[x-20,y+7],[x-24,y+58]],'ink',5);line([[x+20,y+7],[x+24,y+58]],'ink',5)}
 function desk(x,y,w=260){path([[x,y],[x+w,y],[x+w+26,y+25],[x-20,y+25]],'wood');box(x-20,y+25,w+46,13,'wood');for(const dx of [0,w])path([[x+dx,y+38],[x+dx+8,y+38],[x+dx+5,y+130],[x+dx-3,y+130]],'deep');}
 function screen(x,y,k=1,mode='code'){
  c.save();c.translate(x,y);c.scale(k,k);box(-43,-66,86,62,'navy','ink',5);box(-36,-59,72,47,'deep',null,2);line([[0,-4],[0,6]],'ink',5);box(-21,5,42,4,'navy');
  if(mode==='chart'){for(let i=0;i<4;i++)box(-28+i*15,-20-i*7-3*Math.sin(t+i),10,10+i*7,'light',null)}
  else if(mode==='game'){box(-33,-52,66,36,'blue',null);line([[-32,-20],[30,-20]],'cream',2);const x=-25+((t*8)%44);box(x,-32,9,12,'light',null);for(let i=0;i<3;i++)ellipse(-20+i*20,-41,2,2,'cream')}
  else for(let i=0;i<4;i++)line([[-28,-49+i*9],[-8+((i+Math.floor(t))%3)*14,-49+i*9]],i%2?'cream':'teal',3);
  c.restore();
 }
 function books(x,y){for(let i=0;i<5;i++)box(x+i*13,y-42+(i%2)*5,10,42-(i%2)*5,['teal','red','cream','blue','purple'][i]);}
 function shelf(x,y){box(x,y,135,210,'wood');box(x+7,y+7,121,196,'paper',null);for(let i=0;i<3;i++){books(x+17,y+56+i*65);box(x+7,y+57+i*65,121,7,'wood');}}
 function book(x,y,open=1){path([[x-35,y],[x,y+3],[x,y+20],[x-35,y+15]],'cream');path([[x,y+3],[x+35*open,y-4],[x+35*open,y+12],[x,y+20]],'paper');line([[x-28,y+7],[x-6,y+9]],'shadow');}
 // Articulated original characters: walking, looking, pointing and working.
 function person(x,y,{scale=1,walk=0,pose='idle',facing=1,shirt='teal',female=false}={}){
  const gait=Math.sin(t*8)*walk,bob=Math.abs(Math.sin(t*8))*walk*3,blink=Math.sin(t*1.9+(female?2:0))>.986;
  c.save();c.translate(x,y-bob);c.scale(scale*facing,scale);
  ellipse(0,5,36,9,'#32313f25');
  const hip=[[-12,-61],[12,-61]],feet=[[-16+gait*17,0],[18-gait*17,0]];
  for(let i=0;i<2;i++){line([hip[i],[feet[i][0]*.65,-29],feet[i]],'navy',16);box(feet[i][0]-9,-4,27,10,'ink',null,5)}
  path([[-25,-128],[18,-130],[29,-66],[-25,-61],[-31,-96]],shirt,'ink',2.5);path([[-7,-138],[9,-137],[13,-122],[0,-116],[-12,-127]],'skin');
  // Hair silhouette, ears, face, nose and a restrained smile.
  ellipse(-2,-164,30,35,'ink');if(female)ellipse(-27,-156,16,25,'ink');
  ellipse(5,-157,24,29,'skin','ink');ellipse(-17,-155,7,10,'skin','ink');
  path([[-19,-174],[-12,-190],[10,-191],[28,-176],[22,-169],[13,-179],[3,-165],[-8,-173]],'ink');
  line([[3,-166],[10,-167]],'ink',2);line([[18,-166],[24,-165]],'ink',2);
  if(blink){line([[4,-159],[9,-159]],'ink',2);line([[19,-159],[23,-159]],'ink',2)}else{ellipse(7,-158,2,3,'ink');ellipse(21,-158,2,3,'ink')}
  line([[15,-157],[17,-149],[13,-148]],'#946e5c',1.5);curve([5,-141,10,-137,16,-137,21,-141],'ink',1.6);
  const gesture=pose==='point'?Math.sin(t*2)*4:0;
  let hand=pose==='point'?[77,-134+gesture]:pose==='work'?[57,-89+Math.sin(t*7)*2]:pose==='read'?[47,-95]:pose==='cup'?[37,-137+Math.sin(t)*3]:[34+gait*12,-66];
  line([[-22,-115],[-36,-88],[-31-gait*10,-66]],shirt,14);ellipse(-31-gait*10,-65,7,8,'skin','ink');
  line([[19,-115],[38,-95],hand],shirt,15);line([[38,-95],hand],'skin',10);ellipse(...hand,7,7,'skin','ink');
  if(pose==='cup'){box(hand[0]-6,hand[1]-13,18,22,'cream','ink',4);curve([hand[0]+12,hand[1]-9,hand[0]+26,hand[1]-13,hand[0]+26,hand[1]+8,hand[0]+12,hand[1]+5],'cream',4)}
  if(pose==='read')book(42,-93,.85+.15*Math.sin(t));
  c.restore();
 }
 const kind=point.sceneType||'office';
 function campus(){
  room();const focus=variant===1||phase===1;
  if(['lab','code','research','game'].includes(kind)){
   shelf(125,235);chair(335,390);chair(570,390);
   person(335,433,{scale:.96,pose:phase===0?'idle':'work',shirt:'blue'});person(570,433,{scale:.96,pose:phase===2?'point':'work',shirt:'red',female:true});
   desk(305,330,415);screen(406,330,1.15,kind==='research'?'chart':kind==='game'?'game':'code');screen(652,330,1.15,kind==='game'?'game':'code');
   box(331,341,73,9,'navy');box(580,341,73,9,'navy');
   if(kind==='lab'){for(let i=0;i<4;i++){box(176,250+i*28,57,22,'navy');ellipse(224,260+i*28,3,3,(Math.floor(t*2)+i)%3?'teal':'light')}}
   if(kind==='research'){box(449,135,94,103,'paper');for(let i=0;i<3;i++)box(461+i*23,205-i*16,15,18+i*16,'purple',null)}
  }else if(kind==='support'){
   shelf(145,237);person(437,413,{scale:.9,pose:phase===1?'point':'idle',shirt:'blue'});
   box(301,331,333,137,'teal');box(286,321,365,20,'wood');screen(407,317,.85);books(552,321);
   person(690-105*smooth(t/3),500,{scale:1.05,walk:t<3?1:0,pose:phase===2?'read':'idle',shirt:'red',female:true});
   if(phase>0){box(501,313,40,7,'cream');line([[507,314],[534,314]],'ink')}
  }else if(kind==='lecture'||kind==='language'){
   box(152,113,388,176,'deep');if(kind==='language'){text('Hello',191,166,34,'cream');text('Selamat datang',191,210,26,'cream');text('Knowledge connects us.',191,253,19,'paper')}else{line([[184,255],[184,153],[492,153]],'cream',2);for(let i=0;i<4;i++)box(215+i*62,233-i*21,29,24+i*21,'light',null)}
   person(572,387,{scale:.86,pose:phase===1?'point':'idle',shirt:'purple',female:true});
   for(const [x,y,cl] of [[255,469,'teal'],[475,503,'blue'],[720,493,'red']]){chair(x,y-45);person(x,y,{scale:.9,pose:'read',shirt:cl});desk(x-38,y-93,135);book(x+21,y-96)}
  }else if(kind==='cafe'){
   box(130,240,270,156,'teal');box(116,228,300,17,'wood');for(let i=0;i<5;i++){box(150+i*43,198,25,30,'cream','ink',5);ellipse(162+i*43,199,12,4,'wood')}
   person(520,459,{scale:.95,pose:phase===1?'cup':'idle',shirt:'red',female:true});person(709,461,{scale:.95,pose:'read',shirt:'blue'});desk(488,369,265);box(641,352,36,17,'cream','ink',5);ellipse(659,352,18,5,'red');book(704,364);
   curve([548,332,538,315,558,311,547,293],'#ffffff99',3);
  }else if(kind==='observatory'){
   // Observatory is listed on Floor 13; equipment and architecture here are illustrative.
   box(580,102,235,231,'navy');for(let i=0;i<16;i++)ellipse(596+(i*43)%200,117+(i*29)%195,1.5,1.5,'cream');ellipse(750,150,22,22,'cream');ellipse(760,144,22,22,'navy');
   shelf(130,235);line([[600,300],[551,466]],'ink',7);line([[600,300],[652,466]],'ink',7);line([[600,300],[598,469]],'ink',7);
   c.save();c.translate(604,277);c.rotate(-.38+Math.sin(t*.35)*.05);box(-66,-20,163,40,'cream','ink',7);box(76,-26,27,52,'deep');box(-86,-10,24,21,'navy');c.restore();
   person(456+smooth(t/3)*35,470,{scale:1.06,walk:t<3?.3:0,pose:phase===1?'point':'idle',shirt:'purple',female:true});
   desk(229,357,165);book(296,353);
  }else{
   shelf(130,226);const meeting=kind==='meeting'||kind==='finance';
   if(meeting){box(409,121,133,146,'cream');for(let i=0;i<3;i++)box(425+i*34,226-i*24,20,23+i*24,'blue',null)}
   chair(448,405);person(437,463,{scale:.98,pose:phase===1?'point':'read',shirt:'teal'});
   chair(695,405);person(678,466,{scale:.96,pose:phase===2?'point':'idle',shirt:'red',female:true});
   desk(355,353,365);book(438,351);screen(617,351,1,kind==='finance'?'chart':'code');books(348,353);
  }
  if(phase===2&&['lab','code','game','research'].includes(kind)){
   // A visible result of the work, rather than decorative movement.
   c.save();c.globalAlpha=smooth(u*3);box(367,249,73,45,'cream','deep',7);line([[383,270],[394,280],[422,258]],'teal',5);c.restore();
  }
 }
 function outdoor(){
  const g=c.createLinearGradient(0,0,0,600);g.addColorStop(0,'#9aadb8');g.addColorStop(.7,'#e9d9bd');g.addColorStop(1,'#d0b69c');c.fillStyle=g;c.fillRect(0,0,W,H);
  ellipse(792,120,42,42,'#f8dfae');for(let i=0;i<3;i++){const x=(i*340+t*4)%1100-80;ellipse(x,85+i*28,91,13,'#ede8da88')}
  box(0,405,960,195,'#d1bda1',null);for(let i=0;i<5;i++)line([[0,430+i*i*8],[960,430+i*i*8]],'#b2a28c',1);
 }
 function clockTower(){
  outdoor();tree(118,413,1.6);tree(837,415,1.4);
  path([[344,447],[621,447],[658,471],[303,471]],'shadow');box(355,189,255,260,'cream');
  for(const x of [380,525]){box(x,338,59,109,'wall');c.beginPath();c.arc(x+29.5,338,29.5,Math.PI,0);c.fillStyle=P.deep;c.fill();box(x,338,59,111,'deep',null);line([[x+29,321],[x+29,449]],'wood',3)}
  const lift=point.key==='roof'&&phase===1?smooth(u*2)*28:0;
  path([[318,191-lift],[481,94-lift],[651,191-lift]],'red');line([[336,183-lift],[626,183-lift]],'wood',4);
  ellipse(482,265,57,57,'paper','ink');for(let i=0;i<12;i++){const a=i*Math.PI/6;line([[482+Math.sin(a)*46,265-Math.cos(a)*46],[482+Math.sin(a)*51,265-Math.cos(a)*51]],'ink',2)}
  const a=t*.5;line([[482,265],[482+Math.sin(a)*43,265-Math.cos(a)*43]],'ink',3);line([[482,265],[482+Math.sin(a/12+1)*27,265-Math.cos(a/12+1)*27]],'deep',5);ellipse(482,265,4,4,'wood');
  const x=point.key==='path'?180+smooth(t/10)*560:277+smooth(t/3)*45;
  person(x,508,{scale:.9,walk:point.key==='path'?1:t<3?.4:0,pose:phase===1?'point':'idle',shirt:'teal',female:true});
  if(point.key==='clock'&&phase===2){box(100,136,145,88,'cream','ink',8);text('12 : 1',172,190,29,'ink','center');line([[201,224],[241,251]],'ink',2)}
 }
 function coast(){
  outdoor();box(0,340,960,188,'blue',null);for(let j=0;j<6;j++){const p=[];for(let x=0;x<=960;x+=12)p.push([x,355+j*26+Math.sin(x*.025-t*1.2+j)*4]);line(p,'#b5cdcc',2)}
  box(0,458,960,142,'paper',null);line([[0,460],[960,460]],'wood',5);
  if(point.key==='hall'){
   box(180,247,570,176,'cream');for(let x=200;x<750;x+=60){box(x,252,42,149,'#7fa5a6');line([[x+21,252],[x+21,401]],'deep')}
   const lift=phase===1?Math.sin(u*Math.PI)*45:0;
   c.beginPath();c.moveTo(130,252-lift);c.bezierCurveTo(277,54-lift,627,54-lift,795,252-lift);c.strokeStyle=P.deep;c.lineWidth=19;c.stroke();
   for(let i=0;i<5;i++)curve([170+i*130,252-lift,250+i*90,125-lift,400+i*50,115-lift,775,252-lift],'teal',2);
   person(277+smooth(t/7)*170,506,{scale:.84,walk:t<7?1:0,pose:phase===2?'point':'idle',shirt:'red'});
  }else if(point.key==='fountain'){
   ellipse(500,420,190,40,'deep','ink');ellipse(500,410,176,32,'blue');
   for(let i=0;i<7;i++){const h=90+50*Math.sin(t*.7);curve([500,408,500+(i-3)*15,410-h*2,500+(i-3)*35,410-h*2,500+(i-3)*47,410],'#def0ed',3);ellipse(500+(i-3)*47,410,9+Math.sin(t*3+i)*3,3,'cream')}
   person(220,499,{scale:1,pose:phase===1?'point':'idle',shirt:'purple',female:true});plant(809,450,.9);
  }else{
   for(let x=70;x<960;x+=130)line([[x,456],[x,408]],'deep',5);line([[0,410],[960,410]],'deep',3);
   const bx=190+t*38;path([[bx-50,367],[bx+63,367],[bx+35,390],[bx-32,390]],'cream');line([[bx,365],[bx,271]],'wood',3);path([[bx+5,280],[bx+5,356],[bx+57,356]],'red');
   person(160+smooth(t/10)*600,530,{scale:.94,walk:t<10?1:0,pose:phase===2?'point':'idle',shirt:'teal'});
  }
 }
 function memorial(){
  outdoor();tree(110,416,1.6);tree(858,412,1.5);box(0,400,960,75,'#9cae91',null);path([[350,430],[600,430],[760,600],[193,600]],'paper');
  if(point.key==='arch'){
   box(291,224,59,221,'paper');box(625,224,59,221,'paper');c.beginPath();c.ellipse(487,228,167,105,0,Math.PI,Math.PI*2);c.strokeStyle=P.deep;c.lineWidth=41;c.stroke();c.strokeStyle=P.blue;c.lineWidth=24;c.stroke();
   person(472,523-smooth(t/10)*95,{scale:1-smooth(t/10)*.2,walk:t<10?1:0,shirt:'red',female:true});
  }else{
   path([[331,434],[650,434],[688,464],[295,464]],'shadow');box(354,173,271,262,'ink');box(374,195,230,195,point.key==='tablet'?'blue':'wood');
   for(let i=0;i<8;i++)line([[398,222+i*20],[577-(i%3)*12,222+i*20]],'paper',3);
   person(250+smooth(t/4)*45,509,{scale:1.05,walk:t<4?.4:0,pose:phase===1?'read':'idle',shirt:'teal'});
   if(phase===1){c.save();c.globalAlpha=.2;path([[170+u*370,170],[220+u*370,170],[610,435],[490,435]],'cream',null);c.restore()}
  }
 }
 c.clearRect(0,0,W,H);c.save();
 // Two compositions: establishing shot and a closer observation, with gentle camera easing.
 const zoom=variant?1.22:phase===1?1+.12*smooth(Math.min(1,u*2)):phase===2?1.12-.12*smooth(Math.min(1,u*2)):1;
 c.translate(480,310);c.scale(zoom,zoom);c.translate(-480,-310);
 target.floorDiscovery?campus():target.id==='labuanclocktower'?clockTower():target.id==='lisc'?coast():memorial();
 c.restore();
 // Subtle paper grain, deterministic for scrubbing and offline film generation.
 c.save();c.globalAlpha=.055;for(let i=0;i<900;i++){const x=(i*173.713)%960,y=(i*91.171)%600;c.fillStyle=i%2?'#fff5dd':'#282337';c.fillRect(x,y,1.3,1.3)}c.restore();
 const vignette=c.createRadialGradient(480,270,180,480,300,600);vignette.addColorStop(0,'#29223400');vignette.addColorStop(1,'#29223444');c.fillStyle=vignette;c.fillRect(0,0,W,H);
 box(0,0,W,24,'#20202a',null);box(0,576,W,24,'#20202a',null);
 const stories={
  lab:[['A place for technology','Students work through a technical task.','An idea becomes a working result.'],['Ruang teknologi','Pelajar mengusahakan tugasan teknikal.','Idea menjadi hasil kerja.']],
  support:[['A question brings someone here.','A conversation helps them find their next step.','Information becomes a way forward.'],['Pertanyaan membawa seseorang ke sini.','Perbualan membantu mencari langkah seterusnya.','Maklumat membantu mereka bergerak maju.']],
  finance:[['Numbers begin a discussion.','Ideas are shared across the table.','Understanding is built together.'],['Angka memulakan perbincangan.','Idea dikongsi bersama.','Pemahaman dibina bersama.']],
  code:[['An idea starts on a screen.','Students turn it into instructions.','A small result makes the idea visible.'],['Idea bermula pada skrin.','Pelajar menukarnya kepada arahan.','Hasil kecil menjadikan idea nyata.']],
  language:[['Different words. Shared meaning.','A learner listens, reads and responds.','Language creates a connection.'],['Perkataan berbeza. Makna bersama.','Pelajar mendengar, membaca dan menjawab.','Bahasa membina hubungan.']],
  research:[['A question becomes a study.','Students examine patterns and discuss ideas.','Their work produces something to review.'],['Soalan menjadi kajian.','Pelajar meneliti corak dan membincangkan idea.','Hasil kerja sedia untuk disemak.']],
  lecture:[['A room gathers learners.','A visual example gives an idea shape.','Notes carry the lesson beyond the room.'],['Bilik menghimpunkan pelajar.','Contoh visual menjelaskan idea.','Nota membawa pembelajaran ke luar bilik.']],
  game:[['An imagined world begins here.','Code, graphics and play come together.','A prototype becomes something to test.'],['Dunia imaginasi bermula di sini.','Kod, grafik dan permainan digabungkan.','Prototaip sedia untuk diuji.']],
  office:[['A conversation starts with a question.','A lecturer and learner consider the work.','A clearer direction emerges.'],['Perbualan bermula dengan soalan.','Pensyarah dan pelajar meneliti kerja.','Hala tuju menjadi lebih jelas.']],
  cafe:[['A pause between learning spaces.','A meal makes room for conversation.','Everyday moments give a campus life.'],['Rehat antara ruang pembelajaran.','Makanan membuka ruang perbualan.','Detik harian menghidupkan kampus.']],
  meeting:[['People bring different perspectives.','A discussion connects their work.','The next step is considered together.'],['Setiap orang membawa pandangan.','Perbincangan menghubungkan kerja mereka.','Langkah seterusnya difikirkan bersama.']],
  observatory:[['Floor 13 lists an observatory.','An illustrated observer studies the sky.','A different perspective opens above the campus.'],['Aras 13 menyenaraikan balai cerap.','Pemerhati ilustrasi meneliti langit.','Perspektif baharu terbuka di atas kampus.']]
 };
 const external={
  clock:['A landmark gives public time a visible face.','The hands move together at different speeds.','One minute-hand circuit advances the hour hand.'],
  roof:['Look at the tower as a set of connected parts.','The roof separates to reveal the chamber beneath.','Form returns to a single silhouette.'],
  path:['Architecture belongs to its setting.','Follow a visitor around the tower.','Distance changes what catches the eye.'],
  hall:['A canopy shapes the waterfront silhouette.','Its curve spans the space below.','Visitors bring scale to the architecture.'],
  fountain:['Water gathers in the central basin.','Jets rise, arc and return to the pool.','Movement gives the gathering space a focus.'],
  promenade:['Land and water meet along the promenade.','A visitor walks while a boat passes offshore.','The waterfront connects movement and rest.'],
  arch:['An entrance marks a transition.','A visitor passes into a place of remembrance.','A quieter pace changes how we look.'],
  memorial:['Approach the memorial with attention.','Pause to read and consider its surfaces.','A place of remembrance invites reflection.'],
  tablet:['An information panel invites a closer look.','Reading connects a place with its context.','Understanding takes more than a glance.']
 };
 const externalMs={
  clock:['Mercu tanda menjadikan waktu kelihatan.','Jarum bergerak bersama pada kelajuan berbeza.','Satu pusingan jarum minit menggerakkan jarum jam.'],
  roof:['Lihat menara sebagai bahagian yang saling berkaitan.','Bumbung dipisahkan untuk menampakkan ruang di bawah.','Bentuknya kembali menjadi satu.'],
  path:['Seni bina berkait dengan persekitarannya.','Ikuti pelawat di sekitar menara.','Jarak mengubah perkara yang menarik perhatian.'],
  hall:['Bumbung melengkung membentuk siluet pesisir.','Lengkungannya merentangi ruang di bawah.','Pelawat memberikan perbandingan skala.'],
  fountain:['Air berkumpul di kolam tengah.','Pancutan naik, melengkung dan kembali ke kolam.','Pergerakan menjadi tumpuan ruang pertemuan.'],
  promenade:['Darat dan air bertemu di pesisir.','Pelawat berjalan ketika bot berlalu.','Pesisir menghubungkan pergerakan dan rehat.'],
  arch:['Pintu masuk menandakan peralihan.','Pelawat memasuki tempat peringatan.','Langkah perlahan mengubah cara kita melihat.'],
  memorial:['Dekati tugu dengan penuh perhatian.','Berhenti untuk membaca dan meneliti permukaannya.','Tempat peringatan mengajak kita merenung.'],
  tablet:['Papan maklumat mengajak kita melihat lebih dekat.','Membaca menghubungkan tempat dengan konteksnya.','Pemahaman memerlukan lebih daripada pandangan sepintas lalu.']
 };
 const story=target.floorDiscovery?(stories[kind]||stories.office)[language==='ms'?1:0]:(language==='ms'?externalMs:external)[point.key]||external.memorial;
 return {caption:story[phase],chapter:phase+1,duration:12};
}
