import * as THREE from './three.module.min.js';

/* ============================================================
   S3DOO — المقر الافتراضي 3D
   بيانات فعلية محفوظة على الجهاز (localStorage) + بيانات تجريبية معلّمة
   ============================================================ */

const LS_KEY = 's3doo-office-v1';
const STATUS_ORDER = ['new', 'doing', 'review', 'done'];
const STATUS = {
  new: { label: 'جديدة', color: '#7ec8e3' },
  doing: { label: 'قيد التنفيذ', color: '#f4a261' },
  review: { label: 'بانتظار المراجعة', color: '#b08bbb' },
  done: { label: 'مكتملة', color: '#6bbf8a' }
};
const AVAIL = {
  available: { label: 'متاح', color: '#6bbf8a' },
  busy: { label: 'مشغول', color: '#f4a261' },
  away: { label: 'بعيد', color: '#9aa7b4' }
};
const KIND = { owner: 'المالك', member: 'عضو فريق', demo: 'شخصية عرض تجريبية' };

const todayISO = () => new Date().toISOString().slice(0, 10);
const shiftISO = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};
const uid = (p) => p + '-' + Math.random().toString(36).slice(2, 8);

function seed() {
  return {
    v: 1,
    company: {
      name: 'S3DOO Store',
      field: 'ملحقات موبايل (اسكرينات، جرابات، شواحن، كابلات) — بيع أونلاين وتوصيل لكل المحافظات، واستلام من كفر الدوار',
      language: 'العربية (RTL)',
      colors: 'لبني وموف — هوية S3DOO',
      goals: ['متابعة التسليم', 'تنظيم شغل الفريق', 'إدارة المبيعات']
    },
    settings: { showLeads: true, mode: '3d', modeChosen: false },
    roles: ['إدارة', 'تشغيل', 'إنتاج / تنفيذ', 'تسويق ومبيعات', 'خدمة عملاء'],
    departments: [
      { id: 'd-admin', name: 'الإدارة', color: '#b08bbb' },
      { id: 'd-ops', name: 'التشغيل والطلبات', color: '#7ec8e3' },
      { id: 'd-prod', name: 'المحتوى والتنفيذ', color: '#6cc4c9' },
      { id: 'd-sales', name: 'التسويق والمبيعات', color: '#f0b429' },
      { id: 'd-care', name: 'خدمة العملاء', color: '#6bbf8a' }
    ],
    people: [
      {
        id: 'p-owner', name: 'سعيد متولي', title: 'المالك', deptId: 'd-admin',
        roles: ['إدارة', 'تشغيل', 'تسويق ومبيعات'],
        responsibilities: ['قرارات الأسعار والعروض', 'مراجعة الشغل قبل ما ينزل', 'متابعة الخزنة والفلوس'],
        delivers: 'كل حاجة بترجع له قبل التنفيذ النهائي',
        kind: 'owner', isDemo: false, availability: 'available', lastUpdate: shiftISO(0)
      },
      {
        id: 'p-ops', name: 'مسؤول تشغيل', title: 'تشغيل وطلبات', deptId: 'd-ops',
        roles: ['تشغيل'],
        responsibilities: ['متابعة الأوردر من التأكيد للتسليم', 'طلب النواقص من الموردين', 'تجهيز أوردرات التسليم'],
        delivers: 'الأوردر المسلَّم + إشعار الشحن — للمالك',
        kind: 'demo', isDemo: true, availability: 'busy', lastUpdate: shiftISO(0)
      },
      {
        id: 'p-prod', name: 'منفّذ محتوى', title: 'محتوى وتنفيذ', deptId: 'd-prod',
        roles: ['إنتاج / تنفيذ'],
        responsibilities: ['تحديث صور المنتجات على الموقع', 'تجهيز فيديوهات المنتجات', 'مراجعة أوصاف المنتجات'],
        delivers: 'صور وفيديوهات جاهزة للنشر — للتسويق',
        kind: 'demo', isDemo: true, availability: 'available', lastUpdate: shiftISO(-1)
      },
      {
        id: 'p-sales', name: 'مسؤول تسويق', title: 'تسويق ومبيعات', deptId: 'd-sales',
        roles: ['تسويق ومبيعات'],
        responsibilities: ['بوستات الصفحة والعروض', 'متابعة العملاء المحتملين', 'قياس نتيجة الإعلانات'],
        delivers: 'بوست/عرض جاهز + تقرير نتيجة — للمالك',
        kind: 'demo', isDemo: true, availability: 'available', lastUpdate: shiftISO(-2)
      },
      {
        id: 'p-care', name: 'خدمة عملاء', title: 'خدمة عملاء', deptId: 'd-care',
        roles: ['خدمة عملاء'],
        responsibilities: ['رد على استفسارات واتساب وماسنجر', 'تسجيل طلبات الحالات والنواقص', 'تأكيد الأوردر مع العميل'],
        delivers: 'ملخص الاستفسارات اليومية — للتشغيل',
        kind: 'demo', isDemo: true, availability: 'away', lastUpdate: shiftISO(-1)
      }
    ],
    tasks: [
      {
        id: 't-1', title: 'متابعة أوردرات النهاردة وتأكيدها', project: 'التشغيل اليومي',
        deptId: 'd-ops', ownerId: 'p-ops', due: shiftISO(0), status: 'doing',
        output: 'كل أوردر مؤكد على واتساب ومحدد له طريقة التسليم', isDemo: true,
        history: [{ at: new Date().toISOString(), type: 'create', by: 'p-owner', note: 'المهمة اتفتحت من المالك' }]
      },
      {
        id: 't-2', title: 'تسليم أوردر كفر الدوار (استلام من المحل)', project: 'التشغيل اليومي',
        deptId: 'd-ops', ownerId: 'p-ops', due: shiftISO(-1), status: 'doing',
        output: 'الأوردر متسلّم ومحدّث على الداشبورد', isDemo: true,
        history: [{ at: new Date().toISOString(), type: 'create', by: 'p-owner', note: 'متأخر — محتاج متابعة' }]
      },
      {
        id: 't-3', title: 'تحديث صور المنتجات الناقصة على الموقع', project: 'الموقع',
        deptId: 'd-prod', ownerId: 'p-prod', due: shiftISO(0), status: 'review',
        output: 'صور نضيفة على خلفية بيضا لكل منتج ناقص', isDemo: true,
        history: [
          { at: new Date().toISOString(), type: 'create', by: 'p-owner', note: '' },
          { at: new Date().toISOString(), type: 'handoff', by: 'p-prod', from: 'doing', to: 'review', note: 'خلصت 40 منتج من أصل 57، الباقي محتاج صور من المورد', nextOwnerId: 'p-owner' }
        ]
      },
      {
        id: 't-4', title: 'بوست عرض نهاية الأسبوع', project: 'التسويق',
        deptId: 'd-sales', ownerId: 'p-sales', due: shiftISO(2), status: 'new',
        output: 'بوست جاهز بالعرض والسعر والتوصيل', isDemo: true,
        history: [{ at: new Date().toISOString(), type: 'create', by: 'p-owner', note: '' }]
      },
      {
        id: 't-5', title: 'رد على استفسارات واتساب الحالات', project: 'خدمة العملاء',
        deptId: 'd-care', ownerId: 'p-care', due: shiftISO(0), status: 'doing',
        output: 'كل استفسار متجاوب عليه ومتسجل', isDemo: true,
        history: [{ at: new Date().toISOString(), type: 'create', by: 'p-owner', note: '' }]
      },
      {
        id: 't-6', title: 'طلب النواقص من مورد الجرابات', project: 'المخزون',
        deptId: 'd-ops', ownerId: 'p-owner', due: shiftISO(1), status: 'new',
        output: 'رسالة للمورد فيها صورة المنتج والكمية بس (من غير أسعار)', isDemo: true,
        history: [{ at: new Date().toISOString(), type: 'create', by: 'p-owner', note: '' }]
      }
    ],
    leads: [
      {
        id: 'l-1', name: 'محل موبايلات — عرض جملة', stage: 'تم التواصل', lastContact: shiftISO(-2),
        nextAction: 'متابعة السعر والكمية', nextAt: shiftISO(1), note: 'مهتم بجرابات واسكرينات بكميات', isDemo: true
      },
      {
        id: 'l-2', name: 'طلب جملة من سكن الطلبة', stage: 'مهتم', lastContact: shiftISO(-1),
        nextAction: 'تأكيد الكمية والتسليم', nextAt: shiftISO(0), note: 'عايز 20 اسكرينة دفعة واحدة', isDemo: true
      }
    ]
  };
}

let state = load();
let dirtySavedAt = null;

function load() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.people) return seed();
    parsed.settings = parsed.settings || { showLeads: true, mode: '3d' };
    parsed.leads = parsed.leads || [];
    return parsed;
  } catch (e) {
    return seed();
  }
}

function save() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
    dirtySavedAt = new Date();
    paintSaveState();
    return true;
  } catch (e) {
    paintSaveState('تعذّر الحفظ على المتصفح');
    return false;
  }
}

