// Soho Nail Lounge — salonun kristal avizesi, kodla kurulur. Yavaşça sallanır, kristaller ışık saçar.
import * as THREE from "three";
import { RoomEnvironment } from "./vendor/three/addons/RoomEnvironment.js";

const cv = document.getElementById("chand");
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 1.05;
R.outputColorSpace = THREE.SRGBColorSpace;

const S = new THREE.Scene();
const pm = new THREE.PMREMGenerator(R);
S.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
S.environmentIntensity = 0.9;
const C = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
C.position.set(0, -0.6, 11);
C.lookAt(0, 0.2, 0);

const warm = new THREE.PointLight(0xffc27a, 30, 12, 1.6); warm.position.set(0, 0.2, 0); S.add(warm);
const key = new THREE.DirectionalLight(0xfff0dc, 1.4); key.position.set(4, 6, 7); S.add(key);
const rim = new THREE.DirectionalLight(0xd8a24a, 1.6); rim.position.set(-6, 1, -4); S.add(rim);

const gold = new THREE.MeshPhysicalMaterial({ color: 0xd9ad5b, metalness: 1, roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.15 });
const goldDark = new THREE.MeshPhysicalMaterial({ color: 0x9c7432, metalness: 1, roughness: 0.35 });
const crystal = new THREE.MeshPhysicalMaterial({
  color: 0xfff6ea, metalness: 0.25, roughness: 0.04, transparent: true, opacity: 0.82,
  iridescence: 0.7, iridescenceIOR: 1.6, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 3.2,
  emissive: 0x3a2410, emissiveIntensity: 0.35, specularIntensity: 1, flatShading: true,
});
const wax = new THREE.MeshPhysicalMaterial({ color: 0xfff6e8, roughness: 0.45, sheen: 0.5, transmission: 0.25, thickness: 0.2 });
const flameM = new THREE.MeshBasicMaterial({ color: 0xffd28a, toneMapped: false });

const A = new THREE.Group(); // avize (sallanır)
S.add(A);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// orta gövde: üst üste döndürülmüş profiller (lathe)
function lathe(pts, mat, seg = 48) {
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);
  A.add(m); return m;
}
lathe([[0, 3.2], [0.05, 3.2], [0.05, 1.6], [0.16, 1.5], [0.22, 1.35], [0.12, 1.2], [0.09, 0.9], [0.2, 0.7], [0.32, 0.5], [0.34, 0.35], [0.18, 0.2], [0.1, 0.0], [0.24, -0.2], [0.42, -0.45], [0.38, -0.6], [0.16, -0.75], [0.1, -1.0], [0.18, -1.2], [0.06, -1.5], [0, -1.6]], gold);
// gövdedeki kristal küre
const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), crystal); orb.position.y = 0.95; A.add(orb);
// tavana zincir halkaları
for (let i = 0; i < 9; i++) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 20), goldDark);
  ring.position.y = 3.3 + i * 0.13; ring.rotation.y = (i % 2) * Math.PI / 2; A.add(ring);
}

