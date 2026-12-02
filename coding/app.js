import { renderFloorDirectory } from './features/floor-directory.js';
import './content/complete-copy.js';
import { createStableAnchor, framingHint } from './features/tracking-stability.js?v=placement-20261203';
import { installTrackingPose } from './services/tracking-pose.js?v=placement-20261203';
import { resetTabletop } from './features/tabletop-placement.js';
import { TRACKING } from './config/tracking.js?v=placement-20261203';
import { renderMuseum } from './features/museum-board.js';
import { createFloorDiscovery } from './features/floor-discovery.js';
import { createScene } from './features/scene.js?v=placement-20261203';
import { createNarration } from './features/narration.js';
import { createStoryVideo } from './features/landmark-videos.js';
import { combineTargets } from './services/markers.js';
import { createCameraService } from './services/camera.js';
import { TARGETS } from './content/landmarks.js?v=placement-20261203';
import { UI } from './content/translations.js';
import { STORAGE_KEY, sanitizeProgress } from './services/progress.js';
const THREE=window.MINDAR?.IMAGE?.THREE;
const $=id=>document.getElementById(id);
let language='en',progress=sanitizeProgress(null),storageOK=true;
try { progress=sanitizeProgress(JSON.parse(localStorage.getItem(STORAGE_KEY)||'null'));language=localStorage.getItem('labuan-language')==='ms'?'ms':'en'; } catch {storageOK=false;}
const text=v=>typeof v==='string'?v:v?.[language]||v?.en||'';
const t=key=>text(UI[key]);
const word=(en,ms)=>language==='ms'?ms:en;
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let session=null,generation=0,active=null,selection=-1,dialogKind=null;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function feedback(message){$('feedback').textContent=message;}
function setBusy(value){$('start-ar').disabled=value;$('start-preview').disabled=value;document.querySelectorAll('[data-preview]').forEach(b=>b.disabled=value);}
function closeMore(){if($('more-dialog').open)$('more-dialog').close();}
function translate(){
 document.documentElement.lang=language;$('lang-select').value=language;$('landing-language').value=language;
 document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));
 $('exit-btn').textContent=word('Home','Utama');$('more-btn').textContent=word('More','Lagi');$('more-title').textContent=word('Your view','Paparan anda');
 $('mf-read').textContent=word('Field notes','Nota lokasi');$('mf-whole').textContent=word('Reassemble','Pasang semula');
 $('feature-select-label').textContent=word('Explore a feature','Terokai ciri');$('landmark-select-label').textContent=word('Landmark','Mercu tanda');
 $('rotate-model').textContent=word('Rotate','Putar');$('reset-view').textContent=word('Reset view','Tetapkan semula');$('mf-about').textContent=word('About this landmark','Tentang mercu tanda ini');
 document.querySelector('#mf-museum summary').textContent=word('About the landmark','Tentang mercu tanda');document.querySelector('#mf-video summary').textContent=word('Watch video','Tonton video');
 refresh();if($('journal-dialog').open)openDialog(dialogKind);
}

