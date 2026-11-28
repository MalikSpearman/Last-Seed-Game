// Free roam in 3D (HD-2D): the Moonlit Bamboo Road as the game's free-roam mode.
// The game supplies the hero atlas and callbacks (fights, loot, exit); this module owns the 3D world and controls.
import {slideOnPlaza} from './concourse_collision.js';
import { bridgeEncounter } from './bridge_route.js';
import { buildBambooRoam } from './scene_bamboo_roam.js';
import { Diorama, T } from './diorama.js';
import * as BAM from './scene_bamboo.js';
import { extendApproaches } from './route_approaches.js';
import { dressRoute } from './route_life.js';
import { makeRoamChest } from './roam_chest.js';
import { look, walkPath } from './kit.js';

const BASE = new URL('./img/', import.meta.url).href, I = n => BASE + n + '.webp', GAMEIMG = new URL('../img/', import.meta.url).href;
const CSS = `.roam3d{position:fixed;inset:0;z-index:95;background:#05060d;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;font-family:'Barlow Condensed',system-ui,sans-serif;color:#fff}
.roam3d.away{visibility:hidden}
.roam3d.calling>:not(canvas,.lineup-dialog){display:none!important}
.lineup-dialog{position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,#150e1b77,transparent 25%)}
.lineup-dialog>div{position:absolute;bottom:3.8%;left:50%;transform:translateX(-50%);width:max-content;max-width:90%;box-sizing:border-box;text-align:center;color:#fff1d7;background:linear-gradient(110deg,#39202cf5,#261b26f5);border-block:1px solid #c8a363;box-shadow:0 3px 10px #21131d77;padding:7px clamp(18px,4vw,54px) 10px;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
.lineup-dialog small{font:700 clamp(10px,1.25vw,15px) 'Barlow Condensed',sans-serif;letter-spacing:.17em;color:#ecc984}
.lineup-dialog p{font:600 clamp(17px,2.15vw,29px)/1.15 'Barlow Condensed',system-ui,sans-serif;margin:3px 0 0}
.lineup-dialog button{position:absolute;top:3.5%;right:2.5%;pointer-events:auto}
.r3-fade{position:absolute;inset:0;background:#05060d;opacity:0;pointer-events:none;transition:opacity .45s;z-index:30}
.roam3d canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.r3-hud{position:absolute;left:14px;top:12px;display:flex;align-items:center;gap:10px;pointer-events:none}
.r3-ava{width:54px;height:54px;border-radius:50%;background:#111 center/cover;border:2px solid #ffd27a;box-shadow:0 2px 10px rgba(0,0,0,.6)}
.r3-hud b{display:block;font:400 20px/1 Anton,Impact,sans-serif;letter-spacing:.04em;text-shadow:0 2px 6px #000}
.r3-hp{width:180px;height:10px;border-radius:6px;background:rgba(0,0,0,.6);overflow:hidden;margin:5px 0 3px;border:1px solid rgba(255,255,255,.25)}.r3-hp i{display:block;height:100%;background:linear-gradient(90deg,#3fe08a,#b5ff7a)}
.r3-hud small{font-size:15px;color:#ffd34d;text-shadow:0 1px 4px #000}
.r3-zone{position:absolute;left:50%;top:13%;transform:translateX(-50%);text-align:center;pointer-events:none;transition:opacity 1.2s;text-shadow:0 2px 12px #000}
.r3-zone b{display:block;font:400 clamp(26px,5vw,60px)/1 Anton,Impact,sans-serif;letter-spacing:.04em}.r3-zone i{display:block;font-style:normal;letter-spacing:.3em;font-size:clamp(11px,1.4vw,15px);color:#ffd27a;margin-top:6px;text-transform:uppercase}
.r3-prompt{position:absolute;left:50%;bottom:15%;transform:translateX(-50%);padding:10px 18px;border-radius:999px;background:rgba(8,6,18,.8);border:1px solid rgba(255,210,120,.6);font-size:18px;letter-spacing:.05em;display:none;pointer-events:none;white-space:nowrap}
.r3-prompt kbd{display:inline-grid;place-items:center;min-width:26px;height:26px;margin-right:8px;padding:0 6px;border-radius:6px;background:#ffd27a;color:#120c20;font:800 14px system-ui}
.r3-pop{position:absolute;transform:translate(-50%,-100%);font:400 24px Anton,Impact,sans-serif;color:#ffe28a;text-shadow:0 2px 6px #000;pointer-events:none;animation:r3pu 1.3s ease-out forwards;white-space:nowrap}
@keyframes r3pu{to{transform:translate(-50%,-230%);opacity:0}}
.r3-bang{position:absolute;transform:translate(-50%,-100%);font:400 46px Anton,Impact,sans-serif;color:#ffd34d;-webkit-text-stroke:2px #000;pointer-events:none}
.r3-banner{position:absolute;left:0;right:0;top:36%;text-align:center;pointer-events:none;opacity:0;transition:opacity .3s;text-shadow:0 3px 14px #000}
.r3-banner.on{opacity:1}.r3-banner b{display:block;font:400 clamp(40px,8vw,90px)/1 Anton,Impact,sans-serif;color:#ffd34d}.r3-banner span{font-size:clamp(15px,2vw,22px)}
.r3-menu{position:absolute;right:12px;top:12px;width:48px;height:48px;border-radius:14px;background:rgba(10,8,20,.78);border:1.5px solid rgba(255,210,120,.65);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;cursor:pointer;padding:0}
.r3-menu i{display:block;width:20px;height:2.5px;border-radius:2px;background:#ffe3a6}
.r3-stick{position:absolute;left:22px;bottom:22px;width:136px;height:136px;border-radius:50%;background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.18);display:none}
.r3-stick i{position:absolute;left:50%;top:50%;width:60px;height:60px;margin:-30px;border-radius:50%;background:rgba(255,220,150,.35);border:2px solid rgba(255,220,150,.7)}
.r3-btns{position:absolute;right:20px;bottom:24px;display:none;gap:14px;align-items:flex-end}
.r3-btns button{width:78px;height:78px;border-radius:50%;background:rgba(255,190,80,.2);border:2px solid rgba(255,210,120,.8);color:#fff;font:800 15px system-ui;letter-spacing:.04em}
.r3-btns button.atk{width:92px;height:92px;background:rgba(255,90,60,.25);border-color:rgba(255,140,110,.9)}
.roam3d.touch .r3-stick,.roam3d.touch .r3-btns{display:flex}.roam3d.touch .r3-stick{display:block}
.r3-pause{position:absolute;inset:0;background:rgba(4,3,10,.75);display:none;align-items:center;justify-content:center}
.r3-pause.on{display:flex}
.r3-card{width:min(440px,92vw);padding:18px;border-radius:18px;background:linear-gradient(170deg,#1c1638,#0d0a1c);border:1.5px solid rgba(255,210,120,.55);text-align:center}
.r3-card h2{margin:0 0 6px;font:400 30px/1 Anton,Impact,sans-serif;color:#ffd27a;letter-spacing:.04em}.r3-card p{margin:6px 0 14px;color:#cfc6e0;font-size:16px;line-height:1.35}
.r3-card button{display:block;width:100%;min-height:50px;margin-top:10px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#fff;font:700 17px 'Barlow Condensed',system-ui;letter-spacing:.04em;cursor:pointer}
.r3-card button:first-of-type{border-color:rgba(255,210,120,.7);background:rgba(255,190,80,.16)}
.r3-quality{opacity:.75}`;