function paintSaveState(override) {
  const el = document.getElementById('save-state');
  if (!el) return;
  if (override) { el.textContent = override; el.classList.add('warn'); return; }
  el.classList.remove('warn');
  const t = dirtySavedAt ? dirtySavedAt.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '';
  el.textContent = t ? `محفوظ على الجهاز · ${t}` : 'محفوظ على الجهاز';
}

/* ---------- helpers ---------- */
const byId = (arr, id) => arr.find((x) => x.id === id);
const person = (id) => byId(state.people, id);
const dept = (id) => byId(state.departments, id);
const personName = (id) => (person(id) ? person(id).name : '—');
const deptName = (id) => (dept(id) ? dept(id).name : '—');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
};
const daysDiff = (iso) => {
  if (!iso) return null;
  const a = new Date(iso + 'T00:00:00');
  const b = new Date(todayISO() + 'T00:00:00');
  return Math.round((a - b) / 86400000);
};
const isOverdue = (t) => t.status !== 'done' && t.due && daysDiff(t.due) < 0;
const isToday = (t) => t.due === todayISO() && t.status !== 'done';
const tasksOf = (pid) => state.tasks.filter((t) => t.ownerId === pid && t.status !== 'done');
const demoCount = () =>
  state.people.filter((p) => p.isDemo).length + state.tasks.filter((t) => t.isDemo).length + state.leads.filter((l) => l.isDemo).length;

function toast(msg, kind) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast' + (kind ? ' ' + kind : '');
  el.hidden = false;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.hidden = true; }, 2600);
}

/* ============================================================
   3D scene
   ============================================================ */
const canvas = document.getElementById('scene');
let renderer, scene, camera, raycaster;
const clickables = [];
let avatarsRoot = null;
let boardMesh = null;
let boardCtx = null;

const cam = {
  target: new THREE.Vector3(0, 1, 0),
  wantTarget: new THREE.Vector3(0, 1, 0),
  az: 0.35, wantAz: 0.35,
  pol: 0.72, wantPol: 0.72,
  dist: 24, wantDist: 24
};

const DESK_POS = {
  'd-admin': [-9.5, -6],
  'd-ops': [-4.75, -6],
  'd-prod': [0, -6],
  'd-sales': [4.75, -6],
  'd-care': [9.5, -6]
};

function init3D() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  scene = new THREE.Scene();
  scene.background = new THREE.Color('#dfe9f4');
  scene.fog = new THREE.Fog('#dfe9f4', 40, 70);

  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9fb4c7, 1.15));
  const dir = new THREE.DirectionalLight(0xffffff, 1.15);
  dir.position.set(12, 20, 10);
  scene.add(dir);
  const fill = new THREE.DirectionalLight(0xffffff, 0.35);
  fill.position.set(-14, 12, -8);
  scene.add(fill);

  if (window.innerWidth < 820) {
    cam.dist = cam.wantDist = 40;
    cam.pol = cam.wantPol = 0.52;
    cam.target.set(0, 0.6, -3);
    cam.wantTarget.set(0, 0.6, -3);
  }
  raycaster = new THREE.Raycaster();
  buildRoom();
  rebuildAvatars();
  bindPointer();
  window.addEventListener('resize', onResize);
  animate();
}

const mat = (color, extra) => new THREE.MeshLambertMaterial(Object.assign({ color }, extra || {}));

function addClickable(mesh, kind, id) {
  mesh.userData = { kind, id };
  clickables.push(mesh);
  return mesh;
}

function buildRoom() {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(28, 20), mat('#e9eff7'));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const grid = new THREE.GridHelper(28, 28, '#c9d8e6', '#dbe6f0');
  grid.position.y = 0.012;
  scene.add(grid);

  const wallMat = mat('#f4f8fc');
  const back = new THREE.Mesh(new THREE.BoxGeometry(28, 4.2, 0.3), wallMat);
  back.position.set(0, 2.1, -9.2);
  scene.add(back);
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 20), wallMat);
  left.position.set(-13.2, 2.1, 0);
  scene.add(left);
  const right = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 20), wallMat);
  right.position.set(13.2, 2.1, 0);
  scene.add(right);

  // skirting stripe in brand colors
  ['#7ec8e3', '#b08bbb', '#f0b429'].forEach((c, i) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(28, 0.12, 0.06), mat(c));
    s.position.set(0, 0.25 + i * 0.14, -9.04);
    scene.add(s);
  });

  // reception
  const rec = new THREE.Mesh(new THREE.BoxGeometry(6, 1.15, 1.7), mat('#cddff0'));
  rec.position.set(0, 0.58, 5.6);
  addClickable(rec, 'reception', 'reception');
  scene.add(rec);
  const recTop = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.12, 1.9), mat('#7ec8e3'));
  recTop.position.set(0, 1.2, 5.6);
  scene.add(recTop);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.1, 0.12), mat('#b08bbb'));
  sign.position.set(0, 2.7, 5.9);
  scene.add(sign);

  // doormat
  const mat0 = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.8), mat('#c9d8e6'));
  mat0.rotation.x = -Math.PI / 2;
  mat0.position.set(0, 0.02, 8.4);
  scene.add(mat0);

  // department zones + desks
  state.departments.forEach((d) => {
    const pos = DESK_POS[d.id] || [0, -6];
    const zone = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.6), new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: 0.13 }));
    zone.rotation.x = -Math.PI / 2;
    zone.position.set(pos[0], 0.02, pos[1] + 0.4);
    scene.add(zone);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.78, 1.5), mat('#f3f7fb'));
    desk.position.set(pos[0], 0.39, pos[1]);
    addClickable(desk, 'dept', d.id);
    scene.add(desk);

    const top = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.1, 1.7), mat(d.color));
    top.position.set(pos[0], 0.83, pos[1]);
    scene.add(top);

    const screen = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 0.08), mat('#2b3a4a'));
    screen.position.set(pos[0], 1.3, pos[1] - 0.25);
    scene.add(screen);

    const plate = makeLabelSprite(d.name, d.color);
    plate.position.set(pos[0], 2.35, pos[1] - 0.6);
    plate.scale.set(2.6, 0.65, 1);
    scene.add(plate);
  });

  // meeting room
  const mPos = [7.6, 0.6];
  const table = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 3), mat('#c9b9a4'));
  table.position.set(mPos[0], 0.78, mPos[1]);
  addClickable(table, 'meeting', 'meeting');
  scene.add(table);
  [[-2.2, -1.1], [2.2, -1.1], [-2.2, 1.1], [2.2, 1.1]].forEach(([dx, dz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.78, 0.16), mat('#8f8577'));
    leg.position.set(mPos[0] + dx, 0.39, mPos[1] + dz);
    scene.add(leg);
  });
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3, 6.4), new THREE.MeshLambertMaterial({ color: '#9ec7dd', transparent: true, opacity: 0.35 }));
  glass.position.set(mPos[0] - 2.9, 1.5, mPos[1]);
  scene.add(glass);
  const mLabel = makeLabelSprite('غرفة الاجتماعات', '#b08bbb');
  mLabel.position.set(mPos[0], 2.6, mPos[1] - 1.4);
  mLabel.scale.set(3.4, 0.8, 1);
  scene.add(mLabel);

  // task board on the left wall
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 720; boardCanvas.height = 400;
  boardCtx = boardCanvas.getContext('2d');
  const tex = new THREE.CanvasTexture(boardCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.5), new THREE.MeshBasicMaterial({ map: tex }));
  boardMesh.position.set(-12.95, 2.1, 1.2);
  boardMesh.rotation.y = Math.PI / 2;
  addClickable(boardMesh, 'board', 'board');
  scene.add(boardMesh);
  boardMesh.userData.tex = tex;
  paintBoardTexture();

  // plants
  [[-12, 6], [12, 6], [-12, -8], [12, -8]].forEach(([x, z]) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 10), mat('#cfd8e3'));
    pot.position.set(x, 0.3, z);
    scene.add(pot);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), mat('#8fc9a8'));
    leaf.position.set(x, 1.05, z);
    leaf.scale.set(1, 0.9, 1);
    scene.add(leaf);
  });
}