function refresh(){
 document.body.classList.toggle('raking-study',active?.target.id==='surrenderpoint'&&selection===1);
 const ready=!!active?.model,visible=ready&&(session?.mode==='preview'||active.tracked);
 $('mode-label').textContent=session?t(session.mode==='ar'?'arMode':'previewMode'):'';
 $('landmark-title').textContent=active?active.target.name:t('waiting');
 $('tracking-status').textContent=session?.mode==='preview'?t(active?.failed?'modelError':ready?'previewMode':'loading'):active?.tracked?t(ready?'ready':active.failed?'modelError':'loading'):t('scan');
 $('scan-guide').hidden=session?.mode!=='ar'||!!active?.tracked;
 document.querySelector('.stage-status').hidden=session?.mode==='preview'&&ready;
 $('zoom-level').textContent=(active?.zoom||1).toFixed(1)+'×';
 ['zoom-in','zoom-out','rotate-model','reset-view','feature-select','mf-about'].forEach(id=>$(id).disabled=!visible);
 const selected=visible&&selection>=0, floors=!!active?.target.floorDiscovery;
 $('mf-read').hidden=!selected;$('mf-whole').hidden=!selected;
 $('mf-selection').textContent=selected?(floors?word('Floor ','Aras ')+(selection+1)+' / 13':text(active.target.points[selection].title)):word('Touch the architecture','Sentuh seni bina');
 $('mf-caption').textContent=!visible?word('Bring the marker into view.','Halakan kamera pada penanda.'):selected?(floors?word(`${active.target.points[selection].facilities.length} directory entries · open Field notes for full names`,`${active.target.points[selection].facilities.length} entri direktori · buka Nota lokasi untuk nama penuh`):word('Highlighted on the model.','Diserlahkan pada model.')):floors?word('Tap the tower. Pull a floor into view.','Ketik menara. Tarik aras untuk melihatnya.'):word('Tap a feature that catches your eye.','Ketik ciri yang menarik perhatian anda.');
 $('mf-hint').textContent=selected&&floors?word('Swipe vertically: floor · drag sideways: pull out','Leret menegak: aras · seret mendatar: tarik keluar'):word('Drag to rotate · pinch to zoom','Seret untuk putar · cubit untuk zum');
 if(selected&&!floors){const hints={labuanclocktower:selection===0?['Drag across the dial to turn the hands.','Seret pada muka jam untuk memutar jarum.']:selection===2?['Drag the visitor along the entrance path.','Seret pelawat sepanjang laluan masuk.']:['Drag vertically to separate the roof.','Seret menegak untuk mengasingkan bumbung.'],lisc:selection===0?['Drag upward to lift the canopy.','Seret ke atas untuk mengangkat bumbung.']:selection===1?['Drag upward to raise the fountain jets.','Seret ke atas untuk menaikkan pancutan air.']:['Drag sideways to guide the visitor along the promenade.','Seret mendatar untuk memandu pelawat di pesisir.'],surrenderpoint:selection===0?['Drag the gold guide sideways to trace the arch.','Seret panduan emas mendatar untuk mengikuti gerbang.']:selection===1?['Drag across the memorial to move the inspection light.','Seret pada tugu untuk menggerakkan cahaya pemeriksaan.']:['Drag down the tablet to move the reading guide.','Seret ke bawah pada tablet untuk menggerakkan panduan bacaan.']};const h=hints[active.target.id];if(h)$('mf-hint').textContent=word(...h);$('mf-caption').textContent=word('Touch the selected feature to manipulate it. Drag elsewhere to rotate.','Sentuh ciri dipilih untuk mengubahnya. Seret di tempat lain untuk memutar.');}
 $('landmark-select').hidden=$('landmark-select-label').hidden=session?.mode!=='preview';
 if($('landmark-select').options.length!==TARGETS.length){$('landmark-select').replaceChildren(...TARGETS.map(target=>new Option(target.name,target.id)));}
 $('landmark-select').value=active?.target.id||'';
 $('directory-search').hidden=!floors;$('floor-directory').hidden=!floors;$('feature-select').hidden=floors;$('feature-select-label').hidden=floors;renderDirectory();
 if(selected&&floors)$('mf-hint').textContent=word('Drag a gold prop to experiment. Tap a room name for its animated story. Swipe vertically to change floors.','Seret objek emas untuk mencuba. Ketik nama bilik untuk cerita animasi. Leret menegak untuk menukar aras.');
 $('interaction-label').textContent=active?.target.id==='lisc'&&selection===1?word('Water jet height','Ketinggian pancutan air'):['lisc','labuanclocktower'].includes(active?.target.id)&&selection===2?word('Visitor position','Kedudukan pelawat'):active?.target.floorDiscovery?word('Pull-out amount','Tahap tarikan'):active?.target.id==='labuanclocktower'&&selection===0?word('Clock hand position','Kedudukan jarum jam'):active?.target.id==='surrenderpoint'?(selection===0?word('Position along the arch','Kedudukan sepanjang gerbang'):selection===1?word('Inspection light position','Kedudukan cahaya'):word('Reading guide position','Kedudukan panduan bacaan')):word('Separation amount','Tahap pemisahan');$('interaction-control').hidden=!selected;$('interaction-range').value=active?.fx?.amount??.25;
 const feature=$('feature-select');feature.replaceChildren(new Option(word('Choose a model feature','Pilih ciri model'),''));
 active?.target.points.forEach((p,i)=>feature.append(new Option(text(p.title),i)));feature.value=selection<0?'':String(selection);
 for(const e of session?.entries||[])e.buttons.forEach((b,i)=>{b.textContent=e.target.floorDiscovery&&e.fx?.mode==='floors'?String(i+1):'';b.setAttribute('aria-label',e.target.floorDiscovery&&e.fx?.mode!=='floors'?word('Explore tower floors','Terokai aras menara'):text(e.target.points[i].title));b.setAttribute('aria-pressed',String(e===active&&selection===i));});
 updateAudio();
 story.sync({target:active?.target,language,seen:active?progress[active.target.id].seen:[],visible:!!visible});
}
function renderDirectory(){
 if(!active?.target.floorDiscovery)return;
 const count=renderFloorDirectory({container:$('floor-directory'),target:active.target,language,query:$('room-search').value,selected:selection,disabled:!(active.model&&(session?.mode==='preview'||active.tracked)),onSelect:openPoint});
 $('directory-result').textContent=$('room-search').value?word(`${count} matching floors.`,`${count} aras sepadan.`):word('Floors 1–13 · names transcribed from the directory.','Aras 1–13 · nama disalin daripada direktori.');
}
function openRoom(index){if(selection<0||active?.target.id!=='umslic')return;story.open(selection,index);}
function persist(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(progress));}catch{storageOK=false;}}
function recordPoint(index){if(!active)return;const data=progress[active.target.id],key=active.target.points[index].key;if(!data.seen.includes(key))data.seen.push(key);data.earned=data.seen.length===active.target.points.length;persist();}
function wholeModel(){
 story.close(false);closeMore();pauseAudio();stopStoryVideo();selection=-1;
 clearEffect();if(session)resize(session);refresh();
}
function openPoint(index){
 if(!active?.model||!active.target.points[index]||(session.mode==='ar'&&!active.tracked))return;
 closeMore();pauseAudio();selection=index;
 setEffect(active.target.floorDiscovery?'floors':'inspect',{index});
 if(active.target.floorDiscovery)active.floorFocus=true;
 highlight(active,index);refresh();if(session)resize(session);
}
function stepFloor(delta){if(!active?.target.floorDiscovery||selection<0)return;openPoint(Math.min(12,Math.max(0,selection+delta)));}
function setActive(entry){
 if(active===entry)return;
 story.close(false);closeMore();clearEffect();pauseAudio(true);stopStoryVideo();selection=-1;active=entry;feedback('');
 for(const e of session.entries){if(session.mode==='preview')e.host.visible=e===entry;if(e.user)e.user.visible=e===entry;highlight(e,-1);}
 if(entry.model&&!entry.revealed)reveal(entry);refresh();if(session)resize(session);
 if(!entry.model&&!entry.loading&&session){const s=session;entry.loading=prepareModel(entry,s).catch(error=>{if(session!==s)return;entry.failed=true;console.error('Model load:',entry.target.id,error);feedback(t('modelError'));refresh();});}
}
function exit(){
 story.close(false);closeMore();generation++;pauseAudio(true);stopStoryVideo();
 if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
 document.body.classList.remove('ar-mode','model-first-active','raking-study');
 const old=session;session=null;active=null;selection=-1;cleanup(old);
 $('hotspots').replaceChildren();$('ar-container').replaceChildren();$('experience').hidden=true;$('landing').hidden=false;setBusy(false);$('startup-status').textContent='';
 story.sync({visible:false,language});
}
function openDialog(kind) {
  closeMore();
  story.close(false);
  
  dialogKind = kind;
  const el = $('dialog-content');
  el.replaceChildren();
  if (kind === 'passport') {
    const count = TARGETS.filter(target => progress[target.id].earned).length;
    $('dialog-title').textContent = t('passport');
    el.innerHTML = `<p>${escape(t(count === TARGETS.length ? 'allDone' : 'passportHint'))}</p><div class="progress-track" role="progressbar" aria-label="${escape(t('passport'))}" aria-valuenow="${count}" aria-valuemin="0" aria-valuemax="${TARGETS.length}"><span style="width:${count / TARGETS.length * 100}%"></span></div><p class="small">${count} / ${TARGETS.length} ${escape(t('earned'))}</p><div class="stamps">${TARGETS.map(target => `<div class="stamp ${progress[target.id].earned ? 'earned' : ''}"><div class="seal" aria-hidden="true">${progress[target.id].earned ? '✓' : '○'}</div><h3>${escape(target.id === 'labuanclocktower' ? t('clock') : target.name)}</h3><p>${escape(t(progress[target.id].earned ? 'earned' : 'locked'))}</p></div>`).join('')}</div><p class="small">${escape(t(storageOK ? 'local' : 'sessionOnly'))}</p>`;
  } else if (kind === 'markers') {
    $('dialog-title').textContent = t('markers');
    el.innerHTML = `<p>${escape(t('markerHint'))}</p><div class="marker-grid">${TARGETS.filter(target => target.marker && target.image).map(target => `<figure><img src="${encodeURI(target.image)}" alt="${escape(target.name)} marker"><figcaption>${escape(target.name)}<a href="${encodeURI(target.image)}" target="_blank" rel="noopener">${escape(t('openImage'))}</a></figcaption></figure>`).join('')}</div>`;
  } else if (kind === 'info' && active) {
    $('dialog-title').textContent = active.target.fullName;
    renderMuseum(el, active.target.id, language);
  }
  pauseAudio();
  stopStoryVideo();
  if (!$('journal-dialog').open) $('journal-dialog').showModal();
}

