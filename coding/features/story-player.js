import { renderStoryFrame } from './story-art.js';
export function createGalleryAnimation({target,point,language='en',variant=0}){
 const host=document.createElement('section');host.className='animated-study';
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=600;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',`${point.title[language]||point.title.en}: original illustrated scene`);
 const caption=document.createElement('p');caption.className='story-caption';
 const chapter=document.createElement('span');chapter.className='story-chapter';chapter.setAttribute('aria-hidden','true');
 const tools=document.createElement('div');tools.className='animation-tools';
 const play=document.createElement('button');play.type='button';
 const range=document.createElement('input');range.type='range';range.min=0;range.max=12;range.step=.01;range.value=0;range.setAttribute('aria-label',language==='ms'?'Kedudukan animasi':'Animation position');
 const clock=document.createElement('output');tools.append(play,range,clock);host.append(canvas,chapter,caption,tools);
 const film=document.createElement('a');film.className='film-download';film.href=`./assets/films/${target.id}-${point.key}.mp4`;film.download=`${target.id}-${point.key}.mp4`;film.textContent=language==='ms'?'Simpan filem MP4 · 12 saat':'Save the MP4 film · 12 seconds';host.append(film);
 const ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');let running=!motion.matches,time=0,last=0,raf=0,dead=false,drawn=-1;
 function draw(){const value=renderStoryFrame(ctx,{target,point,time,variant,language});caption.textContent=value.caption;chapter.textContent=`${String(value.chapter).padStart(2,'0')} / 03`;range.value=time;clock.textContent=`0:${String(Math.floor(time)).padStart(2,'0')} / 0:12`;drawn=time;}
 function label(){play.textContent=running?(language==='ms'?'Jeda':'Pause'):(language==='ms'?'Main':'Play');play.setAttribute('aria-pressed',String(running))}
 function tick(now){if(dead)return;if(running&&!document.hidden&&last)time=(time+Math.min(.1,(now-last)/1000))%12;last=now;if(time!==drawn)draw();raf=requestAnimationFrame(tick)}
 play.onclick=()=>{running=!running;last=0;label()};range.oninput=()=>{running=false;time=Number(range.value);label();draw()};
 const preference=()=>{if(motion.matches){running=false;label()}};motion.addEventListener('change',preference);label();draw();raf=requestAnimationFrame(tick);
 return {element:host,pause(){running=false;label()},dispose(){dead=true;cancelAnimationFrame(raf);motion.removeEventListener('change',preference)},get time(){return time}};
}
