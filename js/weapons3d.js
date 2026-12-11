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
  const NAMES = { sword: ["Ironfang", "Frostbane", "Shadow Reaper"], staff: ["Apprentice Staff", "Arcane Staff", "Sun Staff"], bow: ["Hunting Bow", "Ranger Bow", "Golden Longbow"] };
  const mesh = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); return m; };
  const metal = (color, rough) => new THREE.MeshStandardMaterial({ color, metalness: .75, roughness: rough == null ? .35 : rough });
  const wood = color => new THREE.MeshStandardMaterial({ color, roughness: .8 });
  const glowing = color => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .9 });

  // Three custom sword silhouettes. All are built around the same hand socket:
  // grip at y=0, blade points up (+Y), thickness along Z.
  function swordBlade(points, material, depth) {
    const shape = new THREE.Shape();
    points.forEach((p, i) => i ? shape.lineTo(p[0], p[1]) : shape.moveTo(p[0], p[1]));
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: depth || .035, bevelEnabled: true, bevelSegments: 1, steps: 1, bevelSize: .012, bevelThickness: .012 });
    geo.translate(0, 0, -(depth || .035) / 2);
    return new THREE.Mesh(geo, material);
  }
  function sword(t) {
    const g = new THREE.Group(), glow = [];
    const steel = metal(0xaeb9c8, .28), darkSteel = metal(0x394454, .32);
    const gold = metal(0xc59a48, .28), leather = wood(0x493020);
    const grip = mesh(new THREE.CylinderGeometry(.035, .04, .25, 8), leather, 0, -.105, 0);
    g.add(grip);
    // Raised leather binding gives the handle a wrapped, crafted finish.
    for (let i = 0; i < 5; i++) {
      const band = mesh(new THREE.TorusGeometry(.039, .006, 5, 10), metal(0x8b6541, .65), 0, -.205 + i * .047, 0);
      band.rotation.x = Math.PI / 2; g.add(band);
    }
    g.add(mesh(new THREE.SphereGeometry(.052, 8, 6), gold, 0, -.255, 0));

    if (t === 1) {
      // IRONFANG — practical, broad steel adventurer's sword with a rugged guard.
      const blade = swordBlade([[-.075,.015],[-.105,.19],[-.085,.78],[0,.98],[.085,.78],[.105,.19],[.075,.015]], steel, .045);
      g.add(blade); glow.push(steel);
      g.add(mesh(new THREE.BoxGeometry(.34,.055,.09), darkSteel, 0,.015,0));
      const guardCap = mesh(new THREE.SphereGeometry(.045,8,6), gold, 0,.015,0); guardCap.scale.set(1.8,.65,1); g.add(guardCap);
      // Central fuller and rivets.
      g.add(mesh(new THREE.BoxGeometry(.018,.58,.008), metal(0x657384,.5), 0,.48,.028));
      [-1,1].forEach(s => g.add(mesh(new THREE.SphereGeometry(.018,7,6), gold, s*.125,.015,.052)));
      g.add(mesh(new THREE.BoxGeometry(.12,.035,.07), darkSteel, 0,-.245,0));
      glow.push(darkSteel);
    } else if (t === 2) {
      // FROSTBANE — faceted ice crystal blade, silver guard and a luminous frozen core.
      const ice = new THREE.MeshStandardMaterial({ color:0x8ddcff, metalness:.38, roughness:.18, emissive:0x1679d8, emissiveIntensity:.72, transparent:true, opacity:.92 });
      const iceEdge = new THREE.MeshStandardMaterial({ color:0xd8f6ff, metalness:.3, roughness:.14, emissive:0x55baff, emissiveIntensity:.45 });
      const core = glowing(0x45baff); glow.push(ice, core, gold);
      g.add(swordBlade([[-.09,.02],[-.15,.23],[-.10,.70],[-.045,.91],[0,1.12],[.045,.91],[.10,.70],[.15,.23],[.09,.02]], ice, .055));
      // Faceted side crystals create a cut-glass silhouette.
      [-1,1].forEach(s => {
        const shard = swordBlade([[s*.075,.18],[s*.12,.48],[s*.025,.78],[s*.045,.42]], iceEdge, .018);
        shard.position.z = s*.027; g.add(shard);
      });
      g.add(mesh(new THREE.BoxGeometry(.025,.72,.012), core, 0,.52,.035));
      const guard = mesh(new THREE.BoxGeometry(.38,.045,.09), gold, 0,.02,0); guard.rotation.z = -.08; g.add(guard);
      [-1,1].forEach(s => {
        const crystal = mesh(new THREE.OctahedronGeometry(.075,0), iceEdge, s*.19,.055,0);
        crystal.rotation.z = s*.3; g.add(crystal);
      });
      g.add(mesh(new THREE.OctahedronGeometry(.065,0), core, 0,-.25,.015));
      // Small rune-like glowing marks on the blade.
      for(let i=0;i<3;i++) {
        const rune=mesh(new THREE.BoxGeometry(.055,.012,.009), core, 0,.34+i*.13,.044);
        rune.rotation.z = i%2 ? .35 : -.35; g.add(rune);
      }
    } else {
      // SHADOW REAPER — dark, hooked legendary blade with crimson energy seams.
      const obsidian = new THREE.MeshStandardMaterial({ color:0x171522, metalness:.88, roughness:.2, emissive:0x260612, emissiveIntensity:.32 });
      const crimson = glowing(0xff244f), trim = metal(0x8e243b,.24);
      glow.push(obsidian, crimson, trim);
      g.add(swordBlade([[-.075,.02],[-.13,.2],[-.12,.56],[-.22,.78],[-.40,.92],[-.32,.69],[-.20,.48],[-.16,.18],[.07,.02]], obsidian, .055));
      // Red inner edge and energy fuller.
      const seam = swordBlade([[-.075,.12],[-.09,.28],[-.10,.55],[-.22,.77],[-.15,.58],[-.12,.30]], crimson, .012);
      seam.position.z=.036; g.add(seam);
      const guard = mesh(new THREE.BoxGeometry(.38,.055,.10), trim, 0,.015,0); guard.rotation.z=.12; g.add(guard);
      [-1,1].forEach(s => {
        const wing = mesh(new THREE.ConeGeometry(.07,.25,5), obsidian, s*.19,.10,0);
        wing.rotation.z = s * -1.15; g.add(wing);
      });
      const pommel = mesh(new THREE.OctahedronGeometry(.075,0), crimson, 0,-.255,.015); g.add(pommel);
      const gem = mesh(new THREE.OctahedronGeometry(.065,0), crimson, 0,.045,.07); g.add(gem);
      // Three short glowing cuts make the weapon read as cursed rather than plain black steel.
      for(let i=0;i<3;i++) {
        const mark=mesh(new THREE.BoxGeometry(.09,.014,.012), crimson, -.09-i*.025,.30+i*.13,.046);
        mark.rotation.z=-.28; g.add(mark);
      }
    }
    return { group:g, glow, size:t===3?1.12:(t===2?1.12:1.0) };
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
  return { build, SOCKET, NAMES };
})();
