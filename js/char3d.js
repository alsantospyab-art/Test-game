/* Shared 3D character system (real models).
   Needs THREE and THREE.GLTFLoader loaded first.

   const c = await Char3D.create({ gender:"male", hair:0, skin:"#f1c27d", hcol:"#2b1b10",
                                   gear:{ helmet:0, armor:2, gloves:0, pants:2, boots:2 } });
   scene.add(c.root);  c.play("Walk_Loop");  c.update(dt);   // every frame
   c.setHair(1); c.setColors(skin, hairColor); c.setGear({...}); c.dispose();

   Gear values are tiers: 0 = nothing, 1 = Starter (Peasant), 2 = Iron (Ranger), 3 = Golden (Ranger, gold colors + shoulder piece). */
const Char3D = (() => {
  const HAIR = {
    male:   [{ n: "Parted", p: ["Hair_SimpleParted"] }, { n: "Buzzed", p: ["Hair_Buzzed"] }, { n: "Parted + beard", p: ["Hair_SimpleParted", "Hair_Beard"] }, { n: "Buzzed + beard", p: ["Hair_Buzzed", "Hair_Beard"] }],
    female: [{ n: "Long", p: ["Hair_Long"] }, { n: "Buns", p: ["Hair_Buns"] }, { n: "Buzzed", p: ["Hair_BuzzedFemale"] }, { n: "Bald", p: [] }]
  };
  const V = "?v=4";                                // bump this number whenever model files change, so browsers re-download them
  const OUTFIT_OF_TIER = { 1: "peasant", 2: "ranger", 3: "ranger" };
  const BASE_LIN = Math.pow(0.85, 2.2);          // skin and hair textures are stored at 85% brightness
  const loader = new THREE.GLTFLoader();
  const load = url => new Promise((ok, err) => loader.load(url, ok, undefined, () => err(new Error("Could not load " + url))));
  const tint = hex => new THREE.Color(hex).convertSRGBToLinear().multiplyScalar(1 / BASE_LIN);
  let clipsP = null, tier3P = null;
  const loadClips = () => clipsP || (clipsP = load("models/animations.glb" + V).then(g => { const c = {}; g.animations.forEach(a => { c[a.name] = a; }); return c; }));
  const loadTier3 = () => tier3P || (tier3P = new Promise((ok, err) => new THREE.TextureLoader().load("models/outfits/ranger_tier3.jpg" + V,
    t => { t.flipY = false; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; ok(t); }, undefined, () => err(new Error("Could not load ranger_tier3.jpg")))));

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

  async function create(o) {
    const c = { gender: o.gender, skin: o.skin || "#f1c27d", hcol: o.hcol || "#2b1b10", style: o.hair || 0, gear: {}, idle: "Idle_Loop",
      hairWithHelmet: o.hairWithHelmet !== false, outfits: {}, outfitP: {}, hair: [], hairMats: [], skinMats: [], bodyHair: [], parts: {}, hairTok: 0, gearTok: 0 };
    const g = await load("models/characters/" + o.gender + ".glb" + V);
    c.root = g.scene; c.mixer = new THREE.AnimationMixer(c.root); c.clips = await loadClips();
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
        if (on) { worn[base] = true; if (!/Skin/.test(m.userData.mat2.name)) m.material = (t === 3 && m.userData.mat3) ? m.userData.mat3 : m.userData.mat2; }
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
        let m = null; hg.scene.traverse(n => { if (n.isSkinnedMesh) m = n; });
        attach(c, m); m.userData.part = p; meshes.push(m);
      }
      c.hair.forEach(m => m.parent && m.parent.remove(m)); c.hair = meshes;
      c.hairMats = []; meshes.forEach(m => [].concat(m.material).forEach(x => c.hairMats.push(x)));
      c.setColors(); c.refreshVisibility();
    };
    c.getOutfit = name => c.outfitP[name] || (c.outfitP[name] = load("models/outfits/" + c.gender + "_" + name + ".glb" + V).then(og => {
      const pieces = []; og.scene.traverse(n => { if (n.isSkinnedMesh && n.name.indexOf("__") > 0) pieces.push(n); });
      pieces.forEach(m => {
        attach(c, m); m.visible = false; m.userData.slot = m.name.split("__")[0]; m.userData.mat2 = m.material;
        if (/Skin/.test(m.material.name)) c.skinMats.push(m.material);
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
        (c.outfits.ranger || []).forEach(m => { if (!/Skin/.test(m.userData.mat2.name) && !m.userData.mat3) { m.userData.mat3 = m.userData.mat2.clone(); m.userData.mat3.map = tex; } });
      }
      if (tk !== c.gearTok) return;
      c.setColors(); c.refreshVisibility();
    };
    c.play = name => {
      const clip = c.clips[name]; if (!clip) return; c.anim = name;
      const a = c.mixer.clipAction(clip), loops = /Loop|Idle/.test(name);
      a.reset(); a.setLoop(loops ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = !loops;
      if (c.action && c.action !== a) a.crossFadeFrom(c.action, .2, false);
      a.play(); c.action = a;
    };
    c.mixer.addEventListener("finished", () => { if (c.anim !== "Death01") c.play(c.idle); });
    c.update = dt => c.mixer.update(dt);
    c.dispose = () => { c.mixer.stopAllAction(); if (c.root.parent) c.root.parent.remove(c.root); };

    c.setColors();
    await c.setHair(c.style);
    await c.setGear(o.gear || {});
    c.play(c.idle);
    return c;
  }
  return { create, loadClips, HAIR };
})();
