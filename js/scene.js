// =============================================================
//  Tegner vinterscenen bak lukene og plassholder-flasker (SVG)
// =============================================================
(function () {
  'use strict';

  // Fast "tilfeldighet" slik at scenen alltid blir lik
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const f1 = (n) => Math.round(n * 10) / 10;

  function gran(x, bunn, h, farge) {
    const w = h * 0.62;
    let s = `<rect x="${f1(x - h * 0.04)}" y="${f1(bunn - h * 0.13)}" width="${f1(h * 0.08)}" height="${f1(h * 0.13)}" fill="#3a2416"/>`;
    for (let i = 0; i < 3; i++) {
      const tw = w * (1 - i * 0.26);
      const tb = bunn - h * 0.1 - i * h * 0.24;
      const tt = tb - h * 0.42;
      const d = h * 0.42 * 0.34;
      s += `<path d="M${f1(x - tw / 2)} ${f1(tb)}L${f1(x)} ${f1(tt)}L${f1(x + tw / 2)} ${f1(tb)}Z" fill="${farge}"/>`;
      s += `<path d="M${f1(x - tw * 0.17)} ${f1(tt + d)}L${f1(x)} ${f1(tt)}L${f1(x + tw * 0.17)} ${f1(tt + d)}Q${f1(x)} ${f1(tt + d * 0.7)} ${f1(x - tw * 0.17)} ${f1(tt + d)}Z" fill="#f2f7fc"/>`;
      // snø langs kanten av hver etasje
      s += `<path d="M${f1(x - tw / 2)} ${f1(tb)}Q${f1(x - tw / 4)} ${f1(tb - 5)} ${f1(x)} ${f1(tb - 2)}Q${f1(x + tw / 4)} ${f1(tb - 6)} ${f1(x + tw / 2)} ${f1(tb)}Z" fill="#e9f1fa" opacity=".85"/>`;
    }
    return s;
  }

  function hus(x, bunn, w, farge) {
    const h = w * 0.62, tak = w * 0.42;
    let s = '';
    s += `<rect x="${f1(x + w * 0.66)}" y="${f1(bunn - h - tak * 0.85)}" width="${f1(w * 0.11)}" height="${f1(tak * 0.7)}" fill="#4a2620"/>`;
    s += `<rect x="${f1(x + w * 0.64)}" y="${f1(bunn - h - tak * 0.9)}" width="${f1(w * 0.15)}" height="5" rx="2" fill="#f3f8fd"/>`;
    s += `<rect x="${x}" y="${f1(bunn - h)}" width="${w}" height="${f1(h)}" fill="${farge}"/>`;
    for (let i = 1; i < 8; i++) {
      s += `<line x1="${f1(x + (w / 8) * i)}" y1="${f1(bunn - h)}" x2="${f1(x + (w / 8) * i)}" y2="${bunn}" stroke="#000" stroke-opacity=".12" stroke-width="1"/>`;
    }
    s += `<path d="M${f1(x - w * 0.1)} ${f1(bunn - h + 2)}L${f1(x + w / 2)} ${f1(bunn - h - tak)}L${f1(x + w * 1.1)} ${f1(bunn - h + 2)}Z" fill="#2b1d1d"/>`;
    const y0 = bunn - h + 3;
    s += `<path d="M${f1(x - w * 0.13)} ${f1(y0)}L${f1(x + w / 2)} ${f1(bunn - h - tak - 5)}L${f1(x + w * 1.13)} ${f1(y0)}Q${f1(x + w * 1.05)} ${f1(y0 + 8)} ${f1(x + w * 0.93)} ${f1(y0 + 2)}Q${f1(x + w * 0.8)} ${f1(y0 + 10)} ${f1(x + w * 0.64)} ${f1(y0 + 2)}Q${f1(x + w * 0.48)} ${f1(y0 + 9)} ${f1(x + w * 0.3)} ${f1(y0 + 2)}Q${f1(x + w * 0.12)} ${f1(y0 + 10)} ${f1(x - w * 0.13)} ${f1(y0)}Z" fill="#f3f8fd"/>`;
    const ww = w * 0.19, wh = h * 0.34;
    for (const fx of [0.13, 0.68]) {
      const wx = x + w * fx, wy = bunn - h * 0.74;
      s += `<rect x="${f1(wx - 5)}" y="${f1(wy - 5)}" width="${f1(ww + 10)}" height="${f1(wh + 10)}" fill="#ffcf5a" opacity=".55" filter="url(#glod)"/>`;
      s += `<rect x="${f1(wx)}" y="${f1(wy)}" width="${f1(ww)}" height="${f1(wh)}" fill="#ffd76a" stroke="#f6f1e6" stroke-width="2"/>`;
      s += `<path d="M${f1(wx + ww / 2)} ${f1(wy)}V${f1(wy + wh)}M${f1(wx)} ${f1(wy + wh / 2)}H${f1(wx + ww)}" stroke="#f6f1e6" stroke-width="1.5"/>`;
    }
    s += `<rect x="${f1(x + w * 0.42)}" y="${f1(bunn - h * 0.5)}" width="${f1(w * 0.16)}" height="${f1(h * 0.5)}" fill="#3b1c16" stroke="#f6f1e6" stroke-width="1.5"/>`;
    s += `<ellipse cx="${f1(x + w / 2)}" cy="${bunn}" rx="${f1(w * 0.7)}" ry="6" fill="#f3f8fd"/>`;
    return s;
  }

  function kirke(x, bunn) {
    let s = '';
    s += `<rect x="${x}" y="${bunn - 62}" width="110" height="62" fill="#eef3f8"/>`;
    s += `<path d="M${x - 8} ${bunn - 60}L${x + 55} ${bunn - 98}L${x + 118} ${bunn - 60}Z" fill="#3a2a2a"/>`;
    s += `<path d="M${x - 10} ${bunn - 59}L${x + 55} ${bunn - 101}L${x + 120} ${bunn - 59}Q${x + 90} ${bunn - 53} ${x + 55} ${bunn - 58}Q${x + 20} ${bunn - 52} ${x - 10} ${bunn - 59}Z" fill="#f7fbff"/>`;
    s += `<rect x="${x - 34}" y="${bunn - 112}" width="36" height="112" fill="#e7eef6"/>`;
    s += `<path d="M${x - 40} ${bunn - 110}L${x - 16} ${bunn - 190}L${x + 8} ${bunn - 110}Z" fill="#3a2a2a"/>`;
    s += `<path d="M${x - 16} ${bunn - 190}V${bunn - 212}M${x - 24} ${bunn - 203}H${x - 8}" stroke="#e2b552" stroke-width="3"/>`;
    for (const wx of [x + 18, x + 48, x + 78]) {
      s += `<rect x="${wx - 4}" y="${bunn - 52}" width="22" height="34" fill="#ffcf5a" opacity=".5" filter="url(#glod)"/>`;
      s += `<path d="M${wx} ${bunn - 20}V${bunn - 42}Q${wx + 7} ${bunn - 52} ${wx + 14} ${bunn - 42}V${bunn - 20}Z" fill="#ffd76a"/>`;
    }
    s += `<path d="M${x - 24} ${bunn - 60}Q${x - 16} ${bunn - 72} ${x - 8} ${bunn - 60}V${bunn - 44}H${x - 24}Z" fill="#ffd76a"/>`;
    s += `<ellipse cx="${x + 40}" cy="${bunn}" rx="110" ry="7" fill="#f3f8fd"/>`;
    return s;
  }

  function lagScene() {
    const r = rng(2412);
    const W = 1600, H = 900;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">`;
    s += `<defs>
      <linearGradient id="himmel" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#040c22"/><stop offset=".42" stop-color="#0d2650"/>
        <stop offset=".72" stop-color="#22508a"/><stop offset="1" stop-color="#6b97c8"/>
      </linearGradient>
      <linearGradient id="nordlys" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#8affcf" stop-opacity="0"/>
        <stop offset=".5" stop-color="#3df5a6" stop-opacity=".6"/>
        <stop offset="1" stop-color="#1fb5c9" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="nordlys2" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#b46cff" stop-opacity="0"/>
        <stop offset=".5" stop-color="#9d6bff" stop-opacity=".35"/>
        <stop offset="1" stop-color="#3df5a6" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="maaneglod"><stop offset="0" stop-color="#fff4c8" stop-opacity=".5"/><stop offset="1" stop-color="#fff4c8" stop-opacity="0"/></radialGradient>
      <linearGradient id="fjell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4f80"/><stop offset="1" stop-color="#15305a"/></linearGradient>
      <linearGradient id="sno1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6effa"/><stop offset="1" stop-color="#b3c8e4"/></linearGradient>
      <linearGradient id="sno2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cddcf0"/></linearGradient>
      <filter id="blur" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="20"/></filter>
      <filter id="glod" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>`;
    s += `<rect width="${W}" height="${H}" fill="url(#himmel)"/>`;

    // Nordlys
    s += `<g filter="url(#blur)">
      <path d="M-100 360C200 180 420 380 760 230S1250 100 1700 250L1700 350C1300 220 1100 350 760 320S250 290-100 450Z" fill="url(#nordlys)"/>
      <path d="M-100 230C300 100 600 260 900 130S1400 70 1700 150L1700 210C1400 140 1150 220 900 200S350 170-100 310Z" fill="url(#nordlys)" opacity=".7"/>
      <path d="M200 120C500 40 800 160 1100 80S1500 60 1700 90L1700 130C1500 110 1300 150 1100 140S500 110 200 180Z" fill="url(#nordlys2)"/>
    </g>`;

    // Stjerner
    for (let i = 0; i < 190; i++) {
      const x = r() * W, y = r() * 560;
      const rad = r() < 0.9 ? 0.6 + r() * 1.2 : 1.8 + r() * 1.1;
      s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${rad.toFixed(2)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
    }
    for (let i = 0; i < 12; i++) {
      const x = f1(r() * W), y = f1(r() * 430), k = f1(6 + r() * 9);
      s += `<path d="M${x} ${f1(y - k)}Q${x} ${y} ${f1(x + k)} ${y}Q${x} ${y} ${x} ${f1(y + k)}Q${x} ${y} ${f1(x - k)} ${y}Q${x} ${y} ${x} ${f1(y - k)}Z" fill="#fffbe6"/>`;
    }

    // Måne
    s += `<circle cx="1330" cy="150" r="170" fill="url(#maaneglod)"/>
      <circle cx="1330" cy="150" r="58" fill="#fff6d6"/>
      <circle cx="1310" cy="136" r="11" fill="#efe2b8" opacity=".6"/>
      <circle cx="1352" cy="172" r="8" fill="#efe2b8" opacity=".5"/>
      <circle cx="1348" cy="128" r="5" fill="#efe2b8" opacity=".5"/>`;

    // Nissen i sleden foran månen (silhuett)
    s += `<g fill="#0a1830" opacity=".85" transform="translate(1180 210) scale(.9)">
      <path d="M0 30q10-4 20 0l8-10 3 4-6 9q8 2 16 0l8-10 3 4-6 9q8 2 16 0l8-10 3 4-6 9 4 10-5 1-4-8q-6 2-12 1l-2 9-5 1 2-11q-6 0-12-2l-3 10-5 1 3-12q-7-2-12 0l-3 10-5 1 3-11Z"/>
      <path d="M95 40h55q10 0 14-12l4 2q-4 18-18 18h-58Z"/>
      <path d="M110 40q0-18 20-18h12l4 18Z"/>
      <circle cx="132" cy="16" r="7"/><path d="M127 12l8-12 6 10Z"/>
      <path d="M90 38L100 37" stroke="#0a1830" stroke-width="1.5"/>
    </g>`;

    // Fjell med snøtopper
    const fjell = [[0, 610], [120, 480], [210, 545], [330, 420], [460, 565], [560, 490], [700, 600], [820, 455], [960, 575], [1080, 440], [1200, 545], [1310, 470], [1450, 585], [1600, 480]];
    s += `<path d="M${fjell.map((p) => p.join(' ')).join('L')}L1600 900L0 900Z" fill="url(#fjell)"/>`;
    for (let i = 1; i < fjell.length - 1; i++) {
      const p = fjell[i], a = fjell[i - 1], b = fjell[i + 1];
      if (p[1] < a[1] && p[1] < b[1]) {
        const t = 0.33;
        const L = [p[0] + (a[0] - p[0]) * t, p[1] + (a[1] - p[1]) * t];
        const R = [p[0] + (b[0] - p[0]) * t, p[1] + (b[1] - p[1]) * t];
        s += `<path d="M${f1(L[0])} ${f1(L[1])}L${p[0]} ${p[1]}L${f1(R[0])} ${f1(R[1])}L${f1(R[0] - (R[0] - p[0]) * 0.4)} ${f1(R[1] - 12)}L${p[0]} ${f1((L[1] + R[1]) / 2 - 2)}L${f1(L[0] + (p[0] - L[0]) * 0.4)} ${f1(L[1] - 10)}Z" fill="#e3ecf7"/>`;
      }
    }

    // Midtre åser
    s += `<path d="M0 700C200 640 380 690 560 660S900 620 1080 665S1400 640 1600 680L1600 900L0 900Z" fill="url(#sno1)"/>`;
    for (let i = 0; i < 46; i++) {
      const x = r() * W;
      if ((x > 260 && x > 260 && x < 540) || (x > 640 && x < 800) || (x > 960 && x < 1260)) continue;
      const y = 690 - Math.sin(x / 260) * 18 + r() * 14;
      s += gran(x, y, 34 + r() * 38, '#123d30');
    }
    s += hus(290, 690, 78, '#a3242b');
    s += hus(420, 682, 64, '#b8862f');
    s += kirke(690, 668);
    s += hus(985, 670, 82, '#a3242b');
    s += hus(1130, 684, 66, '#2f6b4f');

    // Fremre snøfonn
    s += `<path d="M0 800C250 735 500 790 760 762S1250 728 1600 780L1600 900L0 900Z" fill="url(#sno2)"/>`;
    s += `<path d="M0 840C300 800 600 850 900 820S1400 800 1600 830L1600 900L0 900Z" fill="#f7fafe"/>`;

    // Store graner i forgrunnen
    s += gran(70, 860, 250, '#0c3125') + gran(165, 830, 170, '#0f382b') + gran(1470, 840, 230, '#0c3125') + gran(1555, 870, 280, '#0a2d22') + gran(1380, 820, 130, '#0f382b');

    // Glitter i snøen
    for (let i = 0; i < 60; i++) {
      s += `<circle cx="${f1(r() * W)}" cy="${f1(780 + r() * 120)}" r="${(0.8 + r() * 1.4).toFixed(2)}" fill="#fff" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
    }
    s += `</svg>`;
    return s;
  }

  // ---------- Plassholder-flaske ----------
  const etikettFarger = ['#c8102e', '#1f6f43', '#b8862f', '#1d4e89', '#8e1b5c', '#c8102e'];
  const vaeskeFarger = [['#b5481f', '#5e150b'], ['#c0392b', '#5c0f0a'], ['#d4842a', '#6e2d07'], ['#a83232', '#4a0c0c']];

  function lagFlaske(n) {
    const ef = etikettFarger[n % etikettFarger.length];
    const [v1, v2] = vaeskeFarger[n % vaeskeFarger.length];
    const kropp = 'M182 70L182 128C182 158 140 168 140 202L140 352Q140 370 158 370L242 370Q260 370 260 352L260 202C260 168 218 158 218 128L218 70Z';
    const r = rng(n * 97);
    let bobler = '';
    for (let i = 0; i < 14; i++) {
      bobler += `<circle cx="${f1(150 + r() * 100)}" cy="${f1(190 + r() * 170)}" r="${(1.5 + r() * 3).toFixed(1)}" fill="#fff" opacity=".35"/>`;
    }
    let flak = '';
    for (let i = 0; i < 16; i++) {
      flak += `<circle cx="${f1(r() * 400)}" cy="${f1(r() * 400)}" r="${(1 + r() * 2.5).toFixed(1)}" fill="#fff" opacity="${(0.2 + r() * 0.4).toFixed(2)}"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <radialGradient id="bg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#7a1f1a"/><stop offset="1" stop-color="#1e0607"/></radialGradient>
        <linearGradient id="v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${v2}"/><stop offset=".45" stop-color="${v1}"/><stop offset="1" stop-color="${v2}"/></linearGradient>
        <clipPath id="k"><path d="${kropp}"/></clipPath>
      </defs>
      <rect width="400" height="400" fill="url(#bg)"/>
      ${flak}
      <ellipse cx="200" cy="374" rx="90" ry="10" fill="#000" opacity=".35"/>
      <g clip-path="url(#k)">
        <rect x="130" y="150" width="140" height="230" fill="url(#v)"/>
        ${bobler}
        <rect x="130" y="146" width="140" height="8" fill="#fff" opacity=".25"/>
      </g>
      <path d="${kropp}" fill="#fff" fill-opacity=".06" stroke="#fff" stroke-opacity=".4" stroke-width="2.5"/>
      <path d="M154 210Q150 280 156 350" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round" fill="none"/>
      <rect x="176" y="52" width="48" height="22" rx="4" fill="#e2b552"/>
      <path d="M180 74V54M188 74V54M196 74V54M204 74V54M212 74V54M220 74V54" stroke="#a87423" stroke-width="2"/>
      <rect x="141" y="236" width="118" height="84" rx="6" fill="#fff6e3"/>
      <rect x="141" y="236" width="118" height="20" rx="6" fill="${ef}"/>
      <rect x="141" y="248" width="118" height="8" fill="${ef}"/>
      <text x="200" y="251" font-family="Georgia, serif" font-size="12" font-weight="700" fill="#fff" text-anchor="middle" letter-spacing="2">JULEBRUS</text>
      <text x="200" y="292" font-family="Georgia, serif" font-size="30" font-style="italic" font-weight="700" fill="${ef}" text-anchor="middle">${n}</text>
      <text x="200" y="311" font-family="Georgia, serif" font-size="10" fill="#7a5a3a" text-anchor="middle" letter-spacing="1.5">HEMMELIG</text>
      <path d="M200 326l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#e2b552"/>
    </svg>`;
  }

  // ---------- Bilde for helgeluker (vits i stedet for brus) ----------
  function lagVits(n) {
    const r = rng(n * 131);
    let flak = '';
    for (let i = 0; i < 18; i++) {
      flak += `<circle cx="${f1(r() * 400)}" cy="${f1(r() * 400)}" r="${(1 + r() * 2.5).toFixed(1)}" fill="#fff" opacity="${(0.2 + r() * 0.4).toFixed(2)}"/>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <radialGradient id="bg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#1f6f43"/><stop offset="1" stop-color="#05170e"/></radialGradient>
      </defs>
      <rect width="400" height="400" fill="url(#bg)"/>
      ${flak}
      <g>
        <path d="M128 238L108 286L172 240Z" fill="#fff8ec"/>
        <rect x="62" y="122" width="276" height="122" rx="38" fill="#fff8ec"/>
        <text x="200" y="198" font-family="Georgia, serif" font-size="46" font-style="italic" font-weight="700" fill="#c8102e" text-anchor="middle">Ho ho ho!</text>
      </g>
      <g transform="translate(100 132) rotate(-16) scale(-1 1)">
        <path d="M-34 0C-30 -36 -6 -62 26 -58C12 -46 22 -20 34 0Z" fill="#c8102e"/>
        <path d="M-20 -8C-16 -34 0 -50 18 -54" stroke="#fff" stroke-opacity=".25" stroke-width="5" stroke-linecap="round" fill="none"/>
        <circle cx="27" cy="-58" r="10" fill="#fff8ec"/>
        <rect x="-42" y="-9" width="84" height="18" rx="9" fill="#fff8ec"/>
      </g>
    </svg>`;
  }

  const cache = {};
  function plassholder(n) {
    if (!cache[n]) {
      cache[n] = URL.createObjectURL(new Blob([lagFlaske(n)], { type: 'image/svg+xml' }));
    }
    return cache[n];
  }
  function vitsBilde(n) {
    const k = `v${n}`;
    if (!cache[k]) {
      cache[k] = URL.createObjectURL(new Blob([lagVits(n)], { type: 'image/svg+xml' }));
    }
    return cache[k];
  }

  let sceneUrl = null;
  function scene() {
    if (!sceneUrl) sceneUrl = URL.createObjectURL(new Blob([lagScene()], { type: 'image/svg+xml' }));
    return sceneUrl;
  }

  window.JB_SCENE = { scene, plassholder, vitsBilde };
})();
