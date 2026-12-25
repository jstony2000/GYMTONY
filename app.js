const APP_VERSION = 'v3.9.3';
const APP_VERSION_CODE = 393;

/* Seguridad: escapar texto antes de meterlo en innerHTML */
function esc(v){
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function encFile(f){ return encodeURIComponent(f).replace(/'/g,'%27'); }
function safeParse(key, fallback){
  try{ const v = JSON.parse(localStorage.getItem(key)); return (v === null || v === undefined) ? fallback : v; }
  catch(e){ return fallback; }
}
function cleanId(id){ return String(id).replace(/[^A-Za-z0-9_-]/g,'_'); }
function normalizeSearchText(str){
  return String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

const SPANISH_ACCENT_MAP = {
  abduccion:'abducción', aduccion:'aducción', angel:'ángel', arana:'araña', arnes:'arnés',
  atras:'atrás', balon:'balón', bebe:'bebé', biceps:'bíceps', bulgara:'búlgara', bulgaro:'búlgaro',
  cajon:'cajón', capitan:'capitán', cinturon:'cinturón', circulo:'círculo', circulos:'círculos',
  concentracion:'concentración', cuadriceps:'cuádriceps', decubito:'decúbito', deficit:'déficit',
  detras:'detrás', dias:'días', dinamico:'dinámico', dragon:'dragón', elastica:'elástica',
  elevacion:'elevación', eliptica:'elíptica', eliptico:'elíptico', envion:'envión',
  ergometro:'ergómetro', escalon:'escalón', escapula:'escápula', escapulas:'escápulas',
  esqui:'esquí', estatica:'estática', extension:'extensión', flexion:'flexión', frances:'francés',
  gluteo:'glúteo', gluteos:'glúteos', hercules:'Hércules', hiperextension:'hiperextensión',
  inclinacion:'inclinación', inlinado:'inclinado', isometrica:'isométrica', jalon:'jalón',
  lena:'leña', lenador:'leñador', macuernas:'mancuernas', maquina:'máquina', menton:'mentón',
  montana:'montaña', muneca:'muñeca', musculos:'músculos', natacion:'natación',
  neumatico:'neumático', nino:'niño', nordico:'nórdico', pliometrica:'pliométrica',
  posicion:'posición', pronacion:'pronación', protraccion:'protracción', pulover:'pulóver',
  punos:'puños', rapido:'rápido', rotacion:'rotación', sosten:'sostén', sujecion:'sujeción',
  supinacion:'supinación', suspension:'suspensión', talon:'talón', tiron:'tirón',
  toracica:'torácica', torsion:'torsión', traccion:'tracción', transicion:'transición',
  traves:'través', triceps:'tríceps', vacio:'vacío'
};

function restoreSpanishAccents(text){
  return String(text || '').replace(/\b[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+\b/g, (word) => {
    const lower = word.toLowerCase();
    const fixed = SPANISH_ACCENT_MAP[lower];
    if(!fixed) return word;
    if(word === word.toUpperCase()) return fixed.toUpperCase();
    if(word[0] === word[0].toUpperCase()) return fixed.charAt(0).toUpperCase() + fixed.slice(1);
    return fixed;
  });
}

function sanitizeExercises(list){
  if(!Array.isArray(list)) return null;
  return list.filter(e => e && e.id != null && e.name != null).map(e => {
    let name = restoreSpanishAccents(String(e.name));
    if(name === 'Fodos asistidos') name = 'Fondos asistidos';
    if(name === 'Extensión de tríceps con barra ,rompecráneos') name = 'Extensión de tríceps con barra (rompecráneos)';
    let sub = String(e.sub || '');
    if(name === 'Crunch Lateral en Polea' && sub === 'Hombro') sub = 'Abdomen';
    return { ...e, id: cleanId(e.id), name, sub, cat: String(e.cat || '') };
  });
}

const DB_KEY = 'gymtony_pro_v2';
const EX_KEY = 'gymtony_exercises_v3';
const CFG_KEY = 'gymtony_cfg_v2';
const GH_KEY = 'gymtony_gh_v32';
const TS_KEY = 'gymtony_ts_v32';
const PLAN_KEY = 'gymtony_today_plan_v2';
const CARDIO_KEY = 'gymtony_cardio_v1';
const MEDIA_PREFS_KEY = 'gymtony_media_prefs_v1';
const ONBOARD_KEY = 'gymtony_onboard_dismissed_v1';
const LAST_SYNC_KEY = 'gymtony_last_sync_v1';

/* Catálogo por defecto sincronizado con los archivos reales existentes en ejercicios/ y VIDEOS/ */
const DEFAULT_EXERCISES = [
  {"id":"vid_1795939805808_zd9j","cat":"pierna","sub":"Abdomen","name":"Crunch abdominal con cable de rodillas","file":"VIDEOS/abdominales/crunch-abdominal-con-cable-de-rodillas.mp4","customMedia":false,"dirtyMedia":false},
  {"id":"e1","cat":"espalda","sub":"Espalda","name":"Jalón con agarre neutro","file":"custom_e1.gif","customMedia":true,"dirtyMedia":false},
  {"id":"gif96_1795133427314_93","cat":"espalda","sub":"Espalda","name":"Remo en Polea","file":"custom_gif96_1795133427314_93.gif","customMedia":true,"dirtyMedia":false},
  {"id":"vid_1795745538156_bcap","cat":"espalda","sub":"Bíceps","name":"Curl martillo en banco scott","file":"VIDEOS/bíceps/curl-martillo-en-banco-scott.mp4","customMedia":false,"dirtyMedia":false},
  {"id":"vid_1795745524366_qcjy","cat":"espalda","sub":"Bíceps","name":"Curl de bíceps en polea (de espaldas)","file":"VIDEOS/bíceps/curl-de-biceps-en-polea-(de-espaldas).mp4","customMedia":false,"dirtyMedia":false},
  {"id":"vid_1795745474389_hr0d","cat":"espalda","sub":"Bíceps","name":"Curl alterno supinado con mancuernas en banco inclinado","file":"VIDEOS/bíceps/curl-alterno-supinado-con-mancuernas-en-banco-inclinado.mp4","customMedia":false,"dirtyMedia":false},
  {"id":"vid_1795660896623_7qbp","cat":"pierna","sub":"Pierna","name":"Prensa de piernas a 45 grados con postura estrecha","file":"VIDEOS/piernas/prensa-de-piernas-a-45-grados-con-postura-estrecha.mp4","customMedia":false,"dirtyMedia":false},
  {"id":"b1","cat":"espalda","sub":"Bíceps","name":"Curl Máquina","file":"custom_b1.gif","customMedia":true,"dirtyMedia":false},
  {"id":"custom_1795072342958","cat":"espalda","sub":"Espalda","name":"Dominada asistida","file":"custom_custom_1795072342958.gif","customMedia":true,"dirtyMedia":false},
  {"id":"gif96_1795133427314_14","cat":"espalda","sub":"Bíceps","name":"Curl Martillo en Banco Inclinado","file":"custom_gif96_1795133427314_14.gif","customMedia":true,"dirtyMedia":false},
  {"id":"vid_1795575534108_pjj4","cat":"espalda","sub":"Bíceps","name":"Curl de muñeca con barra","file":"VIDEOS/antebrazos/curl-de-muneca-con-barra.mp4","customMedia":false,"dirtyMedia":false},
  {"id":"l3","cat":"pierna","sub":"Pierna","name":"Extensión de Cuádriceps en Máquina","file":"custom_l3.gif","customMedia":true,"dirtyMedia":false},
  {"id":"gif96_1795133427314_9","cat":"pierna","sub":"Pierna","name":"Curl Femoral Tumbado","file":"custom_gif96_1795133427314_9.gif","customMedia":true,"dirtyMedia":false},
  {"id":"gif96_1795133427314_2","cat":"pierna","sub":"Pierna","name":"Aductores de Cadera","file":"custom_gif96_1795133427314_2.gif","customMedia":true,"dirtyMedia":false},
  {"id":"gif96_1795133427314_1","cat":"pierna","sub":"Pierna","name":"Abductores de Cadera","file":"custom_gif96_1795133427314_1.gif","customMedia":true,"dirtyMedia":false},
  {"id":"a1","cat":"pierna","sub":"Abdomen","name":"Crunch abdominal de pie con Poleas","file":"custom_a1.gif","customMedia":true,"dirtyMedia":false},
  {"id":"l9","cat":"pierna","sub":"Pierna","name":"Extensión de Gemelo Máquina","file":"custom_l9.gif","customMedia":true,"dirtyMedia":false},
  {"id":"custom_1795435843763","cat":"pierna","sub":"Pierna","name":"Sentadilla hack invertida en máquina","file":"custom_custom_1795435843763.gif","customMedia":true,"dirtyMedia":false},
  {"id":"p3","cat":"pecho","sub":"Pecho","name":"Press de pecho isolateral","file":"custom_p3.gif","customMedia":true,"dirtyMedia":false},
  {"id":"p5","cat":"pecho","sub":"Pecho","name":"Press Frontal Neutro en Máquina","file":"custom_p5.gif","customMedia":true,"dirtyMedia":false},
  {"id":"custom_1795434885221","cat":"pecho","sub":"Pecho","name":"Aperturas en Contractora de Pecho","file":"custom_custom_1795434885221.gif","customMedia":true,"dirtyMedia":false},
  {"id":"gif96_1795133427314_5","cat":"pecho","sub":"Pecho","name":"Aperturas en Máquina Peck Deck","file":"custom_gif96_1795133427314_5.gif","customMedia":true,"dirtyMedia":false},
  {"id":"p2","cat":"pecho","sub":"Pecho","name":"Press Inclinado Convergente Máquina","file":"custom_p2.gif","customMedia":true,"dirtyMedia":false},
  {"id":"custom_1795435679466","cat":"pecho","sub":"Tríceps","name":"Extensión de tríceps en polea con agarre inverso","file":"custom_custom_1795435679466.gif","customMedia":true,"dirtyMedia":false},
  {"id":"custom_1795434324244","cat":"pierna","sub":"Pierna","name":"Empuje de cadera en máquina","file":"custom_custom_1795434324244.gif","customMedia":true,"dirtyMedia":false},
  {"id":"custom_1795433790643","cat":"pierna","sub":"Hombro","name":"Elevación lateral hombro máquina","file":"custom_custom_1795433790643.gif","customMedia":true,"dirtyMedia":false},
  {"id":"cardio_remo","cat":"cardio","sub":"Aeróbico","name":"Remo Ergómetro","file":"custom_cardio_remo.gif","customMedia":true,"dirtyMedia":false},
  {"id":"cardio_cinta","cat":"cardio","sub":"Aeróbico","name":"Cinta / Caminata","file":"CINTA CORRER.gif","customMedia":false,"dirtyMedia":false},
  {"id":"cardio_bici","cat":"cardio","sub":"Aeróbico","name":"Bici Estática","file":"BICI ESTATICA.gif","customMedia":false,"dirtyMedia":false},
  {"id":"cardio_eliptica","cat":"cardio","sub":"Aeróbico","name":"Elíptica","file":"ELIPTICA CARDIO.gif","customMedia":false,"dirtyMedia":false},
  {"id":"gif96_1795133427314_48","cat":"pecho","sub":"Tríceps","name":"Fondos en Máquina","file":"custom_gif96_1795133427314_48.gif","customMedia":true,"dirtyMedia":false},
  {"id":"custom_1795070264903","cat":"pecho","sub":"Tríceps","name":"Fondos asistidos","file":"custom_custom_1795070264903.gif","customMedia":true,"dirtyMedia":false},
  {"id":"gif96_1795133427314_38","cat":"pecho","sub":"Tríceps","name":"Extensión de Tríceps con Cuerda en Polea","file":"custom_gif96_1795133427314_38.gif","customMedia":true,"dirtyMedia":false},
  {"id":"p1","cat":"pecho","sub":"Pecho","name":"Press Banca en Máquina","file":"custom_p1.gif","customMedia":true,"dirtyMedia":false},
  {"id":"p8","cat":"pierna","sub":"Hombro","name":"Cruces en Máquina","file":"custom_p8.gif","customMedia":true,"dirtyMedia":false},
  {"id":"l2","cat":"pierna","sub":"Pierna","name":"Sentadilla Hack Inclinada Máquina","file":"custom_l2.gif","customMedia":true,"dirtyMedia":false},
  {"id":"e2","cat":"espalda","sub":"Espalda","name":"Dominada Abierta","file":"custom_e2.gif","customMedia":true,"dirtyMedia":false},
  {"id":"e6","cat":"espalda","sub":"Espalda","name":"Remo Horizontal Aislado con Polea","file":"custom_e6.gif","customMedia":true,"dirtyMedia":false},
  {"id":"gif96_1795133427314_42","cat":"pecho","sub":"Tríceps","name":"Extensión de Tríceps en Polea con Barra","file":"custom_gif96_1795133427314_42.gif","customMedia":true,"dirtyMedia":false},
  {"id":"gif96_1795133427314_64","cat":"pecho","sub":"Tríceps","name":"Press Francés con Barra Z","file":"custom_gif96_1795133427314_64.gif","customMedia":true,"dirtyMedia":false}
];

const SUB_MAP = {
  pecho: ['Pecho', 'Tríceps'],
  pierna: ['Pierna', 'Hombro', 'Abdomen'],
  espalda: ['Espalda', 'Bíceps'],
  cardio: ['Aeróbico', 'Calentamiento'],
  '': ['General']
};

let exercises = sanitizeExercises(safeParse(EX_KEY, null)) || DEFAULT_EXERCISES.map(e => ({ ...e }));
(function ensureCardioExercises(){
  const defaultsCardio = [
    {id:'cardio_eliptica',cat:'cardio',sub:'Aeróbico',name:'Elíptica',file:'ELIPTICA CARDIO.gif',customMedia:false,dirtyMedia:false},
    {id:'cardio_bici',cat:'cardio',sub:'Aeróbico',name:'Bici Estática',file:'BICI ESTATICA.gif',customMedia:false,dirtyMedia:false},
    {id:'cardio_cinta',cat:'cardio',sub:'Aeróbico',name:'Cinta / Caminata',file:'CINTA CORRER.gif',customMedia:false,dirtyMedia:false},
    {id:'cardio_remo',cat:'cardio',sub:'Aeróbico',name:'Remo Ergómetro',file:'custom_cardio_remo.gif',customMedia:true,dirtyMedia:false}
  ];
  let changed = false;
  defaultsCardio.forEach(ce => {
    if(!exercises.some(e => e.id === ce.id)){
      exercises.unshift(ce);
      changed = true;
    }
  });
  if(changed) localStorage.setItem(EX_KEY, JSON.stringify(exercises));
})();

let logs = safeParse(DB_KEY, {});
if(!logs || typeof logs !== 'object' || Array.isArray(logs)) logs = {};
let cfg = safeParse(CFG_KEY, {rest:90});
if(!cfg || !Number.isFinite(+cfg.rest) || +cfg.rest <= 0) cfg = {rest:90};
let groupRoutines = safeParse(PLAN_KEY, {activeGroup:'',groups:{pecho:[],pierna:[],espalda:[],cardio:[]}});
if(!groupRoutines || !groupRoutines.groups){
  groupRoutines = { activeGroup: '', groups: { pecho: [], pierna: [], espalda: [], cardio: [] } };
}
if(!groupRoutines.groups.cardio) groupRoutines.groups.cardio = [];
let cardioLogs = safeParse(CARDIO_KEY, []);
if(!Array.isArray(cardioLogs)) cardioLogs = [];

let ghCfg = safeParse(GH_KEY, {owner:'',repo:'',branch:'',token:'',auto:false});
if(!ghCfg || typeof ghCfg !== 'object' || !ghCfg.token){
  ghCfg = {owner:'',repo:'',branch:'',token:'',auto:false};
}
let ghLastSyncAt = localStorage.getItem(LAST_SYNC_KEY) || '';
let localUpdatedAt = parseInt(localStorage.getItem(TS_KEY) || '0', 10);
let isSyncing = false;
let timerBarVisible = false;

function isGhConfigured(cfgObj){
  const c = cfgObj || ghCfg;
  return Boolean(c && c.owner && c.owner.trim() && c.repo && c.repo.trim() && c.branch && c.branch.trim() && c.token && c.token.trim());
}

let currentCat = 'pecho';
let currentSub = 'Todos';
let currentEx = null;
let editingExId = null;
let pendingMediaData = null;

let timerInt = null;
let timeLeft = cfg.rest;
let toastTimer = null;

/* INDEXEDDB PARA GIFS/IMAGENES SUBIDAS DESDE MOVIL */
const MEDIA_DB_NAME = 'GymTonyMediaDB';
let mediaDB = null;
const mediaUrlCache = {};

function initMediaDB(){
  return new Promise(resolve=>{
    const req = indexedDB.open(MEDIA_DB_NAME, 1);
    req.onupgradeneeded = e => e.target.result.createObjectStore('media');
    req.onsuccess = e => { mediaDB = e.target.result; resolve(); };
    req.onerror = () => resolve();
  });
}

function saveCustomMedia(id, dataUrl){
  mediaUrlCache[id] = dataUrl;
  return new Promise(resolve=>{
    if(!mediaDB) return resolve();
    const tx = mediaDB.transaction('media','readwrite');
    tx.objectStore('media').put(dataUrl, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

function getCustomMedia(id){
  if(mediaUrlCache[id]) return Promise.resolve(mediaUrlCache[id]);
  return new Promise(resolve=>{
    if(!mediaDB) return resolve(null);
    const tx = mediaDB.transaction('media','readonly');
    const req = tx.objectStore('media').get(id);
    req.onsuccess = () => {
      if(req.result) mediaUrlCache[id] = req.result;
      resolve(req.result || null);
    };
    req.onerror = () => resolve(null);
  });
}

function getAllCustomMedia(){
  return new Promise(resolve=>{
    if(!mediaDB) return resolve({});
    const tx = mediaDB.transaction('media','readonly');
    const out = {};
    const req = tx.objectStore('media').openCursor();
    req.onsuccess = e => {
      const cursor = e.target.result;
      if(cursor){ out[cursor.key] = cursor.value; cursor.continue(); }
      else resolve(out);
    };
    req.onerror = () => resolve({});
  });
}

/* CATÁLOGO DE VÍDEOS MP4 POR SUBCARPETA */
let VIDEOS_CATALOG = {};
let videosCatalogLoaded = false;

async function loadVideosCatalog(){
  if(videosCatalogLoaded) return VIDEOS_CATALOG;
  try{
    const res = await fetch('./videos_catalog.json', { cache: 'default' });
    if(res.ok){
      VIDEOS_CATALOG = await res.json();
      videosCatalogLoaded = true;
      localStorage.setItem('gymtony_vid_catalog_v1', JSON.stringify(VIDEOS_CATALOG));
    }
  }catch(e){
    try{
      const cached = localStorage.getItem('gymtony_vid_catalog_v1');
      if(cached){ VIDEOS_CATALOG = JSON.parse(cached); videosCatalogLoaded = true; }
    }catch(_){}
  }
  return VIDEOS_CATALOG;
}

const VIDEO_SUBFOLDER_META = {
  'pecho':       { label: 'Pecho',       cat: 'pecho',   sub: 'Pecho',   logo: './logos/PECHO.png' },
  'tríceps':     { label: 'Tríceps',     cat: 'pecho',   sub: 'Tríceps', logo: './logos/PECHO.png' },
  'piernas':     { label: 'Piernas',     cat: 'pierna',  sub: 'Pierna',  logo: './logos/PIERNA.png' },
  'glúteos':     { label: 'Glúteos',     cat: 'pierna',  sub: 'Pierna',  logo: './logos/PIERNA.png' },
  'hombros':     { label: 'Hombros',     cat: 'pierna',  sub: 'Hombro',  logo: './logos/PIERNA.png' },
  'abdominales': { label: 'Abdominales', cat: 'pierna',  sub: 'Abdomen', logo: './logos/PIERNA.png' },
  'espalda':     { label: 'Espalda',     cat: 'espalda', sub: 'Espalda', logo: './logos/BRAZO_transparente.png' },
  'bíceps':      { label: 'Bíceps',      cat: 'espalda', sub: 'Bíceps',  logo: './logos/BRAZO_transparente.png' },
  'antebrazos':  { label: 'Antebrazos',  cat: 'espalda', sub: 'Bíceps',  logo: './logos/BRAZO_transparente.png' }
};

let activeVideoSub = 'Todos';

function isVideoFile(srcOrFile){
  if(!srcOrFile) return false;
  const clean = String(srcOrFile).split('?')[0].split('#')[0].toLowerCase();
  return clean.endsWith('.mp4') || clean.endsWith('.webm') || clean.startsWith('data:video/');
}

function resolveMediaUrl(ex){
  if(ex.customMedia && mediaUrlCache[ex.id]) return mediaUrlCache[ex.id];
  if(ex.file){
    if(ex.file.startsWith('VIDEOS/') || ex.file.includes('/')){
      return './' + ex.file.split('/').map(p => encodeURIComponent(p)).join('/');
    }
    return './ejercicios/' + encodeURIComponent(ex.file);
  }
  return './icons/logo-red-192x192.png';
}

function setMediaElement(imgEl, vidEl, srcUrl, rawFallbackName){
  const isVid = isVideoFile(srcUrl) || isVideoFile(rawFallbackName);
  if(isVid){
    if(imgEl) imgEl.classList.add('hidden');
    if(vidEl){
      vidEl.classList.remove('hidden');
      vidEl.src = srcUrl;
      vidEl.onerror = () => {
        vidEl.classList.add('hidden');
        if(imgEl){
          imgEl.classList.remove('hidden');
          imgEl.onerror = null;
          imgEl.src = './icons/logo-red-192x192.png';
        }
      };
      vidEl.play().catch(()=>{});
    }
  } else {
    if(vidEl){ vidEl.pause(); vidEl.removeAttribute('src'); vidEl.classList.add('hidden'); }
    if(imgEl){
      imgEl.classList.remove('hidden');
      imgEl.onerror = () => imgFallback(imgEl);
      imgEl.src = srcUrl;
    }
  }
}

function formatVideoTitle(filename){
  const base = filename.replace(/\.mp4$/i, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const accented = restoreSpanishAccents(base);
  const fixedAcronyms = accented.replace(/\b(ghd|trx|ez|jm)\b/gi, m => m.toUpperCase());
  return fixedAcronyms.charAt(0).toUpperCase() + fixedAcronyms.slice(1);
}

let vidPageLimit = 20;
let vidObserver = null;

function observeLazyVideos(){
  if(vidObserver) vidObserver.disconnect();
  const vids = document.querySelectorAll('#vid-list-container video.lazy-vid');
  vids.forEach(v => {
    v.addEventListener('loadeddata', () => {
      v.closest('.vid-thumb-wrap')?.classList.add('loaded');
    }, { once: true });
    v.addEventListener('error', () => {
      v.closest('.vid-thumb-wrap')?.classList.remove('loaded');
    }, { once: true });
  });
  if(!('IntersectionObserver' in window)){
    vids.forEach(v => { if(v.dataset.src && !v.src){ v.src = v.dataset.src; } });
    return;
  }
  vidObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const v = entry.target;
      if(entry.isIntersecting){
        if(v.dataset.src && !v.src){ v.src = v.dataset.src; }
        v.play().catch(()=>{});
      } else {
        v.pause();
      }
    });
  }, { rootMargin: '120px 0px' });
  vids.forEach(v => vidObserver.observe(v));
}

function loadMoreVideos(){
  vidPageLimit += 20;
  renderVideosLibrary(true);
}

function selectVideoSubfolder(sub){
  activeVideoSub = sub;
  vidPageLimit = 20;
  renderVideosLibrary();
}

let libraryPickerTargetCat = null;
let pickerOnlyAssigned = false;
let openedDetailFromLibrary = false;
let openedDetailFromToday = false;

async function renderVideosLibrary(keepLimit){
  const tabsBox = document.getElementById('vid-sub-tabs');
  const listBox = document.getElementById('vid-list-container');
  const totalBadge = document.getElementById('vid-total-badge');
  const bannerTitle = document.getElementById('vid-banner-title');
  const bannerSub = document.getElementById('vid-banner-sub');
  const bannerLogo = document.getElementById('vid-group-logo');
  if(!tabsBox || !listBox) return;

  if(!videosCatalogLoaded){
    listBox.innerHTML = '<div style="color:var(--muted);font-size:.82rem;padding:12px">Cargando biblioteca de vídeos...</div>';
    await loadVideosCatalog();
  }
  if(!keepLimit) vidPageLimit = 20;

  const subs = ['Todos', ...Object.keys(VIDEOS_CATALOG)];
  if(!subs.includes(activeVideoSub)) activeVideoSub = 'Todos';

  const allEntries = [];
  Object.keys(VIDEOS_CATALOG).forEach(sub => {
    (VIDEOS_CATALOG[sub] || []).forEach(fn => {
      allEntries.push({ sub, fn, relPath: `VIDEOS/${sub}/${fn}`, name: formatVideoTitle(fn) });
    });
  });

  if(totalBadge) totalBadge.textContent = `${allEntries.length} vídeos`;
  const pickerBanner = document.getElementById('vid-picker-banner');
  const pickerText = document.getElementById('vid-picker-text');
  if(pickerBanner){
    if(libraryPickerTargetCat){
      pickerBanner.classList.remove('hidden');
      if(pickerText) pickerText.textContent = `Seleccionando para: ${GROUP_LABELS[libraryPickerTargetCat] || libraryPickerTargetCat}`;
    } else {
      pickerBanner.classList.add('hidden');
    }
  }

  tabsBox.innerHTML = subs.map(s => {
    const cnt = s === 'Todos' ? allEntries.length : (VIDEOS_CATALOG[s] || []).length;
    const lbl = s === 'Todos' ? `Todos (${cnt})` : `${VIDEO_SUBFOLDER_META[s]?.label || s} (${cnt})`;
    return `<button type="button" class="vid-sub-pill ${activeVideoSub===s?'active':''}" data-vidsub="${esc(s)}">${esc(lbl)}</button>`;
  }).join('');

  tabsBox.querySelectorAll('.vid-sub-pill').forEach(btn => {
    btn.addEventListener('click', () => selectVideoSubfolder(btn.dataset.vidsub));
  });
  const activePill = tabsBox.querySelector('.vid-sub-pill.active');
  if(activePill && activePill.scrollIntoView){
    activePill.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  }

  const meta = VIDEO_SUBFOLDER_META[activeVideoSub];
  if(bannerLogo){
    bannerLogo.src = meta ? meta.logo : './logos/PIERNA.png';
  }
  if(bannerTitle){
    bannerTitle.textContent = activeVideoSub === 'Todos'
      ? `Catálogo de Vídeos (${Object.keys(VIDEOS_CATALOG).length} grupos musculares)`
      : `${meta ? meta.label : activeVideoSub} · ${(VIDEOS_CATALOG[activeVideoSub]||[]).length} vídeos`;
  }
  if(bannerSub){
    bannerSub.textContent = libraryPickerTargetCat
      ? `Pulsa el botón grande para añadir o quitar de ${GROUP_LABELS[libraryPickerTargetCat]}`
      : 'Añade cualquier vídeo a Pecho + Tríceps, Pierna + Hombro, Espalda + Bíceps o Cardio / Aeróbico';
  }

  const onlyBtn = document.getElementById('vid-only-group-btn');
  if(onlyBtn){
    const assignedCount = libraryPickerTargetCat
      ? allEntries.filter(item => isMediaAssignedToGroup(item.relPath, libraryPickerTargetCat)).length
      : 0;
    onlyBtn.classList.toggle('sel', pickerOnlyAssigned);
    onlyBtn.textContent = pickerOnlyAssigned ? `En grupo (${assignedCount}) ✓` : `En grupo (${assignedCount})`;
  }

  const q = normalizeSearchText(document.getElementById('vid-search-inp')?.value || '').trim();
  const filteredAll = allEntries.filter(item =>
    (activeVideoSub === 'Todos' || item.sub === activeVideoSub) &&
    (!q || normalizeSearchText(item.name).includes(q) || normalizeSearchText(item.fn).includes(q)) &&
    (!libraryPickerTargetCat || !pickerOnlyAssigned || isMediaAssignedToGroup(item.relPath, libraryPickerTargetCat))
  );

  if(!filteredAll.length){
    listBox.innerHTML = '<div style="color:var(--muted);font-size:.86rem;padding:12px">No hay vídeos que coincidan con el filtro.</div>';
    return;
  }

  const visibleSlice = filteredAll.slice(0, vidPageLimit);
  let cardsHtml = visibleSlice.map((item, idx) => {
    const vidUrl = `./${item.relPath.split('/').map(p=>encodeURIComponent(p)).join('/')}`;
    const subLabel = VIDEO_SUBFOLDER_META[item.sub]?.label || item.sub;
    let controlsHtml = '';
    if(libraryPickerTargetCat){
      const inTarget = isMediaAssignedToGroup(item.relPath, libraryPickerTargetCat);
      const grpLbl = GROUP_LABELS[libraryPickerTargetCat] || libraryPickerTargetCat;
      controlsHtml = `<div>
        <button type="button" class="vid-single-btn ${inTarget?'added':''}" data-action="assign" data-idx="${idx}" data-grp="${esc(libraryPickerTargetCat)}">
          ${inTarget ? `En ${esc(grpLbl)} ✓ (Quitar)` : `+ Añadir a ${esc(grpLbl)}`}
        </button>
      </div>`;
    } else {
      const inPecho = isMediaAssignedToGroup(item.relPath, 'pecho');
      const inPierna = isMediaAssignedToGroup(item.relPath, 'pierna');
      const inEspalda = isMediaAssignedToGroup(item.relPath, 'espalda');
      const inCardio = isMediaAssignedToGroup(item.relPath, 'cardio');
      controlsHtml = `<div class="vid-assign-row">
        <button type="button" class="vid-grp-btn ${inPecho?'added':''}" data-action="assign" data-idx="${idx}" data-grp="pecho">${inPecho?'Pecho + Tríceps ✓':'+ Pecho + Tríceps'}</button>
        <button type="button" class="vid-grp-btn ${inPierna?'added':''}" data-action="assign" data-idx="${idx}" data-grp="pierna">${inPierna?'Pierna + Hombro ✓':'+ Pierna + Hombro'}</button>
        <button type="button" class="vid-grp-btn ${inEspalda?'added':''}" data-action="assign" data-idx="${idx}" data-grp="espalda">${inEspalda?'Espalda + Bíceps ✓':'+ Espalda + Bíceps'}</button>
        <button type="button" class="vid-grp-btn ${inCardio?'added':''}" data-action="assign" data-idx="${idx}" data-grp="cardio">${inCardio?'Cardio / Aeróbico ✓':'+ Cardio / Aeróbico'}</button>
      </div>`;
    }

    return `<div class="ex-card" style="align-items:flex-start" data-vid-idx="${idx}">
      <div class="vid-thumb-wrap">
        <video class="lazy-vid" data-src="${esc(vidUrl)}" muted loop playsinline preload="none"></video>
        <div class="vid-thumb-play" aria-hidden="true">▶</div>
      </div>
      <div class="ex-meta">
        <div class="ex-name">${esc(item.name)}</div>
        <div class="ex-last">Grupo muscular: ${esc(subLabel)}</div>
        ${controlsHtml}
      </div>
    </div>`;
  }).join('');

  if(filteredAll.length > vidPageLimit){
    const rem = filteredAll.length - vidPageLimit;
    cardsHtml += `<button type="button" class="vid-load-more-btn" id="vid-load-more-btn">Cargar más vídeos (+20 · quedan ${rem})</button>`;
  }

  listBox.innerHTML = cardsHtml;

  listBox.querySelectorAll('.ex-card[data-vid-idx]').forEach(card => {
    const item = visibleSlice[Number(card.dataset.vidIdx)];
    if(!item) return;
    card.addEventListener('click', (ev) => {
      const assignBtn = ev.target.closest('button[data-action="assign"]');
      if(assignBtn){
        ev.stopPropagation();
        assignVideoToGroup(item.relPath, item.name, item.sub, assignBtn.dataset.grp);
        return;
      }
      openVideoPreview(item.relPath, item.name, item.sub);
    });
  });

  const loadMoreBtn = document.getElementById('vid-load-more-btn');
  if(loadMoreBtn) loadMoreBtn.addEventListener('click', loadMoreVideos);

  observeLazyVideos();
}

function openLibraryForGroup(cat){
  libraryPickerTargetCat = cat;
  pickerOnlyAssigned = false;
  const defaultSubMap = { pecho: 'pecho', pierna: 'piernas', espalda: 'espalda', cardio: 'Todos' };
  activeVideoSub = defaultSubMap[cat] || 'Todos';
  switchTab('videos', false, true);
}

function togglePickerOnlyAssigned(){
  pickerOnlyAssigned = !pickerOnlyAssigned;
  if(!pickerOnlyAssigned && libraryPickerTargetCat && activeVideoSub === 'Todos'){
    const defaultSubMap = { pecho: 'pecho', pierna: 'piernas', espalda: 'espalda', cardio: 'Todos' };
    activeVideoSub = defaultSubMap[libraryPickerTargetCat] || 'Todos';
  } else if(pickerOnlyAssigned){
    activeVideoSub = 'Todos';
  }
  renderVideosLibrary();
}

function finishLibraryPicker(){
  const target = libraryPickerTargetCat;
  libraryPickerTargetCat = null;
  pickerOnlyAssigned = false;
  if(target === 'cardio'){
    switchTab('cardio');
  } else if(target){
    openCategory(target);
  } else {
    switchTab('home');
  }
}

function removeExFromGroupList(exId){
  const ex = exercises.find(e => e.id === exId);
  if(!ex) return;
  const grp = ex.cat;
  ex.cat = '';
  purgeOrphanExercises();
  saveExercises();
  const ids = getGroupPlanIds(grp);
  const idx = ids.indexOf(exId);
  if(idx >= 0){
    ids.splice(idx, 1);
    saveGroupRoutines();
  }
  touchLocalAndSync();
  updateBadges();
  renderExList();
  showToast('Quitado de la lista (sigue en Ejercicios) ✓');
}

function isMediaAssignedToGroup(relPath, targetGrp){
  return exercises.some(e => e.file === relPath && e.cat === targetGrp);
}

function assignVideoToGroup(relPath, name, subFolder, targetGrp){
  const meta = VIDEO_SUBFOLDER_META[subFolder] || { cat: targetGrp === 'cardio' ? 'cardio' : targetGrp, sub: GROUP_LABELS[targetGrp] || 'General' };
  const resolvedCat = targetGrp === 'cardio' ? 'cardio' : targetGrp;
  const resolvedSub = targetGrp === 'cardio' ? 'Aeróbico' : (meta.cat === targetGrp ? meta.sub : (SUB_MAP[targetGrp]?.[0] || 'General'));
  let ex = exercises.find(e => e.file === relPath && e.cat === resolvedCat);
  const ids = getGroupPlanIds(resolvedCat);

  if(ex){
    ex.cat = '';
    saveExercises();
    const pidx = ids.indexOf(ex.id);
    if(pidx >= 0){
      ids.splice(pidx, 1);
      saveGroupRoutines();
    }
    showToast(`Quitado de ${GROUP_LABELS[resolvedCat]}`);
  } else {
    let reusable = exercises.find(e => e.file === relPath && !e.cat);
    if(reusable){
      reusable.cat = resolvedCat;
      reusable.sub = resolvedSub;
      ex = reusable;
    } else {
      ex = {
        id: 'vid_' + Date.now() + '_' + Math.random().toString(36).slice(2,6),
        cat: resolvedCat,
        sub: resolvedSub,
        name: name,
        file: relPath,
        customMedia: false,
        dirtyMedia: false
      };
      exercises.unshift(ex);
    }
    saveExercises();
    groupRoutines.activeGroup = resolvedCat;
    if(!ids.includes(ex.id)){
      ids.push(ex.id);
      saveGroupRoutines();
    }
    showToast(`Añadido a ${GROUP_LABELS[resolvedCat]} ✓`);
  }
  touchLocalAndSync();
  updateBadges();
  renderVideosLibrary(true);
  if(currentEx && currentEx.file === relPath){
    renderDetailGroupChips();
    updateDetailPlanBtn();
  }
}

function renderDetailGroupChips(){
  const box = document.getElementById('det-groups-btns');
  if(!box || !currentEx) return;
  const relPath = currentEx.file || '';
  const groups = ['pecho', 'pierna', 'espalda', 'cardio'];
  box.innerHTML = groups.map(g => {
    const active = relPath
      ? exercises.some(e => e.file === relPath && e.cat === g)
      : (currentEx.cat === g);
    return `<button type="button" class="det-grp-chip ${active?'active':''}" onclick="toggleDetailExerciseInGroup('${g}')">${active ? GROUP_LABELS[g] + ' ✓' : '+ ' + GROUP_LABELS[g]}</button>`;
  }).join('');
}

function toggleDetailExerciseInGroup(targetGrp){
  if(!currentEx) return;
  if(currentEx.file && currentEx.file.startsWith('VIDEOS/')){
    const parts = currentEx.file.split('/');
    const subFolder = parts[1] || '';
    assignVideoToGroup(currentEx.file, currentEx.name, subFolder, targetGrp);
    const updated = exercises.find(e => e.file === currentEx.file && e.cat === targetGrp) || exercises.find(e => e.file === currentEx.file) || currentEx;
    currentEx = updated;
    renderDetailGroupChips();
    updateDetailPlanBtn();
  } else {
    if(currentEx.cat === targetGrp){
      currentEx.cat = '';
      showToast(`Quitado de ${GROUP_LABELS[targetGrp]}`);
    } else {
      currentEx.cat = targetGrp;
      currentEx.sub = targetGrp === 'cardio' ? 'Aeróbico' : (SUB_MAP[targetGrp]?.[0] || currentEx.sub || 'General');
      showToast(`Añadido a ${GROUP_LABELS[targetGrp]} ✓`);
    }
    saveExercises();
    touchLocalAndSync();
    updateBadges();
    renderDetailGroupChips();
    updateDetailPlanBtn();
  }
}

function openVideoPreview(relPath, name, subFolder){
  let ex = exercises.find(e => e.file === relPath && e.cat) || exercises.find(e => e.file === relPath);
  if(!ex){
    const meta = VIDEO_SUBFOLDER_META[subFolder] || { cat: '', sub: 'General' };
    ex = {
      id: 'vid_' + Date.now() + '_' + Math.random().toString(36).slice(2,6),
      cat: '',
      sub: meta.sub,
      name: name,
      file: relPath,
      customMedia: false,
      dirtyMedia: false
    };
    exercises.unshift(ex);
    saveExercises();
  }
  openedDetailFromLibrary = true;
  openedDetailFromToday = false;
  openExercise(ex.id);
}

function getExImgSrc(ex){
  return resolveMediaUrl(ex);
}

function imgFallback(el){
  if(!el) return;
  el.onerror = null;
  el.src = './icons/logo-red-192x192.png';
}

async function hydrateMediaCache(){
  for(const ex of exercises.filter(e=>e.customMedia)){
    await getCustomMedia(ex.id);
  }
}

function purgeOrphanExercises(){
  const before = exercises.length;
  exercises = exercises.filter(e => e.cat || (logs[e.id] && logs[e.id].length > 0));
  if(exercises.length !== before) saveExercises();
}

async function clearMediaCache(){
  try{
    const deleted = await caches.delete('gymtony-media-v1');
    showToast(deleted ? 'Caché de vídeos vaciada ✓' : 'No había vídeos en caché');
  }catch(e){
    showToast('Error al limpiar caché de vídeos');
  }
}

function saveExercises(){
  localStorage.setItem(EX_KEY, JSON.stringify(exercises));
}

function todayStr(){
  const d = new Date();
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}

function showToast(msg){
  const t = document.getElementById('toast');
  if(!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>t.classList.remove('show'), 2000);
}

/* NAVEGACIÓN ROBUSTA (sin saltos inconsistentes de history.go) */
let activeGymView = 'home';

function pushOrReplaceHistory(stateObj, shouldPush){
  try{
    if(shouldPush) history.pushState(stateObj, '');
    else history.replaceState(stateObj, '');
  }catch(e){}
}

function hideAllModals(){
  document.getElementById('ex-modal').classList.add('hidden');
  document.getElementById('fs-media-modal').classList.add('hidden');
  document.getElementById('plan-modal').classList.add('hidden');
  document.getElementById('confirm-modal')?.classList.add('hidden');
  if(typeof closeValueDial === 'function') closeValueDial(true);
  else document.getElementById('value-dial-modal')?.classList.add('hidden');
}

function renderHomeOnboarding(){
  const card = document.getElementById('home-onboarding');
  if(!card) return;
  const dismissed = localStorage.getItem(ONBOARD_KEY) === '1';
  const hasLogs = Object.keys(logs || {}).some(k => Array.isArray(logs[k]) && logs[k].length > 0);
  card.classList.toggle('hidden', dismissed || hasLogs);
}

function dismissHomeOnboarding(){
  try{ localStorage.setItem(ONBOARD_KEY, '1'); }catch(e){}
  renderHomeOnboarding();
}

function hideAllViews(){
  ['view-home','view-today','view-cardio','view-videos','view-list','view-detail','view-progress','view-settings'].forEach(id=>{
    document.getElementById(id).classList.add('hidden');
  });
}

function setActiveNav(navId){
  ['nav-home','nav-today','nav-cardio','nav-videos','nav-progress','nav-settings'].forEach(id=>{
    const el = document.getElementById(id);
    if(el) el.classList.toggle('active', id === navId);
  });
}

function renderTabDirect(tab){
  hideAllModals();
  hideAllViews();
  activeGymView = tab;

  if(tab==='home'){
    document.getElementById('view-home').classList.remove('hidden');
    setActiveNav('nav-home');
    renderHomeOnboarding();
    updateBadges();
    renderTodayPlanCard();
  }else if(tab==='today'){
    document.getElementById('view-today').classList.remove('hidden');
    setActiveNav('nav-today');
    renderTodayPlanCard();
  }else if(tab==='cardio'){
    document.getElementById('view-cardio').classList.remove('hidden');
    setActiveNav('nav-cardio');
    renderCardioView();
  }else if(tab==='videos'){
    document.getElementById('view-videos').classList.remove('hidden');
    setActiveNav('nav-videos');
    renderVideosLibrary();
  }else if(tab==='progress'){
    document.getElementById('view-progress').classList.remove('hidden');
    setActiveNav('nav-progress');
    renderGlobalProgress();
  }else if(tab==='settings'){
    document.getElementById('view-settings').classList.remove('hidden');
    setActiveNav('nav-settings');
    loadGhForm();
    syncRestUI();
  }
  window.scrollTo(0,0);
}

function switchTab(tab, fromPop, keepPicker){
  if(tab === 'videos' && !keepPicker && !fromPop){
    libraryPickerTargetCat = null;
    pickerOnlyAssigned = false;
  }
  if(!fromPop){
    const prevWasHome = (history.state?.gymView === 'home' || !history.state);
    if(tab === 'home'){
      pushOrReplaceHistory({gymView:'home'}, false);
    } else {
      pushOrReplaceHistory({gymView:tab}, prevWasHome);
    }
  }
  renderTabDirect(tab);
}

function updateBadges(){
  const t = todayStr();
  const labels = {pecho:'Empuje', pierna:'Tren inferior y hombro', espalda:'Tracción'};
  ['pecho','pierna','espalda'].forEach(c=>{
    const catEx = exercises.filter(e=>e.cat===c);
    const count = catEx.filter(e=>(logs[e.id]||[]).some(l=>l.date===t)).length;
    const el = document.getElementById('badge-'+c);
    if(el){
      el.textContent = count > 0 ? `${count} hoy ✓` : '0 hoy';
      el.classList.toggle('done', count > 0);
    }
    const subEl = document.getElementById('subcount-'+c);
    if(subEl) subEl.textContent = `${labels[c]} · ${catEx.length} ejercicios`;
  });
}

function renderCategoryDirect(cat, keepSub){
  currentCat = ['pecho','pierna','espalda'].includes(cat) ? cat : 'pecho';
  if(!keepSub){
    currentSub = 'Todos';
    document.getElementById('search-inp').value = '';
  }
  const titles = {pecho:'Pecho + Tríceps',pierna:'Pierna + Hombro',espalda:'Espalda + Bíceps'};
  document.getElementById('cat-header').textContent = titles[currentCat];
  hideAllModals();
  hideAllViews();
  activeGymView = 'list';
  setActiveNav('nav-home');
  document.getElementById('view-list').classList.remove('hidden');
  renderTabs();
  renderExList();
  window.scrollTo(0,0);
}

function openCategory(cat, fromPop){
  openedDetailFromLibrary = false;
  openedDetailFromToday = false;
  if(!fromPop){
    const prevWasHome = (history.state?.gymView === 'home' || !history.state);
    pushOrReplaceHistory({gymView:'list', cat:cat, sub:'Todos'}, prevWasHome);
  }
  renderCategoryDirect(cat, false);
}

function renderTabs(){
  const subs = ['Todos', ...(SUB_MAP[currentCat] || [])];
  document.getElementById('sub-tabs').innerHTML = subs.map(s=>
    `<button type="button" class="tab ${s===currentSub?'active':''}" onclick="setSub('${esc(s)}')">${esc(s)}</button>`
  ).join('');
}

function setSub(s){ currentSub = s; renderTabs(); renderExList(); }

function toggleExInTodayPlan(exId){
  const ex = exercises.find(e => e.id === exId);
  const targetGrp = (ex && ['pecho','pierna','espalda','cardio'].includes(ex.cat)) ? ex.cat : (groupRoutines.activeGroup || 'pecho');
  groupRoutines.activeGroup = targetGrp;
  const ids = getGroupPlanIds(targetGrp);
  const idx = ids.indexOf(exId);
  if(idx >= 0){
    ids.splice(idx, 1);
    showToast(`Quitado de ${GROUP_LABELS[targetGrp]}`);
  } else {
    ids.push(exId);
    showToast(`Guardado en Hoy · ${GROUP_LABELS[targetGrp]} ✓`);
  }
  saveGroupRoutines();
  renderExList();
  renderCardioView();
  updateDetailPlanBtn();
}

function toggleCurrentExInPlan(){
  if(!currentEx) return;
  toggleExInTodayPlan(currentEx.id);
}

function updateDetailPlanBtn(){
  const btn = document.getElementById('det-plan-btn');
  if(!btn || !currentEx) return;
  const inPlan = getAllSelectedRoutineIds().has(currentEx.id);
  btn.textContent = inPlan ? 'En hoy ✓' : '+ Hoy';
  btn.classList.toggle('in-plan', inPlan);
}

function reorderExerciseToPosition(draggedId, targetId, onDone){
  if(!draggedId || !targetId || draggedId === targetId) return;
  const fromIdx = exercises.findIndex(e => e.id === draggedId);
  const toIdx = exercises.findIndex(e => e.id === targetId);
  if(fromIdx < 0 || toIdx < 0) return;
  const [moved] = exercises.splice(fromIdx, 1);
  exercises.splice(toIdx, 0, moved);
  saveExercises();
  touchLocalAndSync();
  if(typeof onDone === 'function') onDone();
  else renderExList();
  showToast('Orden guardado ✓');
}

function attachGroupTouchDragHandlers(containerId, onDone){
  const container = document.getElementById(containerId || 'ex-container');
  if(!container) return;
  const cards = [...container.querySelectorAll('.ex-card[data-exid]')];
  let pressTimer = null;
  let draggingCard = null;
  let draggedId = null;
  let overCard = null;
  let startX = 0, startY = 0;
  let didDrag = false;

  const clearDragVisuals = () => {
    cards.forEach(c => c.classList.remove('dragging-card', 'drag-over-card'));
    draggingCard = null;
    draggedId = null;
    overCard = null;
  };

  cards.forEach(card => {
    card.addEventListener('touchstart', (e) => {
      if(e.target.closest('button')) return;
      if(e.touches.length !== 1) return;
      didDrag = false;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => {
        draggingCard = card;
        draggedId = card.dataset.exid;
        didDrag = true;
        card.classList.add('dragging-card');
        if(navigator.vibrate) navigator.vibrate(35);
      }, 320);
    }, { passive: true });

    card.addEventListener('touchmove', (e) => {
      if(!draggingCard){
        if(pressTimer && e.touches.length === 1){
          const dx = Math.abs(e.touches[0].clientX - startX);
          const dy = Math.abs(e.touches[0].clientY - startY);
          if(dx > 10 || dy > 10){
            clearTimeout(pressTimer);
            pressTimer = null;
          }
        }
        return;
      }
      e.preventDefault();
      const touch = e.touches[0];
      const el = document.elementFromPoint(touch.clientX, touch.clientY);
      const targetCard = el ? el.closest('.ex-card[data-exid]') : null;
      if(overCard && overCard !== targetCard){
        overCard.classList.remove('drag-over-card');
      }
      if(targetCard && targetCard !== draggingCard){
        overCard = targetCard;
        overCard.classList.add('drag-over-card');
      } else {
        overCard = null;
      }
    }, { passive: false });

    const finishTouch = () => {
      clearTimeout(pressTimer);
      pressTimer = null;
      if(draggingCard){
        const srcId = draggedId;
        const dstId = overCard ? overCard.dataset.exid : null;
        clearDragVisuals();
        if(srcId && dstId && srcId !== dstId){
          reorderExerciseToPosition(srcId, dstId, onDone);
        }
        setTimeout(() => { didDrag = false; }, 120);
      }
    };

    card.addEventListener('touchend', finishTouch);
    card.addEventListener('touchcancel', () => {
      clearTimeout(pressTimer);
      pressTimer = null;
      clearDragVisuals();
      didDrag = false;
    });

    card.addEventListener('click', (e) => {
      if(didDrag){
        e.stopImmediatePropagation();
        e.preventDefault();
        didDrag = false;
      }
    }, true);
  });
}

function renderExList(){
  const cont = document.getElementById('ex-container');
  if(!cont) return;
  const t = todayStr();
  const q = normalizeSearchText(document.getElementById('search-inp')?.value || '').trim();
  const planIds = getGroupPlanIds(currentCat);

  const pill = document.getElementById('list-plan-pill');
  if(pill){
    pill.textContent = `Ver Hoy (${planIds.length})`;
    pill.classList.toggle('sel', planIds.length > 0);
  }

  const filtered = exercises.filter(e=>
    e.cat===currentCat &&
    (currentSub==='Todos'||e.sub===currentSub) &&
    (!q || normalizeSearchText(e.name).includes(q))
  );

  if(!filtered.length){
    cont.innerHTML = '<div style="color:var(--muted);font-size:.84rem;padding:12px">No hay ejercicios que coincidan con la búsqueda.</div>';
    return;
  }

  cont.innerHTML = filtered.map(ex=>{
    const hist = logs[ex.id] || [];
    const last = hist[0];
    const doneToday = hist.some(h=>h.date===t);
    const inPlan = planIds.includes(ex.id);
    const pr = hist.reduce((m,h)=>Math.max(m,...(h.sets||[]).map(s=>Number(s.w)||0)),0);
    const lastTxt = last ? `${last.date.slice(5)} · ${(last.sets||[]).map(s=>`${s.w}kg×${s.r}`).join(' | ')}` : 'Sin registros previos';
    const thumbHtml = isVideoFile(ex.file)
      ? `<div class="vid-thumb-wrap"><video src="${esc(getExImgSrc(ex))}" muted loop playsinline preload="metadata" onloadeddata="this.closest('.vid-thumb-wrap')?.classList.add('loaded')"></video><div class="vid-thumb-play" aria-hidden="true">▶</div></div>`
      : `<img class="ex-thumb" src="${esc(getExImgSrc(ex))}" onerror="imgFallback(this)" loading="lazy" alt="">`;
    return `<div class="ex-card ${doneToday?'done-today':''} ${inPlan?'in-today-plan':''}" data-exid="${esc(ex.id)}" role="button" tabindex="0" onclick="openExercise('${esc(ex.id)}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openExercise('${esc(ex.id)}')}">
      ${thumbHtml}
      <div class="ex-meta">
        <div class="ex-name">${esc(ex.name)}</div>
        <div class="ex-last">${esc(lastTxt)}</div>
        <div class="ex-tags">
          <span class="tag-sub">${esc(ex.sub)}</span>
          ${inPlan?'<span class="tag-sub" style="background:rgba(220,38,38,.28);color:#fecaca">HOY</span>':''}
          ${hist.length>0?`<span class="tag-freq">${hist.length}× hecho</span>`:''}
          ${pr>0?`<span class="tag-pr">PR ${pr} kg</span>`:''}
        </div>
      </div>
      <div class="ex-card-side" onclick="event.stopPropagation()">
        <button type="button" class="ex-today-btn ${inPlan?'in-plan':''}" onclick="toggleExInTodayPlan('${esc(ex.id)}')">${inPlan?'En hoy ✓':'+ Hoy'}</button>
        <button type="button" class="ex-remove-btn" onclick="removeExFromGroupList('${esc(ex.id)}')">Quitar</button>
      </div>
    </div>`;
  }).join('');

  attachGroupTouchDragHandlers();
}

async function openExercise(id, fromPop, fromToday){
  currentEx = exercises.find(e=>e.id===id);
  if(!currentEx) return backToList();
  if(currentEx.customMedia) await getCustomMedia(currentEx.id);

  if(fromToday){
    openedDetailFromToday = true;
    openedDetailFromLibrary = false;
  }

  if(!fromPop){
    pushOrReplaceHistory({gymView:'detail', cat:currentCat, sub:currentSub, exId:id}, activeGymView !== 'detail');
  }

  hideAllModals();
  hideAllViews();
  activeGymView = 'detail';
  document.getElementById('view-detail').classList.remove('hidden');
  document.getElementById('det-title').textContent = currentEx.name;
  updateDetailPlanBtn();
  renderDetailGroupChips();

  const detImg = document.getElementById('det-img');
  const detVid = document.getElementById('det-video');
  setMediaElement(detImg, detVid, getExImgSrc(currentEx), currentEx.file || '');

  const hist = logs[id] || [];
  const t = todayStr();
  const todayEntry = hist.find(h=>h.date===t);
  const prevEntry = hist.find(h=>h.date!==t) || hist[0];
  const isCardio = currentEx.cat === 'cardio';

  document.getElementById('det-strength-stats').classList.toggle('hidden', isCardio);
  document.getElementById('det-strength-box').classList.toggle('hidden', isCardio);
  document.getElementById('det-add-set-btn').classList.toggle('hidden', isCardio);
  document.getElementById('det-cardio-box').classList.toggle('hidden', !isCardio);
  document.getElementById('det-note').value = todayEntry?.note || prevEntry?.note || '';

  if(isCardio){
    const ref = todayEntry || prevEntry;
    document.getElementById('det-cardio-mins').value = ref?.mins || 10;
    document.getElementById('det-cardio-int').value = ref?.intensity || 'Suave (Calentamiento)';
  } else {
    const pr = hist.reduce((m,h)=>Math.max(m,...(h.sets||[]).map(s=>Number(s.w)||0)),0);
    const lastText = prevEntry ? prevEntry.date.slice(5) : 'Nuevo';
    const lastEl = document.getElementById('det-last');
    lastEl.textContent = lastText;
    if(hist.length >= 2){
      const max0 = Math.max(0, ...(hist[0].sets||[]).map(s=>Number(s.w)||0));
      const max1 = Math.max(0, ...(hist[1].sets||[]).map(s=>Number(s.w)||0));
      const diff = +(max0 - max1).toFixed(1);
      const badge = diff > 0 ? `<span class="delta-up"> ▲ +${diff}kg</span>` : (diff < 0 ? `<span class="delta-down"> ▼ ${diff}kg</span>` : `<span class="delta-eq"> =</span>`);
      lastEl.innerHTML = esc(lastText) + badge;
    }
    document.getElementById('det-pr').textContent = pr + ' kg';
    const cont = document.getElementById('sets-container');
    cont.innerHTML = '';
    const seedSets = todayEntry ? todayEntry.sets : (prevEntry ? prevEntry.sets : [{w:0,r:12},{w:0,r:12},{w:0,r:10},{w:0,r:10}]);
    seedSets.forEach(s=>addSetRow(s.w, s.r, !!todayEntry, { seeded: true, fromToday: !!todayEntry }));
    refreshSetRowHints();
    calcLiveVolume();
  }
  renderHistory(hist);
  window.scrollTo(0,0);
}

function backToList(fromPop){
  hideAllModals();
  if(openedDetailFromLibrary){
    openedDetailFromLibrary = false;
    switchTab('videos', fromPop, true);
    return;
  }
  if(openedDetailFromToday){
    openedDetailFromToday = false;
    switchTab('today', fromPop);
    return;
  }
  if(currentEx && currentEx.cat === 'cardio'){
    switchTab('cardio', fromPop);
    return;
  }
  if(!fromPop){
    pushOrReplaceHistory({gymView:'list', cat:currentCat, sub:currentSub}, false);
  }
  renderCategoryDirect(currentCat, true);
}

/* MODAL CREAR / EDITAR / MOVER EJERCICIO */
function updateModalSubOptions(selectedSub){
  const cat = document.getElementById('m-cat').value;
  const subs = SUB_MAP[cat] || ['General'];
  const sel = document.getElementById('m-sub');
  sel.innerHTML = subs.map(s=>`<option value="${esc(s)}">${esc(s)}</option>`).join('');
  if(selectedSub && subs.includes(selectedSub)) sel.value = selectedSub;
}

async function openExModal(exId, fromPop){
  editingExId = exId;
  pendingMediaData = null;
  document.getElementById('m-file').value = '';

  const mImg = document.getElementById('m-preview');
  const mVid = document.getElementById('m-preview-video');
  const saveBtn = document.getElementById('m-save-btn');
  if(exId){
    const ex = exercises.find(e=>e.id===exId);
    if(!ex) return;
    if(ex.customMedia) await getCustomMedia(ex.id);
    document.getElementById('modal-title').textContent = 'Editar o mover ejercicio';
    if(saveBtn) saveBtn.textContent = 'Guardar cambios';
    document.getElementById('m-name').value = ex.name;
    document.getElementById('m-cat').value = ['pecho','pierna','espalda','cardio',''].includes(ex.cat) ? ex.cat : '';
    updateModalSubOptions(ex.sub);
    setMediaElement(mImg, mVid, getExImgSrc(ex), ex.file || '');
    document.getElementById('m-del-wrap').classList.remove('hidden');
  } else {
    document.getElementById('modal-title').textContent = 'Añadir nuevo ejercicio';
    if(saveBtn) saveBtn.textContent = 'Añadir ejercicio';
    document.getElementById('m-name').value = '';
    document.getElementById('m-cat').value = ['pecho','pierna','espalda','cardio'].includes(currentCat) ? currentCat : 'pecho';
    updateModalSubOptions(currentSub !== 'Todos' ? currentSub : null);
    setMediaElement(mImg, mVid, './icons/logo-red-192x192.png', '');
    document.getElementById('m-del-wrap').classList.add('hidden');
  }
  if(!fromPop){
    pushOrReplaceHistory({gymView:'modal', exId:exId, underlying:activeGymView}, true);
  }
  document.getElementById('ex-modal').classList.remove('hidden');
  document.getElementById('m-name').focus();
}

function closeExModal(fromPop){
  document.getElementById('ex-modal').classList.add('hidden');
  if(!fromPop && history.state && history.state.gymView === 'modal'){
    history.back();
  }
}

const FS_PROFILES = [
  { key: 'original',  cls: 'perfil-original',  label: 'Contraste: Normal' },
  { key: 'presbicia', cls: 'perfil-presbicia', label: 'Contraste: Sin gafas (+3.00)' },
  { key: 'contraste', cls: 'perfil-contraste', label: 'Contraste: Alto' }
];
const FS_ZOOMS = [
  { val: 2,   label: 'Zoom: 2x' },
  { val: 1.5, label: 'Zoom: 1.5x' },
  { val: 1,   label: 'Zoom: Original' }
];
let mediaPrefs = safeParse(MEDIA_PREFS_KEY, {});
let fsProfileIdx = 0;
let fsZoomIdx = 0;

function saveCurrentExMediaPref(){
  if(!currentEx) return;
  mediaPrefs[currentEx.id] = { z: fsZoomIdx, p: fsProfileIdx };
  localStorage.setItem(MEDIA_PREFS_KEY, JSON.stringify(mediaPrefs));
  touchLocalAndSync();
}

function applyFsVisualState(){
  const fsImg = document.getElementById('fs-media-img');
  const fsVid = document.getElementById('fs-media-video');
  const pBtn = document.getElementById('fs-profile-btn');
  const zBtn = document.getElementById('fs-zoom-btn');
  const prof = FS_PROFILES[fsProfileIdx] || FS_PROFILES[0];
  const zObj = FS_ZOOMS[fsZoomIdx] || FS_ZOOMS[0];
  [fsImg, fsVid].forEach(el => {
    if(!el) return;
    el.classList.remove('perfil-presbicia', 'perfil-contraste', 'perfil-original', 'nitidez-pro');
    el.classList.add(prof.cls);
    el.style.transform = zObj.val === 1 ? 'none' : `scale(${zObj.val})`;
  });
  if(pBtn){
    pBtn.textContent = prof.label;
    pBtn.classList.toggle('sel', prof.key !== 'original');
  }
  if(zBtn){
    zBtn.textContent = zObj.label;
    zBtn.classList.toggle('sel', zObj.val !== 1);
  }
}

function openFullscreenMedia(fromPop){
  if(!currentEx) return;
  const fsModal = document.getElementById('fs-media-modal');
  const fsImg = document.getElementById('fs-media-img');
  const fsVid = document.getElementById('fs-media-video');
  const detImg = document.getElementById('det-img');
  document.getElementById('fs-media-title').textContent = currentEx.name;
  const mediaSrc = getExImgSrc(currentEx);
  setMediaElement(fsImg, fsVid, isVideoFile(mediaSrc) ? mediaSrc : (detImg.src || mediaSrc), currentEx.file || '');
  const saved = mediaPrefs[currentEx.id];
  const defaultZoomIdx = (currentEx.cat === 'cardio') ? 2 : 0;
  fsZoomIdx = (saved && typeof saved.z === 'number' && saved.z >= 0 && saved.z < FS_ZOOMS.length) ? saved.z : defaultZoomIdx;
  fsProfileIdx = (saved && typeof saved.p === 'number' && saved.p >= 0 && saved.p < FS_PROFILES.length) ? saved.p : 0;
  applyFsVisualState();
  if(!fromPop){
    pushOrReplaceHistory({gymView:'fsmedia', exId:currentEx.id, underlying:activeGymView}, true);
  }
  fsModal.classList.remove('hidden');
}

function closeFullscreenMedia(fromPop){
  document.getElementById('fs-media-modal').classList.add('hidden');
  if(!fromPop && history.state && history.state.gymView === 'fsmedia'){
    history.back();
  }
}

function cycleFsProfile(){
  fsProfileIdx = (fsProfileIdx + 1) % FS_PROFILES.length;
  applyFsVisualState();
  saveCurrentExMediaPref();
}

function cycleFsZoom(){
  fsZoomIdx = (fsZoomIdx + 1) % FS_ZOOMS.length;
  applyFsVisualState();
  saveCurrentExMediaPref();
}

function handleMediaUpload(ev){
  const file = ev.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    pendingMediaData = e.target.result;
    setMediaElement(
      document.getElementById('m-preview'),
      document.getElementById('m-preview-video'),
      pendingMediaData,
      file.name || ''
    );
  };
  reader.readAsDataURL(file);
}

async function saveExModal(){
  const name = document.getElementById('m-name').value.trim();
  const cat = document.getElementById('m-cat').value;
  const sub = document.getElementById('m-sub').value;

  if(!name){
    showToast('Escribe un nombre para el ejercicio');
    return;
  }

  if(editingExId){
    const idx = exercises.findIndex(e=>e.id===editingExId);
    if(idx >= 0){
      exercises[idx].name = name;
      exercises[idx].cat = cat;
      exercises[idx].sub = sub;
      if(pendingMediaData){
        exercises[idx].customMedia = true;
        exercises[idx].dirtyMedia = true;
        await saveCustomMedia(editingExId, pendingMediaData);
      }
      saveExercises();
      touchLocalAndSync();
      closeExModal(true);
      showToast('Ejercicio actualizado ✓');
      if(!document.getElementById('view-detail').classList.contains('hidden')){
        if(cat && cat !== 'cardio') currentCat = cat;
        openExercise(editingExId, true);
      } else if(cat === 'cardio'){
        renderCardioView();
      } else {
        renderExList();
      }
    }
  } else {
    const newId = 'custom_' + Date.now();
    const newEx = {
      id: newId,
      cat,
      sub,
      name,
      file: '',
      customMedia: !!pendingMediaData,
      dirtyMedia: !!pendingMediaData
    };
    if(pendingMediaData){
      await saveCustomMedia(newId, pendingMediaData);
    }
    exercises.unshift(newEx);
    saveExercises();
    touchLocalAndSync();
    closeExModal(true);
    showToast('Ejercicio añadido ✓');
    if(cat === 'cardio'){
      renderCardioView();
    } else if(cat){
      currentCat = cat;
      renderTabs();
      renderExList();
    }
  }
}

function deleteCurrentExercise(){
  if(!editingExId) return;
  if(!confirm('¿Eliminar este ejercicio de la lista?')) return;
  exercises = exercises.filter(e=>e.id!==editingExId);
  saveExercises();
  touchLocalAndSync();
  closeExModal(true);
  showToast('Ejercicio eliminado');
  backToList(true);
}

/* SERIES Y RULETA TÁCTIL */
const VALID_WEIGHT_STEPS = [0.5, 1, 2.5, 5];

function round1(v){
  return Math.round((Number(v) || 0) * 10) / 10;
}

function fmtWeight(v){
  const n = round1(v);
  if(Number.isInteger(n)) return String(n);
  return String(n).replace(/\.0$/, '');
}

function getPreferredWeightStep(){
  const s = Number(cfg && cfg.weightStep);
  return VALID_WEIGHT_STEPS.includes(s) ? s : 2.5;
}

function getCurrentExPR(){
  if(!currentEx) return 0;
  const hist = logs[currentEx.id] || [];
  return hist.reduce((m,h)=>Math.max(m,...(h.sets||[]).map(s=>Number(s.w)||0)),0);
}

function getNearestPrevRowWeight(row){
  if(!row) return null;
  const rows = [...document.querySelectorAll('#sets-container .set-row')];
  const idx = rows.indexOf(row);
  if(idx <= 0) return null;
  for(let i = idx - 1; i >= 0; i--){
    const inp = rows[i].querySelector('.set-w-inp');
    const w = parseFloat(inp?.value) || 0;
    if(w > 0){
      return { weight: round1(w), setNum: i + 1, row: rows[i] };
    }
  }
  return null;
}

function getNearestPrevRowReps(row){
  if(!row) return null;
  const rows = [...document.querySelectorAll('#sets-container .set-row')];
  const idx = rows.indexOf(row);
  if(idx <= 0) return null;
  for(let i = idx - 1; i >= 0; i--){
    const inp = rows[i].querySelector('.set-r-inp');
    const r = parseInt(inp?.value, 10) || 0;
    if(r > 0){
      return { reps: r, setNum: i + 1, row: rows[i] };
    }
  }
  return null;
}

function setRowValue(row, mode, val, { touched = true } = {}){
  if(!row) return;
  if(mode === 'weight'){
    const w = Math.max(0, round1(val));
    const inp = row.querySelector('.set-w-inp');
    const btn = row.querySelector('.stepper-val-w');
    const numEl = btn?.querySelector('.stepper-val-num');
    if(inp) inp.value = w;
    if(numEl) numEl.textContent = fmtWeight(w);
    if(touched) row.dataset.weightTouched = '1';
    if(btn){
      const rows = [...document.querySelectorAll('#sets-container .set-row')];
      const setNum = rows.indexOf(row) + 1;
      btn.setAttribute('aria-label', `Peso serie ${setNum}: ${fmtWeight(w)} kg. Toca para abrir ruleta`);
    }
  } else {
    const r = Math.max(0, Math.round(Number(val) || 0));
    const inp = row.querySelector('.set-r-inp');
    const btn = row.querySelector('.stepper-val-r');
    const numEl = btn?.querySelector('.stepper-val-num');
    if(inp) inp.value = r;
    if(numEl) numEl.textContent = String(r);
    if(btn){
      const rows = [...document.querySelectorAll('#sets-container .set-row')];
      const setNum = rows.indexOf(row) + 1;
      btn.setAttribute('aria-label', `Repeticiones serie ${setNum}: ${r}. Toca para abrir ruleta`);
    }
  }
  refreshSetRowHints();
  calcLiveVolume();
}

function refreshSetRowHints(){
  const rows = [...document.querySelectorAll('#sets-container .set-row')];
  let lastPosW = 0;
  rows.forEach((row, i) => {
    const wInp = row.querySelector('.set-w-inp');
    const rInp = row.querySelector('.set-r-inp');
    const wBtn = row.querySelector('.stepper-val-w');
    const rBtn = row.querySelector('.stepper-val-r');
    const wHint = wBtn?.querySelector('.stepper-val-hint');
    const w = parseFloat(wInp?.value) || 0;
    const r = parseInt(rInp?.value, 10) || 0;

    if(wBtn){
      wBtn.classList.toggle('is-zero', w === 0);
      wBtn.setAttribute('aria-label', `Peso serie ${i+1}: ${fmtWeight(w)} kg. Toca para abrir ruleta`);
    }
    if(rBtn){
      rBtn.classList.toggle('is-zero', r === 0);
      rBtn.setAttribute('aria-label', `Repeticiones serie ${i+1}: ${r}. Toca para abrir ruleta`);
    }
    if(wHint){
      if(w === 0 && lastPosW > 0){
        wHint.textContent = `↑${fmtWeight(lastPosW)}`;
        wHint.classList.remove('hidden');
      } else {
        wHint.textContent = '';
        wHint.classList.add('hidden');
      }
    }
    if(w > 0) lastPosW = round1(w);
  });
}

function renumberSets(){
  [...document.querySelectorAll('#sets-container .set-row')].forEach((row, i) => {
    const numEl = row.querySelector('.set-num');
    if(numEl) numEl.textContent = i + 1;
    const chk = row.querySelector('.check-btn');
    if(chk) chk.setAttribute('aria-label', `Completar serie ${i + 1}`);
    const del = row.querySelector('.del-btn');
    if(del) del.setAttribute('aria-label', `Eliminar serie ${i + 1}`);
  });
  refreshSetRowHints();
}

function emitDialHaptic(ms = 6){
  try{
    if(navigator.vibrate) navigator.vibrate(ms);
  }catch(e){}
}

function stepSetRow(btn, mode, dir){
  const row = btn.closest('.set-row');
  if(!row) return;
  if(mode === 'weight'){
    const inp = row.querySelector('.set-w-inp');
    const cur = parseFloat(inp?.value) || 0;
    const step = getPreferredWeightStep();
    let next;
    if(cur === 0){
      const prev = getNearestPrevRowWeight(row);
      if(prev && prev.weight > 0){
        next = dir > 0 ? prev.weight : Math.max(0, round1(prev.weight - step));
      } else {
        next = Math.max(0, round1(cur + dir * step));
      }
    } else {
      next = Math.max(0, round1(cur + dir * step));
    }
    setRowValue(row, 'weight', next, { touched: true });
    emitDialHaptic(6);
  } else {
    const inp = row.querySelector('.set-r-inp');
    const cur = parseInt(inp?.value, 10) || 0;
    const next = Math.max(0, Math.round(cur + dir));
    setRowValue(row, 'reps', next, { touched: true });
    emitDialHaptic(6);
  }
}

function stepVal(btn, delta){
  const inp = btn.parentElement.querySelector('input');
  const cur = parseFloat(inp.value) || 0;
  const next = Math.max(0, round1(cur + delta));
  inp.value = next;
  calcLiveVolume();
}

function addSetRow(w=0, r=10, checked=false, opts={}){
  const cont = document.getElementById('sets-container');
  const seeded = !!(opts && opts.seeded);
  const fromToday = !!(opts && opts.fromToday);
  if(cont.children.length > 0 && w===0 && r===10 && !seeded){
    const lastInputs = cont.lastElementChild.querySelectorAll('input');
    w = parseFloat(lastInputs[0].value) || 0;
    r = parseInt(lastInputs[1].value, 10) || 10;
  }
  const wVal = Math.max(0, round1(w));
  const rVal = Math.max(0, Math.round(Number(r) || 0));
  const idx = cont.children.length + 1;
  const div = document.createElement('div');
  div.className = 'set-row' + (checked?' completed':'');
  div.dataset.weightSeed = String(wVal);
  div.dataset.weightTouched = (fromToday || (!seeded && wVal > 0)) ? '1' : '0';
  div.innerHTML = `
    <div class="set-num">${idx}</div>
    <div class="stepper">
      <button type="button" class="step-btn" aria-label="Restar peso" onclick="stepSetRow(this,'weight',-1)">-</button>
      <button type="button" class="stepper-val stepper-val-w${wVal===0?' is-zero':''}" aria-label="Peso serie ${idx}: ${fmtWeight(wVal)} kg. Toca para abrir ruleta" onclick="openValueDial(this,'weight')">
        <span class="stepper-val-num">${fmtWeight(wVal)}</span>
        <span class="stepper-val-hint hidden"></span>
      </button>
      <input type="hidden" class="set-w-inp" value="${wVal}">
      <button type="button" class="step-btn" aria-label="Sumar peso" onclick="stepSetRow(this,'weight',1)">+</button>
    </div>
    <div class="stepper">
      <button type="button" class="step-btn" aria-label="Restar repeticiones" onclick="stepSetRow(this,'reps',-1)">-</button>
      <button type="button" class="stepper-val stepper-val-r${rVal===0?' is-zero':''}" aria-label="Repeticiones serie ${idx}: ${rVal}. Toca para abrir ruleta" onclick="openValueDial(this,'reps')">
        <span class="stepper-val-num">${rVal}</span>
      </button>
      <input type="hidden" class="set-r-inp" value="${rVal}">
      <button type="button" class="step-btn" aria-label="Sumar repeticiones" onclick="stepSetRow(this,'reps',1)">+</button>
    </div>
    <button type="button" class="check-btn ${checked?'active':''}" aria-label="Completar serie ${idx}" onclick="toggleSet(this)">✓</button>
    <button type="button" class="del-btn" aria-label="Eliminar serie ${idx}" onclick="removeSetRow(this)">✕</button>
  `;
  cont.appendChild(div);
  refreshSetRowHints();
  calcLiveVolume();
}

function removeSetRow(btn){
  const cont = document.getElementById('sets-container');
  if(cont.children.length <= 1) return;
  btn.parentElement.remove();
  renumberSets();
  calcLiveVolume();
}

function toggleSet(btn){
  const row = btn.parentElement;
  const active = btn.classList.toggle('active');
  row.classList.toggle('completed', active);
  if(active) startTimer(cfg.rest);
  calcLiveVolume();
}

function calcLiveVolume(){
  const rows = [...document.querySelectorAll('#sets-container .set-row')];
  let vol = 0;
  rows.forEach(r=>{
    const ins = r.querySelectorAll('input');
    const w = parseFloat(ins[0].value)||0;
    const reps = parseInt(ins[1].value)||0;
    vol += w * reps;
  });
  document.getElementById('det-vol').textContent = Math.round(vol) + ' kg';
}

/* CONTROLADOR DE RULETA TÁCTIL */
let ignoreNextDetailPop = false;
let dialHoldDelayTimer = null;
let dialHoldIntervalTimer = null;
let dialControlsBound = false;

const dialState = {
  open: false,
  row: null,
  mode: 'weight',
  value: 0,
  origVal: 0,
  step: 2.5,
  tickW: 22,
  maxVal: 300,
  maxIdx: 120,
  activeIdx: 0,
  ticks: [],
  lastVibeMs: 0,
  scrollRaf: null,
  ignoreScrollUntil: 0,
  prevInfo: null,
  inheritReason: '',
  prVal: 0,
  manualOpen: false
};

function clearDialHoldTimers(){
  if(dialHoldDelayTimer){ clearTimeout(dialHoldDelayTimer); dialHoldDelayTimer = null; }
  if(dialHoldIntervalTimer){ clearInterval(dialHoldIntervalTimer); dialHoldIntervalTimer = null; }
}

function getDialStepConfig(mode, step, val){
  if(mode === 'reps'){
    const maxVal = Math.max(50, Math.ceil((Number(val) || 0) / 10) * 10 + 20);
    return { tickW: 24, maxVal, majorEvery: 5, medEvery: 1 };
  }
  if(step === 5){
    const maxVal = Math.max(300, Math.ceil((Number(val) || 0) / 20) * 20 + 60);
    return { tickW: 26, maxVal, majorEvery: 10, medEvery: 5 };
  }
  if(step === 2.5){
    const maxVal = Math.max(300, Math.ceil((Number(val) || 0) / 20) * 20 + 60);
    return { tickW: 22, maxVal, majorEvery: 10, medEvery: 5 };
  }
  if(step === 1){
    const maxVal = Math.max(200, Math.ceil((Number(val) || 0) / 10) * 10 + 40);
    return { tickW: 18, maxVal, majorEvery: 5, medEvery: 1 };
  }
  const maxVal = Math.max(120, Math.ceil((Number(val) || 0) / 10) * 10 + 30);
  return { tickW: 18, maxVal, majorEvery: 2.5, medEvery: 1 };
}

function isMultipleOf(val, unit){
  if(!unit) return false;
  const q = val / unit;
  return Math.abs(q - Math.round(q)) < 1e-4;
}

function snapValueToStep(val, step, mode){
  const v = Math.max(0, Number(val) || 0);
  if(mode === 'reps') return Math.round(v);
  return round1(Math.round(v / step) * step);
}

function ensureDialRangeForValue(targetVal){
  if(targetVal <= dialState.maxVal) return false;
  buildDialTrack(targetVal);
  return true;
}

function formatDialVal(val, mode){
  return mode === 'weight' ? fmtWeight(val) : String(Math.round(Number(val) || 0));
}

function updateDialReadoutAndButtons(){
  const valEl = document.getElementById('dial-val-display');
  const unitEl = document.getElementById('dial-unit-display');
  const applyBtn = document.getElementById('dial-apply-btn');
  const secBtn = document.getElementById('dial-secondary-btn');
  const track = document.getElementById('dial-track');
  const valText = formatDialVal(dialState.value, dialState.mode);
  const unitText = dialState.mode === 'weight' ? 'kg' : 'reps';

  if(valEl) valEl.textContent = valText;
  if(unitEl) unitEl.textContent = unitText;
  if(applyBtn) applyBtn.textContent = `✓ Aplicar (${valText} ${unitText})`;

  if(track){
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', String(dialState.maxVal));
    track.setAttribute('aria-valuenow', String(dialState.value));
  }

  const rows = [...document.querySelectorAll('#sets-container .set-row')];
  const idx = rows.indexOf(dialState.row);
  if(secBtn){
    if(idx >= 0 && idx < rows.length - 1){
      secBtn.textContent = `Aplicar → S${idx + 2}`;
      secBtn.dataset.action = 'next';
    } else {
      secBtn.textContent = 'Cancelar';
      secBtn.dataset.action = 'cancel';
    }
  }
}

function updateDialActiveTick(idx){
  if(dialState.activeIdx === idx && dialState.ticks[idx]?.classList.contains('is-active')) return;
  const prevTick = dialState.ticks[dialState.activeIdx];
  if(prevTick) prevTick.classList.remove('is-active');
  const nextTick = dialState.ticks[idx];
  if(nextTick) nextTick.classList.add('is-active');
  dialState.activeIdx = idx;
}

function scrollDialToIndex(idx, smooth = false){
  const track = document.getElementById('dial-track');
  if(!track) return;
  const clamped = Math.max(0, Math.min(dialState.maxIdx, idx));
  const left = clamped * dialState.tickW;
  dialState.ignoreScrollUntil = performance.now() + (smooth ? 260 : 120);
  if(smooth && typeof track.scrollTo === 'function'){
    track.scrollTo({ left, behavior: 'smooth' });
  } else {
    track.scrollLeft = left;
  }
  updateDialActiveTick(clamped);
}

function buildDialTrack(focusVal){
  const track = document.getElementById('dial-track');
  if(!track) return;
  const val = focusVal !== undefined ? focusVal : dialState.value;
  const cfgDial = getDialStepConfig(dialState.mode, dialState.step, val);
  dialState.tickW = cfgDial.tickW;
  dialState.maxVal = cfgDial.maxVal;
  dialState.maxIdx = Math.round(cfgDial.maxVal / dialState.step);
  track.style.setProperty('--tick-w', cfgDial.tickW + 'px');

  const frag = document.createDocumentFragment();
  const leftSpacer = document.createElement('div');
  leftSpacer.className = 'dial-spacer';
  frag.appendChild(leftSpacer);

  const ticks = [];
  for(let i = 0; i <= dialState.maxIdx; i++){
    const v = dialState.mode === 'weight' ? round1(i * dialState.step) : i;
    const isMajor = isMultipleOf(v, cfgDial.majorEvery);
    const isMed = !isMajor && isMultipleOf(v, cfgDial.medEvery);
    const tick = document.createElement('div');
    tick.className = 'dial-tick' + (isMajor ? ' is-major' : (isMed ? ' is-med' : ''));
    tick.dataset.idx = String(i);
    if(isMajor){
      const lbl = document.createElement('span');
      lbl.className = 'dial-tick-lbl';
      lbl.textContent = formatDialVal(v, dialState.mode);
      tick.appendChild(lbl);
    }
    const bar = document.createElement('span');
    bar.className = 'dial-tick-bar';
    tick.appendChild(bar);
    tick.addEventListener('click', () => {
      closeDialManualInput(false);
      dialState.value = v;
      updateDialReadoutAndButtons();
      scrollDialToIndex(i, true);
      emitDialHaptic(6);
    });
    ticks.push(tick);
    frag.appendChild(tick);
  }

  const rightSpacer = document.createElement('div');
  rightSpacer.className = 'dial-spacer';
  frag.appendChild(rightSpacer);

  track.innerHTML = '';
  track.appendChild(frag);
  dialState.ticks = ticks;

  const targetIdx = Math.max(0, Math.min(dialState.maxIdx, Math.round(val / dialState.step)));
  dialState.activeIdx = targetIdx;
  requestAnimationFrame(() => {
    scrollDialToIndex(targetIdx, false);
  });
}

function setDialValue(newVal, { smooth = true } = {}){
  const clamped = Math.max(0, dialState.mode === 'weight' ? round1(newVal) : Math.round(Number(newVal) || 0));
  if(dialState.mode === 'weight' && !isMultipleOf(clamped, dialState.step)){
    dialState.step = Number.isInteger(clamped) ? 1 : 0.5;
    updateDialStepPills();
    dialState.value = clamped;
    buildDialTrack(clamped);
    updateDialReadoutAndButtons();
    return;
  }
  dialState.value = clamped;
  if(ensureDialRangeForValue(clamped)){
    updateDialReadoutAndButtons();
    return;
  }
  const idx = Math.max(0, Math.min(dialState.maxIdx, Math.round(clamped / dialState.step)));
  updateDialReadoutAndButtons();
  scrollDialToIndex(idx, smooth);
}

function nudgeDial(dir){
  closeDialManualInput(false);
  const delta = dir * dialState.step;
  const next = Math.max(0, dialState.mode === 'weight' ? round1(dialState.value + delta) : Math.round(dialState.value + delta));
  if(next === dialState.value && dir < 0) return;
  dialState.value = next;
  if(ensureDialRangeForValue(next)){
    updateDialReadoutAndButtons();
    emitDialHaptic(6);
    return;
  }
  const idx = Math.max(0, Math.min(dialState.maxIdx, Math.round(next / dialState.step)));
  updateDialReadoutAndButtons();
  scrollDialToIndex(idx, true);
  emitDialHaptic(6);
}

function updateDialStepPills(){
  const stepsRow = document.getElementById('dial-steps-row');
  if(!stepsRow) return;
  stepsRow.classList.toggle('hidden', dialState.mode !== 'weight');
  stepsRow.querySelectorAll('.dial-step-pill').forEach(btn => {
    const s = Number(btn.dataset.step);
    btn.classList.toggle('active', Math.abs(s - dialState.step) < 1e-4);
  });
}

function renderDialChips(){
  const quickRow = document.getElementById('dial-quick-row');
  const ctxRow = document.getElementById('dial-context-row');
  if(quickRow){
    quickRow.innerHTML = '';
    if(dialState.mode === 'weight'){
      [-10, -5, 5, 10].forEach(delta => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dial-chip';
        b.textContent = (delta > 0 ? '+' : '') + delta;
        b.addEventListener('click', () => {
          closeDialManualInput(false);
          setDialValue(Math.max(0, round1(dialState.value + delta)), { smooth: true });
          emitDialHaptic(8);
        });
        quickRow.appendChild(b);
      });
    } else {
      [6, 8, 10, 12, 15, 20].forEach(reps => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'dial-chip';
        b.textContent = String(reps);
        b.addEventListener('click', () => {
          closeDialManualInput(false);
          setDialValue(reps, { smooth: true });
          emitDialHaptic(8);
        });
        quickRow.appendChild(b);
      });
    }
  }

  if(ctxRow){
    ctxRow.innerHTML = '';
    const rows = [...document.querySelectorAll('#sets-container .set-row')];
    const rowIdx = rows.indexOf(dialState.row);
    const chips = [];

    if(dialState.prevInfo){
      const val = dialState.mode === 'weight' ? dialState.prevInfo.weight : dialState.prevInfo.reps;
      const unit = dialState.mode === 'weight' ? ' kg' : '';
      chips.push({
        label: `= S${dialState.prevInfo.setNum} (${formatDialVal(val, dialState.mode)}${unit})`,
        cls: 'dial-chip is-ctx',
        onClick: () => {
          closeDialManualInput(false);
          setDialValue(val, { smooth: true });
          emitDialHaptic(8);
        }
      });
    }

    if(dialState.origVal > 0 && dialState.origVal !== (dialState.prevInfo ? (dialState.mode === 'weight' ? dialState.prevInfo.weight : dialState.prevInfo.reps) : -1)){
      const unit = dialState.mode === 'weight' ? ' kg' : '';
      chips.push({
        label: `Original (${formatDialVal(dialState.origVal, dialState.mode)}${unit})`,
        cls: 'dial-chip is-ctx',
        onClick: () => {
          closeDialManualInput(false);
          setDialValue(dialState.origVal, { smooth: true });
          emitDialHaptic(8);
        }
      });
    }

    if(dialState.mode === 'weight' && dialState.prVal > 0){
      chips.push({
        label: `PR (${fmtWeight(dialState.prVal)} kg)`,
        cls: 'dial-chip is-pr',
        onClick: () => {
          closeDialManualInput(false);
          setDialValue(dialState.prVal, { smooth: true });
          emitDialHaptic(8);
        }
      });
    }

    if(rowIdx >= 0 && rowIdx < rows.length - 1){
      chips.push({
        label: `↓ Copiar a S${rowIdx + 1}–S${rows.length}`,
        cls: 'dial-chip is-copy',
        onClick: applyDialToRemaining
      });
    }

    ctxRow.classList.toggle('hidden', chips.length === 0);
    chips.forEach(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = c.cls;
      b.textContent = c.label;
      b.addEventListener('click', c.onClick);
      ctxRow.appendChild(b);
    });
  }
}

function setDialStep(step){
  if(dialState.mode !== 'weight') return;
  const s = Number(step);
  if(!VALID_WEIGHT_STEPS.includes(s)) return;
  closeDialManualInput(false);
  dialState.step = s;
  if(!cfg) cfg = { rest: 90 };
  cfg.weightStep = s;
  try{ localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); }catch(e){}
  dialState.value = snapValueToStep(dialState.value, s, 'weight');
  updateDialStepPills();
  buildDialTrack(dialState.value);
  updateDialReadoutAndButtons();
  emitDialHaptic(8);
}

