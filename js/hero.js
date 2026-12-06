// Shared 3D hero builder (placeholder low-poly model). Later we can swap this for real GLB models.
const CLOTH = { warrior: 0x7a2e2e, archer: 0x2f6b45, mage: 0x3b3a8f };
// Joint angles [x rotation, z rotation]. aL/aR = arms, lL/lR = legs, w = weapon world tilt
const POSES = {
  warrior: { idle:{aL:[0,-.12],aR:[0,.12],lL:[0,0],lR:[0,0],w:.1}, fight:{aL:[-.9,-.35],aR:[-1.15,.1],lL:[.25,-.15],lR:[-.35,.18],w:.9} },
  archer:  { idle:{aL:[0,-.12],aR:[0,.12],lL:[0,0],lR:[0,0],w:0},  fight:{aL:[-1.5,-.05],aR:[-1.2,.55],lL:[.2,-.2],lR:[-.25,.2],w:0} },
  mage:    { idle:{aL:[0,-.12],aR:[0,.12],lL:[0,0],lR:[0,0],w:0},  fight:{aL:[-1.2,-.25],aR:[-.8,.2],lL:[.1,-.1],lR:[-.15,.12],w:.35} }
};

function buildHero(o){
  const g = new THREE.Group(), fem = o.gender === "female";
  const mat = c => new THREE.MeshStandardMaterial({color:c,roughness:.75});
  const M = (geo,m,x,y,z) => { const q = new THREE.Mesh(geo,m); q.position.set(x||0,y||0,z||0); return q; };
  const cyl = (a,b,h,n) => new THREE.CylinderGeometry(a,b,h,n||12);
  const skin = mat(o.skin), cloth = mat(CLOTH[o.cls]), dark = mat(0x1a1424), gold = mat(0xd8b45a), hairM = mat(o.hcol);
  const sw = fem ? .3 : .38, hip = fem ? .27 : .23;
  const U = g.userData = { cls:o.cls, wArm: o.cls === "archer" ? "aL" : "aR" };

  g.add(M(cyl(sw*.9, fem?.17:.24, .7, 16), cloth, 0, 1.4, 0));
  g.add(M(cyl(fem?.17:.24, hip, .3, 16), cloth, 0, .98, 0));
  const hands = {};
  [-1,1].forEach(s => {
    const key = s < 0 ? "L" : "R";
    const leg = new THREE.Group(); leg.position.set(s*.12,.9,0);
    leg.add(M(cyl(.09,.075,.85,10), dark, 0,-.45,0)); leg.add(M(new THREE.BoxGeometry(.14,.1,.26), gold, 0,-.85,.05));
    g.add(leg); U["l"+key] = leg;
    const arm = new THREE.Group(); arm.position.set(s*(sw+.06),1.68,0);
    arm.add(M(cyl(.065,.055,.7,10), skin, 0,-.35,0));
    const hand = new THREE.Group(); hand.position.set(0,-.72,0); hand.add(M(new THREE.SphereGeometry(.08,10,8), skin));
    arm.add(hand); g.add(arm); U["a"+key] = arm; hands[key] = hand;
    g.add(M(new THREE.SphereGeometry(o.cls==="warrior"?.14:.09,12,10), o.cls==="warrior"?gold:cloth, s*(sw+.02),1.68,0));
  });
  g.add(M(cyl(.07,.08,.12,10), skin, 0,1.78,0));
  const head = new THREE.Group(); head.position.set(0,1.97,0); g.add(head); U.head = head;
  head.add(M(new THREE.SphereGeometry(.2,20,16), skin));
  [-1,1].forEach(s => {
    const eye = M(new THREE.SphereGeometry(o.face===2?.032:.024,8,8), mat(0x120c1c), s*(o.face===1?.065:.08), .02, .18);
    if (o.face===1) eye.scale.y = .5; head.add(eye);
    if (o.face===2) { const b = M(new THREE.BoxGeometry(.07,.012,.01), hairM, s*.08,.075,.185); b.rotation.z = -s*.25; head.add(b); }
  });
  head.add(M(new THREE.BoxGeometry(.06,.012,.01), mat(0x8a3b3b), 0,-.07,.19));
  head.add(M(new THREE.SphereGeometry(.215,20,12,0,Math.PI*2,0,Math.PI*.55), hairM, 0,.02,-.01));
  if (o.hair===1) head.add(M(new THREE.BoxGeometry(.4,.6,.14), hairM, 0,-.2,-.14));
  if (o.hair===2) { head.add(M(new THREE.SphereGeometry(.09,10,8), hairM, 0,.08,-.22)); head.add(M(cyl(.06,.02,.45,8), hairM, 0,-.12,-.25)); }
  if (o.hair===3) for (let i=0;i<5;i++){ const c = M(new THREE.ConeGeometry(.05,.2,6), hairM, (i-2)*.075,.25,0); c.rotation.z = (i-2)*-.25; head.add(c); }

  const holder = new THREE.Group(); U.weapon = holder;
  if (o.cls === "warrior") {
    holder.add(M(new THREE.BoxGeometry(.07,.95,.02), mat(0xcfd6e6), 0,.5,0));
    holder.add(M(new THREE.BoxGeometry(.28,.05,.05), gold, 0,.02,0));
    hands.R.add(holder);
  } else if (o.cls === "archer") {
    const bow = new THREE.Group(); bow.rotation.y = -Math.PI/2;
    const arc = M(new THREE.TorusGeometry(.5,.018,6,20,Math.PI), mat(0x7a4a21)); arc.rotation.z = -Math.PI/2;
    bow.add(arc, M(cyl(.004,.004,1,4), mat(0xdddddd)));
    holder.add(bow); hands.L.add(holder);
    g.add(M(new THREE.BoxGeometry(.14,.5,.1), mat(0x5a3a1c), .1,1.4,-.24));
  } else {
    holder.add(M(cyl(.025,.03,1.7,8), mat(0x6a4a2a), 0,.7,0));
    holder.add(M(new THREE.SphereGeometry(.1,12,10), new THREE.MeshStandardMaterial({color:0x66ccff,emissive:0x2288dd,emissiveIntensity:.8}), 0,1.6,0));
    hands.R.add(holder);
    g.add(M(new THREE.ConeGeometry(.34,.9,16,1,true), new THREE.MeshStandardMaterial({color:CLOTH.mage,side:THREE.DoubleSide,roughness:.75}), 0,.5,0));
  }
  // ---- equipment (o.gear = { slot: {tier, color} }) ----
  const G = o.gear || {};
  const gm = (it, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: it.color, roughness: .5, metalness: .35 }, extra || {}));
  if (G.armor) {
    const am = gm(G.armor);
    g.add(M(cyl(sw*.9+.03, (fem?.17:.24)+.03, .72, 16), am, 0,1.4,0));
    if (G.armor.tier >= 2) { [-1,1].forEach(s => g.add(M(new THREE.SphereGeometry(.15,12,10), am, s*(sw+.02),1.68,0))); g.add(M(cyl(fem?.2:.27, fem?.2:.27, .07, 16), gold, 0,1.08,0)); }
  }
  if (G.helmet) {
    const hm = gm(G.helmet);
    head.add(M(new THREE.SphereGeometry(.245,20,12,0,Math.PI*2,0,Math.PI*.42), hm, 0,.02,-.01));
    if (G.helmet.tier >= 2) head.add(M(new THREE.BoxGeometry(.04,.16,.03), hm, 0,.06,.235));
    if (G.helmet.tier >= 3) head.add(M(new THREE.ConeGeometry(.05,.3,6), gold, 0,.32,0));
  }
  if (G.gloves) {
    const gl = gm(G.gloves);
    ["L","R"].forEach(k => { hands[k].add(M(new THREE.SphereGeometry(.1,10,8), gl)); U["a"+k].add(M(cyl(.08,.075,.24,10), gl, 0,-.55,0)); });
  }
  if (G.pants) {
    const pm = gm(G.pants);
    g.add(M(cyl(fem?.185:.255, hip+.03, .32, 16), pm, 0,.98,0));
    [U.lL,U.lR].forEach(l => l.add(M(cyl(.105,.09,.8,10), pm, 0,-.45,0)));
  }
  if (G.boots) {
    const bm = gm(G.boots);
    [U.lL,U.lR].forEach(l => { l.add(M(new THREE.BoxGeometry(.17,.14,.3), bm, 0,-.82,.06)); l.add(M(cyl(.105,.1,.28,10), bm, 0,-.68,0)); });
  }
  if (G.weapon) {
    const w = G.weapon; holder.scale.setScalar(1 + (w.tier-1)*.12);
    if (o.cls === "warrior") holder.children[0].material = gm(w, { metalness:.7, roughness:.3 });
    else if (o.cls === "archer") holder.children[0].children[0].material = gm(w);
    else { holder.children[0].material = gm(w); holder.children[1].material = new THREE.MeshStandardMaterial({ color:w.color, emissive:w.color, emissiveIntensity:.8 }); }
  }
  const P = POSES[o.cls].idle;
  ["aL","aR","lL","lR"].forEach(n => { U[n].rotation.x = P[n][0]; U[n].rotation.z = P[n][1]; });
  U.wCur = P.w; holder.rotation.x = P.w;
  return g;
}