function cleanup(s) {
  if (!s || s.closed) return;
  s.closed = true;
  cameraService.release();
  s.observer?.disconnect();
  s.renderer?.setAnimationLoop(null);
  s.clearPointers?.();
  if (s.mind) {
    s.poseSource?.dispose();
    s.mind.controller?.stopProcessVideo();
    s.mind.controller?.worker?.terminate?.();
    s.mind.video?.srcObject?.getTracks().forEach(track => track.stop());
    s.mind.video?.remove();
    window.removeEventListener('resize', s.mind._onResize);
    s.mind.cssRenderer?.domElement.remove();
  }
  s.entries.forEach(e => {
    disposeModel(e.normalized || e.model);
    e.buttons.forEach(b => b.remove());
    e.featureLabel?.remove();
  });
  s.renderer?.dispose();
  s.renderer?.domElement.remove();
  if (s.targetURL) URL.revokeObjectURL(s.targetURL);
}

async function start(mode, initialTarget = 'umslic') {
  if (!THREE) {
    $('startup-status').textContent = 'The AR library could not load. Reload the page.';
    return;
  }
  if (mode === 'ar' && (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia)) {
    $('startup-status').textContent = t('secure');
    return;
  }
  setBusy(true);
  // Requested inside the Start gesture; viewport layout remains full-screen if unsupported.
  if (mode === 'ar') document.documentElement.requestFullscreen?.().catch(() => {});
  $('startup-status').textContent = t('loading');
  const token = ++generation;
  const s = {
    mode,
    entries: [],
    targets: mode === 'ar' ? TARGETS.filter(t => t.marker) : TARGETS,
    closed: false
  };
  session = s;
  active = null;
  try {
    if (mode === 'ar') {
      s.targetURL = await combineTargets(s.targets);
      if (token !== generation) {
        URL.revokeObjectURL(s.targetURL);
        return;
      }
      s.mind = new window.MINDAR.IMAGE.MindARThree({
        container: $('ar-container'),
        imageTargetSrc: s.targetURL,
        maxTrack: 1,
        uiLoading: 'no',
        uiScanning: 'no',
        uiError: 'no'
      });
      // Keep camera errors and cancellation observable; the bundled loader otherwise rejects without a reason.
      s.mind._startVideo = async () => {
        const stream = await cameraService.open(() => token !== generation);
        if (token !== generation) {
          stream.getTracks().forEach(track => track.stop());
          throw Error('Cancelled');
        }
        const video = document.createElement('video');
        video.autoplay = true;
        video.muted = true;
        video.playsInline = true;
        video.style.cssText = 'position:absolute;z-index:1';
        s.mind.video = video;
        $('ar-container').appendChild(video);
        video.srcObject = stream;
        await video.play();
        if (token !== generation) {
          stream.getTracks().forEach(track => track.stop());
          throw Error('Cancelled');
        }
        video.width = video.videoWidth;
        video.height = video.videoHeight;
      };
      s.renderer = s.mind.renderer;
      s.scene = s.mind.scene;
      s.camera = s.mind.camera;
      s.mind.cssRenderer.domElement.style.pointerEvents = 'none';
    } else {
      s.renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
      });
      s.scene = new THREE.Scene();
      s.camera = new THREE.PerspectiveCamera(38, 1, .01, 100);
      s.camera.position.set(0, 1.1, 3);
      s.camera.lookAt(0, .42, 0);
      $('ar-container').appendChild(s.renderer.domElement);
    }
    s.renderer.setPixelRatio(Math.min(devicePixelRatio, mode === 'ar' ? TRACKING.arPixelRatio : 2));
    s.renderer.setClearColor(0, 0);
    s.renderer.outputEncoding = THREE.sRGBEncoding;
    s.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    s.renderer.toneMappingExposure = 1;
    s.scene.add(new THREE.HemisphereLight(0xffffff, 0xb6a78b, .9));
    const light = new THREE.DirectionalLight(0xfff6e8, .85);
    light.position.set(2, 4, 4);
    s.scene.add(light);
    for (let i = 0; i < s.targets.length; i++) {
      const anchor = mode === 'ar' ? s.mind.addAnchor(i) : null;
      const stability = anchor ? createStableAnchor(THREE,s.scene,anchor) : null;
      const entry = {
        target: s.targets[i],
        narrated: new Set(),
        host: stability?.host || new THREE.Group(),
        stability,
        anchor,
        model: null,
        buttons: [],
        tracked: false,
        revealed: false,
        failed: false
      };
      s.entries.push(entry);
      if (mode === 'preview') {
        s.scene.add(entry.host);
        entry.host.visible = i === 0;
      } else {
        anchor.onTargetFound = () => {
          if (session !== s) return;
          entry.tracked = true;
          resetTabletop(entry);
          if (!active || !active.tracked) setActive(entry);
          if (entry.model && !entry.revealed) reveal(entry);
          autoNarrate(entry);
          refresh();
        };
        anchor.onTargetLost = () => {
          if (session !== s) return;
          entry.tracked = false;
          entry.stability?.reset();
          if (active === entry) {
            wholeModel();
            pauseAudio();
            s.clearPointers?.();
            const other = s.entries.find(e => e !== entry && e.tracked);
            if (other) setActive(other);else {
              feedback(t('lost'));
              refresh();
            }
          }
        };
      }
    }
    document.body.classList.toggle('ar-mode', mode === 'ar');
    document.body.classList.add('model-first-active');

    $('landing').hidden = true;
    $('experience').hidden = false;
    $('mode-label').textContent = t(mode === 'ar' ? 'arMode' : 'previewMode');
    feedback('');
    if (mode === 'preview') setActive(s.entries.find(e => e.target.id === initialTarget) || s.entries[0]);else refresh();
    s.observer = new ResizeObserver(() => resize(s));
    s.observer.observe($('stage'));
    resize(s);
    attachGestures(s);
    s.renderer.setAnimationLoop(time => {
      if (session === s) {
        for(let i=0;i<s.entries.length;i++){
          const e=s.entries[i];
          e.stability?.tick(time,e.tracked,s.poseSource?.sample(i));
        }
        updateScene(s, time);
        if(mode==='ar'&&(!s.hintAt||time-s.hintAt>250)){
          s.hintAt=time;
          const state=framingHint(THREE,active,s.camera,$('stage'));
          const label=t('scanHint_'+state);
          if($('scan-distance').textContent!==label)$('scan-distance').textContent=label;
        }
      }
    });
    // Preview locations load on selection, keeping the first view quick on phones.
    const results = await Promise.allSettled(s.entries.map(e =>
      e.loading || Promise.resolve()));
    if (token !== generation) return;
    results.forEach((r, i) => {
      if (r.status === 'rejected') {
        s.entries[i].failed = true;
        console.error('Model load:', s.entries[i].target.id, r.reason);
      }
    });
    if (results.every(r => r.status === 'rejected')) throw Error('All models failed to load. Check that all assets are uploaded.');
    if (mode === 'preview' && active.failed && s.entries.some(e => e.model)) setActive(s.entries.find(e => e.model));
    if (results.some(r => r.status === 'rejected')) feedback(t('modelError'));
    if (mode === 'ar') {
      $('tracking-status').textContent = t('camera');
      await s.mind.start();
      s.poseSource = installTrackingPose(s.mind, THREE);
      if (token !== generation) {
        s.poseSource.dispose();
        s.mind.controller?.stopProcessVideo();
        s.mind.video?.srcObject?.getTracks().forEach(track => track.stop());
        return;
      }
      URL.revokeObjectURL(s.targetURL);
      s.targetURL = null;
      resize(s);
    }
    setBusy(false);
    refresh();
  } catch (error) {
    console.error('Labuan startup:', error);
    if (token !== generation) return;
    exit();
    $('startup-status').textContent = mode === 'ar' ? t('cameraError') : error?.message || t('modelError');
  }
}