const B_ITEMS = [
  { img: 'rp_pot', x: -36, z: 3.6, h: .75, kind: 'pot', label: 'Break the pot' },
  { img: 'rp_barrel', x: -5, z: 5.6, h: .9, kind: 'pot', label: 'Smash the barrel' },
  { img: 'rp_chest', x: 2.5, z: -.6, h: .75, kind: 'chest', label: 'Open the chest' },
  { img: 'rp_food', x: 11, z: 3.8, h: .5, kind: 'food', label: 'Eat the onigiri' },
  { img: 'rp_crates', x: 19.5, z: .2, h: .9, kind: 'pot', label: 'Break the crates' },
  { img: 'rp_elixir', x: -27, z: 5.2, h: .6, kind: 'elixir', label: 'Drink the elixir' },
  { img: 'rp_scroll', x: 31, z: -10, h: .7, y: 3, kind: 'scroll', label: 'Read the technique scroll' },
  { img: 'rp_rchest', x: 23.6, z: -16.5, h: .85, y: 3, kind: 'rchest', label: 'Open the sealed offering', lock: 'nue' },
  // the western stretch
  { img: 'rp_pot', x: -90, z: 3.4, h: .75, kind: 'pot', label: 'Break the pot' },
  { img: 'rp_food', x: -78, z: 4.0, h: .5, kind: 'food', label: 'Eat the onigiri' },
  { img: 'rp_chest', x: -66, z: -.2, h: .75, kind: 'chest', label: 'Open the chest' },
  { img: 'rp_crates', x: -54, z: 3.9, h: .9, kind: 'pot', label: 'Break the crates' },
  { img: 'rp_barrel', x: -45, z: 3.6, h: .9, kind: 'pot', label: 'Smash the barrel' },
  // the eastern road
  { img: 'rp_pot', x: 38, z: 3.6, h: .75, kind: 'pot', label: 'Break the pot' },
  { img: 'rp_elixir', x: 50, z: -.2, h: .6, kind: 'elixir', label: 'Drink the elixir' },
  { img: 'rp_chest', x: 62, z: 4.0, h: .75, kind: 'chest', label: 'Open the chest' },
  { img: 'rp_food', x: 70, z: 3.4, h: .5, kind: 'food', label: 'Eat the onigiri' },
  { img: 'rp_rchest', x: 79, z: 3.2, h: .85, kind: 'rchest', label: 'Open the bandit hoard', lock: 'gasha' },
];
const B_FOES = [
  { id: 'tanuki', x: -2, z: 2.2, h: 1.7, stage: 'road' },
  { id: 'tengu', x: 14, z: 2.4, h: 2.1, stage: 'road' },
  { id: 'nue', x: 27, z: -14, h: 2.6, y: 3, stage: 'shrine', boss: 1 },
  // the western stretch: the old festival road's brawlers (src: the game's own free-roam art)
  { id: 'bruiser', src: 'battle', _r: 'roam_bruiser', x: -84, z: 2.4, h: 2.2, stage: 'road' },
  { id: 'ronin', src: 'battle', _r: 'roam_ronin', x: -71, z: 1.6, h: 2.1, stage: 'road' },
  { id: 'kappa', src: 'battle', _r: 'roam_kappa', x: -60, z: 3.0, h: 1.6, stage: 'bridge' },
  { id: 'bandit', src: 'battle', _r: 'roam_bandit', x: -49, z: 1.8, h: 2.0, stage: 'road' },
  // the eastern road, with a miniboss guarding the hoard at the end
  { id: 'komainu', src: 'battle', _r: 'roam_komainu', x: 36, z: 2.2, h: 1.8, stage: 'road' },
  { id: 'yuki', src: 'battle', _r: 'roam_yuki', x: 47, z: 1.6, h: 2.1, stage: 'road' },
  { id: 'spider', src: 'battle', _r: 'roam_spider', x: 58, z: 2.6, h: 1.9, stage: 'road' },
  { id: 'gasha', src: 'battle', _r: 'roam_gasha', x: 73, z: 1.8, h: 3.4, stage: 'road', boss: 1 },
];
const START = { x: -94, z: 1.8 };
let graceT = 0;
// the world, west to east: Willow ← Moonlit Bamboo Road → Festival → Neon Ward → Coast
export const WORLD = ['w_graves', 'w_mill', 'w_village', 'bamboo', 'road', 'festival', 'sakebar', 'nw_street', 'nw_teahouse', 'nw_snack', 'nw_roof', 'nw_express', 'harbor', 'e_dojo', 'e_light', 'e_whale'];
const ZONE = { frostbell: ['Frostbell Commons','Winter village · the dyer’s lane'], ring_concourse: ['Tournament Grounds','South concourse · Tournament Ring'], w_graves: ['Willow Graves', 'Willow · the old graveyard at the edge of the world'], w_mill: ['Watermill Stream', 'Willow · the mill race'], w_village: ['Willow Village', 'Willow · the river village'],
  bamboo: ['Moonlit Bamboo Road', 'Walk the long road · cross the stream · climb to the shrine'], road: ['Sunset Road', 'Festival · the lantern road'], festival: ['Festival Avenue', 'Festival · stalls and lanterns'], sakebar: ['Sake Bar Alley', 'Festival · the covered lane'],
  nw_street: ['Neon Ward Street', 'Neon Ward · the crossing'], nw_teahouse: ['Neon Teahouse', 'Neon Ward · the garden room'], nw_snack: ['Snack Bar', 'Neon Ward · a rainy-night snack'], nw_roof: ['Neon Ward Rooftop', 'Neon Ward · above the rain'], nw_express: ['Neon Expressway', 'Neon Ward · the elevated highway'],
  harbor: ['Pirate Harbor', 'Coast · the wharf'], e_dojo: ['Cliffside Dojo', 'Coast · the training deck'], e_light: ['Lighthouse Point', 'Coast · under the beam'], e_whale: ['Whalebone Shore', 'Coast · the end of the line'] };