function makeLabelSprite(text, color) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.direction = 'rtl';
  g.fillStyle = 'rgba(255,255,255,0.94)';
  roundRect(g, 6, 26, 500, 76, 26); g.fill();
  g.fillStyle = color;
  roundRect(g, 6, 26, 14, 76, 7); g.fill();
  g.fillStyle = '#22303f';
  g.font = 'bold 46px "Segoe UI", Tahoma, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 260, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
  return sp;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function paintBoardTexture() {
  if (!boardCtx) return;
  const g = boardCtx;
  const W = 720, H = 400;
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#22303f';
  roundRect(g, 0, 0, W, H, 26); g.fill();
  g.direction = 'rtl';
  g.fillStyle = '#ffffff';
  g.font = 'bold 34px "Segoe UI", Tahoma, sans-serif';
  g.textAlign = 'right';
  g.fillText('لوحة المهام', W - 28, 52);
  const late = state.tasks.filter(isOverdue).length;
  g.fillStyle = late ? '#e2725b' : '#6bbf8a';
  g.font = 'bold 24px "Segoe UI", Tahoma, sans-serif';
  g.fillText(late ? `متأخر: ${late}` : 'مفيش متأخر', W - 28, 88);

  const colW = (W - 56 - 36) / 4;
  STATUS_ORDER.forEach((st, i) => {
    const x = W - 28 - colW - i * (colW + 12);
    g.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(g, x, 110, colW, 250, 16); g.fill();
    g.fillStyle = STATUS[st].color;
    roundRect(g, x + colW - 46, 122, 34, 34, 10); g.fill();
    g.fillStyle = '#22303f';
    g.font = 'bold 20px "Segoe UI", Tahoma, sans-serif';
    g.textAlign = 'center';
    g.fillText(String(state.tasks.filter((t) => t.status === st).length), x + colW - 29, 146);
    g.fillStyle = '#dce8f2';
    g.font = 'bold 18px "Segoe UI", Tahoma, sans-serif';
    g.textAlign = 'right';
    g.fillText(STATUS[st].label, x + colW - 56, 146);
    const items = state.tasks.filter((t) => t.status === st).slice(0, 4);
    items.forEach((t, k) => {
      const y = 186 + k * 44;
      g.fillStyle = 'rgba(255,255,255,0.12)';
      roundRect(g, x + 8, y, colW - 16, 34, 8); g.fill();
      g.fillStyle = isOverdue(t) ? '#f0a08f' : '#eef4fa';
      g.font = '16px "Segoe UI", Tahoma, sans-serif';
      g.textAlign = 'right';
      const label = t.title.length > 22 ? t.title.slice(0, 21) + '…' : t.title;
      g.fillText(label, x + colW - 16, y + 23);
    });
    if (state.tasks.filter((t) => t.status === st).length > 4) {
      g.fillStyle = '#9fb4c7';
      g.font = '15px "Segoe UI", Tahoma, sans-serif';
      g.fillText('…', x + colW - 16, 186 + 4 * 44 + 10);
    }
  });
  if (boardMesh && boardMesh.userData.tex) boardMesh.userData.tex.needsUpdate = true;
}

function rebuildAvatars() {
  if (avatarsRoot) {
    scene.remove(avatarsRoot);
    avatarsRoot.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        if (o.material.map) o.material.map.dispose();
        o.material.dispose();
      }
    });
  }
  avatarsRoot = new THREE.Group();
  const byDept = {};
  state.people.forEach((p) => { (byDept[p.deptId] = byDept[p.deptId] || []).push(p); });

  Object.keys(byDept).forEach((deptId) => {
    const list = byDept[deptId];
    const pos = DESK_POS[deptId] || [0, -6];
    const color = dept(deptId) ? dept(deptId).color : '#7ec8e3';
    list.forEach((p, i) => {
      const x = pos[0] + (i - (list.length - 1) / 2) * 1.35;
      const z = pos[1] + 2.5;
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.6, 24), new THREE.MeshBasicMaterial({ color: AVAIL[p.availability || 'available'].color, transparent: true, opacity: 0.85 }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.03;
      g.add(ring);

      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.52, 4, 10), mat(color));
      body.position.y = 0.92;
      addClickable(body, 'person', p.id);
      g.add(body);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), mat('#f0c9a8'));
      head.position.y = 1.56;
      addClickable(head, 'person', p.id);
      g.add(head);

      const name = makeLabelSprite(p.name + (p.isDemo ? ' · تجريبي' : ''), color);
      name.position.y = 2.12;
      name.scale.set(2.3, 0.58, 1);
      g.add(name);

      avatarsRoot.add(g);
    });
  });
  scene.add(avatarsRoot);
}

/* ---------- camera + input ---------- */
function applyCamera() {
  const p = new THREE.Vector3().setFromSphericalCoords(cam.dist, Math.PI / 2 - cam.pol, cam.az);
  camera.position.copy(cam.target).add(p);
  camera.lookAt(cam.target);
}

function onResize() {
  if (!renderer) return;
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

const PRESETS = {
  reception: { target: [0, 1.2, 5], dist: 15, az: 0.25, pol: 0.62 },
  desks: { target: [0, 1, -5], dist: 24, az: 0.3, pol: 0.7 },
  meeting: { target: [7.4, 1, 0.8], dist: 14, az: -0.15, pol: 0.65 },
  board: { target: [-11, 1.8, 1.2], dist: 13, az: 1.15, pol: 0.55 }
};

function gotoPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  cam.wantTarget.set(p.target[0], p.target[1], p.target[2]);
  cam.wantDist = p.dist; cam.wantAz = p.az; cam.wantPol = p.pol;
}

function focusPerson(id) {
  const p = person(id);
  if (!p) return;
  const pos = DESK_POS[p.deptId] || [0, -6];
  const list = state.people.filter((x) => x.deptId === p.deptId);
  const i = list.findIndex((x) => x.id === id);
  const x = pos[0] + (i - (list.length - 1) / 2) * 1.35;
  cam.wantTarget.set(x, 1.2, pos[1] + 2.5);
  cam.wantDist = 10; cam.wantAz = 0.2; cam.wantPol = 0.62;
}

const pointers = new Map();
let downInfo = null;
let pinchStart = 0;

function bindPointer() {
  canvas.addEventListener('pointerdown', (e) => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) downInfo = { x: e.clientX, y: e.clientY, t: Date.now(), moved: 0 };
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchStart) cam.wantDist = clamp(cam.wantDist - (d - pinchStart) * 0.05, 8, 60);
      pinchStart = d;
      return;
    }
    if (downInfo) downInfo.moved += Math.abs(dx) + Math.abs(dy);
    cam.wantAz -= dx * 0.006;
    cam.wantPol = clamp(cam.wantPol + dy * 0.004, 0.15, 1.15);
  });

  canvas.addEventListener('pointerup', (e) => {
    const wasClick = downInfo && downInfo.moved < 9 && Date.now() - downInfo.t < 600;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchStart = 0;
    if (wasClick) pick(e.clientX, e.clientY);
    if (pointers.size === 0) downInfo = null;
  });
  canvas.addEventListener('pointercancel', (e) => { pointers.delete(e.pointerId); downInfo = null; });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    cam.wantDist = clamp(cam.wantDist + e.deltaY * 0.02, 8, 60);
  }, { passive: false });
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function pick(cx, cy) {
  if (state.settings.mode === '2d') return;
  const rect = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(clickables, false);
  if (!hits.length) return;
  const { kind, id } = hits[0].object.userData;
  if (kind === 'person') { focusPerson(id); openPerson(id); }
  else if (kind === 'dept') openDept(id);
  else if (kind === 'board') openView('board');
  else if (kind === 'meeting') openView('meeting');
  else if (kind === 'reception') openView('team');
}

function animate() {
  requestAnimationFrame(animate);
  if (state.settings.mode === '2d') return;
  cam.target.lerp(cam.wantTarget, 0.12);
  cam.dist += (cam.wantDist - cam.dist) * 0.12;
  cam.az += (cam.wantAz - cam.az) * 0.12;
  cam.pol += (cam.wantPol - cam.pol) * 0.12;
  applyCamera();
  renderer.render(scene, camera);
}

/* ============================================================
   Drawer / cards
   ============================================================ */
const $ = (sel) => document.querySelector(sel);
const drawerEl = () => document.getElementById('drawer');

function openDrawer(title, html) {
  const d = drawerEl();
  d.innerHTML = `<div class="drawer-head"><h2>${title}</h2><button type="button" class="icon-btn" data-action="close-drawer" aria-label="إغلاق">✕</button></div><div class="drawer-body">${html}</div>`;
  d.hidden = false;
  document.body.classList.add('drawer-open');
}

function closeDrawer() {
  drawerEl().hidden = true;
  document.body.classList.remove('drawer-open');
}

function badge(text, color) {
  return `<span class="tag" style="--c:${color}">${esc(text)}</span>`;
}

function statusTag(st) {
  return badge(STATUS[st].label, STATUS[st].color);
}

function dueTag(t) {
  if (!t.due) return `<span class="muted">من غير موعد</span>`;
  const d = daysDiff(t.due);
  const cls = isOverdue(t) ? 'over' : d === 0 ? 'today' : '';
  const label = d === 0 ? 'النهاردة' : d === 1 ? 'بكرة' : d === -1 ? 'فات يوم' : d < 0 ? `فات ${Math.abs(d)} يوم` : `بعد ${d} يوم`;
  return `<span class="due ${cls}">${fmtDate(t.due)} · ${label}</span>`;
}