const {pauseAudio,updateAudio,toggleAudio,resetAudio}=createNarration({getActive:()=>active,getSession:()=>session,getLanguage:()=>language,getDetail:()=>null,t,feedback,$});
// Sound is deliberately requested from the reading view in this edition.
const autoNarrate=()=>{};
const {stopStoryVideo,addStoryVideo}=createStoryVideo({$,t,text,pauseAudio});
const {disposeModel,prepareModel,reveal,highlight,updateScene,zoom,attachGestures,resize,setEffect,clearEffect,manipulate}=createScene({THREE,$,getSession:()=>session,getActive:()=>active,getSelection:()=>selection,reducedMotion,refresh,openPoint,openRoom,stepFloor,autoNarrate,getLanguage:()=>language});
const cameraService=createCameraService();
const story=createFloorDiscovery({stage:$('stage'),container:$('experience'),onSelect(index){closeMore();pauseAudio();stopStoryVideo();recordPoint(index);},onClose(){pauseAudio();stopStoryVideo();$('mf-read').focus({preventScroll:true});},onContent(panel){
 const extras=$('story-extras');extras.hidden=false;panel.append(extras);
 $('mf-museum-body').replaceChildren();renderMuseum($('mf-museum-body'),active.target.id,language);
 $('detail-body').replaceChildren();addStoryVideo($('detail-body'),active.target);
 $('mf-museum').open=false;$('mf-video').open=false;updateAudio();
}});