// mode: "idle" or "fight" (ready-to-fight stance). Call every frame.
function animateHero(h, mode, t, dt){
  const U = h.userData, P = POSES[U.cls][mode], k = Math.min(1, dt*7);
  const bob = mode === "fight" ? Math.sin(t*4)*.03 : Math.sin(t*1.6)*.01;
  ["aL","aR","lL","lR"].forEach(n => {
    const j = U[n], extra = n[0] === "a" ? bob : 0;
    j.rotation.x += (P[n][0] + extra - j.rotation.x) * k;
    j.rotation.z += (P[n][1] - j.rotation.z) * k;
  });
  U.wCur += (P.w - U.wCur) * k;
  U.weapon.rotation.x = U.wCur - U[U.wArm].rotation.x;
  h.position.y = bob * .6;
}

function disposeHero(h){
  h.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material) n.material.dispose(); });
}

// Walking / running cycle. speed = units per second (about 3.5 walk, 7 run). Call every frame while moving.
function animateMove(h, speed, t, dt){
  const U = h.userData, k = Math.min(1, dt*14), run = speed > 5, P = POSES[U.cls].idle;
  U.phase = (U.phase || 0) + dt * (3 + speed*0.95);
  const s = Math.sin(U.phase), amp = Math.min(1, .3 + speed*.08), bend = run ? -.5 : 0;
  const tg = { lL:[-s*amp,P.lL[1]], lR:[s*amp,P.lR[1]], aL:[s*amp*.9+bend,P.aL[1]], aR:[-s*amp*.9+bend,P.aR[1]] };
  ["aL","aR","lL","lR"].forEach(n => {
    U[n].rotation.x += (tg[n][0] - U[n].rotation.x) * k;
    U[n].rotation.z += (tg[n][1] - U[n].rotation.z) * k;
  });
  U.wCur += (P.w - U.wCur) * k;
  U.weapon.rotation.x = U.wCur - U[U.wArm].rotation.x;
  h.position.y = Math.abs(s) * .05 * Math.min(1, speed/5);
  h.rotation.x += ((run ? .18 : .05) - h.rotation.x) * k;
}