function openDialManualInput(){
  const btn = document.getElementById('dial-readout-btn');
  const inp = document.getElementById('dial-manual-inp');
  if(!btn || !inp) return;
  dialState.manualOpen = true;
  inp.setAttribute('step', dialState.mode === 'weight' ? '0.5' : '1');
  inp.setAttribute('inputmode', dialState.mode === 'weight' ? 'decimal' : 'numeric');
  inp.value = formatDialVal(dialState.value, dialState.mode);
  btn.classList.add('hidden');
  inp.classList.remove('hidden');
  inp.focus();
  try{ inp.select(); }catch(e){}
}

function closeDialManualInput(commit = true){
  const btn = document.getElementById('dial-readout-btn');
  const inp = document.getElementById('dial-manual-inp');
  if(!btn || !inp || !dialState.manualOpen) return;
  dialState.manualOpen = false;
  if(commit){
    const raw = String(inp.value || '').replace(',', '.');
    const parsed = parseFloat(raw);
    if(Number.isFinite(parsed) && parsed >= 0){
      setDialValue(parsed, { smooth: false });
    }
  }
  inp.classList.add('hidden');
  btn.classList.remove('hidden');
}

function openValueDial(triggerEl, mode){
  const row = triggerEl?.closest('.set-row');
  if(!row) return;
  const rows = [...document.querySelectorAll('#sets-container .set-row')];
  const rowIdx = rows.indexOf(row);
  if(rowIdx < 0) return;

  closeDialManualInput(false);
  clearDialHoldTimers();

  const dialMode = mode === 'reps' ? 'reps' : 'weight';
  const cur = dialMode === 'weight'
    ? (parseFloat(row.querySelector('.set-w-inp')?.value) || 0)
    : (parseInt(row.querySelector('.set-r-inp')?.value, 10) || 0);

  let startVal = cur;
  let inheritReason = '';
  let prevInfo = null;
  let step = 1;

  if(dialMode === 'weight'){
    prevInfo = getNearestPrevRowWeight(row);
    const touched = row.dataset.weightTouched === '1';
    if(cur === 0 && prevInfo && prevInfo.weight > 0){
      startVal = prevInfo.weight;
      inheritReason = `↑ Desde Serie ${prevInfo.setNum} (${fmtWeight(prevInfo.weight)} kg)`;
    } else if(!touched && prevInfo && prevInfo.row.dataset.weightTouched === '1' && prevInfo.weight > 0 && row.dataset.weightSeed === prevInfo.row.dataset.weightSeed && prevInfo.weight !== cur){
      startVal = prevInfo.weight;
      inheritReason = `↑ Desde Serie ${prevInfo.setNum} (${fmtWeight(prevInfo.weight)} kg)`;
    }
    step = getPreferredWeightStep();
    if(!isMultipleOf(startVal, step)){
      step = Number.isInteger(round1(startVal)) ? 1 : 0.5;
    }
  } else {
    prevInfo = getNearestPrevRowReps(row);
    if(cur === 0 && prevInfo && prevInfo.reps > 0){
      startVal = prevInfo.reps;
      inheritReason = `↑ Desde Serie ${prevInfo.setNum} (${prevInfo.reps} reps)`;
    }
    step = 1;
  }

  dialState.open = true;
  dialState.row = row;
  dialState.mode = dialMode;
  dialState.value = dialMode === 'weight' ? round1(startVal) : Math.round(startVal);
  dialState.origVal = dialMode === 'weight' ? round1(cur) : Math.round(cur);
  dialState.step = step;
  dialState.prevInfo = prevInfo;
  dialState.inheritReason = inheritReason;
  dialState.prVal = dialMode === 'weight' ? getCurrentExPR() : 0;

  const titleEl = document.getElementById('dial-title');
  const originEl = document.getElementById('dial-origin-badge');
  const decBtn = document.getElementById('dial-dec-btn');
  const incBtn = document.getElementById('dial-inc-btn');
  if(titleEl) titleEl.textContent = `Serie ${rowIdx + 1} · ${dialMode === 'weight' ? 'Peso' : 'Repeticiones'}`;
  if(originEl){
    originEl.textContent = inheritReason;
    originEl.classList.toggle('hidden', !inheritReason);
  }
  if(decBtn) decBtn.setAttribute('aria-label', dialMode === 'weight' ? 'Disminuir peso' : 'Disminuir repeticiones');
  if(incBtn) incBtn.setAttribute('aria-label', dialMode === 'weight' ? 'Aumentar peso' : 'Aumentar repeticiones');

  updateDialStepPills();
  renderDialChips();
  updateDialReadoutAndButtons();

  const modal = document.getElementById('value-dial-modal');
  if(modal) modal.classList.remove('hidden');

  if(!history.state || history.state.gymView !== 'valuedial'){
    pushOrReplaceHistory({ gymView: 'valuedial', exId: currentEx?.id || '' }, true);
  }

  buildDialTrack(dialState.value);
}