$('mf-read').addEventListener('click',()=>story.open(selection));
$('mf-whole').addEventListener('click',wholeModel);
$('more-btn').addEventListener('click',()=>{$('room-search').value='';$('directory-result').textContent='';refresh();$('more-dialog').showModal();});
$('more-close').addEventListener('click',closeMore);
$('mf-about').addEventListener('click',()=>openDialog('info'));
$('start-ar').addEventListener('click',()=>start('ar'));
$('start-preview').addEventListener('click',()=>start('preview'));
$('exit-btn').addEventListener('click',exit);
$('landing-passport').addEventListener('click',()=>openDialog('passport'));
$('markers-btn').addEventListener('click',()=>openDialog('markers'));
$('close-dialog').addEventListener('click',()=>$('journal-dialog').close());
$('narrator-btn').addEventListener('click',()=>{stopStoryVideo();toggleAudio();});
$('zoom-in').addEventListener('click',()=>zoom(active.zoom*1.15));
$('zoom-out').addEventListener('click',()=>zoom(active.zoom/1.15));
$('rotate-model').addEventListener('click',()=>{if(active?.user)active.user.rotation.y+=Math.PI/8;});
$('interaction-range').addEventListener('input',e=>{if(active)manipulate(Number(e.target.value));});
$('reset-view').addEventListener('click',()=>{wholeModel();if(session?.mode==='ar')resetTabletop(active);else{zoom(1);if(active?.user)active.user.rotation.set(0,-.3,0);}refresh();});
$('room-search').addEventListener('input',renderDirectory);
$('feature-select').addEventListener('change',e=>{if(e.target.value!=='')openPoint(Number(e.target.value));});
$('landmark-select').addEventListener('change',e=>{const entry=session?.entries.find(x=>x.target.id===e.target.value);if(entry)setActive(entry);});
function changeLanguage(e){pauseAudio(true);resetAudio();language=e.target.value;try{localStorage.setItem('labuan-language',language);}catch{}translate();}
$('lang-select').addEventListener('change',changeLanguage);$('landing-language').addEventListener('change',changeLanguage);
document.querySelectorAll('[data-preview]').forEach(b=>b.addEventListener('click',()=>start('preview',b.dataset.preview)));
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseAudio();stopStoryVideo();session?.clearPointers?.();}});
window.addEventListener('pagehide',exit);
translate();

