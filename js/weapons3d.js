/* Procedural 3D weapons (no model files needed): sword, staff, bow in 3 tiers.
   Weapons.build(type, tier) -> { group, glow, size }
   Every weapon is built with its long axis along +Y and its cutting edge / bow belly towards +X, with the grip at the origin.
   Weapons.SOCKET says which hand bone holds it and how it is rotated to sit in the fist. */
const Weapons3D = (() => {
  const SOCKET = {
    // axes = where the weapon's X, Y and Z axes point, written in the hand bone's own coordinates
    sword: { bone: "hand_r", pos: [-0.02, 0.06, 0], axes: [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], idle: "Sword_Idle" },
    staff: { bone: "hand_r", pos: [-0.02, 0.06, 0], axes: [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], idle: "Spell_Simple_Idle_Loop" },
    bow:   { bone: "hand_l", pos: [0.02, 0.06, 0],  axes: [[1, 0, 0], [0, 0, 1], [0, -1, 0]], idle: "Pistol_Idle_Loop" }
  };
  const NAMES = { sword: ["Rusty Sword", "Iron Blade", "Golden Greatsword"], staff: ["Apprentice Staff", "Arcane Staff", "Sun Staff"], bow: ["Hunting Bow", "Ranger Bow", "Golden Longbow"] };
  const mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); return m; };
  const metal = (color, rough) => new THREE.MeshStandardMaterial({ color, metalness: .75, roughness: rough == null ? .35 : rough });
  const wood = color => new THREE.MeshStandardMaterial({ color, roughness: .8 });
  const glowing = color => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .9 });

  function sword(t) {
    const g = new THREE.Group(), glow = [];
    const bladeM = metal([0, 0x9a9fa8, 0xcfd9ea, 0xf3dc8a][t], t === 1 ? .6 : .25), trimM = metal(t === 3 ? 0xd8a020 : 0x5a4a3a, .4);
    glow.push(bladeM, trimM);
    g.add(mesh(new THREE.CylinderGeometry(.02, .02, .18, 10), wood(0x3a2a1a), 0, -.07, 0));                 // grip
    g.add(mesh(new THREE.SphereGeometry(.035, 10, 8), trimM, 0, -.17, 0));                                 // pommel
    g.add(mesh(new THREE.BoxGeometry(t === 1 ? .2 : .28, .035, .05), trimM, 0, .03, 0));                   // cross-guard
    const blade = mesh(new THREE.BoxGeometry(.07, .72, .014), bladeM, 0, .4, 0); g.add(blade);
    const tip = mesh(new THREE.ConeGeometry(.0495, .14, 4), bladeM, 0, .83, 0); tip.rotation.y = Math.PI / 4; tip.scale.z = .2; g.add(tip);
    if (t >= 2) g.add(mesh(new THREE.BoxGeometry(.018, .6, .018), glowing(t === 2 ? 0x6aa8ff : 0xffcf5a), 0, .4, 0));   // glowing fuller
    if (t === 3) g.add(mesh(new THREE.SphereGeometry(.03, 10, 8), glowing(0xff4060), 0, .03, .03));         // gem
    return { group: g, glow, size: .95 };
  }
  function staff(t) {
    const g = new THREE.Group(), glow = [], orb = [0, 0x66ccff, 0xa98bff, 0xffb84a][t];
    const shaftM = wood(0x6a4a2a), goldM = metal(t === 1 ? 0x8a7a5a : 0xd8b45a, .4);
    glow.push(goldM);
    g.add(mesh(new THREE.CylinderGeometry(.022, .028, 1.55, 10), shaftM, 0, .3, 0));
    g.add(mesh(new THREE.TorusGeometry(.085, .016, 8, 20), goldM, 0, 1.12, 0));
    const orbM = glowing(orb); g.add(mesh(new THREE.SphereGeometry(.07, 14, 12), orbM, 0, 1.12, 0));
    if (t >= 2) for (let i = 0; i < 4; i++) { const p = mesh(new THREE.ConeGeometry(.02, .12, 6), goldM, Math.cos(i * Math.PI / 2) * .1, 1.17, Math.sin(i * Math.PI / 2) * .1); p.rotation.set(Math.sin(i * Math.PI / 2) * .5, 0, -Math.cos(i * Math.PI / 2) * .5); g.add(p); }
    if (t === 3) { const orbit = new THREE.Group(); orbit.position.y = 1.12; for (let i = 0; i < 3; i++) { const c = mesh(new THREE.OctahedronGeometry(.032), glowing(0xffe08a), Math.cos(i * 2.09) * .17, 0, Math.sin(i * 2.09) * .17); orbit.add(c); } g.add(orbit); g.userData.orbit = orbit; }
    return { group: g, glow, size: 1.5 };
  }
  function bow(t) {
    const g = new THREE.Group(), glow = [], limbM = t === 3 ? metal(0xe0b84a, .4) : wood(t === 1 ? 0x7a4a21 : 0x8a5a2a);
    glow.push(limbM);
    const arc = mesh(new THREE.TorusGeometry(.55, .018, 8, 28, Math.PI), limbM, -.55, 0, 0); arc.rotation.z = -Math.PI / 2; g.add(arc);   // limbs along Y, belly towards +X, grip at the origin
    g.add(mesh(new THREE.CylinderGeometry(.004, .004, 1.1, 4), t === 3 ? glowing(0x7affff) : new THREE.MeshStandardMaterial({ color: 0xe8e8e8 }), -.55, 0, 0));   // string
    g.add(mesh(new THREE.BoxGeometry(.05, .16, .05), wood(0x3a2a1a), 0, 0, 0));                                          // grip
    if (t >= 2) [-1, 1].forEach(s => g.add(mesh(new THREE.ConeGeometry(.022, .08, 6), metal(0xb5bcc9), -.55, s * .55, 0)));  // metal tips
    if (t === 3) g.add(mesh(new THREE.SphereGeometry(.03, 10, 8), glowing(0x7affff), 0, 0, 0));
    return { group: g, glow, size: 1.1 };
  }
  const BUILD = { sword, staff, bow };
  function build(type, tier) { return BUILD[type](Math.max(1, Math.min(3, tier | 0))); }

  /* ---- imported weapon models: models/weapons/weapons.json says which .glb file each weapon item uses ---- */
  let manifest = { fit: {}, weapons: {} };
  const ready = fetch("models/weapons/weapons.json", { cache: "no-cache" }).then(r => (r.ok ? r.json() : null))
    .then(j => { if (j) manifest = { fit: j.fit || {}, weapons: j.weapons || {} }; }).catch(() => {});
  const files = {};
  const loadFile = url => files[url] || (files[url] = new Promise((ok, err) => new THREE.GLTFLoader().load(url, ok, undefined, () => err(new Error("Could not load " + url)))));
  const rad = d => d * Math.PI / 180;
  function applyTransform(model, e) {
    model.scale.setScalar(e.scale || 1); model.rotation.set(rad((e.rot || [0, 0, 0])[0]), rad((e.rot || [0, 0, 0])[1]), rad((e.rot || [0, 0, 0])[2]));
    const p = e.pos || [0, 0, 0]; model.position.set(p[0], p[1], p[2]);
  }
  // Returns { group, glow, size, imported }. Uses the imported model when the weapon item has one, otherwise the built-in procedural weapon.
  async function make(w) {
    await ready;
    const e = w.id && manifest.weapons[w.id];
    if (e && e.file) {
      try {
        const g = await loadFile("models/weapons/" + e.file + "?v=" + (e.v || 1)), model = g.scene.clone(true), glow = [];
        model.traverse(n => {
          if (!n.isMesh) return;
          n.castShadow = true; n.material = n.material.clone();
          [].concat(n.material).forEach(m => { if (m.emissive) { m.userData.base = { c: m.emissive.clone(), i: m.emissiveIntensity }; glow.push(m); } });
        });
        applyTransform(model, e);
        const group = new THREE.Group(); group.add(model);
        return { group, glow, size: e.length || 1, imported: true };
      } catch (err) { console.warn("Weapon model failed, using the built-in one:", err.message); }
    }
    return build(w.type, w.tier);
  }
  const iconFor = id => { const e = manifest.weapons[id]; return e && e.icon ? "models/weapons/" + e.icon : null; };
  return { build, make, ready, iconFor, applyTransform, manifest: () => manifest, fit: () => manifest.fit, SOCKET, NAMES };
})();