function openPerson(id) {
  const p = person(id);
  if (!p) return;
  const tasks = state.tasks.filter((t) => t.ownerId === id);
  const open = tasks.filter((t) => t.status !== 'done');
  const done = tasks.filter((t) => t.status === 'done');
  const kindLabel = p.kind === 'owner' ? 'المالك' : p.kind === 'demo' ? 'شخصية عرض تجريبية' : 'عضو فريق';
  const html = `
    <div class="person-head">
      <div class="avatar" style="--c:${dept(p.deptId) ? dept(p.deptId).color : '#7ec8e3'}">${esc(p.name.slice(0, 1))}</div>
      <div>
        <div class="person-name">${esc(p.name)}</div>
        <div class="muted">${esc(p.title || '')} · ${esc(deptName(p.deptId))}</div>
        <div class="tags">${badge(kindLabel, p.kind === 'owner' ? '#b08bbb' : p.kind === 'demo' ? '#9aa7b4' : '#7ec8e3')}
        ${(p.roles || []).map((r) => badge(r, '#cfe1ef')).join('')}</div>
      </div>
    </div>

    <div class="block">
      <div class="block-label">حالة التوفر <span class="muted small">(بتتظبط يدوي — مفيش مصدر تلقائي)</span></div>
      <div class="seg">
        ${Object.keys(AVAIL).map((k) => `<button type="button" class="seg-btn ${p.availability === k ? 'on' : ''}" data-action="person-avail" data-id="${p.id}" data-avail="${k}">${AVAIL[k].label}</button>`).join('')}
      </div>
    </div>

    <div class="block">
      <div class="block-label">المسؤوليات</div>
      <ul class="plain">${(p.responsibilities || []).map((r) => `<li>${esc(r)}</li>`).join('') || '<li class="muted">مفيش مسؤوليات مكتوبة</li>'}</ul>
    </div>

    <div class="block">
      <div class="block-label">بيسلّم إيه ولمين</div>
      <p class="body-text">${esc(p.delivers || '—')}</p>
    </div>

    <div class="block">
      <div class="block-label">مهامه الحالية (${open.length})</div>
      ${open.length ? open.map((t) => `
        <button type="button" class="mini-task" data-action="open-task" data-id="${t.id}">
          <span class="mini-title">${esc(t.title)}</span>
          <span class="mini-meta">${statusTag(t.status)} ${dueTag(t)}</span>
        </button>`).join('') : '<p class="muted">مفيش مهام مفتوحة</p>'}
      ${done.length ? `<p class="muted small">خلّص ${done.length} مهمة قبل كده</p>` : ''}
    </div>

    <div class="block">
      <div class="block-label">آخر تحديث</div>
      <p class="muted">${p.lastUpdate ? fmtDate(p.lastUpdate) : 'مفيش تحديث مسجل'}</p>
    </div>

    <div class="row-actions">
      <button type="button" class="btn primary" data-action="new-task" data-owner="${p.id}">إسناد مهمة</button>
      <button type="button" class="btn ghost" data-action="edit-person" data-id="${p.id}">تعديل البيانات</button>
      ${p.kind !== 'owner' ? `<button type="button" class="btn danger-ghost" data-action="delete-person" data-id="${p.id}">حذف</button>` : ''}
    </div>`;
  openDrawer('بطاقة الفريق', html);
}

function openDept(id) {
  const d = dept(id);
  if (!d) return;
  const people = state.people.filter((p) => p.deptId === id);
  const tasks = state.tasks.filter((t) => t.deptId === id);
  const html = `
    <div class="person-head">
      <div class="avatar" style="--c:${d.color}">${esc(d.name.slice(0, 1))}</div>
      <div>
        <div class="person-name">${esc(d.name)}</div>
        <div class="muted">${people.length} شخص · ${tasks.filter((t) => t.status !== 'done').length} مهمة مفتوحة</div>
      </div>
    </div>
    <div class="block">
      <div class="block-label">الناس</div>
      ${people.length ? people.map((p) => `<button type="button" class="mini-task" data-action="open-person" data-id="${p.id}"><span class="mini-title">${esc(p.name)}</span><span class="mini-meta">${esc(p.title || '')}</span></button>`).join('') : '<p class="muted">مفيش حد في القسم ده</p>'}
    </div>
    <div class="block">
      <div class="block-label">المهام</div>
      ${tasks.length ? tasks.map((t) => `<button type="button" class="mini-task" data-action="open-task" data-id="${t.id}"><span class="mini-title">${esc(t.title)}</span><span class="mini-meta">${statusTag(t.status)} ${dueTag(t)}</span></button>`).join('') : '<p class="muted">مفيش مهام</p>'}
    </div>
    <div class="row-actions">
      <button type="button" class="btn primary" data-action="new-task" data-dept="${d.id}">مهمة جديدة للقسم</button>
      <button type="button" class="btn ghost" data-action="open-view" data-view="settings">إعدادات الأقسام</button>
    </div>`;
  openDrawer('قسم', html);
}

function openTask(id) {
  const t = state.tasks.find((x) => x.id === id);
  if (!t) return;
  const hist = (t.history || []).slice().reverse();
  const html = `
    <div class="task-head">
      <h3>${esc(t.title)}</h3>
      <div class="tags">${statusTag(t.status)} ${dueTag(t)} ${t.isDemo ? badge('بيانات تجريبية', '#9aa7b4') : ''}</div>
    </div>
    <dl class="kv">
      <dt>المشروع</dt><dd>${esc(t.project || '—')}</dd>
      <dt>القسم</dt><dd>${esc(deptName(t.deptId))}</dd>
      <dt>مسؤول التسليم</dt><dd>${esc(personName(t.ownerId))}</dd>
      <dt>المخرج المطلوب</dt><dd>${esc(t.output || '—')}</dd>
    </dl>

    <div class="block">
      <div class="block-label">الحالة</div>
      <div class="seg">
        ${STATUS_ORDER.map((s) => `<button type="button" class="seg-btn ${t.status === s ? 'on' : ''}" data-action="task-status" data-id="${t.id}" data-status="${s}" style="--c:${STATUS[s].color}">${STATUS[s].label}</button>`).join('')}
      </div>
    </div>

    <div class="row-actions">
      <button type="button" class="btn ghost" data-action="task-owner" data-id="${t.id}">تغيير المسؤول</button>
      <button type="button" class="btn ghost" data-action="edit-task" data-id="${t.id}">تعديل</button>
      <button type="button" class="btn danger-ghost" data-action="delete-task" data-id="${t.id}">حذف</button>
    </div>

    <div class="block">
      <div class="block-label">سجل التسليم</div>
      ${hist.length ? `<ol class="timeline">${hist.map((h) => `
        <li>
          <div class="tl-top">${h.type === 'handoff' ? 'تسليم' : h.type === 'status' ? 'تغيير حالة' : h.type === 'owner' ? 'تغيير مسؤول' : 'إنشاء'} · <span class="muted">${h.at ? new Date(h.at).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}</span></div>
          ${h.note ? `<div class="tl-note">${esc(h.note)}</div>` : ''}
          <div class="tl-meta muted small">
            ${h.by ? 'من: ' + esc(personName(h.by)) : ''}
            ${h.to ? ' · لـ: ' + esc(STATUS[h.to] ? STATUS[h.to].label : h.to) : ''}
            ${h.nextOwnerId ? ' · الخطوة الجاية على: ' + esc(personName(h.nextOwnerId)) : ''}
          </div>
        </li>`).join('')}</ol>` : '<p class="muted">مفيش سجل لسه</p>'}
    </div>`;
  openDrawer('مهمة', html);
}

/* ============================================================
   Views (2D)
   ============================================================ */
let currentView = null;
const viewRoot = () => document.getElementById('view-root');

function openView(name) {
  currentView = name;
  const root = viewRoot();
  root.hidden = false;
  root.innerHTML = viewShell(name);
  document.body.classList.add('view-open');
  root.scrollTop = 0;
}

function closeView() {
  currentView = null;
  viewRoot().hidden = true;
  viewRoot().innerHTML = '';
  document.body.classList.remove('view-open');
}

function refreshView() {
  if (currentView) openView(currentView);
}

function viewShell(name) {
  const titles = {
    board: 'لوحة المهام',
    team: 'الفريق',
    today: 'لوحة اليوم',
    leads: 'العملاء المحتملون',
    meeting: 'غرفة الاجتماعات',
    settings: 'الإعدادات'
  };
  const body = {
    board: boardHTML,
    team: teamHTML,
    today: todayHTML,
    leads: leadsHTML,
    meeting: meetingHTML,
    settings: settingsHTML
  }[name]();
  return `<div class="view-panel">
    <div class="view-head">
      <h2>${titles[name]}</h2>
      <button type="button" class="icon-btn" data-action="close-view" aria-label="إغلاق">✕</button>
    </div>
    <div class="view-body">${body}</div>
  </div>`;
}

function boardHTML() {
  const cols = STATUS_ORDER.map((st) => {
    const list = state.tasks.filter((t) => t.status === st);
    return `<div class="kcol" style="--c:${STATUS[st].color}">
      <div class="kcol-head"><span>${STATUS[st].label}</span><b>${list.length}</b></div>
      <div class="kcol-body">
        ${list.map((t) => `
          <article class="kcard ${isOverdue(t) ? 'over' : ''}">
            <button type="button" class="kcard-main" data-action="open-task" data-id="${t.id}">
              <strong>${esc(t.title)}</strong>
              <span class="kmeta">${esc(t.project || '')}</span>
              <span class="krow">${badge(personName(t.ownerId), '#dbe8f3')}${dueTag(t)}</span>
              ${t.isDemo ? '<span class="demo-dot" title="بيانات تجريبية">تجريبي</span>' : ''}
            </button>
            <div class="kmove">
              ${STATUS_ORDER.filter((s) => s !== st).map((s) => `<button type="button" class="kbtn" data-action="task-status" data-id="${t.id}" data-status="${s}">${STATUS[s].label}</button>`).join('')}
            </div>
          </article>`).join('') || '<p class="muted small">فاضي</p>'}
      </div>
    </div>`;
  }).join('');
  return `<div class="view-toolbar">
      <button type="button" class="btn primary" data-action="new-task">+ مهمة جديدة</button>
      <span class="muted small">اضغط على أي مهمة عشان تفتح تفاصيلها وسجل التسليم.</span>
    </div>
    <div class="kanban">${cols}</div>`;
}

