/* Item icons drawn in code (SVG). Every item gets an icon that matches its slot and tier colors.
   Icons.forItem(row)  -> SVG text for a character_items row (needs row.slot, row.item_id and row.items.tier)
   Icons.draw(kind, tier) -> kind is helmet | armor | gloves | pants | boots | sword | staff | bow | core */
const Icons = (() => {
  // tier 1 = Starter (peasant brown), 2 = Iron (ranger green), 3 = Golden (gold and purple)
  const PAL = {
    1: { m: "#8a6a4a", d: "#4e3a26", l: "#c9a47a", a: "#6b5033", g: "#d8b45a" },
    2: { m: "#5f8a4a", d: "#2f4a28", l: "#a6cf8a", a: "#7a5a35", g: "#c9c9c9" },
    3: { m: "#e0b84a", d: "#8a5f12", l: "#fff0a8", a: "#b070ff", g: "#ffe27a" }
  };
  const BLADE = { 1: "#9a9fa8", 2: "#cfd9ea", 3: "#f3dc8a" };
  const ORB = { 1: "#66ccff", 2: "#a98bff", 3: "#ffb84a" };
  const S = (p, w) => `stroke="${p.d}" stroke-width="${w || 3}" stroke-linejoin="round" stroke-linecap="round"`;

  const KIND = {
    helmet: (p, t) => `<path d="M12 42 C10 20 22 8 32 8 C42 8 54 20 52 42 L46 54 L18 54 Z" fill="${p.m}" ${S(p)}/>
      <path d="M20 30 Q32 20 44 30 L42 48 Q32 53 22 48 Z" fill="${p.d}" opacity=".85"/>
      <path d="M18 20 Q32 6 46 20" fill="none" stroke="${p.l}" stroke-width="3" stroke-linecap="round"/>
      ${t >= 3 ? `<circle cx="32" cy="16" r="4" fill="${p.a}" stroke="${p.d}" stroke-width="2"/>` : ""}`,
    armor: (p, t) => `<path d="M18 10 L26 6 Q32 14 38 6 L46 10 L58 24 L49 33 L45 28 L45 56 L19 56 L19 28 L15 33 L6 24 Z" fill="${p.m}" ${S(p)}/>
      <path d="M26 6 L32 22 L38 6" fill="none" stroke="${p.d}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="19" y="40" width="26" height="6" fill="${p.a}" stroke="${p.d}" stroke-width="2"/>
      <rect x="29" y="39" width="6" height="8" rx="1" fill="${p.g}" stroke="${p.d}" stroke-width="1.5"/>
      ${t >= 3 ? `<circle cx="12" cy="24" r="6" fill="${p.l}" stroke="${p.d}" stroke-width="2"/><circle cx="52" cy="24" r="6" fill="${p.l}" stroke="${p.d}" stroke-width="2"/>` : ""}
      ${t === 2 ? `<path d="M23 30 L41 30" stroke="${p.d}" stroke-width="2"/>` : ""}`,
    gloves: (p, t) => `<g fill="${p.m}" ${S(p, 2.5)}>
        <rect x="19" y="10" width="7" height="22" rx="3.5"/><rect x="26" y="6" width="7" height="26" rx="3.5"/><rect x="33" y="8" width="7" height="24" rx="3.5"/><rect x="40" y="14" width="7" height="20" rx="3.5"/>
        <rect x="19" y="26" width="28" height="22" rx="7"/><rect x="8" y="30" width="19" height="8" rx="4" transform="rotate(-28 20 34)"/></g>
      <rect x="18" y="46" width="30" height="11" rx="3" fill="${p.a}" stroke="${p.d}" stroke-width="2.5"/>
      ${t >= 2 ? `<circle cx="33" cy="51.5" r="2.5" fill="${p.g}"/>` : ""}`,
    pants: (p, t) => `<path d="M15 8 H49 L51 56 H36 L32 28 L28 56 H13 Z" fill="${p.m}" ${S(p)}/>
      <rect x="15" y="8" width="34" height="8" fill="${p.a}" stroke="${p.d}" stroke-width="2.5"/>
      <rect x="29" y="8" width="6" height="8" fill="${p.g}" stroke="${p.d}" stroke-width="1.5"/>
      ${t >= 2 ? `<path d="M20 28 L24 28 M40 28 L44 28" stroke="${p.d}" stroke-width="2.5"/>` : ""}`,
    boots: (p, t) => `<path d="M20 8 H40 V36 L52 42 Q59 45 59 52 V57 H17 Q13 57 13 52 Z" fill="${p.m}" ${S(p)}/>
      <rect x="18" y="8" width="26" height="9" rx="2" fill="${p.a}" stroke="${p.d}" stroke-width="2.5"/>
      <path d="M14 51 H59" stroke="${p.d}" stroke-width="3"/>
      ${t >= 3 ? `<path d="M22 22 H38 M22 28 H38" stroke="${p.l}" stroke-width="2.5" stroke-linecap="round"/>` : ""}`,
    sword: (p, t) => `<g transform="rotate(45 32 32)">
        <path d="M29.5 2 L34.5 2 L36 40 L32 46 L28 40 Z" fill="${BLADE[t]}" stroke="${p.d}" stroke-width="2.5" stroke-linejoin="round"/>
        ${t >= 2 ? `<rect x="31" y="8" width="2" height="30" fill="${t === 2 ? "#6aa8ff" : "#ffcf5a"}"/>` : ""}
        <rect x="20" y="42" width="24" height="5" rx="2" fill="${p.m}" stroke="${p.d}" stroke-width="2.5"/>
        <rect x="29.5" y="47" width="5" height="10" rx="1.5" fill="#5a3a22" stroke="${p.d}" stroke-width="2"/>
        <circle cx="32" cy="59" r="3.2" fill="${p.g}" stroke="${p.d}" stroke-width="1.5"/>
        ${t === 3 ? `<circle cx="32" cy="44.5" r="2" fill="#ff4060"/>` : ""}</g>`,
    staff: (p, t) => `<g transform="rotate(35 32 32)">
        <rect x="29.5" y="14" width="5" height="48" rx="2.5" fill="#6a4a2a" stroke="${p.d}" stroke-width="2"/>
        <circle cx="32" cy="12" r="9" fill="none" stroke="${p.g === "#c9c9c9" ? "#b8a05a" : p.g}" stroke-width="3"/>
        <circle cx="32" cy="12" r="5.5" fill="${ORB[t]}" stroke="#ffffff" stroke-width="1.2" opacity=".95"/>
        ${t >= 2 ? `<path d="M23 8 L21 2 L26 5 M41 8 L43 2 L38 5" fill="${p.g === "#c9c9c9" ? "#b8a05a" : p.g}" stroke="${p.d}" stroke-width="1.5"/>` : ""}
        ${t === 3 ? `<path d="M10 14 l3 -4 l3 4 l-3 4 z M48 14 l3 -4 l3 4 l-3 4 z" fill="#ffe08a"/>` : ""}</g>`,
    bow: (p, t) => {
      const wood = t === 3 ? "#e0b84a" : t === 2 ? "#8a5a2a" : "#7a4a21";
      return `<path d="M18 4 Q60 32 18 60" fill="none" stroke="${wood}" stroke-width="5" stroke-linecap="round"/>
        <path d="M18 4 Q60 32 18 60" fill="none" stroke="${p.d}" stroke-width="1" opacity=".6"/>
        <line x1="18" y1="4" x2="18" y2="60" stroke="${t === 3 ? "#7affff" : "#eeeeee"}" stroke-width="1.8"/>
        <rect x="45" y="27" width="6" height="10" rx="2" fill="#3a2a1a" stroke="${p.d}" stroke-width="1.5"/>
        ${t >= 2 ? `<circle cx="18" cy="4" r="3" fill="#b5bcc9" stroke="${p.d}" stroke-width="1.5"/><circle cx="18" cy="60" r="3" fill="#b5bcc9" stroke="${p.d}" stroke-width="1.5"/>` : ""}
        ${t === 3 ? `<circle cx="48" cy="32" r="2.5" fill="#7affff"/>` : ""}`;
    },
    core: () => `<polygon points="32,5 55,18 55,46 32,59 9,46 9,18" fill="#2aa8e8" stroke="#124b7a" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="32,5 55,18 32,31 9,18" fill="#8fe0ff"/><polygon points="32,31 55,18 55,46 32,59" fill="#1b7fc0"/>
      <polygon points="32,12 42,18 32,24 22,18" fill="#ffffff" opacity=".7"/><circle cx="32" cy="36" r="5" fill="#d6f6ff" opacity=".9"/>`
  };
  function draw(kind, tier) {
    const t = Math.max(1, Math.min(3, tier | 0 || 1));
    return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${KIND[kind](PAL[t], t)}</svg>`;
  }
  function kindOf(slot, itemId) { return slot === "weapon" ? String(itemId || "").split("_")[0] : slot; }
  function forItem(row) {
    if (row.slot === "weapon" && window.Weapons3D) { const u = Weapons3D.iconFor(row.item_id); if (u) return '<img src="' + u + '" alt="" style="width:100%;height:100%;object-fit:contain">'; }
    return draw(kindOf(row.slot, row.item_id), row.items && row.items.tier);
  }
  // faint outline shown in an empty equipment slot
  function empty(slot) { return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="opacity:.25;filter:grayscale(1)">${KIND[slot === "weapon" ? "sword" : slot](PAL[1], 1)}</svg>`; }
  return { draw, forItem, empty, kindOf, TIER_NAMES: { 1: "Starter", 2: "Iron", 3: "Golden" } };
})();