function handleDialSecondaryAction(){
  const secBtn = document.getElementById('dial-secondary-btn');
  if(secBtn && secBtn.dataset.action === 'next'){
    applyValueDial(true);
  } else {
    closeValueDial(false);
  }
}

function applyValueDial(advanceNext){
  if(!dialState.open || !dialState.row) return;
  closeDialManualInput(true);
  setRowValue(dialState.row, dialState.mode, dialState.value, { touched: true });
  emitDialHaptic(10);

  if(advanceNext){
    const rows = [...document.querySelectorAll('#sets-container .set-row')];
    const idx = rows.indexOf(dialState.row);
    const nextRow = (idx >= 0 && idx < rows.length - 1) ? rows[idx + 1] : null;
    if(nextRow){
      const nextBtn = nextRow.querySelector(dialState.mode === 'weight' ? '.stepper-val-w' : '.stepper-val-r');
      if(nextBtn){
        openValueDial(nextBtn, dialState.mode);
        return;
      }
    }
  }
  closeValueDial(false);
}

function applyDialToRemaining(){
  if(!dialState.open || !dialState.row) return;
  closeDialManualInput(true);
  const rows = [...document.querySelectorAll('#sets-container .set-row')];
  const idx = rows.indexOf(dialState.row);
  if(idx < 0) return;
  for(let i = idx; i < rows.length; i++){
    setRowValue(rows[i], dialState.mode, dialState.value, { touched: true });
  }
  const unitText = dialState.mode === 'weight' ? ' kg' : ' reps';
  showToast(`${formatDialVal(dialState.value, dialState.mode)}${unitText} aplicado a S${idx + 1}–S${rows.length} ✓`);
  emitDialHaptic(12);
  closeValueDial(false);
}

