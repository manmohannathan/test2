import { createClockGallery } from './clock-gallery.js';
import { createSurrenderGallery } from './surrender-gallery.js';
import { SURRENDER_NOTICE } from '../content/surrender-studies.js';
import { createGalleryAnimation } from './gallery-animation.js';
import { createLiscGallery } from './lisc-gallery.js';
import { createUmskalRoomStudy } from './umskal-room-study.js';
export function createFloorDiscovery({container,onSelect,onClose,onContent}){
 let state=null,selected=-1,slide=0,animation=null;
 const el=(tag,cls,body)=>{const n=document.createElement(tag);n.className=cls||'';if(body)n.textContent=body;return n};
 const word=(en,ms)=>state?.language==='ms'?ms:en;
 const text=v=>typeof v==='string'?v:v?.[state?.language]||v?.en||'';
 const panel=el('dialog','floor-gallery-panel');panel.id='floor-gallery-panel';panel.hidden=true;panel.setAttribute('aria-labelledby','floor-gallery-title');container.append(panel);
 function preserve(){const extras=panel.querySelector('#story-extras');if(extras){extras.hidden=true;container.append(extras)}}
 function close(){if(selected<0)return;animation?.dispose();animation=null;selected=-1;panel.close();panel.hidden=true;preserve();panel.replaceChildren();onClose()}
 function draw(){
  animation?.dispose();preserve();panel.replaceChildren();const point=state.target.points[selected],floor=!!state.target.floorDiscovery;
  const head=el('header','floor-gallery-header'),title=el('h2','',floor?word(`Floor ${point.floor}`,`Aras ${point.floor}`):text(point.title));title.id='floor-gallery-title';
  const closeButton=el('button','quiet','×');closeButton.id='floor-gallery-close';closeButton.type='button';closeButton.setAttribute('aria-label',word('Close field notes','Tutup nota lokasi'));closeButton.onclick=close;head.append(title,closeButton);panel.append(head);
  if(floor){
   const directory=el('details','compact-floor-directory');directory.append(el('summary','',word('Floor directory','Direktori aras')));
   const facilities=el('ul','floor-facilities');point.facilities.forEach(name=>facilities.append(el('li','',name)));panel.append(facilities);
   directory.append(facilities,el('p','content-source',word('Names transcribed from the supplied directory photograph. Interior positions and layouts are schematic.','Nama disalin daripada foto direktori yang dibekalkan. Kedudukan dan susun atur dalaman ialah skema.')));panel.append(directory);
  }
  if(floor){
   panel.append(el('p','eyebrow',word('EXPLORE WHAT THE NAMES MEAN','TEROKAI MAKSUD NAMA')));
   animation=createUmskalRoomStudy({point,language:state.language,initialRoom:slide});panel.append(animation.element);
  }else if(state.target.id==='labuanclocktower'){
   animation=createClockGallery({index:selected,language:state.language});panel.append(animation.element);
   const about=el('details','floor-gallery-about'),summary=el('summary','',word('Landmark information','Maklumat mercu tanda'));about.append(summary,el('p','',text(point.text)));panel.append(about);
  }else if(state.target.id==='surrenderpoint'){
   panel.append(el('p','surrender-disclosure',text(SURRENDER_NOTICE)));
   animation=createSurrenderGallery({index:selected,language:state.language});panel.append(animation.element);
   const about=el('details','floor-gallery-about'),summary=el('summary','',word('Supplied landmark information','Maklumat mercu tanda yang dibekalkan'));about.append(summary,el('p','',text(point.text)));panel.append(about);
  }else if(state.target.id==='lisc'){
   animation=createLiscGallery({index:selected,language:state.language});panel.append(animation.element);
   const about=el('details','floor-gallery-about'),summary=el('summary','',word('Landmark information','Maklumat mercu tanda'));about.append(summary,el('p','',text(point.text)));panel.append(about);
  }else{
   const gallery=el('div','floor-carousel');gallery.setAttribute('aria-roledescription','carousel');gallery.setAttribute('aria-label',text(point.title));
   animation=createGalleryAnimation({target:state.target,point,language:state.language,variant:slide});gallery.append(animation.element);
   gallery.append(el('p','floor-image-caption',slide===0?word('A moment in this place','Detik di tempat ini'):word('Look a little closer','Lihat dengan lebih dekat')));
   const controls=el('div','floor-carousel-controls'),prev=el('button','','‹'),next=el('button','','›'),count=el('span','floor-image-counter',`${slide+1} / 2`);
   for(const [button,label] of [[prev,word('Previous scene','Adegan sebelumnya')],[next,word('Next scene','Adegan seterusnya')]]){button.type='button';button.setAttribute('aria-label',label)}
   count.setAttribute('aria-live','polite');prev.onclick=()=>change(-1);next.onclick=()=>change(1);controls.append(prev,count,next);gallery.append(controls);
   gallery.append(el('p','floor-gallery-sample',word('Illustrative scene, not a surveyed interior or historical reconstruction.','Adegan ilustrasi, bukan ruang yang ditinjau atau pembinaan semula sejarah.')));
   let start=null;const surface=animation.element.querySelector('canvas');surface.onpointerdown=e=>{start={x:e.clientX,y:e.clientY};surface.setPointerCapture(e.pointerId)};surface.onpointercancel=()=>start=null;surface.onpointerup=e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)change(dx<0?1:-1)};
   panel.append(gallery);
   if(!floor){const about=el('article','floor-gallery-about');about.append(el('p','eyebrow',word('THE STORY OF THIS PLACE','KISAH TEMPAT INI')),el('p','',text(point.text)));if(state.target.id==='surrenderpoint')about.append(el('p','floor-gallery-sample',word('The project model depicts an earlier memorial design. The supplied notes discuss the memorial reopened in 2024.','Model projek menggambarkan reka bentuk terdahulu. Nota membincangkan tugu dibuka semula pada 2024.')));panel.append(about)}
  }
  onContent?.(panel);panel.hidden=false;if(!panel.open)panel.show();
 }
 function change(delta){slide=(slide+delta+2)%2;const scroll=panel.scrollTop;draw();panel.scrollTop=scroll;panel.querySelector(delta>0?'[aria-label="Next scene"], [aria-label="Adegan seterusnya"]':'[aria-label="Previous scene"], [aria-label="Adegan sebelumnya"]')?.focus({preventScroll:true})}
 function open(index,room=0){if(!state?.visible||!state.target.points[index])return;selected=index;slide=Math.max(0,Math.min(state.target.points[index].facilities?.length-1||1,room));onSelect(index);draw();panel.scrollTop=0;panel.querySelector('#floor-gallery-close').focus({preventScroll:true})}
 function sync(next){const changeLanguage=state?.language!==next.language;if(state?.target?.id!==next.target?.id||!next.visible)close();state=next;if(changeLanguage&&selected>=0)draw()}
 panel.addEventListener('cancel',e=>{e.preventDefault();close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.open&&!document.querySelector('dialog:modal')){e.preventDefault();close();}});
 return {sync,open,close,pause:()=>animation?.pause()};
}