function teamHTML() {
  return `<div class="view-toolbar">
      <button type="button" class="btn primary" data-action="add-person">+ عضو فريق</button>
      <span class="muted small">${state.people.filter((p) => p.kind === 'demo').length} شخصية عرض تجريبية — قابلة للتعديل أو الحذف.</span>
    </div>
    <div class="team-grid">
      ${state.people.map((p) => `
        <button type="button" class="person-card" data-action="open-person" data-id="${p.id}">
          <div class="avatar" style="--c:${dept(p.deptId) ? dept(p.deptId).color : '#7ec8e3'}">${esc(p.name.slice(0, 1))}</div>
          <div class="pc-body">
            <strong>${esc(p.name)}</strong>
            <span class="muted small">${esc(p.title || '')} · ${esc(deptName(p.deptId))}</span>
            <span class="pc-tasks">${tasksOf(p.id).length} مهمة مفتوحة</span>
          </div>
          <span class="dot" style="--c:${AVAIL[p.availability || 'available'].color}" title="${AVAIL[p.availability || 'available'].label}"></span>
          ${p.isDemo ? '<span class="demo-dot">تجريبي</span>' : ''}
        </button>`).join('')}
    </div>`;
}

function todayHTML() {
  const late = state.tasks.filter(isOverdue);
  const today = state.tasks.filter(isToday);
  const decision = state.tasks.filter((t) => t.status === 'review');
  const group = (title, list, tone) => `
    <section class="today-group ${tone}">
      <h3>${title} <b>${list.length}</b></h3>
      ${list.length ? list.map((t) => `
        <button type="button" class="mini-task" data-action="open-task" data-id="${t.id}">
          <span class="mini-title">${esc(t.title)}</span>
          <span class="mini-meta">${badge(personName(t.ownerId), '#dbe8f3')} ${statusTag(t.status)} ${dueTag(t)}</span>
        </button>`).join('') : '<p class="muted small">مفيش حاجة هنا</p>'}
    </section>`;
  return group('متأخر', late, 'tone-over') + group('المطلوب النهاردة', today, 'tone-today') + group('مستني قرارك', decision, 'tone-decide');
}