// kollar: iki kat, her biri S kıvrımlı boru + mum + kristal damla
const drops = [], beads = [];
function tier(n, rad, y, drop, phase) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + phase, ca = Math.cos(a), sa = Math.sin(a);
    const P = (r, h) => V(ca * r, y + h, sa * r);
    const curve = new THREE.CatmullRomCurve3([P(0.25, 0.05), P(rad * 0.35, -drop), P(rad * 0.75, -drop * 0.9), P(rad * 0.98, -drop * 0.25), P(rad, 0.15)]);
    A.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.045, 10), gold));
    // kıvrımın altındaki küçük spiral süs
    const cur = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 24, Math.PI * 1.5), gold);
    cur.position.copy(P(rad * 0.55, -drop - 0.12)); cur.lookAt(P(rad * 2, -drop - 0.12)); A.add(cur);
    // mum tabağı + mum + alev
    const top = P(rad, 0.15);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.08, 0.12, 24), gold); cup.position.copy(top); A.add(cup);
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.42, 16), wax); candle.position.copy(top).y += 0.27; A.add(candle);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), flameM); fl.scale.set(1, 1.9, 1); fl.position.copy(top).y += 0.55; A.add(fl);
    flames.push(fl);
    // tabaktan sarkan damla
    drops.push({ p: top.clone().add(V(0, -0.32, 0)), s: 1 });
    // kollar arasında boncuk dizisi (salkım)
    const b = (((i + 1) / n) * Math.PI * 2) + phase, cb = Math.cos(b), sb = Math.sin(b);
    const p0 = top.clone().add(V(0, -0.1, 0)), p1 = V(cb * rad, y + 0.05, sb * rad);
    const sag = 0.55 + rad * 0.05;
    for (let k = 1; k < 14; k++) {
      const t = k / 14, q = p0.clone().lerp(p1, t); q.y -= Math.sin(t * Math.PI) * sag;
      beads.push(q);
    }
  }
}
const flames = [];
tier(8, 2.35, -0.55, 0.55, 0);
tier(6, 1.35, 0.55, 0.4, Math.PI / 6);
// alttan sarkan uzun kristal salkım
for (let k = 0; k < 7; k++) beads.push(V(0, -1.75 - k * 0.17, 0));
drops.push({ p: V(0, -3.05, 0), s: 1.7 });
// ortadaki halka etrafında kısa salkımlar
for (let i = 0; i < 12; i++) {
  const a = i / 12 * Math.PI * 2;
  for (let k = 0; k < 5; k++) beads.push(V(Math.cos(a) * 0.55, -0.55 - k * 0.15, Math.sin(a) * 0.55));
  drops.push({ p: V(Math.cos(a) * 0.55, -1.38, Math.sin(a) * 0.55), s: 0.75 });
}
const ringMid = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.03, 10, 64), gold); ringMid.rotation.x = Math.PI / 2; ringMid.position.y = -0.48; A.add(ringMid);

// boncuklar (instanced oktahedron)
const bg = new THREE.OctahedronGeometry(0.055, 0);
const BI = new THREE.InstancedMesh(bg, crystal, beads.length);
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), sc = new THREE.Vector3();
beads.forEach((p, i) => { q4.setFromEuler(new THREE.Euler(0, i * 0.7, 0)); sc.set(1, 1.35, 1); m4.compose(p, q4, sc); BI.setMatrixAt(i, m4); });
A.add(BI);
// damla kristaller: yontulmuş gözyaşı (lathe, az segmentli = faset)
const dropGeo = new THREE.LatheGeometry([[0, 0.34], [0.05, 0.3], [0.12, 0.12], [0.13, 0.0], [0.09, -0.16], [0, -0.42]].map(([r, y]) => new THREE.Vector2(r, y)), 8);
dropGeo.computeVertexNormals();
const dropMeshes = drops.map(({ p, s }) => {
  const m = new THREE.Mesh(dropGeo, crystal); m.position.copy(p); m.scale.setScalar(s); A.add(m); return m;
});


// mum alevlerinin etrafında sıcak ışık hâleleri + avizenin ortasında yumuşak parlama
const haloTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,236,190,1)"); g.addColorStop(0.12, "rgba(255,205,130,.75)"); g.addColorStop(0.4, "rgba(255,160,70,.18)"); g.addColorStop(1, "rgba(255,140,50,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
})();
const halos = flames.map((f) => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85, toneMapped: false }));
  sp.position.copy(f.position); sp.scale.setScalar(0.9); A.add(sp); return sp;
});
const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.35, toneMapped: false }));
core.position.set(0, -0.2, 0); core.scale.setScalar(7.5); A.add(core);
// kristal yüzeylerinden kayan ışık (parıltı tarama): boncukların renk tonunu zamanla oynatır
const tint = new THREE.Color();