function closeValueDial(fromPop){
  clearDialHoldTimers();
  closeDialManualInput(false);
  const modal = document.getElementById('value-dial-modal');
  const wasOpen = dialState.open || (modal && !modal.classList.contains('hidden'));
  dialState.open = false;
  dialState.row = null;
  if(modal) modal.classList.add('hidden');
  if(wasOpen && !fromPop && history.state && history.state.gymView === 'valuedial'){
    ignoreNextDetailPop = true;
    history.back();
  }
}

function initValueDialControls(){
  if(dialControlsBound) return;
  const track = document.getElementById('dial-track');
  const wrap = document.getElementById('dial-wheel-wrap');
  const decBtn = document.getElementById('dial-dec-btn');
  const incBtn = document.getElementById('dial-inc-btn');
  const manualInp = document.getElementById('dial-manual-inp');
  if(!track || !wrap || !decBtn || !incBtn || !manualInp) return;
  dialControlsBound = true;

  track.addEventListener('scroll', () => {
    if(!dialState.open) return;
    if(dialState.scrollRaf) return;
    dialState.scrollRaf = requestAnimationFrame(() => {
      dialState.scrollRaf = null;
      if(!dialState.open || !dialState.tickW) return;
      const idx = Math.max(0, Math.min(dialState.maxIdx, Math.round(track.scrollLeft / dialState.tickW)));
      const nextVal = dialState.mode === 'weight' ? round1(idx * dialState.step) : idx;
      if(performance.now() < dialState.ignoreScrollUntil) return;
      if(nextVal !== dialState.value || idx !== dialState.activeIdx){
        dialState.value = nextVal;
        updateDialActiveTick(idx);
        updateDialReadoutAndButtons();
        const now = performance.now();
        if(now - dialState.lastVibeMs >= 35){
          dialState.lastVibeMs = now;
          emitDialHaptic(6);
        }
      }
    });
  }, { passive: true });

  // Arrastre con ratón en escritorio
  let isMouseDrag = false;
  let dragStartX = 0;
  let dragStartScroll = 0;
  track.addEventListener('pointerdown', (e) => {
    if(e.pointerType !== 'mouse' || e.button !== 0) return;
    isMouseDrag = true;
    dragStartX = e.clientX;
    dragStartScroll = track.scrollLeft;
    track.classList.add('is-dragging');
    try{ track.setPointerCapture(e.pointerId); }catch(err){}
  });
  track.addEventListener('pointermove', (e) => {
    if(!isMouseDrag) return;
    track.scrollLeft = dragStartScroll - (e.clientX - dragStartX);
  });
  const endMouseDrag = () => {
    if(!isMouseDrag) return;
    isMouseDrag = false;
    track.classList.remove('is-dragging');
    const idx = Math.max(0, Math.min(dialState.maxIdx, Math.round(track.scrollLeft / dialState.tickW)));
    dialState.value = dialState.mode === 'weight' ? round1(idx * dialState.step) : idx;
    updateDialReadoutAndButtons();
    scrollDialToIndex(idx, true);
  };
  track.addEventListener('pointerup', endMouseDrag);
  track.addEventListener('pointercancel', endMouseDrag);

  // Rueda del ratón
  wrap.addEventListener('wheel', (e) => {
    if(!dialState.open) return;
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if(delta === 0) return;
    nudgeDial(delta > 0 ? 1 : -1);
  }, { passive: false });

  // Flechas teclado
  track.addEventListener('keydown', (e) => {
    if(e.key === 'ArrowLeft'){ e.preventDefault(); nudgeDial(-1); }
    else if(e.key === 'ArrowRight'){ e.preventDefault(); nudgeDial(1); }
  });

  // Mantener pulsado en - y +
  const bindHoldButton = (btn, dir) => {
    const stop = () => clearDialHoldTimers();
    btn.addEventListener('pointerdown', (e) => {
      if(e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      clearDialHoldTimers();
      nudgeDial(dir);
      dialHoldDelayTimer = setTimeout(() => {
        dialHoldIntervalTimer = setInterval(() => nudgeDial(dir), 90);
      }, 320);
    });
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointerleave', stop);
    btn.addEventListener('pointercancel', stop);
    btn.addEventListener('keydown', (e) => {
      if(e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        nudgeDial(dir);
      }
    });
  };
  bindHoldButton(decBtn, -1);
  bindHoldButton(incBtn, 1);

  // Entrada manual
  manualInp.addEventListener('blur', () => closeDialManualInput(true));
  manualInp.addEventListener('keydown', (e) => {
    if(e.key === 'Enter'){
      e.preventDefault();
      closeDialManualInput(true);
    } else if(e.key === 'Escape'){
      e.preventDefault();
      e.stopPropagation();
      closeDialManualInput(false);
    }
  });
}

function syncCardioLogsCache(){
  const list = [];
  exercises.filter(e => e.cat === 'cardio').forEach(ex => {
    (logs[ex.id] || []).forEach(h => {
      list.push({
        exId: ex.id,
        name: ex.name,
        date: h.date,
        mins: Number(h.mins) || (h.sets?.[0]?.w ? Number(h.sets[0].w) : 0),
        intensity: h.intensity || 'Moderada',
        note: h.note || ''
      });
    });
  });
  list.sort((a,b) => b.date.localeCompare(a.date));
  cardioLogs = list;
  localStorage.setItem(CARDIO_KEY, JSON.stringify(cardioLogs));
}

function saveWorkout(){
  if(!currentEx) return;
  if(!logs[currentEx.id]) logs[currentEx.id] = [];
  const t = todayStr();
  const note = document.getElementById('det-note').value.trim();
  const idx = logs[currentEx.id].findIndex(h=>h.date===t);

  if(currentEx.cat === 'cardio'){
    const mins = Math.max(1, parseInt(document.getElementById('det-cardio-mins').value || '10', 10) || 10);
    const intensity = document.getElementById('det-cardio-int').value || 'Moderada';
    const entry = {date:t, mins, intensity, sets:[{w:mins, r:1}], note};
    if(idx>=0) logs[currentEx.id][idx] = entry;
    else logs[currentEx.id].unshift(entry);
    localStorage.setItem(DB_KEY, JSON.stringify(logs));
    syncCardioLogsCache();
    touchLocalAndSync();
    showToast(`Guardado: ${mins} min · ${intensity} ✓`);
    openExercise(currentEx.id, true);
    return;
  }

  const rows = [...document.querySelectorAll('#sets-container .set-row')];
  const sets = rows.map(r=>{
    const ins = r.querySelectorAll('input');
    return {w: parseFloat(ins[0].value)||0, r: parseInt(ins[1].value)||0};
  }).filter(s=>s.r>0);

  if(!sets.length){ showToast('Añade repeticiones primero'); return; }
  const entry = {date:t, sets, note};
  if(idx>=0) logs[currentEx.id][idx] = entry;
  else logs[currentEx.id].unshift(entry);

  localStorage.setItem(DB_KEY, JSON.stringify(logs));
  touchLocalAndSync();
  startTimer(cfg.rest || 90);
  showToast(`Sesión guardada · Descanso ${cfg.rest || 90}s ✓`);
  openExercise(currentEx.id, true);
}

function renderHistory(hist){
  document.getElementById('det-sessions-count').textContent = hist.length + ' sesiones';
  const box = document.getElementById('det-history');
  if(!hist.length){
    box.innerHTML = '<div style="color:var(--muted);font-size:.82rem">Aún no has registrado este ejercicio.</div>';
    return;
  }
  box.innerHTML = hist.slice(0,12).map(h=>{
    const summary = h.mins
      ? `${Number(h.mins)} min · ${esc(h.intensity || 'Moderada')}`
      : (h.sets||[]).map(s=>`${Number(s.w)||0}kg×${Number(s.r)||0}`).join(' · ');
    return `
    <div class="hist-item">
      <div class="hist-top">
        <span style="color:${h.mins?'#fbbf24':'#60a5fa'};font-weight:800">${esc(h.date)}</span>
        <span style="font-weight:800">${summary}</span>
      </div>
      ${h.note?`<div class="hist-note">${esc(h.note)}</div>`:''}
    </div>`;
  }).join('');
}

/* SESION DE HOY: RUTINA PREDEFINIDA POR GRUPO MUSCULAR */
const GROUP_LABELS = {
  pecho: 'Pecho + Tríceps',
  pierna: 'Pierna + Hombro',
  espalda: 'Espalda + Bíceps',
  cardio: 'Cardio / Aeróbico'
};

function saveGroupRoutines(){
  localStorage.setItem(PLAN_KEY, JSON.stringify(groupRoutines));
  touchLocalAndSync();
  renderTodayPlanCard();
}

function getGroupPlanIds(grp){
  const g = grp || groupRoutines.activeGroup || 'pecho';
  if(!groupRoutines.groups[g]) groupRoutines.groups[g] = [];
  const validSet = new Set(exercises.map(e => e.id));
  groupRoutines.groups[g] = groupRoutines.groups[g].filter(id => validSet.has(id));
  return groupRoutines.groups[g];
}

function getAllSelectedRoutineIds(){
  const all = new Set();
  ['pecho','pierna','espalda','cardio'].forEach(g => getGroupPlanIds(g).forEach(id => all.add(id)));
  return all;
}

function selectTodayRoutineGroup(grp){
  groupRoutines.activeGroup = grp;
  localStorage.setItem(PLAN_KEY, JSON.stringify(groupRoutines));
  renderTodayPlanCard();
}

function renderTodayPlanCard(){
  const activeGrp = ['pecho','pierna','espalda','cardio'].includes(groupRoutines.activeGroup)
    ? groupRoutines.activeGroup
    : '';

  ['pecho','pierna','espalda','cardio'].forEach(g => {
    const btn = document.getElementById('tgrp-' + g);
    if(btn) btn.classList.toggle('active', g === activeGrp);
    const cntEl = document.getElementById('tgrp-cnt-' + g);
    const gIds = getGroupPlanIds(g);
    if(cntEl) cntEl.textContent = `${gIds.length} ejerc.`;
  });

  const ids = activeGrp ? getGroupPlanIds(activeGrp) : [];
  const totalAnyGroup = ['pecho','pierna','espalda','cardio'].reduce((acc, g) => acc + getGroupPlanIds(g).length, 0);
  const listBox = document.getElementById('plan-list-box');
  const subEl = document.getElementById('plan-card-sub');
  const titleEl = document.getElementById('plan-card-title');
  const startBtn = document.getElementById('plan-start-btn');
  const clearBtn = document.getElementById('plan-clear-btn');
  const addBtn = document.getElementById('plan-add-btn');
  const emptyGuide = document.getElementById('plan-empty-guide');

  const navBadge = document.getElementById('nav-today-badge');
  if(navBadge){
    const badgeCount = activeGrp ? ids.length : totalAnyGroup;
    navBadge.textContent = badgeCount;
    navBadge.classList.toggle('hidden', badgeCount === 0);
  }
  if(!listBox) return;

  if(!activeGrp){
    titleEl.textContent = 'Selecciona un grupo muscular';
    subEl.textContent = 'Elige uno de los 4 bloques de arriba para preparar o ver tu rutina de hoy. Ningún grupo es obligatorio y puedes cambiarlo en cualquier momento.';
    subEl.classList.remove('clickable');
    subEl.onclick = null;
    listBox.innerHTML = '';
    if(emptyGuide) emptyGuide.classList.remove('hidden');
    if(addBtn) addBtn.classList.add('hidden');
    startBtn.classList.add('hidden');
    clearBtn.classList.add('hidden');
    return;
  }

  if(addBtn) addBtn.classList.remove('hidden');

  const t = todayStr();
  const doneCount = ids.filter(id => (logs[id]||[]).some(h=>h.date===t)).length;
  const grpTitle = GROUP_LABELS[activeGrp] || 'Grupo';
  titleEl.textContent = ids.length ? `Rutina · ${grpTitle} (${doneCount}/${ids.length})` : `Rutina · ${grpTitle}`;

  if(!ids.length){
    subEl.textContent = `Aún no has añadido ejercicios a ${grpTitle}. Pulsa "+ Añadir" arriba o marca "+ Hoy" en cualquier ejercicio del grupo.`;
    subEl.classList.add('clickable');
    subEl.onclick = openPlanModal;
    listBox.innerHTML = '';
    if(emptyGuide) emptyGuide.classList.remove('hidden');
    startBtn.classList.add('hidden');
    clearBtn.classList.add('hidden');
    return;
  }

  if(emptyGuide) emptyGuide.classList.add('hidden');
  subEl.textContent = 'Ordena tu sesión con ↑ ↓ o toca un ejercicio para registrar series, peso y descanso.';
  subEl.classList.remove('clickable');
  subEl.onclick = null;
  clearBtn.classList.remove('hidden');
  startBtn.classList.remove('hidden');

  listBox.innerHTML = ids.map((id, idx) => {
    const ex = exercises.find(e=>e.id===id);
    if(!ex) return '';
    const done = (logs[id]||[]).some(h=>h.date===t);
    return `<div class="plan-item ${done?'done-item':''}">
      <div class="plan-item-main" role="button" tabindex="0" onclick="openExercise('${esc(ex.id)}',false,true)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openExercise('${esc(ex.id)}',false,true)}">
        <div><span class="plan-item-num">${idx+1}.</span><span class="plan-item-name">${esc(ex.name)}</span></div>
        <div class="plan-item-meta">${esc(ex.sub)}${done?' · Completado hoy ✓':''}</div>
      </div>
      <div class="plan-item-actions">
        <button type="button" class="plan-mini-btn" aria-label="Subir" title="Subir" onclick="movePlanItem(${idx},-1)">↑</button>
        <button type="button" class="plan-mini-btn" aria-label="Bajar" title="Bajar" onclick="movePlanItem(${idx},1)">↓</button>
        <button type="button" class="plan-mini-btn rm" aria-label="Quitar" title="Quitar" onclick="removePlanItem(${idx})">✕</button>
      </div>
    </div>`;
  }).join('');
}

function movePlanItem(idx, delta){
  const activeGrp = groupRoutines.activeGroup || 'pecho';
  const ids = getGroupPlanIds(activeGrp);
  const target = idx + delta;
  if(target < 0 || target >= ids.length) return;
  const tmp = ids[idx];
  ids[idx] = ids[target];
  ids[target] = tmp;
  saveGroupRoutines();
}

function removePlanItem(idx){
  const activeGrp = groupRoutines.activeGroup || 'pecho';
  const ids = getGroupPlanIds(activeGrp);
  ids.splice(idx, 1);
  saveGroupRoutines();
}

function clearTodayPlan(){
  const activeGrp = groupRoutines.activeGroup || 'pecho';
  const grpTitle = GROUP_LABELS[activeGrp] || 'este grupo';
  if(!confirm(`¿Vaciar los ejercicios guardados de ${grpTitle}?`)) return;
  groupRoutines.groups[activeGrp] = [];
  saveGroupRoutines();
}

function startNextPlannedExercise(){
  const activeGrp = groupRoutines.activeGroup || 'pecho';
  const ids = getGroupPlanIds(activeGrp);
  if(!ids.length) return openPlanModal();
  const t = todayStr();
  const pendingId = ids.find(id => !(logs[id]||[]).some(h=>h.date===t)) || ids[0];
  openExercise(pendingId, false, true);
}

function openPlanModal(fromPop){
  if(!['pecho','pierna','espalda','cardio'].includes(groupRoutines.activeGroup)){
    showToast('Elige primero un grupo muscular arriba');
    return;
  }
  const activeGrp = groupRoutines.activeGroup;
  const catSel = document.getElementById('plan-cat-filter');
  if(catSel) catSel.value = activeGrp;
  renderPlanSelectedList();
  renderPlanPicker();
  if(!fromPop){
    pushOrReplaceHistory({gymView:'planmodal', underlying:activeGymView}, true);
  }
  document.getElementById('plan-modal').classList.remove('hidden');
}

function closePlanModal(fromPop){
  document.getElementById('plan-modal').classList.add('hidden');
  if(!fromPop && history.state && history.state.gymView === 'planmodal'){
    history.back();
  }
}

function saveAndClosePlanModal(){
  saveGroupRoutines();
  closePlanModal();
  showToast('Rutina del grupo guardada ✓');
}

function addExToTodayPlan(exId){
  const activeGrp = groupRoutines.activeGroup || 'pecho';
  const ids = getGroupPlanIds(activeGrp);
  if(!ids.includes(exId)){
    ids.push(exId);
    localStorage.setItem(PLAN_KEY, JSON.stringify(groupRoutines));
    renderPlanSelectedList();
    renderPlanPicker();
  }
}

function renderPlanSelectedList(){
  const activeGrp = groupRoutines.activeGroup || 'pecho';
  const ids = getGroupPlanIds(activeGrp);
  const box = document.getElementById('plan-modal-selected');
  const cnt = document.getElementById('plan-sel-count');
  if(cnt) cnt.textContent = ids.length;
  if(!box) return;
  if(!ids.length){
    box.innerHTML = '<div style="color:var(--muted);font-size:.78rem">Aún no has añadido ejercicios a este grupo.</div>';
    return;
  }
  box.innerHTML = ids.map((id, idx) => {
    const ex = exercises.find(e=>e.id===id);
    if(!ex) return '';
    return `<div class="plan-item">
      <div class="plan-item-main">
        <span class="plan-item-num">${idx+1}.</span>
        <span class="plan-item-name">${esc(ex.name)}</span>
      </div>
      <div class="plan-item-actions">
        <button type="button" class="plan-mini-btn" aria-label="Subir" onclick="movePlanItem(${idx},-1);renderPlanSelectedList()">↑</button>
        <button type="button" class="plan-mini-btn" aria-label="Bajar" onclick="movePlanItem(${idx},1);renderPlanSelectedList()">↓</button>
        <button type="button" class="plan-mini-btn rm" aria-label="Quitar" onclick="removePlanItem(${idx});renderPlanSelectedList();renderPlanPicker()">✕</button>
      </div>
    </div>`;
  }).join('');
}

function renderPlanPicker(){
  const catFilter = document.getElementById('plan-cat-filter')?.value || 'all';
  const q = normalizeSearchText(document.getElementById('plan-search-inp')?.value || '').trim();
  const activeGrp = groupRoutines.activeGroup || 'pecho';
  const ids = getGroupPlanIds(activeGrp);
  const box = document.getElementById('plan-picker-list');
  if(!box) return;
  const list = exercises.filter(ex =>
    (catFilter === 'all' || ex.cat === catFilter) &&
    (!q || normalizeSearchText(ex.name).includes(q) || normalizeSearchText(ex.sub).includes(q))
  );
  if(!list.length){
    box.innerHTML = '<div style="color:var(--muted);font-size:.78rem">Sin resultados.</div>';
    return;
  }
  box.innerHTML = list.map(ex => {
    const added = ids.includes(ex.id);
    return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 4px;border-bottom:1px solid rgba(255,255,255,.06)">
      <div style="min-width:0;flex:1">
        <div style="font-size:.82rem;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ex.name)}</div>
        <div style="font-size:.68rem;color:var(--muted)">${esc(ex.sub)}</div>
      </div>
      <button type="button" class="t-btn ${added?'sel':''}" style="padding:6px 10px;font-size:.74rem;flex-shrink:0" onclick="addExToTodayPlan('${esc(ex.id)}')">${added?'En lista ✓':'+ Añadir'}</button>
    </div>`;
  }).join('');
}

/* CARDIO Y CALENTAMIENTO */
function openNewCardioExercise(){
  currentCat = 'cardio';
  currentSub = 'Aeróbico';
  openExModal(null);
}

function renderCardioView(){
  const box = document.getElementById('cardio-ex-container');
  if(!box) return;
  const t = todayStr();
  const planIds = getGroupPlanIds('cardio');
  const pill = document.getElementById('cardio-plan-pill');
  if(pill){
    pill.textContent = `Ver Hoy (${planIds.length})`;
    pill.classList.toggle('sel', planIds.length > 0);
  }
  const cardioList = exercises.filter(e => e.cat === 'cardio');
  box.innerHTML = cardioList.map(ex => {
    const hist = logs[ex.id] || [];
    const last = hist[0];
    const doneToday = hist.some(h => h.date === t);
    const inPlan = planIds.includes(ex.id);
    const lastTxt = last
      ? `${last.date.slice(5)} · ${last.mins ? `${last.mins} min · ${last.intensity || 'Moderada'}` : 'Registrado'}`
      : 'Configura tiempo e intensidad';
    const cThumb = isVideoFile(ex.file)
      ? `<div class="vid-thumb-wrap"><video src="${esc(getExImgSrc(ex))}" muted loop playsinline preload="metadata" onloadeddata="this.closest('.vid-thumb-wrap')?.classList.add('loaded')"></video><div class="vid-thumb-play" aria-hidden="true">▶</div></div>`
      : `<img class="ex-thumb" src="${esc(getExImgSrc(ex))}" onerror="imgFallback(this)" loading="lazy" alt="">`;
    return `<div class="ex-card ${doneToday?'done-today':''} ${inPlan?'in-today-plan':''}" data-exid="${esc(ex.id)}" role="button" tabindex="0" onclick="openExercise('${esc(ex.id)}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openExercise('${esc(ex.id)}')}">
      ${cThumb}
      <div class="ex-meta">
        <div class="ex-name">${esc(ex.name)}</div>
        <div class="ex-last" style="color:#fbbf24">${esc(lastTxt)}</div>
        <div class="ex-tags">
          <span class="tag-sub">${esc(ex.sub)}</span>
          ${inPlan?'<span class="tag-sub" style="background:rgba(220,38,38,.28);color:#fecaca">HOY</span>':''}
          ${hist.length>0?`<span class="tag-freq">${hist.length}× hecho</span>`:''}
        </div>
      </div>
      <div class="ex-card-side" onclick="event.stopPropagation()">
        <button type="button" class="ex-today-btn ${inPlan?'in-plan':''}" onclick="toggleExInTodayPlan('${esc(ex.id)}')">${inPlan?'En hoy ✓':'+ Hoy'}</button>
      </div>
    </div>`;
  }).join('');

  attachGroupTouchDragHandlers('cardio-ex-container', renderCardioView);
}

/* PROGRESO POR GRUPO MUSCULAR, CARDIO Y BIBLIOTECA */
let progGroup = 'pecho';
let progMetric = 'vol';

const PROG_GROUP_META = {
  pecho:   { label: 'Pecho + Tríceps', color: '#ef4444', fillTop: 'rgba(239,68,68,.35)', fillBot: 'rgba(239,68,68,.02)', unit: 'kg' },
  pierna:  { label: 'Pierna + Hombro', color: '#3b82f6', fillTop: 'rgba(59,130,246,.35)', fillBot: 'rgba(59,130,246,.02)', unit: 'kg' },
  espalda: { label: 'Espalda + Bíceps', color: '#22c55e', fillTop: 'rgba(34,197,94,.35)', fillBot: 'rgba(34,197,94,.02)', unit: 'kg' },
  cardio:  { label: 'Cardio', color: '#f59e0b', fillTop: 'rgba(245,158,11,.35)', fillBot: 'rgba(245,158,11,.02)', unit: 'min' },
  otros:   { label: 'Otros / Biblioteca', color: '#a855f7', fillTop: 'rgba(168,85,247,.35)', fillBot: 'rgba(168,85,247,.02)', unit: 'kg' }
};

function setProgressGroup(grp){
  progGroup = grp;
  document.querySelectorAll('#prog-group-tabs .prog-gtab').forEach(btn=>{
    btn.classList.toggle('active', btn.dataset.grp === grp);
  });
  renderGlobalProgress();
}

function setProgressMetric(metric){
  progMetric = metric;
  document.getElementById('pm-vol')?.classList.toggle('active', metric === 'vol');
  document.getElementById('pm-max')?.classList.toggle('active', metric === 'max');
  renderGlobalProgress();
}

function drawGroupChart(points, meta){
  const canvas = document.getElementById('prog-chart-canvas');
  if(!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth || 520;
  const cssH = 190;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const W = cssW;
  const H = cssH;
  const unit = meta.unit || 'kg';
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, W, H);

  if(!points.length){
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 13px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Registra sesiones en este grupo', W/2, H/2 - 9, W - 24);
    ctx.fillText('para ver la gráfica', W/2, H/2 + 12, W - 24);
    return;
  }

  const padL = 48, padR = 16, padT = 18, padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const vals = points.map(p => p.val);
  const minV = Math.min(...vals);
  const maxV = Math.max(...vals);
  const span = (maxV - minV) > 0 ? (maxV - minV) : Math.max(6, maxV * 0.2 || 6);
  const rawMin = Math.max(0, Math.floor(minV - span * 0.2));
  const rawMax = Math.ceil(maxV + span * 0.2);
  const step = Math.max(1, Math.ceil((rawMax - rawMin) / 3));
  const yMin = rawMin;
  const yMax = yMin + step * 3;

  ctx.strokeStyle = 'rgba(148,163,184,.14)';
  ctx.lineWidth = 1;
  ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.textAlign = 'right';
  for(let i = 0; i <= 3; i++){
    const frac = i / 3;
    const y = padT + plotH * (1 - frac);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(W - padR, y);
    ctx.stroke();
    const labelVal = Math.round(yMin + (yMax - yMin) * frac);
    ctx.fillText(`${labelVal} ${unit}`, padL - 6, y + 3);
  }

  const coords = points.map((p, idx) => {
    const x = points.length === 1
      ? padL + plotW / 2
      : padL + (idx / (points.length - 1)) * plotW;
    const y = padT + plotH * (1 - ((p.val - yMin) / (yMax - yMin || 1)));
    return { x, y, p };
  });

  if(coords.length > 1){
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, meta.fillTop);
    grad.addColorStop(1, meta.fillBot);
    ctx.beginPath();
    ctx.moveTo(coords[0].x, padT + plotH);
    coords.forEach(c => ctx.lineTo(c.x, c.y));
    ctx.lineTo(coords[coords.length - 1].x, padT + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }

  ctx.beginPath();
  coords.forEach((c, idx) => {
    if(idx === 0) ctx.moveTo(c.x, c.y);
    else ctx.lineTo(c.x, c.y);
  });
  ctx.strokeStyle = meta.color;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.textAlign = 'center';
  coords.forEach((c, idx) => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = meta.color;
    ctx.fill();
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if(points.length <= 7 || idx === 0 || idx === points.length - 1 || idx % Math.ceil(points.length / 5) === 0){
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(c.p.date.slice(5), c.x, H - 8);
    }
  });
}

function renderGlobalProgress(){
  const meta = PROG_GROUP_META[progGroup] || PROG_GROUP_META.pecho;
  const isCardio = progGroup === 'cardio';
  document.getElementById('prog-chart-title').textContent = `Evolución · ${meta.label}`;
  document.getElementById('prog-hist-title').textContent = `Historial · ${meta.label}`;

  const lblDays = document.getElementById('stat-days-lbl');
  const lblSets = document.getElementById('stat-sets-lbl');
  const pmVol = document.getElementById('pm-vol');
  const pmMax = document.getElementById('pm-max');
  if(lblDays) lblDays.textContent = isCardio ? 'Días de cardio' : 'Días del grupo';
  if(lblSets) lblSets.textContent = isCardio ? 'Minutos totales' : 'Series del grupo';
  if(pmVol) pmVol.textContent = isCardio ? 'Minutos totales día' : 'Volumen sesión (kg)';
  if(pmMax) pmMax.textContent = isCardio ? 'Sesión más larga (min)' : 'Peso máx (kg)';

  const targetExercises = progGroup === 'otros'
    ? exercises.filter(e => !['pecho','pierna','espalda','cardio'].includes(e.cat))
    : exercises.filter(e => e.cat === progGroup);

  const daysSet = new Set();
  let secondaryTotal = 0;
  const byDate = {};
  const flat = [];

  targetExercises.forEach(ex => {
    (logs[ex.id] || []).forEach(h => {
      daysSet.add(h.date);
      if(isCardio){
        const mins = Number(h.mins) || (h.sets?.[0]?.w ? Number(h.sets[0].w) : 0);
        secondaryTotal += mins;
        if(!byDate[h.date]) byDate[h.date] = { date: h.date, vol: 0, maxW: 0 };
        byDate[h.date].vol += mins;
        byDate[h.date].maxW = Math.max(byDate[h.date].maxW, mins);
        flat.push({ date: h.date, name: ex.name, sub: ex.sub, mins, intensity: h.intensity || 'Moderada', note: h.note || '' });
      } else {
        const sets = h.sets || [];
        secondaryTotal += sets.length;
        const vol = sets.reduce((acc, s) => acc + (Number(s.w) || 0) * (Number(s.r) || 0), 0);
        const maxW = sets.reduce((m, s) => Math.max(m, Number(s.w) || 0), 0);
        if(!byDate[h.date]) byDate[h.date] = { date: h.date, vol: 0, maxW: 0 };
        byDate[h.date].vol += vol;
        byDate[h.date].maxW = Math.max(byDate[h.date].maxW, maxW);
        flat.push({ date: h.date, name: ex.name, sub: ex.sub, sets, note: h.note || '' });
      }
    });
  });

  document.getElementById('stat-days').textContent = daysSet.size;
  document.getElementById('stat-sets').textContent = isCardio ? `${Math.round(secondaryTotal)} min` : secondaryTotal;

  const sortedDates = Object.keys(byDate).sort();
  const points = sortedDates.map(d => ({
    date: d,
    val: progMetric === 'max' ? Math.round(byDate[d].maxW * 10) / 10 : Math.round(byDate[d].vol)
  }));

  drawGroupChart(points, meta);
  const latestEl = document.getElementById('prog-chart-latest');
  if(latestEl){
    if(points.length){
      const lastPt = points[points.length - 1];
      latestEl.textContent = `Último (${lastPt.date.slice(5)}): ${lastPt.val} ${meta.unit}`;
    } else {
      latestEl.textContent = 'Sin datos';
    }
  }

  flat.sort((a,b) => b.date.localeCompare(a.date));
  const cntEl = document.getElementById('prog-hist-count');
  if(cntEl) cntEl.textContent = flat.length ? `${flat.length} registros` : '';

  const box = document.getElementById('global-history');
  if(!flat.length){
    box.innerHTML = `<div style="color:var(--muted);font-size:.82rem">Sin entrenamientos registrados en ${esc(meta.label)}.</div>`;
    return;
  }
  box.innerHTML = flat.slice(0,25).map(item => `
    <div class="hist-item">
      <div class="hist-top">
        <span style="font-weight:800;color:#fff">${esc(item.name)}</span>
        <span style="color:var(--muted);font-size:.75rem">${esc(item.date)}</span>
      </div>
      ${isCardio
        ? `<div style="color:#fbbf24;font-weight:700;font-size:.8rem">${item.mins} min · ${esc(item.intensity)}</div>`
        : `<div style="color:#60a5fa;font-weight:700;font-size:.8rem">${item.sets.map(s=>`${Number(s.w)||0}kg×${Number(s.r)||0}`).join(' · ')}</div>`}
      ${item.note?`<div class="hist-note">${esc(item.note)}</div>`:''}
    </div>
  `).join('');
}

/* TEMPORIZADOR MINIMIZABLE */
function fmtTime(sec){
  const m = String(Math.floor(sec/60)).padStart(2,'0');
  const s = String(sec%60).padStart(2,'0');
  return `${m}:${s}`;
}

function updateTimerChrome(){
  const bar = document.getElementById('timer-bar');
  const stopBtn = document.getElementById('timer-stop-btn');
  const togglePill = document.getElementById('timer-toggle-pill');
  const isRunning = Boolean(timerInt);

  if(bar){
    bar.classList.toggle('hidden', !timerBarVisible);
    bar.classList.toggle('running', isRunning);
  }
  document.body.classList.toggle('timer-visible', timerBarVisible);

  if(stopBtn){
    stopBtn.disabled = !isRunning;
  }
  if(togglePill){
    togglePill.setAttribute('aria-expanded', timerBarVisible ? 'true' : 'false');
    togglePill.classList.toggle('running', isRunning);
    togglePill.textContent = isRunning ? `⏱ ${fmtTime(timeLeft)}` : (timerBarVisible ? '⏱ Ocultar' : '⏱ Descanso');
  }
}

function showTimerBar(){
  timerBarVisible = true;
  updateTimerChrome();
}

function hideTimerBar(){
  timerBarVisible = false;
  updateTimerChrome();
}

function toggleTimerBar(){
  timerBarVisible = !timerBarVisible;
  updateTimerChrome();
}

function beep(){
  try{
    const ctx = new (window.AudioContext||window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.type='triangle'; osc.frequency.value=880;
    osc.connect(ctx.destination); osc.start();
    setTimeout(()=>{osc.stop();ctx.close();},320);
  }catch(e){}
  if(navigator.vibrate) navigator.vibrate([250,100,250,100,250]);
}

function syncRestUI(){
  const restSec = Number(cfg.rest) || 90;
  [60,90,120,180].forEach(v=>{
    const barBtn = document.getElementById('p-'+v);
    if(barBtn) barBtn.classList.toggle('sel', v === restSec);
    const cfgBtn = document.getElementById('cfg-rest-'+v);
    if(cfgBtn){
      cfgBtn.classList.toggle('sel', v === restSec);
      cfgBtn.setAttribute('aria-pressed', v === restSec ? 'true' : 'false');
    }
  });
  if(!timerInt){
    timeLeft = restSec;
    const disp = document.getElementById('timer-display');
    if(disp) disp.textContent = fmtTime(restSec);
  }
  updateTimerChrome();
}

function setDefaultRest(sec){
  cfg.rest = Number(sec) || 90;
  localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
  stopTimer();
  syncRestUI();
  touchLocalAndSync();
  showToast(`Descanso fijado en ${cfg.rest}s ✓`);
}

let timerWakeLock = null;
async function acquireTimerWakeLock(){
  try{
    if('wakeLock' in navigator && !timerWakeLock && document.visibilityState === 'visible'){
      timerWakeLock = await navigator.wakeLock.request('screen');
      timerWakeLock.addEventListener('release', () => { timerWakeLock = null; });
    }
  }catch(e){}
}
function releaseTimerWakeLock(){
  try{
    if(timerWakeLock){ timerWakeLock.release().catch(()=>{}); timerWakeLock = null; }
  }catch(e){}
}

function startTimer(sec){
  timeLeft = sec;
  timerBarVisible = true;
  [60,90,120,180].forEach(v=>{
    const el = document.getElementById('p-'+v);
    if(el) el.classList.toggle('sel', v===sec);
  });
  clearInterval(timerInt);
  acquireTimerWakeLock();
  const disp = document.getElementById('timer-display');
  disp.textContent = fmtTime(timeLeft);
  const endAt = Date.now() + sec*1000;
  timerInt = setInterval(()=>{
    timeLeft = Math.max(0, Math.ceil((endAt - Date.now())/1000));
    disp.textContent = fmtTime(timeLeft);
    updateTimerChrome();
    if(timeLeft<=0){
      clearInterval(timerInt);
      timerInt = null;
      releaseTimerWakeLock();
      beep();
      try{ if(navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 300]); }catch(e){}
      showToast('¡Tiempo de descanso terminado!');
      syncRestUI();
    }
  }, 500);
  updateTimerChrome();
}

function stopTimer(){
  clearInterval(timerInt);
  timerInt = null;
  releaseTimerWakeLock();
  syncRestUI();
}

/* MODAL DE CONFIRMACIÓN SEGURA */
let pendingConfirmAction = null;

function openConfirmModal(opts){
  const modal = document.getElementById('confirm-modal');
  const titleEl = document.getElementById('confirm-modal-title');
  const bodyEl = document.getElementById('confirm-modal-body');
  const okBtn = document.getElementById('confirm-modal-ok');
  if(!modal || !titleEl || !bodyEl || !okBtn) return;
  titleEl.textContent = opts.title || 'Confirmar acción';
  bodyEl.innerHTML = opts.html || '';
  okBtn.textContent = opts.okLabel || 'Confirmar';
  okBtn.className = 'btn-full ' + (opts.okClass || 'btn-save');
  pendingConfirmAction = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
  okBtn.onclick = async () => {
    const fn = pendingConfirmAction;
    closeConfirmModal();
    if(fn) await fn();
  };
  modal.classList.remove('hidden');
}

function closeConfirmModal(){
  pendingConfirmAction = null;
  document.getElementById('confirm-modal')?.classList.add('hidden');
}

/* BACKUP COMPLETO CON ADVERTENCIA Y VISTA PREVIA */
function requestExportBackup(){
  openConfirmModal({
    title: 'Exportar copia de seguridad (JSON)',
    html: `
      <div class="confirm-warn-box">
        <strong>Archivo con datos personales de entrenamiento:</strong> la copia JSON incluye tu historial completo de entrenamientos, pesos, repeticiones, notas, cardio, rutinas y medios personalizados.
      </div>
      <p>Guárdala en un lugar privado y seguro, y evita subirla a carpetas o repositorios públicos.</p>
    `,
    okLabel: 'Descargar copia JSON',
    okClass: 'btn-save',
    onConfirm: exportBackup
  });
}

async function exportBackup(){
  syncCardioLogsCache();
  const media = await getAllCustomMedia();
  const payload = { version: 4, exportedAt: new Date().toISOString(), logs, exercises, media, cfg, groupRoutines, cardioLogs, mediaPrefs };
  const blob = new Blob([JSON.stringify(payload)],{type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `GymTony_Completo_${todayStr()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  showToast('Copia JSON descargada ✓');
}

function handleImportFileSelected(ev){
  const file = ev.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try{
      const data = JSON.parse(e.target.result);
      if(!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('formato');
      const rawLogs = (data.logs && typeof data.logs === 'object' && !Array.isArray(data.logs))
        ? data.logs
        : (!data.exercises && !data.cfg ? data : {});
      const exWithLogs = Object.keys(rawLogs).length;
      const totalSessions = Object.values(rawLogs).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
      const exCount = Array.isArray(data.exercises) ? data.exercises.length : 0;
      const mediaCount = (data.media && typeof data.media === 'object') ? Object.keys(data.media).length : 0;
      const cardioCount = Array.isArray(data.cardioLogs) ? data.cardioLogs.length : 0;
      const routineCount = data.groupRoutines && data.groupRoutines.groups
        ? Object.values(data.groupRoutines.groups).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0)
        : 0;
      const dateStr = data.exportedAt && !Number.isNaN(Date.parse(data.exportedAt))
        ? new Date(data.exportedAt).toLocaleString('es-ES')
        : (file.lastModified ? new Date(file.lastModified).toLocaleString('es-ES') : 'No indicada');

      openConfirmModal({
        title: 'Confirmar importación de copia',
        html: `
          <div class="confirm-summary-box">
            <div><strong>Archivo:</strong> ${esc(file.name)}</div>
            <div><strong>Fecha de la copia:</strong> ${esc(dateStr)}</div>
            <div><strong>Sesiones registradas:</strong> ${totalSessions} sesiones en ${exWithLogs} ejercicios</div>
            <div><strong>Catálogo de ejercicios:</strong> ${exCount ? exCount + ' ejercicios' : 'Mantiene actuales'}</div>
            <div><strong>Medios personalizados:</strong> ${mediaCount} archivos</div>
            <div><strong>Registros de cardio:</strong> ${cardioCount}</div>
            <div><strong>Ejercicios en rutinas de Hoy:</strong> ${routineCount}</div>
          </div>
          <div class="confirm-warn-box">
            <strong>Atención (sustitución completa):</strong> importar esta copia <strong>sustituirá</strong> tus registros, ejercicios y rutinas actuales en este dispositivo (no se fusionan).
          </div>
        `,
        okLabel: 'Confirmar y sustituir',
        okClass: 'btn-save',
        onConfirm: () => applyImportedBackup(data)
      });
    }catch(err){
      showToast('Archivo JSON inválido');
    }
  };
  reader.readAsText(file);
  ev.target.value = '';
}

async function applyImportedBackup(data){
  try{
    if(data.logs){
      logs = data.logs;
      localStorage.setItem(DB_KEY, JSON.stringify(logs));
    } else {
      logs = data;
      localStorage.setItem(DB_KEY, JSON.stringify(logs));
    }
    { const ex2 = sanitizeExercises(data.exercises); if(ex2){ exercises = ex2; saveExercises(); } }
    if(data.media){
      for(const [k,v] of Object.entries(data.media)){
        await saveCustomMedia(k, v);
      }
    }
    if(data.cfg && Number.isFinite(+data.cfg.rest)){ cfg = { ...data.cfg, rest: Number(data.cfg.rest) }; localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); }
    if(data.groupRoutines && data.groupRoutines.groups){ groupRoutines = data.groupRoutines; localStorage.setItem(PLAN_KEY, JSON.stringify(groupRoutines)); }
    if(Array.isArray(data.cardioLogs)){ cardioLogs = data.cardioLogs; localStorage.setItem(CARDIO_KEY, JSON.stringify(cardioLogs)); }
    if(data.mediaPrefs && typeof data.mediaPrefs === 'object'){ mediaPrefs = data.mediaPrefs; localStorage.setItem(MEDIA_PREFS_KEY, JSON.stringify(mediaPrefs)); }
    syncRestUI();
    updateBadges();
    renderTodayPlanCard();
    renderHomeOnboarding();
    touchLocalAndSync();
    showToast('Copia restaurada ✓');
  }catch(err){
    showToast('Error al restaurar la copia');
  }
}

function requestClearLocalGymData(){
  openConfirmModal({
    title: 'Borrar datos locales',
    html: `
      <div class="confirm-warn-box">
        <strong>Acción irreversible en este dispositivo:</strong> se eliminarán tu historial de entrenamientos, rutinas de Hoy, ejercicios personalizados, medios subidos y la configuración/token de GitHub guardados en este navegador.
      </div>
      <p>Si quieres conservar un respaldo, cancela y pulsa primero <strong>Exportar copia (JSON)</strong>.</p>
    `,
    okLabel: 'Sí, borrar todo en local',
    okClass: 'btn-danger',
    onConfirm: async () => {
      [DB_KEY, EX_KEY, CFG_KEY, GH_KEY, TS_KEY, PLAN_KEY, CARDIO_KEY, MEDIA_PREFS_KEY, ONBOARD_KEY, LAST_SYNC_KEY].forEach(k => {
        try{ localStorage.removeItem(k); }catch(e){}
      });
      if(mediaDB){
        try{
          await new Promise(resolve => {
            const tx = mediaDB.transaction('media', 'readwrite');
            tx.objectStore('media').clear();
            tx.oncomplete = resolve;
            tx.onerror = resolve;
          });
        }catch(e){}
      }
      Object.keys(mediaUrlCache).forEach(k => delete mediaUrlCache[k]);
      logs = {};
      exercises = DEFAULT_EXERCISES.map(e => ({ ...e }));
      cfg = { rest: 90 };
      groupRoutines = { activeGroup: '', groups: { pecho: [], pierna: [], espalda: [], cardio: [] } };
      cardioLogs = [];
      mediaPrefs = {};
      ghCfg = { owner: '', repo: '', branch: '', token: '', auto: false };
      ghLastSyncAt = '';
      localUpdatedAt = 0;
      loadGhForm();
      syncRestUI();
      updateBadges();
      renderTodayPlanCard();
      renderHomeOnboarding();
      showToast('Datos locales borrados ✓');
    }
  });
}

/* SINCRONIZACIÓN GITHUB REST API */
function utf8ToBase64(str){
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for(let i=0;i<bytes.length;i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
function base64ToUtf8(b64){
  const bin = atob(b64.replace(/\s/g,''));
  const bytes = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function updateGhControlsState(){
  const owner = (document.getElementById('gh-owner')?.value || '').trim();
  const repo = (document.getElementById('gh-repo')?.value || '').trim();
  const branch = (document.getElementById('gh-branch')?.value || '').trim();
  const token = (document.getElementById('gh-token')?.value || '').trim();
  const formValid = Boolean(owner && repo && branch && token);
  const savedValid = isGhConfigured(ghCfg);

  const autoCb = document.getElementById('gh-auto');
  const autoWrap = document.getElementById('gh-auto-wrap');
  if(autoCb){
    autoCb.disabled = !formValid;
    if(!formValid) autoCb.checked = false;
  }
  if(autoWrap) autoWrap.classList.toggle('disabled', !formValid);

  const pushBtn = document.getElementById('gh-push-btn');
  const pullBtn = document.getElementById('gh-pull-btn');
  if(pushBtn) pushBtn.disabled = !savedValid;
  if(pullBtn) pullBtn.disabled = !savedValid;
}

function formatLastSyncLabel(){
  if(!isGhConfigured(ghCfg)) return 'Sin configurar · Funcionando 100 % en local';
  if(ghLastSyncAt){
    return `Última sincronización: ${ghLastSyncAt} · Repo: ${ghCfg.owner}/${ghCfg.repo} (${ghCfg.branch})`;
  }
  return `Configurado (${ghCfg.owner}/${ghCfg.repo} · ${ghCfg.branch}) · Sin sincronizar aún`;
}

function setSyncStatus(state, text){
  const pill = document.getElementById('sync-pill');
  const badge = document.getElementById('gh-status-badge');
  const lastEl = document.getElementById('gh-last-sync');
  const configured = isGhConfigured(ghCfg);

  if(pill){
    pill.style.display = configured ? 'inline-block' : 'none';
    pill.textContent = state==='syncing' ? '☁ ...' : (state==='ok' ? '☁ OK' : (state==='pending' ? '☁ Pend.' : (state==='err' ? '☁ !' : '☁')));
    pill.style.color = state==='ok' ? '#86efac' : (state==='pending' ? '#fde68a' : (state==='err' ? '#fecaca' : '#bfdbfe'));
    pill.style.borderColor = state==='ok' ? '#22c55e' : (state==='pending' ? '#f59e0b' : (state==='err' ? '#ef4444' : 'var(--border)'));
  }
  if(badge){
    badge.textContent = configured ? (text || 'Conectado') : 'Sin configurar';
    badge.style.color = !configured ? '#cbd5e1' : (state==='ok' ? '#86efac' : (state==='err' ? '#fecaca' : '#93c5fd'));
  }
  if(state==='ok' && configured){
    ghLastSyncAt = new Date().toLocaleString('es-ES');
    try{ localStorage.setItem(LAST_SYNC_KEY, ghLastSyncAt); }catch(e){}
  }
  if(lastEl){
    lastEl.textContent = formatLastSyncLabel();
  }
  updateGhControlsState();
}

function loadGhForm(){
  document.getElementById('gh-owner').value = ghCfg.owner || '';
  document.getElementById('gh-repo').value = ghCfg.repo || '';
  document.getElementById('gh-branch').value = ghCfg.branch || '';
  document.getElementById('gh-token').value = ghCfg.token || '';
  const configured = isGhConfigured(ghCfg);
  document.getElementById('gh-auto').checked = configured && Boolean(ghCfg.auto);
  const gbox = document.getElementById('gh-guide-box');
  if(gbox && configured) gbox.classList.add('hidden');
  setSyncStatus(configured ? 'idle' : 'idle', configured ? 'Configurado' : 'Sin configurar');
}

function toggleTokenGuide(){
  const box = document.getElementById('gh-guide-box');
  if(box) box.classList.toggle('hidden');
}

function toggleTokenVisibility(){
  const inp = document.getElementById('gh-token');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function saveGhConfig(testConn){
  const owner = document.getElementById('gh-owner').value.trim();
  const repo = document.getElementById('gh-repo').value.trim();
  const branch = document.getElementById('gh-branch').value.trim();
  const token = document.getElementById('gh-token').value.trim();
  const valid = Boolean(owner && repo && branch && token);

  ghCfg = {
    owner,
    repo,
    branch,
    token,
    auto: valid ? document.getElementById('gh-auto').checked : false
  };
  localStorage.setItem(GH_KEY, JSON.stringify(ghCfg));
  updateGhControlsState();

  if(!valid){
    setSyncStatus('idle', 'Sin configurar');
    showToast('Rellena usuario, repositorio privado, rama y token para activar la sincronización');
    return;
  }

  setSyncStatus('idle', 'Guardado');
  if(testConn){
    testGitHubConnection();
  } else {
    showToast('Configuración GitHub guardada ✓');
    if(ghCfg.auto) autoSyncOnBoot();
  }
}

async function pasteAndTestToken(){
  try{
    if(navigator.clipboard && navigator.clipboard.readText){
      const clip = (await navigator.clipboard.readText()).trim();
      if(clip && (clip.startsWith('github_pat_') || clip.startsWith('ghp_'))){
        document.getElementById('gh-token').value = clip;
      }
    }
  }catch(e){}
  updateGhControlsState();
  const owner = document.getElementById('gh-owner').value.trim();
  const repo = document.getElementById('gh-repo').value.trim();
  const branch = document.getElementById('gh-branch').value.trim();
  const tok = document.getElementById('gh-token').value.trim();
  if(!owner || !repo || !branch){
    showToast('Completa primero tu usuario, repositorio privado y rama');
    if(!owner) document.getElementById('gh-owner').focus();
    else if(!repo) document.getElementById('gh-repo').focus();
    else document.getElementById('gh-branch').focus();
    return;
  }
  if(!tok){
    showToast('Pega primero tu token personal en la casilla');
    document.getElementById('gh-token').focus();
    return;
  }
  saveGhConfig(true);
}

function requestManualPush(){
  if(!isGhConfigured(ghCfg)){
    showToast('Configura primero GitHub con un token válido');
    return;
  }
  const dest = `${ghCfg.owner}/${ghCfg.repo} (rama ${ghCfg.branch})`;
  openConfirmModal({
    title: 'Confirmar subida a GitHub',
    html: `
      <div class="confirm-summary-box">
        <div><strong>Origen:</strong> Este dispositivo (datos locales)</div>
        <div><strong>Destino:</strong> ${esc(dest)}</div>
        <div><strong>Última sincronización:</strong> ${esc(ghLastSyncAt || 'Nunca')}</div>
      </div>
      <div class="confirm-warn-box">
        <strong>Atención:</strong> esta acción sobrescribirá <code>gymtony_data.json</code> en tu repositorio de GitHub con los datos actuales de este dispositivo.
      </div>
    `,
    okLabel: '↑ Confirmar subida',
    okClass: 'btn-save',
    onConfirm: () => pushToGitHub(true)
  });
}

function requestManualPull(){
  if(!isGhConfigured(ghCfg)){
    showToast('Configura primero GitHub con un token válido');
    return;
  }
  const src = `${ghCfg.owner}/${ghCfg.repo} (rama ${ghCfg.branch})`;
  openConfirmModal({
    title: 'Confirmar bajada desde GitHub',
    html: `
      <div class="confirm-summary-box">
        <div><strong>Origen:</strong> ${esc(src)}</div>
        <div><strong>Destino:</strong> Este dispositivo (datos locales)</div>
        <div><strong>Última sincronización:</strong> ${esc(ghLastSyncAt || 'Nunca')}</div>
      </div>
      <div class="confirm-warn-box">
        <strong>Atención:</strong> descargar desde GitHub sobrescribirá tus registros y rutinas actuales de este dispositivo por la copia guardada en el repositorio.
      </div>
    `,
    okLabel: '↓ Confirmar bajada',
    okClass: 'btn-save',
    onConfirm: () => pullFromGitHub(true)
  });
}

async function testGitHubConnection(){
  if(!isGhConfigured(ghCfg)){
    setSyncStatus('idle', 'Sin configurar');
    return;
  }
  setSyncStatus('syncing', 'Probando...');
  try{
    const url = `https://api.github.com/repos/${ghCfg.owner}/${ghCfg.repo}`;
    const res = await fetch(url, { headers: ghHeaders(), cache: 'no-store' });
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const canPush = data.permissions && data.permissions.push;
    if(canPush === false){
      setSyncStatus('err', 'Solo lectura');
      showToast('Token sin permiso de escritura (Contents: Read & write)');
      return;
    }
    setSyncStatus('ok', 'Conectado ✓');
    if(data.private === false){
      showToast('Conectado ✓ (Aviso: tu repo es público; se recomienda hacerlo privado)');
    } else {
      showToast('Conexión con ' + ghCfg.repo + ' correcta ✓');
    }
    if(ghCfg.auto) autoSyncOnBoot();
  }catch(err){
    setSyncStatus('err', 'Error conexión');
    showToast('No se pudo conectar: revisa usuario, repo o token');
  }
}

function ghHeaders(){
  const h = { 'Accept': 'application/vnd.github+json' };
  if(ghCfg.token) h['Authorization'] = 'Bearer ' + ghCfg.token;
  return h;
}

async function ghGetFile(path){
  const url = `https://api.github.com/repos/${ghCfg.owner}/${ghCfg.repo}/contents/${path}?ref=${encodeURIComponent(ghCfg.branch)}&t=${Date.now()}`;
  const res = await fetch(url, { headers: ghHeaders(), cache: 'no-store' });
  if(res.status === 404) return null;
  if(!res.ok) throw new Error('HTTP ' + res.status);
  return await res.json();
}

async function ghPutFile(path, base64Content, message){
  const existing = await ghGetFile(path);
  const url = `https://api.github.com/repos/${ghCfg.owner}/${ghCfg.repo}/contents/${path}`;
  const body = { message, content: base64Content, branch: ghCfg.branch };
  if(existing && existing.sha) body.sha = existing.sha;
  const res = await fetch(url, {
    method: 'PUT',
    headers: { ...ghHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if(!res.ok){
    const errTxt = await res.text().catch(()=>res.status);
    throw new Error('Error ' + res.status + ': ' + String(errTxt).slice(0,80));
  }
  return await res.json();
}

const PENDING_SYNC_KEY = 'gymtony_pending_sync_v1';
let hasPendingSync = localStorage.getItem(PENDING_SYNC_KEY) === '1';
function setPendingSync(flag){
  hasPendingSync = !!flag;
  try{
    if(hasPendingSync) localStorage.setItem(PENDING_SYNC_KEY, '1');
    else localStorage.removeItem(PENDING_SYNC_KEY);
  }catch(e){}
}

let pushDebounce = null;
function touchLocalAndSync(){
  localUpdatedAt = Date.now();
  localStorage.setItem(TS_KEY, String(localUpdatedAt));
  if(isGhConfigured(ghCfg) && ghCfg.auto){
    setPendingSync(true);
    setSyncStatus('pending', navigator.onLine ? 'Pendiente de subir' : 'Sin red · pendiente');
    clearTimeout(pushDebounce);
    if(navigator.onLine){
      pushDebounce = setTimeout(() => pushToGitHub(false), 4000);
    }
  } else if(isGhConfigured(ghCfg)){
    setSyncStatus('pending', 'Cambios locales sin subir');
  }
}

async function pushToGitHub(manual){
  if(!isGhConfigured(ghCfg)){
    if(manual) showToast('Configura tu repositorio y Token de GitHub primero');
    return;
  }
  if(!navigator.onLine){
    setPendingSync(true);
    setSyncStatus('pending', 'Sin red · pendiente');
    if(manual) showToast('Sin conexión. Se subirá al recuperar red.');
    return;
  }
  if(isSyncing){ clearTimeout(pushDebounce); pushDebounce = setTimeout(() => pushToGitHub(manual), 3000); return; }
  isSyncing = true;
  setSyncStatus('syncing', 'Subiendo...');
  try{
    for(const ex of exercises){
      if(ex.dirtyMedia && ex.customMedia){
        const dataUrl = await getCustomMedia(ex.id);
        if(dataUrl && dataUrl.includes('base64,')){
          const mimeMatch = dataUrl.match(/^data:(?:image|video)\/([a-zA-Z0-9+.-]+);base64,/);
          let ext = mimeMatch ? mimeMatch[1].toLowerCase() : 'gif';
          ext = ({jpeg:'jpg','svg+xml':'svg',quicktime:'mp4','x-m4v':'mp4'})[ext] || ext;
          ext = ext.replace(/[^a-z0-9]/g,'') || 'gif';
          const rawB64 = dataUrl.split('base64,')[1];
          const fname = `custom_${ex.id}.${ext}`;
          await ghPutFile('ejercicios/' + fname, rawB64, 'GymTony media: ' + ex.name);
          ex.file = fname;
          ex.dirtyMedia = false;
          saveExercises();
        }
      }
    }
    if(!localUpdatedAt){
      localUpdatedAt = Date.now();
      localStorage.setItem(TS_KEY, String(localUpdatedAt));
    }
    syncCardioLogsCache();
    const payload = { version: APP_VERSION, updatedAt: localUpdatedAt, logs, exercises, cfg, groupRoutines, cardioLogs, mediaPrefs };
    await ghPutFile('gymtony_data.json', utf8ToBase64(JSON.stringify(payload)), 'GymTony sync ' + todayStr());
    setPendingSync(false);
    setSyncStatus('ok', 'Sincronizado');
    if(manual) showToast('Subido a GitHub ✓');
  }catch(err){
    console.error(err);
    setPendingSync(true);
    setSyncStatus('err', 'Error sync (reintentará)');
    if(manual) showToast('Error al subir: ' + err.message);
  }finally{
    isSyncing = false;
  }
}

async function pullFromGitHub(manual){
  if(!isGhConfigured(ghCfg)){
    if(manual) showToast('Configura tu repositorio y Token de GitHub primero');
    return;
  }
  if(isSyncing) return;
  isSyncing = true;
  setSyncStatus('syncing', 'Bajando...');
  try{
    const file = await ghGetFile('gymtony_data.json');
    if(!file || (!file.content && !file.sha)){
      setSyncStatus('ok', 'Sin datos nube');
      if(manual) showToast('No hay archivo en GitHub aún. Pulsa Subir primero.');
      return;
    }
    let b64 = file.content;
    if(!b64 && file.sha){
      const br = await fetch(`https://api.github.com/repos/${ghCfg.owner}/${ghCfg.repo}/git/blobs/${file.sha}`, { headers: ghHeaders(), cache: 'no-store' });
      if(!br.ok) throw new Error('HTTP ' + br.status);
      b64 = (await br.json()).content;
    }
    const remote = JSON.parse(base64ToUtf8(b64));
    const remoteTs = remote.updatedAt || 0;
    if(manual || remoteTs > localUpdatedAt){
      if(remote.logs && typeof remote.logs === 'object'){ logs = remote.logs; localStorage.setItem(DB_KEY, JSON.stringify(logs)); }
      { const ex2 = sanitizeExercises(remote.exercises); if(ex2){ exercises = ex2; saveExercises(); } }
      if(remote.cfg && Number.isFinite(+remote.cfg.rest)){ cfg = { ...remote.cfg, rest: Number(remote.cfg.rest) }; localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); }
      if(remote.groupRoutines && remote.groupRoutines.groups){ groupRoutines = remote.groupRoutines; localStorage.setItem(PLAN_KEY, JSON.stringify(groupRoutines)); renderTodayPlanCard(); }
      if(Array.isArray(remote.cardioLogs)){ cardioLogs = remote.cardioLogs; localStorage.setItem(CARDIO_KEY, JSON.stringify(cardioLogs)); }
      if(remote.mediaPrefs && typeof remote.mediaPrefs === 'object'){ mediaPrefs = remote.mediaPrefs; localStorage.setItem(MEDIA_PREFS_KEY, JSON.stringify(mediaPrefs)); }
      localUpdatedAt = remoteTs || Date.now();
      localStorage.setItem(TS_KEY, String(localUpdatedAt));
      syncRestUI();
      updateBadges();
      renderHomeOnboarding();
      if(!document.getElementById('view-list').classList.contains('hidden')) renderExList();
      if(!document.getElementById('view-progress').classList.contains('hidden')) renderGlobalProgress();
      setSyncStatus('ok', 'Sincronizado');
      showToast('Datos descargados de GitHub ✓');
    } else if(localUpdatedAt > remoteTs && ghCfg.auto){
      isSyncing = false;
      await pushToGitHub(false);
      return;
    } else {
      setSyncStatus('ok', 'Al día');
    }
  }catch(err){
    console.error(err);
    setSyncStatus('err', 'Error sync');
    if(manual) showToast('Error al bajar: ' + err.message);
  }finally{
    isSyncing = false;
  }
}

async function autoSyncOnBoot(){
  if(!isGhConfigured(ghCfg) || !ghCfg.auto) return;
  await pullFromGitHub(false);
}

function manualQuickSync(){
  if(!isGhConfigured(ghCfg)) return switchTab('settings');
  requestManualPull();
}

const UPDATE_COOLDOWN_MS = 5 * 60 * 1000;
let availableUpdate = null;
let autoUpdateAttemptedCode = -1;
let lastUpdateCheckAtMs = 0;
let isCheckingUpdate = false;
let isApplyingUpdate = false;
let updateBannerDismissed = false;

function isBusyTraining(){
  if(timerInt) return true;
  const modals = ['ex-modal', 'plan-modal', 'confirm-modal', 'fs-media-modal', 'value-dial-modal'];
  return modals.some(id => {
    const el = document.getElementById(id);
    return el && !el.classList.contains('hidden');
  });
}

function setUpdateStatusUI(text, tone, show = true){
  const el = document.getElementById('update-status-text');
  if(!el) return;
  el.classList.remove('is-ok', 'is-info', 'is-warn', 'is-err', 'hidden');
  if(!show || !text){
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  if(tone) el.classList.add('is-' + tone);
  el.textContent = text;
}

function setUpdateBannerUI(text, { show = true, isInfo = false, showAction = true, actionLabel = 'Actualizar', actionDisabled = false } = {}){
  const banner = document.getElementById('auto-update-banner');
  const txtEl = document.getElementById('auto-update-banner-text');
  const btnEl = document.getElementById('auto-update-banner-btn');
  if(!banner || !txtEl || !btnEl) return;
  if(!show || (updateBannerDismissed && !isApplyingUpdate)){
    banner.classList.add('hidden');
    return;
  }
  banner.classList.remove('hidden', 'is-info');
  if(isInfo) banner.classList.add('is-info');
  txtEl.textContent = text || '';
  btnEl.textContent = actionLabel;
  btnEl.disabled = !!actionDisabled;
  btnEl.classList.toggle('hidden', !showAction);
}

function resetCheckUpdateButton(){
  const btn = document.getElementById('btn-check-update');
  if(!btn) return;
  btn.textContent = 'Buscar actualización';
  btn.classList.remove('is-ready');
  btn.disabled = false;
}

function dismissUpdateBanner(){
  updateBannerDismissed = true;
  const banner = document.getElementById('auto-update-banner');
  if(banner) banner.classList.add('hidden');
}

function applyPendingUpdateFromBanner(){
  if(availableUpdate && !isApplyingUpdate){
    applyAppUpdate(availableUpdate);
  }
}

function handleCheckUpdateClick(){
  if(isCheckingUpdate || isApplyingUpdate) return;
  if(availableUpdate){
    applyAppUpdate(availableUpdate);
  } else {
    checkForAppUpdate({ silent: false, autoInstall: true });
  }
}

function parseVersionNumber(verStr){
  const parts = String(verStr || '').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  return (parts[0] || 0) * 10000 + (parts[1] || 0) * 100 + (parts[2] || 0);
}

async function checkForAppUpdate({ silent = false, autoInstall = true } = {}){
  if(isCheckingUpdate || isApplyingUpdate) return;
  isCheckingUpdate = true;
  lastUpdateCheckAtMs = Date.now();
  const btn = document.getElementById('btn-check-update');

  if(!silent){
    if(btn) btn.disabled = true;
    setUpdateStatusUI('Comprobando si hay una versión nueva...', '', true);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7000);

  try{
    const res = await fetch('./version.json?t=' + Date.now(), {
      cache: 'no-store',
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if(!res.ok){
      const msg = res.status === 404
        ? 'Aún no hay información de versión publicada.'
        : `No se pudo comprobar actualizaciones (HTTP ${res.status}).`;
      if(!silent) setUpdateStatusUI(msg, 'warn', true);
      resetCheckUpdateButton();
      return;
    }

    const data = await res.json();
    const remoteCode = Number(data.versionCode || 0);
    const remoteName = String(data.versionName || '').trim().replace(/^v/i, '');
    const notes = String(data.notes || '').trim();
    const isNewer = (remoteCode > 0 && remoteCode > APP_VERSION_CODE) ||
      (remoteName && parseVersionNumber(remoteName) > parseVersionNumber(APP_VERSION));

    if(isNewer){
      const labelVer = remoteName || ('build ' + remoteCode);
      availableUpdate = { versionCode: remoteCode || parseVersionNumber(remoteName), versionName: labelVer, notes };
      updateBannerDismissed = false;

      const notesSuffix = notes ? ` · ${notes}` : '';
      setUpdateStatusUI(`✨ Nueva versión v${labelVer} disponible.${notesSuffix}`, 'ok', true);
      if(btn){
        btn.textContent = `Actualizar a v${labelVer}`;
        btn.classList.add('is-ready');
        btn.disabled = false;
      }
      setUpdateBannerUI(`✨ Nueva versión v${labelVer} disponible.${notesSuffix}`, {
        show: true,
        isInfo: false,
        showAction: true,
        actionLabel: `Actualizar`
      });

      const vb = document.getElementById('app-version-badge');
      if(vb) vb.textContent = `${APP_VERSION} · Nueva v${labelVer}`;

      if(autoInstall && autoUpdateAttemptedCode !== availableUpdate.versionCode && !isBusyTraining()){
        autoUpdateAttemptedCode = availableUpdate.versionCode;
        isCheckingUpdate = false;
        await applyAppUpdate(availableUpdate);
        return;
      }
    } else {
      availableUpdate = null;
      const vb = document.getElementById('app-version-badge');
      if(vb) vb.textContent = `${APP_VERSION} · Al día ✓`;
      resetCheckUpdateButton();
      setUpdateBannerUI('', { show: false });
      if(silent){
        setUpdateStatusUI('', '', false);
      } else {
        setUpdateStatusUI(`✅ Tienes la última versión (${APP_VERSION}, build ${APP_VERSION_CODE}).`, 'ok', true);
      }
    }
  }catch(e){
    clearTimeout(timeoutId);
    if(!silent){
      setUpdateStatusUI('Sin conexión o error comprobando versión.', 'warn', true);
    }
    resetCheckUpdateButton();
  }finally{
    isCheckingUpdate = false;
    if(btn && !isApplyingUpdate) btn.disabled = false;
  }
}

async function applyAppUpdate(info){
  if(isApplyingUpdate) return;
  isApplyingUpdate = true;
  updateBannerDismissed = false;
  const verLabel = info && info.versionName ? `v${info.versionName}` : 'nueva versión';
  const btn = document.getElementById('btn-check-update');
  if(btn) btn.disabled = true;

  const coreAssets = ['./index.html', './styles.css', './app.js', './manifest.json', './videos_catalog.json'];
  try{
    for(let i = 0; i < coreAssets.length; i++){
      const pct = Math.round((i / coreAssets.length) * 100);
      const msg = `⬇️ Actualización automática: descargando ${verLabel}... ${pct}%`;
      setUpdateStatusUI(msg, 'info', true);
      setUpdateBannerUI(msg, { show: true, isInfo: true, showAction: false });
      await fetch(coreAssets[i] + '?upd=' + Date.now(), { cache: 'no-store' }).catch(() => {});
    }

    setUpdateStatusUI(`⬇️ Actualización automática: aplicando ${verLabel}... 100%`, 'info', true);
    setUpdateBannerUI(`⬇️ Actualizando a ${verLabel}...`, { show: true, isInfo: true, showAction: false });

    if('serviceWorker' in navigator){
      const regs = await navigator.serviceWorker.getRegistrations();
      for(const r of regs){
        await r.update().catch(() => {});
        await r.unregister().catch(() => {});
      }
    }
    if('caches' in window){
      const keys = await caches.keys();
      for(const k of keys){
        if(!k.startsWith('gymtony-media')) await caches.delete(k);
      }
    }

    setUpdateStatusUI(`✅ ${verLabel} lista. Reiniciando app...`, 'ok', true);
    window.location.replace(window.location.pathname + '?v=' + Date.now());
  }catch(e){
    isApplyingUpdate = false;
    if(btn) btn.disabled = false;
    setUpdateStatusUI('No se pudo aplicar la actualización automática. Usa "Forzar actualización".', 'err', true);
    setUpdateBannerUI(`⚠️ Error actualizando a ${verLabel}. Pulsa para reintentar.`, {
      show: true,
      isInfo: false,
      showAction: true,
      actionLabel: 'Reintentar'
    });
  }
}

async function forceAppUpdate(){
  showToast('Actualizando...');
  try{
    if('serviceWorker' in navigator){
      const regs = await navigator.serviceWorker.getRegistrations();
      for(const r of regs) await r.unregister();
    }
    if('caches' in window){
      const keys = await caches.keys();
      for(const k of keys) await caches.delete(k);
    }
  }catch(e){}
  window.location.href = window.location.pathname + '?v=' + Date.now();
}

/* Cierre de modales con tecla Escape */
document.addEventListener('keydown', (e) => {
  if(e.key !== 'Escape') return;
  if(!document.getElementById('value-dial-modal')?.classList.contains('hidden')){
    if(dialState.manualOpen) closeDialManualInput(false);
    else closeValueDial();
  } else if(!document.getElementById('confirm-modal')?.classList.contains('hidden')){
    closeConfirmModal();
  } else if(!document.getElementById('fs-media-modal').classList.contains('hidden')){
    closeFullscreenMedia();
  } else if(!document.getElementById('ex-modal').classList.contains('hidden')){
    closeExModal();
  } else if(!document.getElementById('plan-modal').classList.contains('hidden')){
    closePlanModal();
  }
});

window.addEventListener('popstate', async (e) => {
  if(ignoreNextDetailPop){
    ignoreNextDetailPop = false;
    return;
  }
  const dialModal = document.getElementById('value-dial-modal');
  if(dialModal && !dialModal.classList.contains('hidden')){
    closeValueDial(true);
    return;
  }
  const st = e.state;
  if(!st || !st.gymView || st.gymView === 'home'){
    renderTabDirect('home');
    return;
  }
  if(['today','cardio','videos','progress','settings'].includes(st.gymView)){
    renderTabDirect(st.gymView);
  } else if(st.gymView === 'list'){
    if(st.sub) currentSub = st.sub;
    renderCategoryDirect(st.cat || currentCat, true);
  } else if(st.gymView === 'detail'){
    if(st.cat) currentCat = st.cat;
    if(st.sub) currentSub = st.sub;
    await openExercise(st.exId, true);
  } else if(st.gymView === 'modal'){
    await openExModal(st.exId, true);
  } else if(st.gymView === 'fsmedia'){
    openFullscreenMedia(true);
  } else if(st.gymView === 'planmodal'){
    openPlanModal(true);
  }
});

(async function boot(){
  const urlParams = new URLSearchParams(window.location.search);
  const startTab = urlParams.get('tab');
  if(urlParams.has('v') || urlParams.has('tab')){
    try{ history.replaceState({gymView: startTab || 'home'}, '', window.location.pathname); }catch(e){}
  }
  if(startTab && ['today','cardio','videos','progress','settings'].includes(startTab)){
    renderTabDirect(startTab);
  } else {
    pushOrReplaceHistory({gymView:'home'}, false);
  }
  document.getElementById('today-label').textContent = new Date().toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'}).toUpperCase();
  initValueDialControls();
  await initMediaDB();
  await hydrateMediaCache();
  timerBarVisible = false;
  stopTimer();
  syncRestUI();
  renderHomeOnboarding();
  updateBadges();
  renderTodayPlanCard();
  setSyncStatus('idle', isGhConfigured(ghCfg) ? (hasPendingSync ? 'Pendiente de subir' : 'Conectado') : 'Sin configurar');
  if(isGhConfigured(ghCfg) && ghCfg.auto){
    if(hasPendingSync && navigator.onLine) pushToGitHub(false);
    else autoSyncOnBoot();
  }
  const vb = document.getElementById('app-version-badge');
  if(vb) vb.textContent = APP_VERSION;
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js').then(reg => {
      reg.update().catch(()=>{});
    }).catch(()=>{});
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if(!isApplyingUpdate && !refreshing){ refreshing = true; window.location.reload(); }
    });
  }
  setTimeout(() => checkForAppUpdate({ silent: true, autoInstall: true }), 400);
  document.addEventListener('visibilitychange', () => {
    if(document.visibilityState === 'visible'){
      if(timerInt) acquireTimerWakeLock();
      if((Date.now() - lastUpdateCheckAtMs) >= UPDATE_COOLDOWN_MS){
        checkForAppUpdate({ silent: true, autoInstall: true });
      }
    }
  });
  window.addEventListener('online', () => {
    if(hasPendingSync && isGhConfigured(ghCfg) && ghCfg.auto){
      pushToGitHub(false);
    }
    if((Date.now() - lastUpdateCheckAtMs) >= UPDATE_COOLDOWN_MS){
      checkForAppUpdate({ silent: true, autoInstall: true });
    }
  });
})();