// the regions you can start a roam in (each begins at its west end and runs east into the next)
export const REGIONS = [['w_graves', 'Willow', 'Graves · watermill · river village'], ['bamboo', 'Moonlit Bamboo Road', 'The long road, the stream, the shrine'], ['road', 'Festival', 'Sunset road · festival avenue · sake bar alley'],
  ['nw_street', 'Neon Ward', 'Street · teahouse · snack bar · rooftop · expressway'], ['harbor', 'Coast', 'Harbor · cliff dojo · lighthouse · whalebone shore'], ['frostbell','Frostbell Commons','Winter village · the dyer’s lane']];
const BOSSZ = { w_graves: 1, sakebar: 1, nw_express: 1, e_whale: 1 }, FILE = {};

export async function createRoam(host, cfg) {
  if (!document.getElementById('r3css')) { const st = document.createElement('style'); st.id = 'r3css'; st.textContent = CSS; document.head.appendChild(st); }
  const touch = matchMedia('(pointer:coarse)').matches;
  let quality = (() => { try { return localStorage.getItem('ls_r3q') || (touch ? 'low' : 'high'); } catch (_) { return touch ? 'low' : 'high'; } })();
  host.classList.add('roam3d'); if (touch) host.classList.add('touch');
  host.innerHTML = `<canvas></canvas>
    <div class="r3-hud"><i class="r3-ava" style="background-image:url(${cfg.ava})"></i><div><b></b><div class="r3-hp"><i></i></div><small></small></div></div>
    <div class="r3-zone"><b>MOONLIT BAMBOO ROAD</b><i>Walk the long road · cross the stream · climb to the shrine</i></div><div class="r3-fade"></div>
    <div class="r3-prompt"><kbd>E</kbd><span></span></div><div class="r3-banner"><b></b><span></span></div>
    <button class="r3-menu" aria-label="Pause menu"><i></i><i></i><i></i></button>
    <div class="r3-stick"><i></i></div><div class="r3-btns"><button class="act" type="button">ACT</button><button class="atk" type="button">STRIKE</button></div>
    <div class="r3-pause"><div class="r3-card"><h2>Paused</h2><p>Walk with WASD or the arrow keys (the stick on a phone). Strike an enemy first with J or Space for an Ambush: they start hurt and Exposed. If they reach you first, you're Ambushed and they start with Guard. E opens chests and picks things up.</p>
      <button data-m="resume" type="button">Resume</button><button data-m="settings" type="button">Settings</button><button data-m="stage" class="r3-stage" type="button"></button><button data-m="quality" class="r3-quality" type="button"></button><button data-m="exit" type="button">Exit to title</button></div></div>`;
  const $ = q => host.querySelector(q);
  const D = new Diorama($('canvas'), { quality, fogNear: 20, fogFar: 70, fogColor: 0x0c1430 });
  const small = Math.min(innerWidth, innerHeight) < 520;
  // ── the world: one long chain of areas, west to east, with the bamboo road in the middle; walking off either end of an
  // area loads the next one (a short fade), and every area remembers its beaten foes and opened chests for the visit
  let stations = [], walls = [], padUntil = 0, lineupActive=false;
  let FOES = [], ITEMS = [], NPCS = [], npcHome = null, PATHS_Z = BAM.PATHS, zone = 'bamboo', hero = null, fill = null, EX = [], entry = { x: START.x, z: START.z };
  const nearest = (x, z) => BAM.nearest(x, z, PATHS_Z);
  const MEM = {}, A = (n, x, z, h, o) => D.prop(I(n), x, z, h, o);
  const idleH = cfg.idleH || (cfg.frames.idle && cfg.frames.idle[0][3]) || 400;   // idleH: the body height without a paper outline, so the outline doesn't shrink the hero
  const pos = new T.Vector3(START.x, 0, START.z), vel = new T.Vector2(); let face = 1, atkT = 0, busy = false, paused = false, gone = false;
  function clearWorld() {
    const old = D.scene; D.scene = new T.Scene(); D.scene.fog = new T.Fog(0x0c1430, 20, 70); D.scene.background = new T.Color(0x0c1430);
    if (D.moon && D.moon.shadow && D.moon.shadow.map) D.moon.shadow.map.dispose();
    Object.assign(D, { spots: undefined, pool: undefined, billboards: [], updaters: [], backdropMesh: null, moon: null });
    old.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of o.material ? [].concat(o.material) : []) m.dispose(); });
    old.userData.bridgeDeckTexture?.dispose();
    if (old.environment && old.environment.dispose) old.environment.dispose();
  }
  function bambooFoes() {
    const F = B_FOES.map(f => Object.assign({}, f));
    const pool = (cfg.foePool || []).slice().sort(() => Math.random() - .5), rnd = (a, b) => a + Math.random() * (b - a);
    for (let i = F.length - 1; i >= 0; i--) { const f = F[i]; if (f.boss) continue;
      if (Math.random() < .2) { F.splice(i, 1); continue; }
      if (pool.length) { f.id = pool.pop(); f.src = 'battle'; }
      f.x += rnd(-3, 3); f.z = Math.max(.8, Math.min(3.4, f.z + rnd(-.8, .8)));
      if (Math.hypot(f.x - START.x, f.z - START.z) < 22) { if (f.x < START.x + 22) f.x = START.x + 22 + rnd(0, 6); } }
    // at most two enemies per area, guardian included: one boss and one regular foe
    const bosses = F.filter(f => f.boss), regs = F.filter(f => !f.boss), keep = [];
    if (bosses.length) keep.push(bosses[(Math.random() * bosses.length) | 0]);
    { const b = keep[0], ok = regs.filter(f => !b || Math.hypot(f.x - b.x, f.z - b.z) > 7 || Math.abs((f.y || 0) - (b.y || 0)) > 1.2); if (ok.length) keep.push(ok[(Math.random() * ok.length) | 0]); }   // never on the guardian's spot
    return keep.slice(0, cfg.maxFoes || 2);
  }
  // an arena area: a regular foe or two along the path, a guardian on the clearing at the end of each region, loot by the way
  const LOOTS = [['rp_pot', 'pot', 'Break the pot', .75], ['rp_barrel', 'pot', 'Smash the barrel', .9], ['rp_crates', 'pot', 'Break the crates', .9], ['rp_food', 'food', 'Eat the onigiri', .5], ['rp_elixir', 'elixir', 'Drink the elixir', .6], ['rp_chest', 'chest', 'Open the chest', .75]];
  function zoneSpawn(name, P) {
    const pool = (cfg.foePool || []).slice().sort(() => Math.random() - .5), pick = a => a.splice((Math.random() * a.length) | 0, 1)[0];
    // regular foes never stand on the guardian's spot or on each other: a foe hidden behind another's sprite gets engaged in its place
    const bc = BOSSZ[name] ? P.reduce((a, b) => Math.abs(b.x) < Math.abs(a.x) ? b : a) : null, far = (p, q, d) => Math.hypot(p.x - q.x, p.z - q.z) > d;
    let pts = P.filter(p => Math.abs(p.x) > 3.5 && p.x - P[0].x > 5 && P[P.length - 1].x - p.x > 5 && (!bc || far(p, { x: bc.x + 1.5, z: bc.z }, 7))); const F = [], IT = [];
    const nf = pts.length ? 1 + (Math.random() < .45 ? 1 : 0) : 0;
    for (let i = 0; i < nf && pts.length; i++) { const p = pick(pts); F.push({ id: pool.pop() || 'tanuki', src: 'battle', x: p.x, z: p.z, y: p.y, h: 2, stage: name }); pts = pts.filter(q => far(q, p, 6)); }
    if (BOSSZ[name]) { const c = P.reduce((a, b) => Math.abs(b.x) < Math.abs(a.x) ? b : a); F.push({ id: pool.pop() || 'tengu', src: 'battle', x: c.x + 1.5, z: c.z, y: c.y, h: 3, stage: name, boss: 1 });
      IT.push({ img: 'rp_rchest', kind: 'rchest', label: 'Open the guardian\'s hoard', h: .85, x: c.x + 4, z: c.z + .9, y: c.y, lock: F[F.length - 1].id }); }
    const lp = P.filter(p => p.x - P[0].x > 2.5 && P[P.length - 1].x - p.x > 2.5);
    for (let i = 0; name !== 'w_graves' && i < 3 && lp.length; i++) { const p = pick(lp), [img, kind, label, h] = LOOTS[(Math.random() * LOOTS.length) | 0]; IT.push({ img, kind, label, h, x: p.x + (Math.random() - .5), z: p.z + (Math.random() < .5 ? -.7 : .7), y: p.y }); }
    if (name === 'w_graves') {
      const hoard = IT.find(item => item.kind === 'rchest');
      const placements = [
        [-17.5, -.42, ...LOOTS[0]], // beside the western retaining wall
        [-6, 1.52, ...LOOTS[5]],    // beside the court's near shoulder
        [17.5, -.48, ...LOOTS[1]],  // on the mill-side stone verge
      ];
      Object.assign(hoard, { x: 4.6, z: -.65, yaw: .12 });
      return { FOES: F, ITEMS: [hoard, ...placements.map(([x, z, img, kind, label, h]) => {
        const p = P.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a);
        return { img, kind, label, h, x: p.x, z, y: p.y };
      })] };
    }
    return { FOES: F, ITEMS: IT };
  }
  function signpost(x, z, y, text, dir) {
    A('rg_signpost', x, z, 2, { y, blob: false });
    const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d'); g.font = '700 46px "Barlow Condensed",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(8,6,18,.72)'; const tw = Math.min(500, g.measureText(text).width + 90); g.fillRect(256 - tw / 2, 10, tw, 76); g.fillStyle = '#ffd27a'; g.fillText((dir < 0 ? '◀  ' : '') + text + (dir > 0 ? '  ▶' : ''), 256, 50);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
    s.position.set(x, y + 2.7, z); s.scale.set(3.2, .6, 1); D.scene.add(s);
  }
  async function loadZone(name, from) {
    clearWorld(); zone = name; const meta = ZONE[name] || [name, ''];
    const post = D.post.uniforms;
    post.amt.value = name === 'bamboo' ? .38 : 1;
    post.band.value = name === 'bamboo' ? .37 : .2;
    post.vig.value = name === 'bamboo' ? .22 : .42;
    stations = []; walls = [];
    if (name === 'ring_concourse') {
      const venue = await import('./ring_concourse.js');
      ({stations,walls}=await venue.buildConcourse(D,cfg.grounds));
      PATHS_Z = venue.paths; entry = venue.entry; EX = [];
      MEM[name] = {FOES:[],ITEMS:[]};
    } else if (name === 'frostbell') {
      const village = await import('./frostbell_village.js');
      await village.buildCommons(D);
      PATHS_Z = village.paths; entry = {x:0,z:2};
      EX = [-1,1].map(dir=>{
        const end=dir<0?PATHS_Z[0][0]:PATHS_Z[0].at(-1);
        return {x:end.x,z:end.z,y:end.y,dir,leave:true};
      });
      MEM[name] = {FOES:[],ITEMS:[]};
    } else if (name === 'bamboo') {
      await buildBambooRoam(D); D.renderer.toneMappingExposure = 1.27; D.setFX({}); try { D.envLight(); } catch (_) {}
      PATHS_Z = BAM.PATHS;
      if (!MEM.bamboo) MEM.bamboo = { FOES: bambooFoes(), ITEMS: B_ITEMS.map(i => Object.assign({}, i, { done: false })) };
      EX = [{ x: -96, dir: -1, to: 'w_village', z: 1.6, y: 0 }, { x: 78, dir: 1, to: 'road', z: 2.2, y: 0 }];
      entry = from === 'east' ? { x: 76, z: 2.2 } : { x: START.x, z: START.z };
    } else {
      const mod = await import('./scene_' + (FILE[name] || name) + '.js'); await mod.build(D, 1, name);
      for (let i = 0; i < 60; i++) for (const u of D.updaters) u(i / 60, 1 / 60);
      D.renderer.toneMappingExposure = (mod.PRESET && mod.PRESET.exposure) || 1.75; const lk = look(name, mod.PRESET); D.setFX(lk); try { D.envLight({ env: lk.env }); } catch (_) {}
      const P = walkPath(D); PATHS_Z = [P]; const i = WORLD.indexOf(name), a = P[0], b = P[P.length - 1];
      EX = []; if (WORLD[i - 1]) EX.push({ x: a.x, dir: -1, to: WORLD[i - 1], z: a.z, y: a.y }); if (WORLD[i + 1]) EX.push({ x: b.x, dir: 1, to: WORLD[i + 1], z: b.z, y: b.y });
      entry = from === 'east' ? { x: b.x - 1.4, z: b.z } : { x: a.x + 1.4, z: a.z };
      if (!MEM[name]) MEM[name] = zoneSpawn(name, P);
    }
    if (!npcHome) npcHome = name;
    if (!cfg.grounds && name === npcHome && !MEM[name].NPCS) {
      const P = PATHS_Z[0], pts = name === 'bamboo' ? [-87, 6, 41].map(x => { const n = nearest(x, .2); return { x: n.px, z: n.pz - .5, y: n.y }; })
        : [.32, .58, .8].map(u => { const q = P[Math.min(P.length - 1, Math.round(u * (P.length - 1)))]; return { x: q.x, z: q.z - .5, y: q.y }; });
      MEM[name].NPCS = (cfg.npcs || []).slice(0, 3).map((n, i) => Object.assign({ used: false }, n, pts[i]));
    }
    NPCS = MEM[name].NPCS || [];
    extendApproaches(D.scene, name, PATHS_Z[0]);
    await dressRoute(D, name, PATHS_Z[0]);
    FOES = MEM[name].FOES; ITEMS = MEM[name].ITEMS; try { cfg.music && cfg.music(name); } catch (_) {}
    if (cfg.single) EX.forEach(ex => { ex.leave = 1; });   // a single zone (a bracket run's free-roam stop): both ends lead back out
    for (const ex of EX) signpost(ex.x - ex.dir * .2, ex.z - 1.1, ex.y, name==='frostbell' ? 'Leave the village' : ex.leave ? (cfg.leaveLabel || 'Back to the road') : (ZONE[ex.to] || [ex.to])[0], ex.dir);
    fill = new T.PointLight(0xffe2c0, 9, 7, 1.4); D.scene.add(fill);
    for (const it of ITEMS) {
      it.chest = it.kind === 'chest' || it.kind === 'rchest' ? makeRoamChest(D, it) : null;
      it.mesh = it.chest ? it.chest.mesh : await A(it.img, it.x, it.z, it.h, { y: it.y || 0 });
      if (it.done && !it.chest) it.mesh.visible = false;
    }
    for (const n of NPCS) { n.mesh = await D.prop(n.url, n.x, n.z, n.h || 1.75, { y: n.y || 0, flip: 1, blob: false }); n.blob = D.blob(n.x, n.z, .6, n.y || 0); if (n.used) { n.mesh.material = n.mesh.material.clone(); n.mesh.material.color.set(0x8a8a8a); } }
    for (const f of FOES) {
      if (f.beaten) continue;
      Object.assign(f, { st: 'idle', t: 0, x0: f.x0 ?? f.x, z0: f.z0 ?? f.z }); f.x = f.x0; f.z = f.z0;
      let url = f.src ? (cfg.foeArt ? await cfg.foeArt(f.id) : GAMEIMG + 'foe_' + f.id + '.webp') : I('foe_' + f.id); if (!f.src && cfg.paper) url = await cfg.paper(url);   // roam-only foes get the paper outline too
      f.mesh = await D.prop(url, f.x, f.z, f.h, { y: f.y || 0, flip: 1, blob: false }); f.base = f.mesh.scale.y; f.blob = D.blob(f.x, f.z, f.boss ? 1 : .7, f.y || 0);
    }
    hero = D.actor(cfg.atlas, cfg.frames, idleH / (cfg.grounds ? cfg.grounds.ringHeight(cfg.grounds.heroId) : 1.75), { fps: 10, glide: cfg.glide, blob: !cfg.grounds });
    pos.set(entry.x, 0, entry.z); { const n = nearest(pos.x, pos.z); pos.y = n.y; } vel.set(0, 0); graceT = 2.5; first = true;
    $('.r3-zone b').textContent = meta[0].toUpperCase(); $('.r3-zone i').textContent = meta[1]; $('.r3-zone').style.opacity = 1; clearTimeout(zT); zT = setTimeout(() => { { const z = $('.r3-zone'); if (z) z.style.opacity = 0; } }, 3200);
  }
  let zT = 0, first = true;
  async function travel(to, from) {
    if (busy) return; busy = true; for (const k in keys) keys[k] = 0; jv = { x: 0, y: 0 };
    const fd = $('.r3-fade'); fd.style.opacity = 1; await new Promise(r => setTimeout(r, 480));
    D.paused = true; try { await loadZone(to, from); } catch (e) { console.warn('roam zone', to, e); }
    if (gone) return; D.paused = paused; hud(); fd.style.opacity = 0; busy = false;
  }
  await loadZone(cfg.grounds ? 'ring_concourse' : (cfg.start==='frostbell' || WORLD.includes(cfg.start)) ? cfg.start : 'bamboo', 'west');   // cfg.start: which area the roam begins in

  // ── HUD ──
  $('.r3-hud b').textContent = cfg.name.toUpperCase();
  function hud() { const s = cfg.stats(); $('.r3-hp i').style.width = Math.max(0, Math.min(100, s.hp / s.max * 100)) + '%'; $('.r3-hud small').textContent = `${s.hp} / ${s.max} HP · ${s.mon} Mon`; }
  hud(); setTimeout(() => { { const z = $('.r3-zone'); if (z) z.style.opacity = 0; } }, 3200);
  function pop(txt, wp, col) { const v = wp.clone().project(D.camera); const el = document.createElement('div'); el.className = 'r3-pop'; el.textContent = txt; if (col) el.style.color = col; el.style.left = (v.x * .5 + .5) * host.clientWidth + 'px'; el.style.top = (-v.y * .5 + .5) * host.clientHeight + 'px'; host.appendChild(el); setTimeout(() => el.remove(), 1400); }
  let bT = 0; function banner(t, sub, ms = 1600) { const b = $('.r3-banner'); b.querySelector('b').textContent = t; b.querySelector('span').textContent = sub || ''; b.classList.add('on'); clearTimeout(bT); if (ms) bT = setTimeout(() => b.classList.remove('on'), ms); }

  // ── input ──
  const keys = {};
  const kd = e => { if (paused || busy || gone) { if (e.code === 'Escape' && paused) { e.preventDefault(); e.stopImmediatePropagation(); setPause(false); } return; }
    keys[e.code] = 1; if (e.code === 'KeyE' || e.code === 'Enter') act(); if (e.code === 'KeyJ' || e.code === 'Space' || e.code === 'KeyK') { e.preventDefault(); strike(); }
    if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); e.stopImmediatePropagation(); setPause(true); } };
  const ku = e => { keys[e.code] = 0; };
  addEventListener('keydown', kd, true); addEventListener('keyup', ku, true);
  const stick = $('.r3-stick'), knob = stick.firstElementChild; let jv = { x: 0, y: 0 }, jid = null;
  const jmove = e => { const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), L = Math.hypot(dx, dy), m = r.width * .38, k = Math.min(1, L / m); jv = { x: dx / (L || 1) * k, y: dy / (L || 1) * k }; knob.style.transform = `translate(${jv.x * m}px,${jv.y * m}px)`; };
  stick.addEventListener('pointerdown', e => { jid = e.pointerId; stick.setPointerCapture(jid); jmove(e); });
  stick.addEventListener('pointermove', e => { if (e.pointerId === jid) jmove(e); });
  const jend = () => { jid = null; jv = { x: 0, y: 0 }; knob.style.transform = ''; }; stick.addEventListener('pointerup', jend); stick.addEventListener('pointercancel', jend);
  $('.r3-btns .act').onclick = () => act(); $('.r3-btns .atk').onclick = () => strike();
  $('.r3-menu').onclick = () => setPause(true);
  { const sb = $('.r3-stage'); if (cfg.stageLabel) sb.textContent = cfg.stageLabel(); else sb.remove(); }
  const qb = $('[data-m=quality]'); qb.textContent = 'Graphics: ' + (quality === 'high' ? 'High' : 'Low') + ' (restarts free roam)';
  host.querySelector('.r3-pause').onclick = e => { const m = e.target.dataset && e.target.dataset.m; if (!m) return;
    if (m === 'resume') setPause(false);
    if (m === 'settings') cfg.settings && cfg.settings();
    if (m === 'stage' && cfg.pickStage) cfg.pickStage().then(() => { $('.r3-stage').textContent = cfg.stageLabel(); });
    if (m === 'quality') { try { localStorage.setItem('ls_r3q', quality === 'high' ? 'low' : 'high'); } catch (_) {} if (cfg.single) { quality = quality === 'high' ? 'low' : 'high'; qb.textContent = 'Graphics: ' + (quality === 'high' ? 'High' : 'Low') + ' (from the next zone)'; return; } destroy(); cfg.restart && cfg.restart(); }
    if (m === 'exit') leave(); };
  function leave() { if (gone) return; destroy(); cfg.exit(); }
  if (cfg.exitLabel) $('[data-m=exit]').textContent = cfg.exitLabel;
  function setPause(on) { paused = on; $('.r3-pause').classList.toggle('on', on); D.paused = on; for (const k in keys) keys[k] = 0; }

  // ── actions ──
  let near = null;
  function nearestFoe(r) { let best = null, bd = r; for (const f of FOES) { if (f.beaten || Math.abs((f.y || 0) - pos.y) > 1.2) continue; const d = Math.hypot(f.x - pos.x, f.z - pos.z); if (d < bd) { bd = d; best = f; } } return best; }
  function strike() {
    if (busy || paused || atkT > 0) return; atkT = .38; hero.set(cfg.frames.jab ? 'jab' : 'idle'); cfg.sfx && cfg.sfx('swing');
    if (cfg.grounds && padUntil>performance.now() && stations.some(s=>s.id==='rail' && Math.hypot(pos.x-s.x,pos.z-s.z)<2.8)) {
      const landed=D.time%3.6<.7; banner(landed?'Clean timing':'Wait for the extension',landed?'Your rival leaves the pad open.':'Watch their lead shoulder.',850);
      if(landed) padUntil=0;
    }
    const f = nearestFoe(2.4); if (f && Math.sign(f.x - pos.x || face) === face) { engage(f, 'ambush'); return; }
    for (const it of ITEMS) if (!it.done && it.kind === 'pot' && Math.hypot(it.x - pos.x, it.z - pos.z) < 1.9) use(it);
  }
  async function visitStation(id) {
    busy=true; for(const k in keys) keys[k]=0; jv={x:0,y:0};
    try {
      const result=await cfg.grounds.visit(id);
      if(gone) return;
      if(result==='fight'){
        lineupActive=true;host.classList.add('away');D.paused=true;
        try{
          if(!await cfg.grounds.prepareLineup())return;
          const {presentLineup}=await import('./tournament_lineup.js');
          hero.root.removeFromParent();clearWorld();D.scene.add(hero.root);
          D.updaters.push((time,dt)=>{hero.t+=dt;hero.draw();});
          await presentLineup(D,host,hero,cfg.grounds);
        }catch(error){console.warn('Tournament roll call',error);}finally{
          host.classList.remove('away');lineupActive=false;
          destroy();cfg.exit('fight');
        }
        return;
      }
      if(result==='pad'){padUntil=performance.now()+9000;banner('Practice pad',touch?'Tap STRIKE on the next extension':'Strike with J on the next extension',1250);}
    } finally {if(!gone){busy=false;hud();}}
  }
  function act() { if (busy || paused || !near) return; if(near.station){visitStation(near.id);return;} if (near.foe) { engage(near, 'ambush'); return; } if (near.npc) { chat(near); return; } use(near); }
  async function chat(n) {
    busy = true; for (const k in keys) keys[k] = 0; jv = { x: 0, y: 0 }; face = Math.sign(n.x - pos.x) || face; $('.r3-prompt').style.display = 'none';
    let r = null; try { r = await cfg.npcTalk(n.id); } catch (e) { console.warn('roam npc', e); }
    if (gone) return; n.used = true; if (n.mesh) { n.mesh.material = n.mesh.material.clone(); n.mesh.material.color.set(0x8a8a8a); }
    if (r && r.text) pop(r.text, n.mesh.position.clone().add(new T.Vector3(0, (n.h || 1.75) + .3, 0)), r.col || '#ffe9b0');
    hud(); busy = false;
  }
  function use(it) {
    if (it.done) return;
    if (it.kind === 'rchest' && FOES.some(f => f.id === it.lock && !f.beaten)) { banner('Sealed', it.lock === 'nue' ? 'Beat the shrine guardian first' : it.lock === 'gasha' ? 'Beat the Gashadokuro first' : 'Beat this area\'s guardian first'); return; }
    it.done = true; const at = it.mesh.position.clone().add(new T.Vector3(0, it.h + .3, 0));
    const r = cfg.loot(it.kind) || {}; if (r.text) pop(r.text, at, r.col);
    if (it.chest) it.chest.open(); else it.mesh.visible = false;
    hud();
  }
  async function engage(f, how) {
    if (busy) return; busy = true; f.st = 'caught'; for (const k in keys) keys[k] = 0; jv = { x: 0, y: 0 };
    if (how === 'ambush') { D.post.uniforms.flash.value = .5; f.kb = .6; banner('Ambush!', 'You struck first: the rival starts hurt and Exposed', 900); }
    else banner('Ambushed!', 'They caught you: the rival starts with Guard', 900);
    await new Promise(r => setTimeout(r, 900));
    host.classList.add('away'); D.paused = true;
    const bridgeX = zone === 'bamboo' && f.stage !== 'shrine' ? bridgeEncounter(f.x) : null;
    const stage = bridgeX != null ? 'bridge' : f.stage === 'bridge' && zone === 'bamboo' ? 'road' : f.stage;
    const win = await cfg.engage(f.id, how, stage, bridgeX);
    if (gone) return; if (win === 'leave') { leave(); return; }
    host.classList.remove('away'); D.paused = false; hud();
    if (win) { f.beaten = true; f.st = 'down'; f.t = 0; const r = cfg.loot('win') || {}; if (r.text) pop(r.text, pos.clone().add(new T.Vector3(0, 2.3, 0)), r.col); hud(); if (f.boss) banner('Clear!', f.id === 'nue' ? 'The sealed offering opens' : 'The hoard is yours to open', 1800); }
    else { f.st = 'idle'; f.x = f.x0; f.z = f.z0; f.mesh.position.set(f.x, f.y || 0, f.z); pos.set(entry.x, 0, entry.z); banner('K.O.', zone === 'bamboo' ? 'You wake up at the start of the road' : 'You come to where you walked in', 2200); }
    busy = false;
  }

  // ── loop ──
  const camOff = small ? new T.Vector3(0, 6.2, 11) : new T.Vector3(0, 7.6, 13.5);
  const gateCam=new T.Vector3(0,small?6.1:6.05,small?20:21.2);
  const commonsCam=new T.Vector3(0,small?6.7:6.2,small?13:15);
  const bambooCam = small ? new T.Vector3(0, 4.7, 11) : new T.Vector3(0, 5.25, 13.5);
  const camPos = new T.Vector3(), lookAt = new T.Vector3();
  D.frame((dt, t) => {
    if (gone || lineupActive) return;
    let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + jv.x;
    let iz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + jv.y;
    if (busy) ix = iz = 0;
    const L = Math.hypot(ix, iz); if (L > 1) { ix /= L; iz /= L; }
    const sp = 5.2; vel.x += (ix * sp - vel.x) * Math.min(1, dt * 12); vel.y += (iz * sp - vel.y) * Math.min(1, dt * 12);
    let nx = pos.x + vel.x * dt, nz = pos.z + vel.y * dt; let n = nearest(nx, nz);
    if (n.over > 0) { const k = n.w / n.d; nx = n.px + (nx - n.px) * k; nz = n.pz + (nz - n.pz) * k; n = nearest(nx, nz); }
    if(walls.length && (nx!==pos.x || nz!==pos.z)){
      [nx,nz]=slideOnPlaza(pos.x,pos.z,nx,nz,walls,(x,z)=>nearest(x,z).over<=.002);
    }
    pos.x = nx; pos.z = nz; pos.y += (n.y - pos.y) * Math.min(1, dt * 14);
    // walking off the end of the area: on to the next one
    if (!busy && !paused) for (const ex of EX) if ((ex.dir < 0 && ix < -.3 && pos.x <= ex.x + .3) || (ex.dir > 0 && ix > .3 && pos.x >= ex.x - .3)) { if (ex.leave) leave(); else travel(ex.to, ex.dir > 0 ? 'west' : 'east'); break; }
    if (gone) return;   // just walked out of a single zone
    hero.root.position.copy(pos); fill.position.set(pos.x - .6, pos.y + 2.2, pos.z + 2.4);
    atkT = Math.max(0, atkT - dt);
    const moving = Math.hypot(vel.x, vel.y) > .6; if (atkT <= 0) hero.set(moving ? 'run' : 'idle');
    if (Math.abs(vel.x) > .3) face = vel.x > 0 ? 1 : -1; hero.face = face; hero.fps = atkT > 0 ? 8 : moving ? 6 + Math.hypot(vel.x, vel.y) * 1.2 : 2;
    const tgt = new T.Vector3(pos.x + vel.x * .35, pos.y, pos.z + vel.y * .2), want = tgt.clone().add(cfg.grounds?gateCam:zone==='frostbell'?commonsCam:zone==='bamboo'?bambooCam:camOff);
    if (first) { camPos.copy(want); lookAt.copy(tgt); first = false; }
    camPos.lerp(want, Math.min(1, dt * 3.2)); lookAt.lerp(tgt.clone().add(new T.Vector3(0, cfg.grounds?3.45:zone==='frostbell'?2.15:zone==='bamboo'?1.55:1.1, -1.4)), Math.min(1, dt * 4));
    D.camera.position.copy(camPos); D.camera.lookAt(lookAt); D.focus = pos; D.followShadow(pos); D.fadeFor(pos);
    D.post.uniforms.flash.value = Math.max(0, D.post.uniforms.flash.value - dt * 1.8);
    // foes: idle breath → notice (!) → close in; touching you = Ambushed
    if (graceT > 0 && !paused) graceT -= dt;
    for (const f of FOES) {
      f.t += dt; const fy = f.y || 0;
      if (f.st === 'down') { f.mesh.rotation.z = Math.min(1.3, f.t * 3); f.mesh.material.opacity = Math.max(0, 1 - f.t); f.mesh.material.transparent = true; if (f.t > 1.1) { f.mesh.visible = false; f.blob.visible = false; } continue; }
      if (f.beaten) continue;
      f.mesh.scale.y = f.base * (1 + Math.sin(t * 2.4 + f.x) * .018);
      if (f.kb) { f.kb = Math.max(0, f.kb - dt * 2); f.mesh.material.emissive.set(0xffffff); f.mesh.material.emissiveIntensity = f.kb * 2; }
      if (busy || paused || Math.abs(fy - pos.y) > 1.2) continue;
      const dx = pos.x - f.x, dz = pos.z - f.z, d = Math.hypot(dx, dz);
      if (f.st === 'idle' && d < 6.5 && graceT <= 0) { f.st = 'alert'; f.t = 0; cfg.sfx && cfg.sfx('alert'); }
      if (f.st === 'alert') { if (d > 9) f.st = 'idle'; else if (f.t > .7) { const v = f.boss ? 1.6 : 2.3; f.x += dx / d * v * dt; f.z += dz / d * v * dt; const m = nearest(f.x, f.z); if (m.over > 0) { f.x = m.px; f.z = m.pz; } f.mesh.position.set(f.x, fy, f.z); f.blob.position.set(f.x, fy + .02, f.z); f.mesh.scale.x = dx > 0 ? -Math.abs(f.mesh.scale.x) : Math.abs(f.mesh.scale.x); }
        if (d < 1.15 && atkT <= 0) engage(f, 'ambushed'); }
    }
    // "!" over alert foes
    host.querySelectorAll('.r3-bang').forEach(e => e.remove());
    for (const f of FOES) if (f.st === 'alert' && !f.beaten && !busy) { const v = f.mesh.position.clone().add(new T.Vector3(0, f.h + .25, 0)).project(D.camera); const b = document.createElement('div'); b.className = 'r3-bang'; b.textContent = '!'; b.style.left = (v.x * .5 + .5) * host.clientWidth + 'px'; b.style.top = (-v.y * .5 + .5) * host.clientHeight + 'px'; host.appendChild(b); }
    // prompts
    near = null; let best = 1.9;
    for (const spot of stations) {
      const d=Math.hypot(spot.x-pos.x,spot.z-pos.z);
      if(d<best){best=d;near=spot;}
    }
    for (const it of ITEMS) { if (it.done) continue; const d = Math.hypot(it.x - pos.x, it.z - pos.z); if (d < best && Math.abs((it.y || 0) - pos.y) < 1) { best = d; near = it; } }
    for (const n of NPCS) { if (n.used) continue; const d = Math.hypot(n.x - pos.x, n.z - pos.z); if (d < Math.max(best, 2.2) && Math.abs((n.y || 0) - pos.y) < 1) { best = d; near = n; } }
    // NPCs breathe and face you
    for (const n of NPCS) if (n.mesh) { n.mesh.scale.y = (n.base = n.base || n.mesh.scale.y) * (1 + Math.sin(t * 2 + n.x) * .015); n.mesh.scale.x = (pos.x > n.x ? 1 : -1) * Math.abs(n.mesh.scale.x); }
    if (gone) return;
    const pr = $('.r3-prompt');
    if (near && !busy) { pr.style.display = 'block'; pr.lastChild.textContent = near.label; pr.firstChild.textContent = touch ? 'ACT' : 'E'; } else pr.style.display = 'none';
  });
  function destroy() { clearTimeout(zT); clearTimeout(bT); gone = true; D.paused = true; D.dead = true; removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); try { D.renderer.dispose(); D.renderer.forceContextLoss(); } catch (_) {} host.innerHTML = ''; }
  banner('', '', 1);
  window.__R3 = { pos, get NPCS() { return NPCS; }, get FOES() { return FOES; }, get ITEMS() { return ITEMS; }, get zone() { return zone; }, travel };
  return { destroy, pause: setPause };
}