function leadsHTML() {
  if (!state.settings.showLeads) {
    return `<p class="muted">سجل العملاء مقفول لأنه مش من أهداف المقر. تقدر تفتحه من الإعدادات.</p>
      <button type="button" class="btn ghost" data-action="toggle-leads">افتح سجل العملاء</button>`;
  }
  const STAGES = ['جديد', 'تم التواصل', 'مهتم', 'اتفقنا', 'مقفول'];
  return `<div class="view-toolbar">
      <button type="button" class="btn primary" data-action="add-lead">+ عميل محتمل</button>
      <span class="muted small">بيانات تجريبية — عدّلها أو احذفها.</span>
    </div>
    <div class="leads">
      ${state.leads.map((l) => {
        const late = l.nextAt && l.nextAt < todayISO();
        return `<article class="lead ${late ? 'over' : ''}">
          <div class="lead-main">
            <strong>${esc(l.name)}</strong>
            <span class="muted small">${esc(l.note || '')}</span>
          </div>
          <div class="lead-meta">
            <label class="mini-field">المرحلة
              <select data-action="lead-stage" data-id="${l.id}">
                ${STAGES.map((s) => `<option ${l.stage === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </label>
            <span class="mini-field">آخر تواصل<b>${fmtDate(l.lastContact)}</b></span>
            <span class="mini-field">الإجراء الجاي<b>${esc(l.nextAction || '—')}</b></span>
            <span class="mini-field">ميعاده<b class="${late ? 'over-text' : ''}">${fmtDate(l.nextAt)}</b></span>
          </div>
          <div class="row-actions">
            <button type="button" class="btn ghost small" data-action="edit-lead" data-id="${l.id}">تعديل</button>
            <button type="button" class="btn danger-ghost small" data-action="delete-lead" data-id="${l.id}">حذف</button>
          </div>
        </article>`;
      }).join('') || '<p class="muted">مفيش عملاء مسجلين</p>'}
    </div>`;
}

function meetingHTML() {
  const review = state.tasks.filter((t) => t.status === 'review');
  const late = state.tasks.filter(isOverdue);
  return `<p class="muted">غرفة الاجتماعات بتجمع اللي محتاج قرار أو مراجعة منك.</p>
    <section class="today-group tone-decide"><h3>مستني مراجعتك <b>${review.length}</b></h3>
      ${review.map((t) => `<button type="button" class="mini-task" data-action="open-task" data-id="${t.id}"><span class="mini-title">${esc(t.title)}</span><span class="mini-meta">${badge(personName(t.ownerId), '#dbe8f3')} ${dueTag(t)}</span></button>`).join('') || '<p class="muted small">مفيش حاجة مستنية</p>'}
    </section>
    <section class="today-group tone-over"><h3>متأخر <b>${late.length}</b></h3>
      ${late.map((t) => `<button type="button" class="mini-task" data-action="open-task" data-id="${t.id}"><span class="mini-title">${esc(t.title)}</span><span class="mini-meta">${dueTag(t)}</span></button>`).join('') || '<p class="muted small">مفيش متأخر</p>'}
    </section>
    <p class="muted small">مفيش مكالمات ولا اجتماعات حقيقية متصلة — ده تجميع داخلي للمهام بس.</p>`;
}

/* ============================================================
   Settings view
   ============================================================ */
function settingsHTML() {
  const c = state.company;
  const integrations = [
    ['Google Calendar', 'مواعيد المهام والاجتماعات'],
    ['Google Sheets', 'أوردرات المتجر والخزنة'],
    ['WhatsApp Business', 'رسائل العملاء والتأكيدات'],
    ['CRM', 'متابعة العملاء المحتملين'],
    ['Google Drive', 'ملفات وصور المنتجات']
  ];
  return `
  <section class="set-block">
    <h3>بيانات النشاط</h3>
    <form class="form-grid" data-form="company">
      <label>اسم الشركة / المشروع<input name="name" value="${esc(c.name)}"></label>
      <label class="span2">المجال والخدمات<textarea name="field" rows="2">${esc(c.field)}</textarea></label>
      <label>اللغة والهوية<input name="language" value="${esc(c.language)}"></label>
      <label>الألوان<input name="colors" value="${esc(c.colors)}"></label>
      <label class="span2">أهم ٣ أهداف للمقر (سطر لكل هدف)<textarea name="goals" rows="3">${esc((c.goals || []).join('\n'))}</textarea></label>
      <div class="span2"><button type="submit" class="btn primary">حفظ بيانات النشاط</button></div>
    </form>
  </section>

  <section class="set-block">
    <h3>الأقسام <span class="muted small">(${state.departments.length})</span></h3>
    <div class="list-rows">
      ${state.departments.map((d) => `
        <div class="list-row">
          <span class="dot" style="--c:${d.color}"></span>
          <input class="inline-input" value="${esc(d.name)}" data-action="dept-rename" data-id="${d.id}" aria-label="اسم القسم">
          <span class="muted small">${state.people.filter((p) => p.deptId === d.id).length} شخص · ${state.tasks.filter((t) => t.deptId === d.id).length} مهمة</span>
          <button type="button" class="icon-btn danger" data-action="delete-dept" data-id="${d.id}" aria-label="حذف القسم">✕</button>
        </div>`).join('')}
    </div>
    <form class="inline-form" data-form="dept">
      <input name="name" placeholder="اسم قسم جديد" required>
      <button type="submit" class="btn">إضافة قسم</button>
    </form>
  </section>

  <section class="set-block">
    <h3>الأدوار</h3>
    <div class="chips-inline">
      ${state.roles.map((r) => `<span class="tag removable">${esc(r)}<button type="button" data-action="delete-role" data-name="${esc(r)}" aria-label="حذف دور">✕</button></span>`).join('')}
    </div>
    <form class="inline-form" data-form="role">
      <input name="name" placeholder="دور جديد" required>
      <button type="submit" class="btn">إضافة دور</button>
    </form>
  </section>

  <section class="set-block">
    <h3>الفريق <span class="muted small">(${state.people.length})</span></h3>
    <div class="list-rows">
      ${state.people.map((p) => `
        <div class="list-row">
          <span class="dot" style="--c:${dept(p.deptId) ? dept(p.deptId).color : '#7ec8e3'}"></span>
          <span class="list-name">${esc(p.name)} <span class="muted small">${esc(p.title || '')} · ${esc(deptName(p.deptId))}</span></span>
          ${p.isDemo ? '<span class="demo-dot">تجريبي</span>' : p.kind === 'owner' ? badge('المالك', '#b08bbb') : ''}
          <button type="button" class="btn ghost small" data-action="edit-person" data-id="${p.id}">تعديل</button>
          ${p.kind !== 'owner' ? `<button type="button" class="icon-btn danger" data-action="delete-person" data-id="${p.id}" aria-label="حذف">✕</button>` : ''}
        </div>`).join('')}
    </div>
    <button type="button" class="btn primary" data-action="add-person">+ عضو فريق</button>
  </section>

  <section class="set-block">
    <h3>الصلاحيات</h3>
    <ul class="plain">
      <li><b>المالك (أنت):</b> يدير الإعدادات والصلاحيات ويحذف أي حاجة.</li>
      <li><b>الفريق:</b> المفروض يشوف الشغل المسموح له بس.</li>
      <li><b>بوابة عميل:</b> العميل يشوف مشروعه ومخرجاته بس.</li>
    </ul>
    <p class="warn-note">النسخة دي مفيهاش حسابات ولا تسجيل دخول. أي حد يفتح اللينك بيشوف نفس الشغل ويقدر يعدّل. فصل الصلاحيات فعلًا محتاج سيرفر وتسجيل دخول — لسه مش موجود.</p>
  </section>

  <section class="set-block">
    <h3>التكاملات <span class="muted small">(غير متصلة)</span></h3>
    <div class="integrations">
      ${integrations.map(([n, d]) => `<div class="integration"><div><strong>${esc(n)}</strong><span class="muted small">${esc(d)}</span></div><button type="button" class="btn ghost" disabled title="محتاج ربط خارجي — مش متاح في النسخة دي">🔒 غير متصل</button></div>`).join('')}
    </div>
    <p class="muted small">الزرار دي مقفولة عن قصد. التطبيق مش بيبعت رسايل ولا بينشر محتوى ولا بيغيّر أي بيانات برّه من غير موافقة وربط حقيقي.</p>
  </section>

  <section class="set-block">
    <h3>البيانات</h3>
    <p class="muted small">البيانات محفوظة على المتصفح/الجهاز ده (localStorage). مش بتتزامن بين الأجهزة لوحدها.</p>
    <div class="row-actions">
      <button type="button" class="btn" data-action="export-data">نزّل نسخة JSON</button>
      <button type="button" class="btn" data-action="copy-code">انسخ كود النسخة</button>
      <button type="button" class="btn" data-action="import-code">استورد من كود</button>
      <label class="btn ghost file-btn">استورد من ملف<input type="file" accept="application/json" data-action="import-file" hidden></label>
    </div>
    <div class="row-actions">
      <label class="switch"><input type="checkbox" data-action="toggle-leads" ${state.settings.showLeads ? 'checked' : ''}> سجل العملاء المحتملين ظاهر</label>
    </div>
    <div class="row-actions">
      <button type="button" class="btn danger-ghost" data-action="delete-demo">احذف البيانات التجريبية (${demoCount()})</button>
      <button type="button" class="btn danger-ghost" data-action="reset-all">رجّع كل حاجة من الأول</button>
    </div>
  </section>

  <section class="set-block">
    <h3>عن النسخة</h3>
    <ul class="plain small">
      <li>المكتب 3D مرسوم بـ three.js — شخصيات خفيفة مش مجسمات تقيلة.</li>
      <li>حالة التوفر بتتظبط يدوي، مفيش مصدر حقيقي بيغذيها.</li>
      <li>مساعد AI مش مربوط، فمفيش شخصية بتمثله ولا ادعاء إنه نفّذ حاجة.</li>
      <li>المهام والحفظ والتسليم بين الأقسام شغالين فعلًا على الجهاز ده.</li>
    </ul>
  </section>`;
}

/* ============================================================
   Modals
   ============================================================ */
function openModal(html) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-back" data-action="modal-back"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
}

function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

function personOptions(selected) {
  return state.people.map((p) => `<option value="${p.id}" ${p.id === selected ? 'selected' : ''}>${esc(p.name)} — ${esc(p.title || '')}</option>`).join('');
}

function deptOptions(selected) {
  return state.departments.map((d) => `<option value="${d.id}" ${d.id === selected ? 'selected' : ''}>${esc(d.name)}</option>`).join('');
}

function taskModal(task, prefill) {
  const t = task || Object.assign({ status: 'new', due: todayISO() }, prefill || {});
  openModal(`
    <form data-form="task" data-id="${task ? task.id : ''}">
      <div class="modal-head"><h3>${task ? 'تعديل مهمة' : 'مهمة جديدة'}</h3><button type="button" class="icon-btn" data-action="close-modal">✕</button></div>
      <div class="form-grid">
        <label class="span2">عنوان المهمة<input name="title" required value="${esc(t.title || '')}" placeholder="مثال: متابعة أوردرات النهاردة"></label>
        <label>المشروع<input name="project" value="${esc(t.project || '')}" placeholder="التشغيل اليومي"></label>
        <label>القسم<select name="deptId">${deptOptions(t.deptId || (state.departments[0] || {}).id)}</select></label>
        <label>مسؤول التسليم<select name="ownerId">${personOptions(t.ownerId || 'p-owner')}</select></label>
        <label>الموعد<input type="date" name="due" value="${esc(t.due || todayISO())}"></label>
        <label class="span2">المخرج المطلوب<textarea name="output" rows="2" placeholder="إيه اللي المفروض يتسلّم بالظبط">${esc(t.output || '')}</textarea></label>
        <label>الحالة<select name="status">${STATUS_ORDER.map((s) => `<option value="${s}" ${t.status === s ? 'selected' : ''}>${STATUS[s].label}</option>`).join('')}</select></label>
        <div class="span2 row-actions"><button type="submit" class="btn primary">${task ? 'حفظ التعديل' : 'أضف المهمة'}</button><button type="button" class="btn ghost" data-action="close-modal">إلغاء</button></div>
      </div>
    </form>`);
}

function personModal(p) {
  openModal(`
    <form data-form="person" data-id="${p ? p.id : ''}">
      <div class="modal-head"><h3>${p ? 'تعديل شخص' : 'عضو فريق جديد'}</h3><button type="button" class="icon-btn" data-action="close-modal">✕</button></div>
      <div class="form-grid">
        <label>الاسم<input name="name" required value="${esc(p ? p.name : '')}"></label>
        <label>المسمى<input name="title" value="${esc(p ? p.title || '' : '')}" placeholder="تشغيل وطلبات"></label>
        <label>القسم<select name="deptId">${deptOptions(p ? p.deptId : (state.departments[1] || state.departments[0] || {}).id)}</select></label>
        <label>النوع<select name="kind">
          <option value="member" ${p && p.kind === 'member' ? 'selected' : ''}>عضو فريق حقيقي</option>
          <option value="demo" ${!p || p.kind === 'demo' ? 'selected' : ''}>شخصية عرض تجريبية</option>
        </select></label>
        <div class="span2"><span class="block-label">الأدوار (تقدر تختار أكتر من دور)</span>
          <div class="checks">${state.roles.map((r) => `<label class="check"><input type="checkbox" name="roles" value="${esc(r)}" ${p && (p.roles || []).includes(r) ? 'checked' : ''}> ${esc(r)}</label>`).join('')}</div>
        </div>
        <label class="span2">المسؤوليات (سطر لكل واحدة)<textarea name="responsibilities" rows="3">${esc(p ? (p.responsibilities || []).join('\n') : '')}</textarea></label>
        <label class="span2">بيسلّم إيه ولمين<input name="delivers" value="${esc(p ? p.delivers || '' : '')}"></label>
        <div class="span2 row-actions"><button type="submit" class="btn primary">${p ? 'حفظ' : 'أضف الشخص'}</button><button type="button" class="btn ghost" data-action="close-modal">إلغاء</button></div>
      </div>
    </form>`);
}

function leadModal(l) {
  const STAGES = ['جديد', 'تم التواصل', 'مهتم', 'اتفقنا', 'مقفول'];
  openModal(`
    <form data-form="lead" data-id="${l ? l.id : ''}">
      <div class="modal-head"><h3>${l ? 'تعديل عميل محتمل' : 'عميل محتمل جديد'}</h3><button type="button" class="icon-btn" data-action="close-modal">✕</button></div>
      <div class="form-grid">
        <label class="span2">الاسم / الفرصة<input name="name" required value="${esc(l ? l.name : '')}"></label>
        <label>المرحلة<select name="stage">${STAGES.map((s) => `<option ${l && l.stage === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
        <label>آخر تواصل<input type="date" name="lastContact" value="${esc(l ? l.lastContact || todayISO() : todayISO())}"></label>
        <label>الإجراء الجاي<input name="nextAction" value="${esc(l ? l.nextAction || '' : '')}"></label>
        <label>ميعاد الإجراء<input type="date" name="nextAt" value="${esc(l ? l.nextAt || '' : '')}"></label>
        <label class="span2">ملاحظة<textarea name="note" rows="2">${esc(l ? l.note || '' : '')}</textarea></label>
        <div class="span2 row-actions"><button type="submit" class="btn primary">حفظ</button><button type="button" class="btn ghost" data-action="close-modal">إلغاء</button></div>
      </div>
    </form>`);
}