// Turn database rows (character_items joined with items) into the gear map buildHero expects
function gearFromRows(rows){
  const g = {};
  (rows || []).forEach(r => { if (r.items) g[r.slot] = { tier: r.items.tier, color: r.items.color }; });
  return g;
}

// One-shot attack poses. kind: slash | bash | shoot | cast. p = progress 0..1.
// Call right after the normal idle/move animation each frame while the attack plays.
function animateCast(h, kind, p){
  const U = h.userData, L = (a,b,t) => a + (b-a) * Math.max(0, Math.min(1, t));
  if (kind === "slash") {
    U.aR.rotation.x = p < .3 ? L(-1,-2.3,p/.3) : L(-2.3,-.5,(p-.3)/.3);
    U.aR.rotation.z = .1; U.aL.rotation.x = -.6; U.aL.rotation.z = -.3;
    U.weapon.rotation.x = 1.6; h.rotation.x = (p > .3 && p < .7) ? .2 : 0;
  } else if (kind === "bash") {
    const e = Math.min(1, p/.35);
    U.aL.rotation.x = L(-.6,-1.5,e); U.aR.rotation.x = L(-.6,-1.5,e); U.aL.rotation.z = -.1; U.aR.rotation.z = .1;
    U.weapon.rotation.x = .9 - U[U.wArm].rotation.x; h.rotation.x = .25 * Math.sin(p*Math.PI);
  } else if (kind === "shoot") {
    U.aL.rotation.x = -1.5; U.aL.rotation.z = -.05; U.aR.rotation.x = -1.3;
    U.aR.rotation.z = p < .5 ? L(.5,.9,p/.5) : L(.9,.3,(p-.5)/.15);
    U.weapon.rotation.x = -U[U.wArm].rotation.x; h.rotation.x = 0;
  } else {
    U.aR.rotation.x = p < .4 ? L(-.8,-1.9,p/.4) : L(-1.9,-1.2,(p-.4)/.6);
    U.aL.rotation.x = -1.2; U.aL.rotation.z = -.25; U.aR.rotation.z = .2;
    U.weapon.rotation.x = .5 - U[U.wArm].rotation.x; h.rotation.x = -.1 * Math.sin(p*Math.PI);
  }
}