// parıltılar (kristallerin üstünde yanıp sönen yıldızlar)
const sparkTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,250,235,1)"); g.addColorStop(0.15, "rgba(255,230,180,.8)"); g.addColorStop(1, "rgba(255,200,120,0)");
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  x.strokeStyle = "rgba(255,248,230,.9)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(32, 2); x.lineTo(32, 62); x.moveTo(2, 32); x.lineTo(62, 32); x.stroke();
  const t = new THREE.CanvasTexture(c); return t;
})();
const SP = [...beads.filter((_, i) => i % 3 === 0), ...drops.map((d) => d.p)];
const spGeo = new THREE.BufferGeometry().setFromPoints(SP);
const ph = new Float32Array(SP.length).map(() => Math.random() * 100);
spGeo.setAttribute("ph", new THREE.BufferAttribute(ph, 1));
const spMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { t: { value: 0 }, map: { value: sparkTex }, px: { value: R.getPixelRatio() } },
  vertexShader: `attribute float ph; uniform float t; uniform float px; varying float a;
    void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv;
      float k=sin(t*1.7+ph*6.28)*.5+.5; a=pow(k,10.); gl_PointSize=(14.+60.*a)*px*(6./-mv.z); }`,
  fragmentShader: `uniform sampler2D map; varying float a; void main(){ vec4 c=texture2D(map,gl_PointCoord); gl_FragColor=vec4(c.rgb,c.a*a); }`,
});
A.add(new THREE.Points(spGeo, spMat));

// havada süzülen altın toz
const dust = new THREE.BufferGeometry();
const DN = 160, dp = new Float32Array(DN * 3);
for (let i = 0; i < DN; i++) { dp[i * 3] = (Math.random() - 0.5) * 12; dp[i * 3 + 1] = (Math.random() - 0.5) * 9; dp[i * 3 + 2] = (Math.random() - 0.5) * 6; }
dust.setAttribute("position", new THREE.BufferAttribute(dp, 3));
const dustP = new THREE.Points(dust, new THREE.PointsMaterial({ map: sparkTex, size: 0.06, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffd9a0 }));
S.add(dustP);

// boyut
function size() {
  const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  R.setSize(w, h, false); C.aspect = w / h;
  const narrow = w / h < 0.9;
  C.position.z = narrow ? 14.5 : 11; C.fov = 30; C.updateProjectionMatrix();
  spMat.uniforms.px.value = R.getPixelRatio();
}
new ResizeObserver(size).observe(cv); size();

const mouse = { x: 0, y: 0 };
addEventListener("pointermove", (e) => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; });
let scrollK = 0;
addEventListener("scroll", () => { scrollK = Math.min(1, scrollY / innerHeight); }, { passive: true });

let vis = true;
new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(cv);
const clock = new THREE.Clock();
A.position.y = 0.6;
R.setAnimationLoop(() => {
  if (!vis) return;
  const t = clock.getElapsedTime();
  A.rotation.y = t * 0.12 + mouse.x * 0.35 + scrollK * 1.2;
  A.rotation.z = Math.sin(t * 0.7) * 0.025 + mouse.x * -0.03;
  A.rotation.x = Math.sin(t * 0.53) * 0.02 + mouse.y * 0.04;
  A.position.y = 0.6 + scrollK * 1.2;
  flames.forEach((f, i) => { const k = 1 + Math.sin(t * 13 + i * 2.1) * 0.08 + Math.sin(t * 7.3 + i) * 0.06; f.scale.set(k, 1.9 * k, k); halos[i].scale.setScalar(0.85 * k + 0.05); halos[i].material.opacity = 0.7 + (k - 1) * 2; });
  core.material.opacity = 0.32 + Math.sin(t * 1.3) * 0.04;
  crystal.emissiveIntensity = 0.3 + Math.max(0, Math.sin(t * 0.9)) * 0.25; crystal.iridescenceThicknessRange = [100 + Math.sin(t * 0.5) * 80, 400 + Math.cos(t * 0.4) * 120];
  warm.intensity = 30 + Math.sin(t * 9) * 1.5;
  dropMeshes.forEach((m, i) => { m.rotation.y = t * 0.6 + i; });
  spMat.uniforms.t.value = t;
  dustP.rotation.y = t * 0.02; dustP.position.y = Math.sin(t * 0.2) * 0.2;
  R.render(S, C);
});
window.__avize = true;
