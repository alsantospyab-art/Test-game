/* Shared 3D character system (real models).
   Needs THREE, THREE.GLTFLoader and js/weapons3d.js loaded first.

   const c = await Char3D.create({ gender:"male", hair:0, skin:"#f1c27d", hcol:"#2b1b10",
        gear:{ helmet:0, armor:2, gloves:0, pants:2, boots:2 },      // tiers: 0 nothing, 1 Peasant, 2 Ranger, 3 Ranger gold
        weapon:{ type:"sword", tier:2 },                              // sword | staff | bow, or null
        upgrades:{ helmet:0, armor:5, gloves:0, pants:0, boots:0, weapon:7 } });   // +0 to +7
   scene.add(c.root);  c.play("Walk_Loop");  c.update(dt);            // update every frame

   Upgrade glow: +1 to +7 makes the item shine. +7 (max) adds a sparkle aura.
   Full set (all 5 armor slots at the same tier) adds a different aura: glowing rings and an energy column. */
const Char3D = (() => {
  const HAIR = {
    male:   [{ n: "Parted", p: ["Hair_SimpleParted"] }, { n: "Buzzed", p: ["Hair_Buzzed"] }, { n: "Parted + beard", p: ["Hair_SimpleParted", "Hair_Beard"] }, { n: "Buzzed + beard", p: ["Hair_Buzzed", "Hair_Beard"] }],
    female: [{ n: "Long", p: ["Hair_Long"] }, { n: "Buns", p: ["Hair_Buns"] }, { n: "Buzzed", p: ["Hair_BuzzedFemale"] }, { n: "Bald", p: [] }]
  };
  const V = "?v=7";                                // bump this number whenever model files change, so browsers re-download them
  const OUTFIT_OF_TIER = { 1: "peasant", 2: "ranger", 3: "ranger" };
  const SLOTS = ["helmet", "armor", "gloves", "pants", "boots"];
  const GLOW_I = [0, .10, .16, .24, .34, .46, .60, .80];                       // shine strength per upgrade level
  const GLOW_C = [0, 0xffffff, 0xffffff, 0xfff0b0, 0xffe070, 0xffc040, 0xffa020, 0xffd860];
  const REGION = { helmet: [1.5, 1.95, .3], armor: [1.0, 1.6, .46], gloves: [.8, 1.4, .55], pants: [.35, 1.0, .36], boots: [0, .45, .32] };   // sparkle area: y min, y max, radius
  const SET_COLOR = { 1: 0x7cffb0, 2: 0x6ab7ff, 3: 0xd070ff };
  const BASE_LIN = Math.pow(0.85, 2.2);          // skin and hair textures are stored at 85% brightness
  const loader = new THREE.GLTFLoader();
  const load = url => new Promise((ok, err) => loader.load(url, ok, undefined, () => err(new Error("Could not load " + url))));
  // Colour handling: the test page uses sRGB output (api.linear = false). The game renders without colour management, so it sets Char3D.linear = true.
  const tint = hex => { const col = new THREE.Color(hex); return api.linear ? col.multiplyScalar(1 / 0.85) : col.convertSRGBToLinear().multiplyScalar(1 / BASE_LIN); };
  const fixEnc = root => { if (!api.linear) return; root.traverse(n => { if (!n.isMesh) return; [].concat(n.material).forEach(m => { ["map", "emissiveMap"].forEach(k => { if (m[k]) m[k].encoding = THREE.LinearEncoding; }); }); }); };
  let clipsP = null, tier3P = null, glowTex = null;
  const loadClips = () => clipsP || (clipsP = load("models/animations.glb" + V).then(g => { const c = {}; g.animations.forEach(a => { c[a.name] = a; }); return c; }));
  const loadTier3 = () => tier3P || (tier3P = new Promise((ok, err) => new THREE.TextureLoader().load("models/outfits/ranger_tier3.jpg" + V,
    t => { t.flipY = false; t.encoding = api.linear ? THREE.LinearEncoding : THREE.sRGBEncoding; t.anisotropy = 4; ok(t); }, undefined, () => err(new Error("Could not load ranger_tier3.jpg")))));
  function spriteTex() {
    if (glowTex) return glowTex;
    const cv = document.createElement("canvas"); cv.width = cv.height = 64; const g = cv.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.35, "rgba(255,255,255,.6)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (glowTex = new THREE.CanvasTexture(cv));
  }

  // Move a skinned piece (hair, clothing) onto the character's skeleton, matching bones by name.
  function attach(c, mesh) {
    const bones = mesh.skeleton.bones.map(b => c.bones[b.name]);
    if (bones.some(b => !b)) throw new Error("Skeleton mismatch for " + mesh.name);
    const sk = new THREE.Skeleton(bones, mesh.skeleton.boneInverses);
    if (mesh.parent) mesh.parent.remove(mesh);
    c.host.add(mesh);
    mesh.position.copy(c.ref.position); mesh.quaternion.copy(c.ref.quaternion); mesh.scale.copy(c.ref.scale);
    mesh.updateMatrixWorld(true);
    mesh.bind(sk, c.ref.bindMatrix);
    mesh.frustumCulled = false;
  }

  // Rising golden sparkles (the +7 aura). Axis is local Y, so it works around the body and along a weapon.
  function makeSparks(region, n) {
    const pos = new Float32Array(n * 3), d = [];
    for (let i = 0; i < n; i++) d.push({ a: Math.random() * 6.28, r: region[2] * (.6 + Math.random() * .6), y: region[0] + Math.random() * (region[1] - region[0]), s: .25 + Math.random() * .4 });
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: spriteTex(), color: 0xffd860, size: .1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.frustumCulled = false;
    pts.userData.step = dt => {
      for (let i = 0; i < n; i++) {
        const p = d[i]; p.y += p.s * dt; p.a += dt * (1.1 + p.s); if (p.y > region[1]) p.y = region[0];
        pos[i * 3] = Math.cos(p.a) * p.r; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = Math.sin(p.a) * p.r;
      }
      geo.attributes.position.needsUpdate = true;
    };
    pts.userData.step(0); return pts;
  }
  // Full-set aura: two ground rings and a soft rising energy column
  function makeSetAura(color) {
    const g = new THREE.Group(), ringMat = () => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const r1 = new THREE.Mesh(new THREE.RingGeometry(.55, .64, 64), ringMat()), r2 = new THREE.Mesh(new THREE.RingGeometry(.8, .84, 64), ringMat());
    r1.rotation.x = r2.rotation.x = -Math.PI / 2; r1.position.y = r2.position.y = .03;
    const colMat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(color) }, uTime: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 uColor; uniform float uTime; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 1.6) * (0.55 + 0.45 * sin(vUv.x * 60.0 + uTime * 2.0 + vUv.y * 8.0)); gl_FragColor = vec4(uColor, a * 0.5); }"
    });
    const col = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, 2.1, 40, 1, true), colMat); col.position.y = 1.05;
    g.add(r1, r2, col); g.userData = { r1, r2, colMat }; return g;
  }

  async function create(o) {
    const c = { gender: o.gender, skin: o.skin || "#f1c27d", hcol: o.hcol || "#2b1b10", style: o.hair || 0, gear: {}, upg: {}, idle: "Idle_Loop", t: 0,
      hairWithHelmet: o.hairWithHelmet !== false, outfits: {}, outfitP: {}, hair: [], hairMats: [], skinMats: [], bodyHair: [], parts: {}, hairTok: 0, gearTok: 0,
      weapon: null, weaponTok: 0, tweak: {}, sparks: {}, setAura: null, setTier: 0 };
    const g = await load("models/characters/" + o.gender + ".glb" + V);
    await Weapons3D.ready; c.tweak = JSON.parse(JSON.stringify(Weapons3D.fit()));      // hand-fit numbers saved in weapons.json
    fixEnc(g.scene); c.root = g.scene; c.mixer = new THREE.AnimationMixer(c.root); c.clips = await loadClips();
    c.fx = new THREE.Group(); c.root.add(c.fx);
    c.root.traverse(n => {
      if (!n.isSkinnedMesh) return;
      n.frustumCulled = false;
      if (!c.ref) { c.ref = n; c.host = n.parent; }
      if (n.name.indexOf("body__") === 0) c.parts[n.name.slice(6)] = n;
      [].concat(n.material).forEach(m => { if (/Superhero/.test(m.name)) c.skinMats.push(m); else if (/Hair/.test(m.name)) c.bodyHair.push(m); });
    });
    c.partsOk = !!(c.parts.Torso && c.parts.Shins);   // false means an old body file is deployed
    c.bones = {}; c.ref.skeleton.bones.forEach(b => { c.bones[b.name] = b; });

    c.setColors = (skin, hcol) => {
      if (skin) c.skin = skin; if (hcol) c.hcol = hcol;
      c.skinMats.forEach(m => m.color.copy(tint(c.skin)));
      c.bodyHair.concat(c.hairMats).forEach(m => m.color.copy(tint(c.hcol)));
    };
    c.refreshVisibility = () => {
      const G = c.gear, worn = {};
      Object.keys(c.outfits).forEach(name => c.outfits[name].forEach(m => {
        const slot = m.userData.slot, base = slot === "armor3" ? "armor" : slot, t = G[base] || 0;
        const on = t > 0 && OUTFIT_OF_TIER[t] === name && (slot !== "armor3" || t === 3);
        m.visible = on;
        if (on) { worn[base] = true; if (!m.userData.isSkin) m.material = (t === 3 && m.userData.mat3) ? m.userData.mat3 : m.userData.mat2; }
      }));
      const show = (k, v) => { if (c.parts[k]) c.parts[k].visible = v; };
      show("Torso", !worn.armor); show("Arms", !worn.armor); show("Hands", !worn.armor);   // clothing replaces these body parts
      show("Legs", !worn.pants); show("Shins", !worn.boots); show("Feet", !worn.boots);   // trousers cover thighs, boots cover shins and feet
      c.hair.forEach(m => { m.visible = !(worn.helmet && !c.hairWithHelmet && m.userData.part !== "Hair_Beard"); });
    };
    c.setHair = async i => {
      c.style = i; const tk = ++c.hairTok, meshes = [];
      for (const p of HAIR[c.gender][i].p) {
        const hg = await load("models/hair/" + p + ".glb" + V); if (tk !== c.hairTok) return;
        fixEnc(hg.scene); let m = null; hg.scene.traverse(n => { if (n.isSkinnedMesh) m = n; });
        attach(c, m); m.userData.part = p; meshes.push(m);
      }
      c.hair.forEach(m => m.parent && m.parent.remove(m)); c.hair = meshes;
      c.hairMats = []; meshes.forEach(m => [].concat(m.material).forEach(x => c.hairMats.push(x)));
      c.setColors(); c.refreshVisibility();
    };
    c.getOutfit = name => c.outfitP[name] || (c.outfitP[name] = load("models/outfits/" + c.gender + "_" + name + ".glb" + V).then(og => {
      fixEnc(og.scene); const pieces = []; og.scene.traverse(n => { if (n.isSkinnedMesh && n.name.indexOf("__") > 0) pieces.push(n); });
      pieces.forEach(m => {
        attach(c, m); m.visible = false; m.userData.slot = m.name.split("__")[0];
        m.userData.isSkin = /Skin/.test(m.material.name);
        if (m.userData.isSkin) c.skinMats.push(m.material);
        else { m.material = m.material.clone(); m.material.emissiveMap = m.material.map; m.material.emissive.setHex(0); }   // own material per piece so each can shine on its own
        m.userData.mat2 = m.material;
      });
      c.outfits[name] = pieces; return pieces;
    }));
    c.setHairWithHelmet = v => { c.hairWithHelmet = !!v; c.refreshVisibility(); };
    c.setGear = async gear => {
      c.gear = Object.assign({}, gear); const tk = ++c.gearTok;
      const tiers = Object.keys(c.gear).map(k => c.gear[k]).filter(t => t > 0);
      const names = Array.from(new Set(tiers.map(t => OUTFIT_OF_TIER[t])));
      await Promise.all(names.map(c.getOutfit));
      if (tiers.indexOf(3) >= 0) {
        const tex = await loadTier3();
        (c.outfits.ranger || []).forEach(m => { if (!m.userData.isSkin && !m.userData.mat3) { const k = m.userData.mat2.clone(); k.map = tex; k.emissiveMap = tex; m.userData.mat3 = k; } });
      }
      if (tk !== c.gearTok) return;
      c.setColors(); c.refreshVisibility(); c.updateFx();
    };

    /* ---- weapon ---- */
    c.setWeaponTweak = (type, t) => { c.tweak[type] = t; c.applyTweak(); };
    c.applyTweak = () => {
      if (!c.weapon) return;
      const sk = Weapons3D.SOCKET[c.weapon.type], t = c.tweak[c.weapon.type] || {}, grp = c.weapon.group;
      const bx = new THREE.Vector3().fromArray(sk.axes[0]), by = new THREE.Vector3().fromArray(sk.axes[1]), bz = new THREE.Vector3().fromArray(sk.axes[2]);
      const base = new THREE.Matrix4().makeBasis(bx, by, bz);
      const extra = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(t.rx || 0, t.ry || 0, t.rz || 0));
      grp.quaternion.setFromRotationMatrix(base.multiply(extra));
      grp.position.set(sk.pos[0] + (t.ox || 0), sk.pos[1] + (t.oy || 0), sk.pos[2] + (t.oz || 0));
    };
    c.setWeaponBuilt = (type, tier, b) => {
      if (b.imported) fixEnc(b.group);
      const sk = Weapons3D.SOCKET[type];
      c.weapon = { type, tier, group: b.group, glow: b.glow, size: b.size };
      c.bones[sk.bone].add(b.group); c.applyTweak(); c.idle = sk.idle;
      c.updateFx(); if (c.anim && /Idle/.test(c.anim)) c.play(c.idle);
    };
    c.setWeaponGroup = (type, group, size) => { c.clearWeapon(); c.setWeaponBuilt(type, 1, { group, glow: [], size: size || 1 }); };   // used by the Weapon Lab
    c.clearWeapon = () => { if (c.weapon) { c.weapon.group.parent && c.weapon.group.parent.remove(c.weapon.group); delete c.sparks.weapon; c.weapon = null; } };
    c.setWeapon = async w => {                      // w = { type, tier, id }. A model listed in weapons.json for w.id is used, otherwise the built-in weapon.
      const tk = ++c.weaponTok; c.clearWeapon();
      if (w && w.type) {
        let b; try { b = await Weapons3D.make(w); } catch (e) { b = Weapons3D.build(w.type, w.tier || 1); }
        if (tk !== c.weaponTok) return;
        c.setWeaponBuilt(w.type, w.tier || 1, b);
      } else { c.idle = "Idle_Loop"; c.updateFx(); if (c.anim && /Idle/.test(c.anim)) c.play(c.idle); }
    };

    /* ---- upgrade shine + auras ---- */
    c.setUpgrades = levels => { c.upg = Object.assign({}, c.upg, levels); c.updateFx(); };
    c.updateFx = () => {
      // +7 sparkle aura for every maxed item that is equipped
      SLOTS.concat("weapon").forEach(slot => {
        const equipped = slot === "weapon" ? !!c.weapon : (c.gear[slot] || 0) > 0, want = equipped && (c.upg[slot] || 0) >= 7;
        if (want && !c.sparks[slot]) {
          if (slot === "weapon") { c.sparks[slot] = makeSparks([-.15, c.weapon.size, .12], 16); c.weapon.group.add(c.sparks[slot]); }
          else { c.sparks[slot] = makeSparks(REGION[slot], 16); c.fx.add(c.sparks[slot]); }
        } else if (!want && c.sparks[slot]) { c.sparks[slot].parent.remove(c.sparks[slot]); delete c.sparks[slot]; }
      });
      // full-set aura: all five armor slots equipped at the same tier
      const t0 = c.gear[SLOTS[0]] || 0, full = t0 > 0 && SLOTS.every(s => (c.gear[s] || 0) === t0), want = full ? t0 : 0;
      if (want !== c.setTier) {
        if (c.setAura) { c.fx.remove(c.setAura); c.setAura = null; }
        if (want) { c.setAura = makeSetAura(SET_COLOR[want]); c.fx.add(c.setAura); }
        c.setTier = want;
      }
    };
    c.update = dt => {
      c.mixer.update(dt); c.t += dt;
      const pulse = 1 + .25 * Math.sin(c.t * 3);
      Object.keys(c.outfits).forEach(name => c.outfits[name].forEach(m => {
        if (m.userData.isSkin || !m.visible) return;
        const slot = m.userData.slot === "armor3" ? "armor" : m.userData.slot, lv = Math.min(7, c.upg[slot] || 0), mat = m.material;
        mat.emissive.setHex(GLOW_C[lv]); mat.emissiveIntensity = GLOW_I[lv] * (lv >= 5 ? pulse : 1);
      }));
      if (c.weapon) {
        const lv = Math.min(7, c.upg.weapon || 0);
        c.weapon.glow.forEach(m => { if (m.emissive) { if (lv) { m.emissive.setHex(GLOW_C[lv]); m.emissiveIntensity = GLOW_I[lv] * (lv >= 5 ? pulse : 1); } else if (m.userData.base) { m.emissive.copy(m.userData.base.c); m.emissiveIntensity = m.userData.base.i; } else if (!m.userData.keep) m.emissive.setHex(0); } });
        const orbit = c.weapon.group.userData.orbit; if (orbit) orbit.rotation.y += dt * 1.5;
      }
      Object.keys(c.sparks).forEach(k => c.sparks[k].userData.step(dt));
      if (c.setAura) { const u = c.setAura.userData; u.r1.rotation.z += dt * .8; u.r2.rotation.z -= dt * 1.1; u.colMat.uniforms.uTime.value = c.t; }
    };
    c.play = (name, ts) => {
      const clip = c.clips[name]; if (!clip) return; c.anim = name;
      const a = c.mixer.clipAction(clip), loops = /Loop|Idle/.test(name);
      a.reset(); a.setLoop(loops ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = !loops;
      if (c.action && c.action !== a) a.crossFadeFrom(c.action, .2, false);
      a.timeScale = ts || 1; a.play(); c.action = a;
    };
    c.setTimeScale = ts => { if (c.action) c.action.timeScale = ts; };
    c.setLook = async look => { await c.setGear(look.gear); c.setWeapon(look.weapon); c.setUpgrades(look.upgrades); };
    c.mixer.addEventListener("finished", () => { if (c.anim !== "Death01") c.play(c.idle); });
    c.dispose = () => { c.mixer.stopAllAction(); if (c.root.parent) c.root.parent.remove(c.root); };

    c.setColors();
    c.upg = Object.assign({}, o.upgrades || {});
    await c.setHair(c.style);
    await c.setGear(o.gear || {});
    await c.setWeapon(o.weapon || null);
    c.play(c.idle);
    return c;
  }
  // Turn character_items rows (with items(tier)) into what create() and setLook() expect
  function fromRows(rows) {
    const gear = { helmet: 0, armor: 0, gloves: 0, pants: 0, boots: 0 }, upgrades = { helmet: 0, armor: 0, gloves: 0, pants: 0, boots: 0, weapon: 0 };
    let weapon = null;
    (rows || []).forEach(r => {
      if (!r.equipped || !r.items) return;
      if (r.slot === "weapon") { weapon = { type: String(r.item_id).split("_")[0], tier: r.items.tier, id: r.item_id }; upgrades.weapon = r.upgrade_level || 0; }
      else { gear[r.slot] = r.items.tier; upgrades[r.slot] = r.upgrade_level || 0; }
    });
    return { gear, weapon, upgrades };
  }
  const api = { create, loadClips, fromRows, HAIR, SLOTS, linear: false, DEFAULT_WEAPON: { warrior: "sword", archer: "bow", mage: "staff" } };
  return api;
})();
