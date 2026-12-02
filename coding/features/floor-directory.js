// Full names wrap on phones rather than being cut off in native select menus.
export function renderFloorDirectory({container,target,language,query='',selected,disabled,onSelect}){
 const q=query.trim().toLowerCase();container.replaceChildren();let count=0;
 target.points.forEach((point,index)=>{
  if(!(`${point.floor} ${point.facilities.join(' ')}`.toLowerCase().includes(q)))return;
  count++;const button=document.createElement('button');button.type='button';button.className='directory-floor';button.dataset.floor=point.floor;button.disabled=disabled;
  button.setAttribute('aria-pressed',String(index===selected));
  const heading=document.createElement('strong');heading.textContent=`${language==='ms'?'Aras':'Floor'} ${point.floor}`;
  const list=document.createElement('span');list.className='directory-facilities';
  point.facilities.forEach(name=>{const line=document.createElement('span');line.textContent=name;list.append(line)});
  button.append(heading,list);button.onclick=()=>onSelect(index);container.append(button);
 });
 if(!count){const note=document.createElement('p');note.textContent=language==='ms'?'Tiada bilik sepadan dalam Aras 1–13.':'No matching room in Floors 1–13.';container.append(note)}
 return count;
}