function handoffModal(task, nextStatus) {
  openModal(`
    <form data-form="handoff" data-id="${task.id}" data-status="${nextStatus}">
      <div class="modal-head"><h3>تسليم المهمة</h3><button type="button" class="icon-btn" data-action="close-modal">✕</button></div>
      <p class="muted small">«${esc(task.title)}» هتتحول لـ <b>${STATUS[nextStatus].label}</b>. سجّل مين سلّمها وإيه اللي اتسلّم.</p>
      <div class="form-grid">
        <label>التسليم من<select name="by">${personOptions(task.ownerId)}</select></label>
        <label>الخطوة الجاية على<select name="nextOwnerId">${personOptions('p-owner')}</select></label>
        <label class="span2">إيه اللي اتسلّم؟<textarea name="note" rows="3" required placeholder="مثال: خلصت 40 منتج من أصل 57، الباقي محتاج صور من المورد"></textarea></label>
        <div class="span2 row-actions"><button type="submit" class="btn primary">سجّل التسليم</button><button type="button" class="btn ghost" data-action="close-modal">إلغاء</button></div>
      </div>
    </form>`);
}

function confirmModal(text, onYes, label) {
  openModal(`
    <div class="modal-head"><h3>تأكيد</h3><button type="button" class="icon-btn" data-action="close-modal">✕</button></div>
    <p>${esc(text)}</p>
    <div class="row-actions"><button type="button" class="btn danger" data-action="confirm-yes">${esc(label || 'أيوه')}</button><button type="button" class="btn ghost" data-action="close-modal">إلغاء</button></div>`);
  pendingConfirm = onYes;
}
let pendingConfirm = null;

/* ============================================================
   Actions
   ============================================================ */
let openDrawerRef = null;

function refreshAll(opts) {
  const o = opts || {};
  save();
  paintBoardTexture();
  if (o.people) rebuildAvatars();
  refreshView();
  refreshChrome();
  if (openDrawerRef) {
    if (openDrawerRef.kind === 'person') openPerson(openDrawerRef.id);
    if (openDrawerRef.kind === 'dept') openDept(openDrawerRef.id);
    if (openDrawerRef.kind === 'task') openTask(openDrawerRef.id);
  }
}

function refreshChrome() {
  document.getElementById('brand-name').textContent = state.company.name || 'S3DOO Store';
  document.getElementById('mode-btn').textContent = state.settings.mode === '2d' ? 'الوضع 3D' : 'الوضع 2D';
  document.getElementById('hint').hidden = state.settings.mode === '2d';
  document.body.classList.toggle('mode-2d', state.settings.mode === '2d');
  const leadsChip = document.getElementById('leads-chip');
  leadsChip.hidden = !state.settings.showLeads;
  const late = state.tasks.filter(isOverdue).length;
  const today = state.tasks.filter(isToday).length;
  const decide = state.tasks.filter((t) => t.status === 'review').length;
  const badgeEl = document.getElementById('today-badge');
  badgeEl.textContent = String(late + today + decide);
  badgeEl.classList.toggle('warn', late > 0);
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  const id = el.dataset.id;

  if (a === 'modal-back') { if (e.target === el) closeModal(); return; }
  if (a === 'close-modal') { closeModal(); return; }
  if (a === 'close-drawer') { openDrawerRef = null; closeDrawer(); return; }
  if (a === 'close-view') { closeView(); return; }

  if (a === 'goto') {
    if (state.settings.mode === '2d') { state.settings.mode = '3d'; }
    gotoPreset(el.dataset.target);
    refreshChrome();
    return;
  }
  if (a === 'toggle-mode') {
    state.settings.mode = state.settings.mode === '2d' ? '3d' : '2d';
    state.settings.modeChosen = true;
    save(); refreshChrome();
    if (state.settings.mode === '2d' && !currentView) openView('board');
    return;
  }
  if (a === 'open-view') { openView(el.dataset.view); return; }
  if (a === 'open-person') { openDrawerRef = { kind: 'person', id }; openPerson(id); if (window.innerWidth < 820) closeView(); return; }
  if (a === 'open-dept') { openDrawerRef = { kind: 'dept', id }; openDept(id); return; }
  if (a === 'open-task') { openDrawerRef = { kind: 'task', id }; openTask(id); return; }

  if (a === 'person-avail') {
    const p = person(id);
    p.availability = el.dataset.avail;
    p.lastUpdate = todayISO();
    refreshAll({ people: true });
    return;
  }
  if (a === 'new-task') {
    const prefill = {};
    if (el.dataset.owner) { prefill.ownerId = el.dataset.owner; const p = person(el.dataset.owner); if (p) prefill.deptId = p.deptId; }
    if (el.dataset.dept) prefill.deptId = el.dataset.dept;
    taskModal(null, prefill);
    return;
  }
  if (a === 'edit-task') { taskModal(state.tasks.find((t) => t.id === id)); return; }
  if (a === 'delete-task') {
    confirmModal('تحذف المهمة دي؟', () => {
      state.tasks = state.tasks.filter((t) => t.id !== id);
      openDrawerRef = null; closeDrawer();
      refreshAll();
    }, 'احذف');
    return;
  }
  if (a === 'task-status') {
    const t = state.tasks.find((x) => x.id === id);
    const next = el.dataset.status;
    if (!t || t.status === next) return;
    if (next === 'review') { handoffModal(t, next); return; }
    const prev = t.status;
    t.status = next;
    t.history = t.history || [];
    t.history.push({ at: new Date().toISOString(), type: 'status', by: 'p-owner', from: prev, to: next, note: '' });
    refreshAll();
    toast(next === 'done' ? 'المهمة اتقفلت كمكتملة' : 'الحالة اتغيرت لـ ' + STATUS[next].label);
    return;
  }
  if (a === 'task-owner') {
    const t = state.tasks.find((x) => x.id === id);
    openModal(`
      <form data-form="owner" data-id="${t.id}">
        <div class="modal-head"><h3>تغيير المسؤول</h3><button type="button" class="icon-btn" data-action="close-modal">✕</button></div>
        <div class="form-grid">
          <label class="span2">المسؤول الجديد<select name="ownerId">${personOptions(t.ownerId)}</select></label>
          <label class="span2">إيه اللي بيتسلّم؟<textarea name="note" rows="2" placeholder="سبب النقل أو اللي اتسلّم"></textarea></label>
          <div class="span2 row-actions"><button type="submit" class="btn primary">غيّر</button><button type="button" class="btn ghost" data-action="close-modal">إلغاء</button></div>
        </div>
      </form>`);
    return;
  }
  if (a === 'add-person') { personModal(null); return; }
  if (a === 'edit-person') { personModal(person(id)); return; }
  if (a === 'delete-person') {
    const p = person(id);
    const openTasks = state.tasks.filter((t) => t.ownerId === id && t.status !== 'done').length;
    confirmModal(`تحذف ${p.name}؟${openTasks ? ` عنده ${openTasks} مهمة مفتوحة هتتحول للمالك.` : ''}`, () => {
      state.tasks.forEach((t) => { if (t.ownerId === id) t.ownerId = 'p-owner'; });
      state.people = state.people.filter((x) => x.id !== id);
      openDrawerRef = null; closeDrawer();
      refreshAll({ people: true });
      toast('اتحذف');
    }, 'احذف');
    return;
  }
  if (a === 'delete-dept') {
    if (state.departments.length <= 1) { toast('لازم يفضل قسم واحد على الأقل', 'warn'); return; }
    const d = dept(id);
    confirmModal(`تحذف قسم ${d.name}؟ اللي فيه هيتحول لأول قسم.`, () => {
      const fallback = state.departments.find((x) => x.id !== id).id;
      state.people.forEach((p) => { if (p.deptId === id) p.deptId = fallback; });
      state.tasks.forEach((t) => { if (t.deptId === id) t.deptId = fallback; });
      state.departments = state.departments.filter((x) => x.id !== id);
      refreshAll({ people: true });
    }, 'احذف');
    return;
  }
  if (a === 'delete-role') {
    const name = el.dataset.name;
    state.roles = state.roles.filter((r) => r !== name);
    state.people.forEach((p) => { p.roles = (p.roles || []).filter((r) => r !== name); });
    refreshAll();
    return;
  }
  if (a === 'add-lead') { leadModal(null); return; }
  if (a === 'edit-lead') { leadModal(state.leads.find((l) => l.id === id)); return; }
  if (a === 'delete-lead') {
    state.leads = state.leads.filter((l) => l.id !== id);
    refreshAll();
    return;
  }
  if (a === 'delete-demo') {
    confirmModal(`تحذف كل البيانات التجريبية (${demoCount()} عنصر)؟ الشغل الحقيقي اللي أضفته هيفضل.`, () => {
      state.people = state.people.filter((p) => !p.isDemo);
      state.tasks = state.tasks.filter((t) => !t.isDemo);
      state.leads = state.leads.filter((l) => !l.isDemo);
      refreshAll({ people: true });
      toast('البيانات التجريبية اتحذفت');
    }, 'احذف التجريبي');
    return;
  }
  if (a === 'reset-all') {
    confirmModal('هترجّع كل حاجة من الأول وتفقد أي تعديل عملته. متأكد؟', () => {
      state = seed();
      openDrawerRef = null; closeDrawer(); closeView();
      refreshAll({ people: true });
      toast('رجعت من الأول');
    }, 'رجّع');
    return;
  }
  if (a === 'export-data') {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `s3doo-office-${todayISO()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('نزلت نسخة JSON');
    return;
  }
  if (a === 'copy-code') {
    const code = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    openModal(`
      <div class="modal-head"><h3>كود النسخة</h3><button type="button" class="icon-btn" data-action="close-modal">✕</button></div>
      <p class="muted small">انسخ الكود ده كله، وافتحه على أي جهاز تاني واختار «استورد من كود».</p>
      <textarea class="code" rows="6" readonly onclick="this.select()">${esc(code)}</textarea>
      <div class="row-actions"><button type="button" class="btn" data-action="select-code">حدد الكود</button><button type="button" class="btn ghost" data-action="close-modal">تم</button></div>`);
    return;
  }
  if (a === 'select-code') {
    const ta = document.querySelector('textarea.code');
    ta.focus(); ta.select();
    return;
  }
  if (a === 'import-code') {
    openModal(`
      <form data-form="import">
        <div class="modal-head"><h3>استورد من كود</h3><button type="button" class="icon-btn" data-action="close-modal">✕</button></div>
        <p class="muted small">الصق كود النسخة اللي نسخته من الجهاز التاني.</p>
        <textarea class="code" name="code" rows="5" required></textarea>
        <div class="row-actions"><button type="submit" class="btn primary">استورد</button><button type="button" class="btn ghost" data-action="close-modal">إلغاء</button></div>
      </form>`);
    return;
  }
  if (a === 'toggle-leads') {
    if (el.tagName === 'INPUT') return;
    state.settings.showLeads = !state.settings.showLeads;
    refreshAll();
    return;
  }
  if (a === 'confirm-yes') {
    const fn = pendingConfirm;
    pendingConfirm = null;
    closeModal();
    if (fn) fn();
    return;
  }
});

document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  if (a === 'lead-stage') {
    const l = state.leads.find((x) => x.id === el.dataset.id);
    if (l) { l.stage = el.value; l.lastContact = todayISO(); refreshAll(); }
    return;
  }
  if (a === 'toggle-leads') {
    state.settings.showLeads = el.checked;
    refreshAll();
    return;
  }
  if (a === 'import-file') {
    const file = el.files && el.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed.people || !parsed.tasks) throw new Error('ملف غلط');
        state = parsed;
        refreshAll({ people: true });
        toast('تم الاستيراد');
      } catch (err) { toast('الملف مش صالح', 'warn'); }
    };
    reader.readAsText(file);
    return;
  }
});

document.addEventListener('input', (e) => {
  const el = e.target.closest('[data-action="dept-rename"]');
  if (!el) return;
  const d = dept(el.dataset.id);
  if (d) { d.name = el.value; save(); paintBoardTexture(); rebuildAvatars(); }
});

document.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-form]');
  if (!form) return;
  e.preventDefault();
  const kind = form.dataset.form;
  const fd = new FormData(form);

  if (kind === 'company') {
    state.company.name = String(fd.get('name') || '').trim() || 'S3DOO Store';
    state.company.field = String(fd.get('field') || '');
    state.company.language = String(fd.get('language') || '');
    state.company.colors = String(fd.get('colors') || '');
    state.company.goals = String(fd.get('goals') || '').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 3);
    refreshAll();
    toast('بيانات النشاط اتحفظت');
    return;
  }
  if (kind === 'dept') {
    const name = String(fd.get('name') || '').trim();
    if (!name) return;
    const palette = ['#7ec8e3', '#b08bbb', '#6cc4c9', '#f0b429', '#6bbf8a', '#e2725b'];
    state.departments.push({ id: uid('d'), name, color: palette[state.departments.length % palette.length] });
    refreshAll({ people: true });
    toast('القسم اتضاف');
    return;
  }
  if (kind === 'role') {
    const name = String(fd.get('name') || '').trim();
    if (name && !state.roles.includes(name)) state.roles.push(name);
    refreshAll();
    return;
  }
  if (kind === 'task') {
    const id = form.dataset.id;
    const data = {
      title: String(fd.get('title') || '').trim(),
      project: String(fd.get('project') || '').trim(),
      deptId: fd.get('deptId'),
      ownerId: fd.get('ownerId'),
      due: fd.get('due') || '',
      output: String(fd.get('output') || '').trim(),
      status: fd.get('status')
    };
    if (!data.title) return;
    if (id) {
      const t = state.tasks.find((x) => x.id === id);
      Object.assign(t, data);
      t.history = t.history || [];
      t.history.push({ at: new Date().toISOString(), type: 'edit', by: 'p-owner', note: 'تعديل بيانات المهمة' });
      closeModal();
      refreshAll();
      toast('المهمة اتعدلت');
    } else {
      const t = Object.assign({ id: uid('t'), isDemo: false, history: [{ at: new Date().toISOString(), type: 'create', by: 'p-owner', note: 'المهمة اتعملت' }] }, data);
      state.tasks.unshift(t);
      closeModal();
      refreshAll();
      openDrawerRef = { kind: 'task', id: t.id };
      openTask(t.id);
      toast('المهمة اتضافت');
    }
    return;
  }
  if (kind === 'person') {
    const id = form.dataset.id;
    const roles = fd.getAll('roles').map(String);
    const data = {
      name: String(fd.get('name') || '').trim(),
      title: String(fd.get('title') || '').trim(),
      deptId: fd.get('deptId'),
      kind: fd.get('kind'),
      roles,
      responsibilities: String(fd.get('responsibilities') || '').split('\n').map((s) => s.trim()).filter(Boolean),
      delivers: String(fd.get('delivers') || '').trim()
    };
    if (!data.name) return;
    if (id) {
      const p = person(id);
      Object.assign(p, data, { isDemo: data.kind === 'demo' ? p.isDemo || true : false });
      if (p.kind === 'owner') p.isDemo = false;
    } else {
      state.people.push(Object.assign({ id: uid('p'), isDemo: data.kind === 'demo', availability: 'available', lastUpdate: todayISO() }, data));
    }
    closeModal();
    refreshAll({ people: true });
    toast(id ? 'اتعدل' : 'العضو اتضاف');
    return;
  }
  if (kind === 'lead') {
    const id = form.dataset.id;
    const data = {
      name: String(fd.get('name') || '').trim(),
      stage: fd.get('stage'),
      lastContact: fd.get('lastContact') || todayISO(),
      nextAction: String(fd.get('nextAction') || '').trim(),
      nextAt: fd.get('nextAt') || '',
      note: String(fd.get('note') || '').trim()
    };
    if (!data.name) return;
    if (id) Object.assign(state.leads.find((l) => l.id === id), data);
    else state.leads.unshift(Object.assign({ id: uid('l'), isDemo: false }, data));
    closeModal();
    refreshAll();
    toast('اتحفظ');
    return;
  }
  if (kind === 'handoff') {
    const t = state.tasks.find((x) => x.id === form.dataset.id);
    const next = form.dataset.status;
    const by = fd.get('by');
    const note = String(fd.get('note') || '').trim();
    const nextOwnerId = fd.get('nextOwnerId');
    if (!t) return;
    t.history = t.history || [];
    t.history.push({ at: new Date().toISOString(), type: 'handoff', by, from: t.status, to: next, note, nextOwnerId });
    t.status = next;
    t.lastUpdate = todayISO();
    closeModal();
    refreshAll();
    toast('التسليم اتسجل');
    return;
  }
  if (kind === 'owner') {
    const t = state.tasks.find((x) => x.id === form.dataset.id);
    const nextOwnerId = fd.get('ownerId');
    const note = String(fd.get('note') || '').trim();
    if (t) {
      t.history = t.history || [];
      t.history.push({ at: new Date().toISOString(), type: 'owner', by: 'p-owner', note, nextOwnerId });
      t.ownerId = nextOwnerId;
      const p = person(nextOwnerId);
      if (p) t.deptId = p.deptId;
    }
    closeModal();
    refreshAll();
    toast('المسؤول اتغير');
    return;
  }
  if (kind === 'import') {
    try {
      let raw = String(fd.get('code') || '').trim();
      if (!raw.startsWith('{')) raw = decodeURIComponent(escape(atob(raw)));
      const parsed = JSON.parse(raw);
      if (!parsed.people || !parsed.tasks) throw new Error('bad');
      state = parsed;
      closeModal();
      refreshAll({ people: true });
      toast('تم الاستيراد');
    } catch (err) {
      toast('الكود مش صالح', 'warn');
    }
    return;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (document.getElementById('modal-root').innerHTML) { closeModal(); return; }
    if (!drawerEl().hidden) { openDrawerRef = null; closeDrawer(); return; }
    if (currentView) closeView();
  }
});

/* ============================================================
   Boot
   ============================================================ */
function boot() {
  if (window.innerWidth < 820 && !state.settings.modeChosen) state.settings.mode = '2d';
  if (!localStorage.getItem(LS_KEY)) save();
  init3D();
  paintSaveState();
  refreshChrome();
  if (state.settings.mode === '2d') openView('board');
}

boot();
