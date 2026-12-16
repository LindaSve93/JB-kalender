// =============================================================
//  Julebrus-kalenderen – hovedlogikk
// =============================================================
(function () {
  'use strict';

  const cfg = window.JB_CONFIG;
  const BRUSER = window.JB_BRUSER || {};
  const VITSER = window.JB_VITSER || [];
  const { scene, plassholder, vitsBilde } = window.JB_SCENE;
  const data = window.JB_DATA;

  const KATEGORIER = [
    { key: 'smak', navn: 'Smak', ikon: '👅' },
    { key: 'lukt', navn: 'Lukt', ikon: '👃' },
    { key: 'farge', navn: 'Farge', ikon: '🎨' },
    { key: 'sprudle', navn: 'Sprudle', ikon: '✨' },
    { key: 'etikett', navn: 'Etikett', ikon: '🏷️' },
    { key: 'julestemning', navn: 'Julestemning', ikon: '🎄' },
  ];

  // Lukeplassering: 8 kolonner × 4 rader, noen luker er større
  const OPPSETT = [
    [7, 7, 15, 3, 19, 19, 11, 22],
    [13, 1, 15, 24, 24, 9, 11, 5],
    [20, 17, 6, 24, 24, 2, 16, 14],
    [4, 10, 10, 21, 12, 18, 23, 8],
  ];

  // Bonuslukene øverst ved knappene: ekstra julebruser som lagres som luke 25, 26 …
  // Bonus 1 = luke 25 (bilder/bonus.*), bonus 2 = luke 26 (bilder/bonus2.*) osv.
  const BONUSLUKER = [25, 26];
  const BRUSLUKER = [...Array.from({ length: 24 }, (_, i) => i + 1), ...BONUSLUKER];
  const erBonus = (n) => BONUSLUKER.includes(n);
  const bonusNr = (n) => n - 24;
  const lukeNavn = (n) => (erBonus(n) ? `Bonus ${bonusNr(n)}` : `Luke ${n}`);

  const $ = (sel, rot = document) => rot.querySelector(sel);
  const $$ = (sel, rot = document) => [...rot.querySelectorAll(sel)];

  // ---------- Små hjelpere ----------
  const lagret = {
    hent(k, std) { try { const v = localStorage.getItem(k); return v === null ? std : JSON.parse(v); } catch (e) { return std; } },
    sett(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignorer */ } },
  };
  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  const tallFormat = new Intl.NumberFormat('nb-NO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const fmt = (x) => tallFormat.format(x);

  // Bilder hentes automatisk fra bilder/<lukenummer>.jpg (eller .jpeg/.png/.webp/.avif)
  const ENDELSER = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'JPG', 'JPEG', 'PNG'];
  const funnetBilde = {};
  const manglerBilde = new Set();
  // Bonusbildene heter bilder/bonus.png, bilder/bonus2.png osv.
  const filnavn = (n) => (!erBonus(n) ? n : bonusNr(n) === 1 ? 'bonus' : `bonus${bonusNr(n)}`);
  function bildeFor(n) {
    const b = BRUSER[n] || {};
    if (b.bilde) return b.bilde;
    if (funnetBilde[n]) return funnetBilde[n];
    if (manglerBilde.has(n)) return plassholder(n);
    return `bilder/${filnavn(n)}.${ENDELSER[0]}`;
  }

  // Ser om det ligger et bilde for luken i bilder/ (prøver alle filendelsene) og husker hvor det lå.
  // Et bilde satt direkte i js/bruser.js teller også.
  function finnBilde(n) {
    if ((BRUSER[n] || {}).bilde) return Promise.resolve(true);
    return new Promise((ferdig) => {
      const img = new Image();
      let i = 0;
      img.onload = () => { funnetBilde[n] = img.getAttribute('src'); ferdig(true); };
      img.onerror = () => {
        if (++i < ENDELSER.length) img.src = `bilder/${filnavn(n)}.${ENDELSER[i]}`;
        else ferdig(false);
      };
      img.src = `bilder/${filnavn(n)}.${ENDELSER[0]}`;
    });
  }

  function brus(n) {
    const b = BRUSER[n] || {};
    return {
      navn: (b.navn || '').trim() || (erBonus(n) ? `Bonus-brus ${bonusNr(n)}` : `Julebrus nr. ${n}`),
      bryggeri: (b.bryggeri || '').trim() || 'Hemmelig bryggeri',
      bilde: bildeFor(n),
    };
  }

  function etikettFor(sum) {
    if (sum >= 35) return 'Selveste nissens favoritt! 🎅';
    if (sum >= 30) return 'Nesten julaften! 🌟';
    if (sum >= 24) return 'God julestemning! 🎄';
    if (sum >= 18) return 'Helt grei julebrus 🙂';
    if (sum >= 12) return 'Mer grøt enn glede 🥣';
    return 'Kull i julestrømpa 🪨';
  }

  // ---------- Dato ----------
  function idag() {
    // For testing: localStorage.setItem('jb-simuler-dato', '"2026-12-24"')
    const sim = lagret.hent('jb-simuler-dato', null);
    if (sim) { const d = new Date(`${sim}T12:00:00`); if (!isNaN(d)) return d; }
    return new Date();
  }
  function erApen(n) {
    if (cfg.alleLukerApne || erBonus(n)) return true;
    const d = idag();
    if (d.getFullYear() > cfg.aar) return true;
    if (d.getFullYear() < cfg.aar || d.getMonth() < 11) return false;
    return d.getDate() >= n;
  }
  function dagensLuke() {
    const d = idag();
    return d.getFullYear() === cfg.aar && d.getMonth() === 11 && d.getDate() <= 24 ? d.getDate() : null;
  }

  // ---------- Helgeluker: vits, med mindre det ligger et bilde for dagen ----------
  // Finnes det et bilde for en helgeluke (f.eks. bilder/20.png), blir den en vanlig julebrusluke.
  // Uten bilde blir det vits. Vi ser bare etter bilder for luker som har åpnet, så ingenting røpes på forhånd.
  const HELGEDAGER = [];
  for (let n = 1; n <= 24; n++) {
    const ukedag = new Date(cfg.aar, 11, n).getDay();
    if (ukedag === 0 || ukedag === 6) HELGEDAGER.push(n);
  }
  const helgStatus = {}; // lukenummer → 'sjekker' | 'brus' | 'vits'
  const helgSjekk = {}; // lukenummer → promise som er ferdig når bildesjekken er gjort
  function sjekkHelgeluker() {
    for (const n of HELGEDAGER) {
      if (helgStatus[n] || !erApen(n)) continue;
      helgStatus[n] = 'sjekker';
      helgSjekk[n] = finnBilde(n).then((harBilde) => {
        helgStatus[n] = harBilde ? 'brus' : 'vits';
        oppdaterLuker();
      });
    }
  }
  const erVitsLuke = (n) => HELGEDAGER.includes(n) && helgStatus[n] !== 'brus';
  const venterPaaBilde = (n) => helgStatus[n] === 'sjekker';
  function vitsFor(n) {
    const i = HELGEDAGER.indexOf(n);
    if (i < 0 || !VITSER.length) return { sporsmal: 'Hva sa julebrusen da den fikk helgefri?', svar: 'Endelig kan jeg slappe av uten å bli ristet!' };
    return VITSER[i % VITSER.length];
  }
  function ukedagNavn(n) {
    return new Date(cfg.aar, 11, n).getDay() === 6 ? 'lørdag' : 'søndag';
  }

  // ---------- Tilstand ----------
  let ratinger = [];
  const apnet = new Set(lagret.hent('jb-apnet', []));
  let mittNavn = lagret.hent('jb-navn', '');
  let aktivLuke = null;
  let snoPaa = lagret.hent('jb-sno', true);

  function ratingerFor(n) { return ratinger.filter((r) => r.luke === n); }
  function statistikk(n) {
    const liste = ratingerFor(n);
    const antall = liste.length;
    if (!antall) return { antall: 0, total: 0, snitt: {} };
    const snitt = {};
    for (const k of KATEGORIER) snitt[k.key] = liste.reduce((s, r) => s + r[k.key], 0) / antall;
    const total = liste.reduce((s, r) => s + r.total, 0) / antall;
    return { antall, total, snitt };
  }
  function finnRating(n, navn) {
    const nokkel = data.navnNokkel(navn);
    if (!nokkel) return null;
    return ratinger.find((r) => r.luke === n && data.navnNokkel(r.navn) === nokkel) || null;
  }

  // ---------- Snø ----------
  function startSno() {
    const c = $('#sno');
    const ctx = c.getContext('2d');
    const rolig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, flak = [];
    const nytt = (tilfeldigY) => ({
      x: Math.random() * W, y: tilfeldigY ? Math.random() * H : -8,
      r: 0.8 + Math.random() * 2.6, v: 0.35 + Math.random() * 0.9,
      d: Math.random() * Math.PI * 2, a: 0.35 + Math.random() * 0.6,
    });
    function storrelse() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const antall = Math.round((W * H) / (rolig ? 30000 : 9500));
      while (flak.length < antall) flak.push(nytt(true));
      flak.length = antall;
    }
    function tegn() {
      ctx.clearRect(0, 0, W, H);
      if (snoPaa) {
        ctx.fillStyle = '#fff';
        const fart = rolig ? 0.25 : 1;
        for (const f of flak) {
          f.y += f.v * (f.r / 2) * fart + 0.15;
          f.d += 0.012;
          f.x += Math.sin(f.d) * 0.45 * fart;
          if (f.y > H + 6) Object.assign(f, nytt(false));
          ctx.globalAlpha = f.a;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      requestAnimationFrame(tegn);
    }
    addEventListener('resize', storrelse);
    storrelse();
    requestAnimationFrame(tegn);
  }

  // ---------- Feiring ----------
  function feire(x, y) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = $('#fx');
    const ctx = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const farger = ['#ffd34d', '#ff4d5e', '#ffffff', '#3ddc84', '#f8e3a3'];
    const biter = Array.from({ length: 110 }, () => {
      const vinkel = Math.random() * Math.PI * 2, fart = 3 + Math.random() * 8;
      return {
        x, y, vx: Math.cos(vinkel) * fart, vy: Math.sin(vinkel) * fart - 4,
        liv: 70 + Math.random() * 50, r: 3 + Math.random() * 5, rot: Math.random() * 6,
        f: farger[(Math.random() * farger.length) | 0], stjerne: Math.random() < 0.55,
      };
    });
    function stjerne(r) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? r * 0.45 : r, a = (i * Math.PI) / 5;
        ctx.lineTo(Math.sin(a) * rr, -Math.cos(a) * rr);
      }
      ctx.closePath(); ctx.fill();
    }
    (function steg() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      let levende = 0;
      for (const b of biter) {
        if (b.liv <= 0) continue;
        levende++;
        b.liv--; b.vy += 0.22; b.vx *= 0.985; b.x += b.vx; b.y += b.vy; b.rot += 0.12;
        ctx.save();
        ctx.globalAlpha = Math.min(1, b.liv / 30);
        ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.fillStyle = b.f;
        if (b.stjerne) stjerne(b.r * 1.4); else { ctx.beginPath(); ctx.arc(0, 0, b.r * 0.7, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      if (levende) requestAnimationFrame(steg); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })();
  }

  // ---------- Toast ----------
  let toastTid;
  function toast(tekst) {
    const t = $('#toast');
    t.textContent = tekst;
    t.classList.add('vis');
    clearTimeout(toastTid);
    toastTid = setTimeout(() => t.classList.remove('vis'), 3400);
  }

  // ---------- Passord ----------
  async function sha256(tekst) {
    if (!(window.crypto && crypto.subtle)) return null;
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tekst));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  function settOppPort() {
    const port = $('#port');
    const skjema = $('#port-skjema');
    const felt = $('#passord');
    const feil = $('#port-feil');
    if (lagret.hent('jb-tilgang', '') === cfg.passordHash) {
      port.remove();
      visKalender();
      return;
    }
    setTimeout(() => felt.focus(), 50);
    skjema.addEventListener('submit', async (e) => {
      e.preventDefault();
      const hash = await sha256(felt.value.trim().toLowerCase());
      if (hash === null) { feil.textContent = 'Åpne siden via https for å logge inn.'; return; }
      if (hash === cfg.passordHash) {
        lagret.sett('jb-tilgang', hash);
        feil.textContent = '';
        port.classList.add('borte');
        setTimeout(() => port.remove(), 700);
        visKalender();
        const r = skjema.getBoundingClientRect();
        feire(r.left + r.width / 2, r.top + r.height / 2);
      } else {
        feil.textContent = 'Feil passord – nissen rister på hodet 🎅';
        skjema.classList.remove('rist'); void skjema.offsetWidth; skjema.classList.add('rist');
        felt.select();
      }
    });
  }

  // ---------- Kalender ----------
  function byggLuker() {
    const beholder = $('#luker');
    beholder.style.gridTemplateAreas = OPPSETT.map((rad) => `"${rad.map((n) => `d${n}`).join(' ')}"`).join(' ');
    let html = '';
    for (let n = 1; n <= 24; n++) {
      html += `<button class="luke" type="button" data-luke="${n}" style="grid-area:d${n}" aria-label="Luke ${n}">
        <span class="luke-hull"><img class="luke-bilde" alt="" data-luke="${n}" decoding="async"><span class="luke-nr" aria-hidden="true">${n}</span><span class="luke-merke"></span></span>
        <span class="dor"><span class="dor-front"><span class="dor-nr">${n}</span></span><span class="dor-bak"></span></span>
      </button>`;
    }
    beholder.innerHTML = html;
    beholder.addEventListener('click', (e) => {
      const luke = e.target.closest('.luke');
      if (luke) klikkLuke(+luke.dataset.luke, luke);
    });
    oppdaterLuker();
    new ResizeObserver(justerScene).observe($('#brett-innside'));
    justerScene();
  }

  // Lukene viser utsnittet av scenen som ligger under dem, som på en ekte julekalender
  function justerScene() {
    const inni = $('#brett-innside');
    inni.style.setProperty('--scene-w', `${inni.clientWidth}px`);
    inni.style.setProperty('--scene-h', `${inni.clientHeight}px`);
    for (const luke of $$('.luke', inni)) { // ikke bonuslukene, de ligger utenfor scenen
      const front = $('.dor-front', luke);
      front.style.setProperty('--px', `${-luke.offsetLeft}px`);
      front.style.setProperty('--py', `${-luke.offsetTop}px`);
    }
    lagLys();
  }

  function oppdaterLuker() {
    sjekkHelgeluker();
    const dag = dagensLuke();
    for (const el of $$('.luke')) {
      const n = +el.dataset.luke;
      const tilgjengelig = erApen(n);
      const aapen = tilgjengelig && apnet.has(n);
      el.classList.toggle('laast', !tilgjengelig);
      el.classList.toggle('tilgjengelig', tilgjengelig);
      el.classList.toggle('idag', n === dag);
      el.classList.toggle('apen', aapen);
      el.classList.toggle('helg', erVitsLuke(n));
      const img = $('.luke-bilde', el);
      const merke = $('.luke-merke', el);
      if (venterPaaBilde(n)) {
        // Vet ikke ennå om det blir brus eller vits – lukene oppdateres når bildesjekken er ferdig
        el.title = `Åpne luke ${n}`;
        continue;
      }
      if (erVitsLuke(n)) {
        if (aapen && !img.getAttribute('src')) img.src = vitsBilde(n);
        if (aapen) {
          merke.textContent = 'Helgevits 😄';
          merke.classList.remove('tom');
          el.title = 'Helgevits';
          el.setAttribute('aria-label', `Luke ${n}: helgevits`);
        } else {
          el.title = tilgjengelig ? `Åpne luke ${n}` : `Luke ${n} åpner ${n}. desember`;
          el.setAttribute('aria-label', `Luke ${n}`);
        }
        continue;
      }
      const b = brus(n);
      if (aapen && !img.getAttribute('src')) img.src = b.bilde;
      if (aapen) {
        const st = statistikk(n);
        merke.textContent = st.antall ? `★ ${fmt(st.total)}` : (erBonus(n) ? lukeNavn(n) : 'Ikke ratet ennå');
        merke.classList.toggle('tom', !st.antall);
        el.title = erBonus(n) ? `${lukeNavn(n)}: ${b.navn}` : b.navn;
        el.setAttribute('aria-label', `${lukeNavn(n)}: ${b.navn}`);
      } else if (erBonus(n)) {
        el.title = `Åpne bonusluke ${bonusNr(n)} – en ekstra julebrus!`;
        el.setAttribute('aria-label', `Bonusluke ${bonusNr(n)}`);
      } else {
        el.title = tilgjengelig ? `Åpne luke ${n}` : `Luke ${n} åpner ${n}. desember`;
        el.setAttribute('aria-label', `Luke ${n}`);
      }
    }
    oppdaterStatistikk();
  }

  function oppdaterStatistikk() {
    let apne = 0;
    for (let n = 1; n <= 24; n++) if (erApen(n)) apne++;
    const antall = ratinger.length;
    $('#statistikk').textContent = `${apne} av 24 luker åpne · ${antall} ${antall === 1 ? 'rating' : 'ratinger'}`;
    const vitser = HELGEDAGER.filter(erVitsLuke).length;
    $('#undertittel').textContent = `${cfg.aar} · ${24 - vitser} julebruser + ${BONUSLUKER.length} bonus ·${vitser} helgevitser · 6 terningkast`;
  }

  function klikkLuke(n, el) {
    if (!erApen(n)) {
      el.classList.remove('rist'); void el.offsetWidth; el.classList.add('rist');
      toast(`Tålmodighet! Luke ${n} åpner ${n}. desember 🎅`);
      return;
    }
    if (!apnet.has(n)) {
      apnet.add(n);
      lagret.sett('jb-apnet', [...apnet]);
      oppdaterLuker();
      const r = el.getBoundingClientRect();
      setTimeout(() => feire(r.left + r.width / 2, r.top + r.height / 2), 350);
      setTimeout(() => aapneBrus(n), 1100);
      return;
    }
    aapneBrus(n);
  }

  // Lukker en åpnet luke igjen, så den kan åpnes på nytt (med feiring) senere
  function lukkLuke(n) {
    apnet.delete(n);
    lagret.sett('jb-apnet', [...apnet]);
    lukkModal();
    oppdaterLuker();
  }
  const lukkLukeKnapp = (n) => `<button class="lukk-luke" type="button" data-lukk-luke="${n}">🚪 Lukk luka igjen</button>`;

  // Julelys langs toppen av kalenderen
  function lagLys() {
    const el = $('#lys');
    const w = el.clientWidth;
    if (!w || el.dataset.w === String(w)) return;
    el.dataset.w = w;
    const antall = Math.max(8, Math.round(w / 54));
    const seg = w / antall;
    const farger = ['#ff4d4d', '#ffd34d', '#3ddc84', '#4db8ff', '#ff7ad9'];
    let sti = 'M0 6';
    let paerer = '';
    for (let i = 0; i < antall; i++) {
      const x1 = (i + 1) * seg, xm = i * seg + seg / 2;
      sti += ` Q${xm.toFixed(1)} 30 ${x1.toFixed(1)} 6`;
      const f = farger[i % farger.length];
      paerer += `<g class="paere" style="--f:${f};animation-delay:${(Math.random() * 2.6).toFixed(2)}s">
        <rect x="${(xm - 3.5).toFixed(1)}" y="15" width="7" height="7" rx="1.5" fill="#2a2a2a"/>
        <ellipse cx="${xm.toFixed(1)}" cy="29" rx="6" ry="9" fill="${f}"/>
        <ellipse cx="${(xm - 2).toFixed(1)}" cy="26" rx="1.6" ry="3" fill="#fff" opacity=".6"/></g>`;
    }
    el.innerHTML = `<svg width="${w}" height="44" viewBox="0 0 ${w} 44"><path d="${sti}" fill="none" stroke="#1b1b1b" stroke-width="2.2"/>${paerer}</svg>`;
  }

  // ---------- Modal ----------
  const modal = $('#modal');
  let lukkTid, sistFokus;
  function aapneModal(html) {
    clearTimeout(lukkTid);
    sistFokus = document.activeElement;
    modal.innerHTML = html;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('vis'));
  }
  function lukkModal() {
    if (modal.hidden) return;
    modal.classList.remove('vis');
    aktivLuke = null;
    lukkTid = setTimeout(() => { modal.hidden = true; modal.innerHTML = ''; }, 260);
    if (sistFokus && sistFokus.focus) sistFokus.focus();
  }
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('.lukk')) lukkModal();
    const lukkKnapp = e.target.closest('[data-lukk-luke]');
    if (lukkKnapp) lukkLuke(+lukkKnapp.dataset.lukkLuke);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') lukkModal(); });

  // ---------- Brusmodal ----------
  const OYNE = {
    1: [[50, 50]], 2: [[29, 29], [71, 71]], 3: [[27, 27], [50, 50], [73, 73]],
    4: [[29, 29], [71, 29], [29, 71], [71, 71]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
    6: [[29, 25], [71, 25], [29, 50], [71, 50], [29, 75], [71, 75]],
  };
  function terning(v) {
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="5" y="5" width="90" height="90" rx="22" class="t-flate"/>${OYNE[v].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9.5" class="t-oye"/>`).join('')}</svg>`;
  }

  function snittHtml(n) {
    const st = statistikk(n);
    if (!st.antall) return `<div class="snitt-boks"><p class="snitt-tom">Ingen ratinger ennå – bli den første! 🎅</p></div>`;
    return `<div class="snitt-boks">
      <div class="snitt-topp">
        <span class="snitt-tall">${fmt(st.total)}</span><span class="snitt-av">av 36</span>
        <span class="snitt-meta">${st.antall} ${st.antall === 1 ? 'rating' : 'ratinger'}<br>${esc(etikettFor(Math.round(st.total)))}</span>
      </div>
      <ul class="snitt-kat">${KATEGORIER.map((k) => `<li><span>${k.ikon} ${k.navn}</span><span class="stolpe"><span style="width:${(st.snitt[k.key] / 6) * 100}%"></span></span><b>${fmt(st.snitt[k.key])}</b></li>`).join('')}</ul>
    </div>`;
  }

  function tabellHtml(n) {
    const liste = ratingerFor(n).slice().sort((a, b) => b.total - a.total || a.navn.localeCompare(b.navn, 'nb'));
    if (!liste.length) {
      return `<div class="tom-tilstand"><span class="stor">🥤</span>Ingen har ratet denne julebrusen ennå.<br><button class="knapp knapp-rod" type="button" data-gaa-til="rate">Gi den første ratingen</button></div>`;
    }
    const meg = data.navnNokkel(mittNavn);
    const erMeg = (r) => !!meg && data.navnNokkel(r.navn) === meg;
    const megMerke = '<span class="meg-merke">deg</span>';
    const tabell = `<table class="rating-tabell">
      <thead><tr><th>Navn</th>${KATEGORIER.map((k) => `<th title="${k.navn}">${k.ikon}</th>`).join('')}<th>Sum</th></tr></thead>
      <tbody>${liste.map((r) => `<tr class="${erMeg(r) ? 'meg' : ''}"><td title="${esc(r.navn)}">${esc(r.navn)}${erMeg(r) ? megMerke : ''}</td>${KATEGORIER.map((k) => `<td><span class="prikk s${r[k.key]}">${r[k.key]}</span></td>`).join('')}<td>${r.total}</td></tr>`).join('')}</tbody>
    </table>`;
    // Kommentarene samlet for seg under tabellen, i samme rekkefølge
    const medKommentar = liste.filter((r) => data.normKommentar(r.kommentar));
    if (!medKommentar.length) return tabell;
    return `${tabell}
      <section class="kommentarer">
        <h3>💬 Kommentarer</h3>
        <ul class="kommentar-liste">${medKommentar.map((r) => `<li class="${erMeg(r) ? 'meg' : ''}">
          <span class="kommentar-navn">${esc(r.navn)}${erMeg(r) ? megMerke : ''}</span>
          <span class="kommentar-tekst">«${esc(data.normKommentar(r.kommentar))}»</span>
        </li>`).join('')}</ul>
      </section>`;
  }

  function skjemaHtml() {
    return `<form class="rate-skjema" novalidate>
      <div class="navn-rad">
        <label for="rate-navn">Ditt navn</label>
        <input id="rate-navn" class="felt" name="navn" maxlength="40" autocomplete="nickname" placeholder="Skriv navnet ditt" value="${esc(mittNavn)}">
      </div>
      <p class="navn-info" hidden></p>
      <div class="kategorier">
        ${KATEGORIER.map((k) => `<div class="kat-rad" data-kat="${k.key}">
          <span class="kat-navn"><span class="kat-ikon">${k.ikon}</span>${k.navn}</span>
          <div class="terninger" role="group" aria-label="${k.navn}">${[1, 2, 3, 4, 5, 6].map((v) => `<button type="button" class="terning" data-verdi="${v}" aria-pressed="false" aria-label="${k.navn}: ${v}">${terning(v)}</button>`).join('')}</div>
        </div>`).join('')}
      </div>
      <div class="kommentar-felt"${data.harKommentar() ? '' : ' hidden'}>
        <label for="rate-kommentar">Kommentar</label>
        <input id="rate-kommentar" class="felt" name="kommentar" maxlength="${data.KOMMENTAR_MAKS}" autocomplete="off" placeholder="En kort oneliner om brusen (valgfritt)">
      </div>
      <div class="sum-rad">
        <div class="sum-tall"><span class="sum-verdi">–</span><span class="sum-maks">/ 36</span></div>
        <div class="sum-midt"><div class="sum-maaler"><span></span></div><p class="sum-tekst">Kast en terning i hver kategori</p></div>
        <button type="submit" class="knapp knapp-rod send-knapp" disabled>Send rating 🎁</button>
      </div>
      <p class="skjema-feil" role="alert"></p>
    </form>`;
  }

  // ---------- Vitsemodal (helgeluker) ----------
  function aapneVits(n) {
    aktivLuke = null;
    const v = vitsFor(n);
    aapneModal(`<div class="modal-kort vits-modal" role="dialog" aria-modal="true" aria-labelledby="vits-tittel">
      <button class="lukk" type="button" aria-label="Lukk">×</button>
      <span class="luke-baand">Luke ${n}</span>
      <h2 class="vits-tittel" id="vits-tittel">Helgevits!</h2>
      <p class="vits-ingress">Det er ${ukedagNavn(n)}, og julebrusen har tatt helgefri. Her er en vits i stedet 🎅</p>
      <p class="vits-boble">${esc(v.sporsmal)}</p>
      <button class="knapp knapp-gull vits-knapp" type="button">Vis svaret 🥁</button>
      <p class="vits-svar" aria-live="polite"></p>
      ${lukkLukeKnapp(n)}
    </div>`);
    const kort = $('.vits-modal', modal);
    const knapp = $('.vits-knapp', kort);
    setTimeout(() => knapp.focus(), 80);
    knapp.addEventListener('click', () => {
      const r = knapp.getBoundingClientRect();
      const svar = $('.vits-svar', kort);
      svar.textContent = v.svar;
      svar.classList.add('vis');
      knapp.hidden = true;
      feire(r.left + r.width / 2, r.top + r.height / 2);
    });
  }

  function aapneBrus(n) {
    sjekkHelgeluker();
    if (venterPaaBilde(n)) { helgSjekk[n].then(() => aapneBrus(n)); return; }
    if (erVitsLuke(n)) { aapneVits(n); return; }
    aktivLuke = n;
    const b = brus(n);
    const st = statistikk(n);
    const harRatet = !!finnRating(n, mittNavn);
    aapneModal(`<div class="modal-kort brus-modal" role="dialog" aria-modal="true" aria-labelledby="brus-tittel">
      <button class="lukk" type="button" aria-label="Lukk">×</button>
      <section class="brus-venstre">
        <div class="luke-topp"><span class="luke-baand">${lukeNavn(n)}${erBonus(n) ? ' 🎁' : ''}</span>${lukkLukeKnapp(n)}</div>
        <div class="brus-bilde-ramme"><img class="brus-bilde" src="${esc(b.bilde)}" alt="${esc(b.navn)}" data-luke="${n}"></div>
        <h2 class="brus-navn" id="brus-tittel">${esc(b.navn)}</h2>
        <p class="brus-bryggeri">${esc(b.bryggeri)}</p>
        <div class="snitt-plass">${snittHtml(n)}</div>
      </section>
      <section class="brus-hoyre">
        <div class="faner" role="tablist">
          <button class="fane" type="button" role="tab" data-fane="rate">${harRatet ? 'Din rating' : 'Gi rating'}</button>
          <button class="fane" type="button" role="tab" data-fane="alle">Alle ratinger<span class="teller">${st.antall}</span></button>
        </div>
        <div class="fane-innhold" data-innhold="rate" role="tabpanel">${skjemaHtml()}</div>
        <div class="fane-innhold" data-innhold="alle" role="tabpanel">${tabellHtml(n)}</div>
      </section>
    </div>`);
    const kort = $('.brus-modal', modal);
    settOppSkjema(kort, n);
    visFane(kort, harRatet ? 'alle' : 'rate');
    kort.addEventListener('click', (e) => {
      const fane = e.target.closest('[data-fane]');
      if (fane) visFane(kort, fane.dataset.fane);
      const gaa = e.target.closest('[data-gaa-til]');
      if (gaa) visFane(kort, gaa.dataset.gaaTil);
    });
  }

  function visFane(kort, navn) {
    for (const f of $$('.fane', kort)) f.setAttribute('aria-selected', String(f.dataset.fane === navn));
    for (const p of $$('.fane-innhold', kort)) p.hidden = p.dataset.innhold !== navn;
    if (navn === 'rate') {
      const felt = $('#rate-navn', kort);
      if (felt && !felt.value) setTimeout(() => felt.focus(), 80);
    }
  }

  function oppdaterBrusVisning(n) {
    if (aktivLuke !== n) return;
    const kort = $('.brus-modal', modal);
    if (!kort) return;
    $('.snitt-plass', kort).innerHTML = snittHtml(n);
    $('[data-innhold="alle"]', kort).innerHTML = tabellHtml(n);
    $('.teller', kort).textContent = statistikk(n).antall;
  }

  function settOppSkjema(kort, n) {
    const skjema = $('.rate-skjema', kort);
    const navnFelt = $('#rate-navn', skjema);
    const kommentarFelt = $('#rate-kommentar', skjema);
    const info = $('.navn-info', skjema);
    const knapp = $('.send-knapp', skjema);
    const feil = $('.skjema-feil', skjema);
    const valg = {};
    let sistTreff = null;

    function settVerdi(kat, v) {
      valg[kat] = v;
      const gruppe = $(`.kat-rad[data-kat="${kat}"] .terninger`, skjema);
      gruppe.classList.toggle('valgt', v != null);
      for (const t of $$('.terning', gruppe)) t.setAttribute('aria-pressed', String(+t.dataset.verdi === v));
    }
    function oppdaterSum() {
      const verdier = KATEGORIER.map((k) => valg[k.key]).filter((v) => v != null);
      const sum = verdier.reduce((a, b) => a + b, 0);
      const ferdig = verdier.length === KATEGORIER.length;
      $('.sum-verdi', skjema).textContent = verdier.length ? sum : '–';
      $('.sum-maaler > span', skjema).style.width = `${(sum / 36) * 100}%`;
      $('.sum-tekst', skjema).textContent = ferdig
        ? etikettFor(sum)
        : `Kast en terning i hver kategori (${verdier.length} av 6)`;
      knapp.disabled = !(ferdig && data.normNavn(navnFelt.value));
    }
    function sjekkNavn() {
      const eks = finnRating(n, navnFelt.value);
      const nokkel = eks ? data.navnNokkel(eks.navn) : null;
      if (eks && nokkel !== sistTreff) {
        for (const k of KATEGORIER) settVerdi(k.key, eks[k.key]);
        kommentarFelt.value = data.normKommentar(eks.kommentar);
      }
      sistTreff = nokkel;
      info.hidden = !eks;
      if (eks) info.textContent = `«${eks.navn}» har allerede ratet denne brusen. Endre terningene eller kommentaren og trykk «Oppdater rating».`;
      knapp.textContent = eks ? 'Oppdater rating 🎁' : 'Send rating 🎁';
      oppdaterSum();
    }

    skjema.addEventListener('click', (e) => {
      const t = e.target.closest('.terning');
      if (!t) return;
      const kat = t.closest('.kat-rad').dataset.kat;
      const v = +t.dataset.verdi;
      settVerdi(kat, valg[kat] === v ? null : v);
      oppdaterSum();
    });
    navnFelt.addEventListener('input', sjekkNavn);

    skjema.addEventListener('submit', async (e) => {
      e.preventDefault();
      const skrevet = data.normNavn(navnFelt.value);
      if (!skrevet) { feil.textContent = 'Skriv navnet ditt først 🎅'; navnFelt.focus(); return; }
      if (KATEGORIER.some((k) => valg[k.key] == null)) { feil.textContent = 'Du må kaste en terning i alle seks kategoriene.'; return; }
      feil.textContent = '';
      const eksisterende = finnRating(n, skrevet);
      const varOppdatering = !!eksisterende;
      // Behold opprinnelig skrivemåte av navnet ved oppdatering
      const navn = eksisterende ? eksisterende.navn : skrevet;
      knapp.disabled = true;
      knapp.textContent = 'Lagrer …';
      try {
        const rating = { luke: n, navn, kommentar: kommentarFelt.value };
        for (const k of KATEGORIER) rating[k.key] = valg[k.key];
        const lagretRating = await data.lagre(rating);
        // Oppdater lokal liste med en gang
        const i = ratinger.findIndex((r) => r.luke === n && data.navnNokkel(r.navn) === data.navnNokkel(navn));
        if (i >= 0) ratinger[i] = Object.assign({}, ratinger[i], lagretRating); else ratinger.unshift(lagretRating);
        mittNavn = navn;
        lagret.sett('jb-navn', navn);
        const r = knapp.getBoundingClientRect();
        feire(r.left + r.width / 2, r.top + r.height / 2);
        toast(varOppdatering ? `Ratingen din er oppdatert, ${navn}! 🎄` : `Takk, ${navn}! Ratingen er lagret 🎄`);
        oppdaterLuker();
        oppdaterBrusVisning(n);
        $('.fane[data-fane="rate"]', kort).textContent = 'Din rating';
        sjekkNavn();
        visFane(kort, 'alle');
        hentData(true);
      } catch (err) {
        console.error(err);
        // Databaser satt opp før bonuslukene kom godtar bare luke 1–24 eller 1–25 (se README)
        feil.textContent = erBonus(n) &&/\(400\)|check/i.test(err.message)
          ? 'Databasen tar ikke imot bonus-ratinger ennå. Den må oppdateres (se README).'
          : 'Oi! Klarte ikke å lagre ratingen. Sjekk nettet og prøv igjen.';
        sjekkNavn();
      }
    });

    sjekkNavn();
  }

  // ---------- Statistikk: topplister per kriterium, for alle eller én smaker ----------
  const KRITERIER = [
    { key: 'total', navn: 'Sammenlagt', ikon: '🏆', maks: 36 },
    ...KATEGORIER.map((k) => Object.assign({ maks: 6 }, k)),
    { key: 'smakere', navn: 'Smakerne', ikon: '👥' },
  ];
  let valgtKriterium = 'total';
  let valgtSmaker = ''; // navnenøkkel, eller '' for alle smakere

  const antallTekst = (n, en, flere) => `${n} ${n === 1 ? en : flere}`;

  // Bruser med ratinger, best først. Med en smaker valgt teller bare den personens rating.
  // Likt resultat avgjøres av sammenlagtscoren, deretter antall ratinger.
  function rangerBruser(kriterium, smaker) {
    const liste = [];
    for (const n of BRUSLUKER) {
      if (erVitsLuke(n)) continue;
      const st = statistikk(n);
      if (!st.antall) continue;
      const alle = kriterium === 'total' ? st.total : st.snitt[kriterium];
      const rad = { n, b: brus(n), alle, score: alle, total: st.total, antall: st.antall, kommentar: '' };
      if (smaker) {
        const r = ratingerFor(n).find((x) => data.navnNokkel(x.navn) === smaker);
        if (!r) continue;
        Object.assign(rad, { score: r[kriterium], total: r.total, antall: 1, kommentar: String(r.kommentar || '').trim() });
      }
      liste.push(rad);
    }
    return liste.sort((a, b) => b.score - a.score || b.total - a.total || b.antall - a.antall || a.n - b.n);
  }

  // Alle som har ratet, med antall og snittet de gir per kategori og sammenlagt
  function smakerListe() {
    const smakere = new Map();
    for (const r of ratinger) {
      const k = data.navnNokkel(r.navn);
      if (!smakere.has(k)) smakere.set(k, { nokkel: k, navn: r.navn, antall: 0, sum: 0, kat: {} });
      const s = smakere.get(k);
      s.antall++;
      s.sum += r.total;
      for (const kat of KATEGORIER) s.kat[kat.key] = (s.kat[kat.key] || 0) + r[kat.key];
    }
    const liste = [...smakere.values()];
    for (const s of liste) {
      s.snitt = s.sum / s.antall;
      for (const kat of KATEGORIER) s.kat[kat.key] /= s.antall;
    }
    return liste.sort((a, b) => b.antall - a.antall || a.navn.localeCompare(b.navn, 'nb'));
  }

  function pallHtml(rangert, poeng) {
    return [rangert[1], rangert[0], rangert[2]].map((x, i) => {
      if (!x) return '<div class="pall-plass" aria-hidden="true"></div>';
      const plass = [2, 1, 3][i];
      return `<button class="pall-plass p${plass}" type="button" data-vis-luke="${x.n}">
          <img src="${esc(x.b.bilde)}" alt="" data-luke="${x.n}">
          <span class="pall-navn">${esc(x.b.navn)}</span>
          <span class="pall-score">${poeng(x.score)}</span>
          <span class="pall-sokkel">${plass}</span>
        </button>`;
    }).join('');
  }

  function vinnereHtml(aktiv, smaker) {
    const rader = KATEGORIER.map((k) => {
      const v = rangerBruser(k.key, smaker)[0];
      return `<li><button type="button" class="vinner${k.key === aktiv ? ' aktiv' : ''}" data-kriterium="${k.key}">
          <span class="vinner-kat">${k.ikon} ${k.navn}</span>
          <span class="vinner-navn">${v ? esc(v.b.navn) : '–'}</span>
          <b>${v ? (smaker ? v.score : fmt(v.score)) : ''}</b>
        </button></li>`;
    }).join('');
    return `<aside class="sidekort"><h3>${smaker ? 'Favoritt per kategori' : 'Kategorivinnere'}</h3><ol class="vinnere">${rader}</ol></aside>`;
  }

  function topplisteHtml(krit, smaker) {
    const rangert = rangerBruser(krit.key, smaker);
    if (!rangert.length) return `<div class="tom-tilstand"><span class="stor">🏆</span>Ingen ratinger ennå – åpne en luke og sett i gang!</div>`;
    // Én persons terningkast er hele tall. Snitt vises med én desimal.
    const poeng = smaker ? String : fmt;
    const liste = rangert.map((x, i) => `<li><button class="topp-rad" type="button" data-vis-luke="${x.n}">
        <span class="topp-plass">${i + 1}</span>
        <img src="${esc(x.b.bilde)}" alt="" data-luke="${x.n}">
        <span class="topp-navn">${esc(x.b.navn)}<small>${lukeNavn(x.n)} · ${esc(x.b.bryggeri)}</small>${x.kommentar ? `<small class="topp-kommentar">💬 «${esc(x.kommentar)}»</small>` : ''}</span>
        <span class="stolpe"><span style="width:${(x.score / krit.maks) * 100}%"></span></span>
        <span class="topp-poeng">${poeng(x.score)}</span>
        ${smaker
          ? `<span class="topp-antall" title="Snitt for alle smakere">alle: ${fmt(x.alle)}</span>`
          : `<span class="topp-antall">${antallTekst(x.antall, 'rating', 'ratinger')}</span>`}
      </button></li>`).join('');
    return `<div class="pall">${pallHtml(rangert, poeng)}</div>
      <div class="topp-kolonner"><ol class="topp-liste">${liste}</ol>${vinnereHtml(krit.key, smaker)}</div>`;
  }

  // Viser to navn, og antallet resten: «Anna, Per +3»
  function navneliste(liste) {
    const navn = liste.map((s) => s.navn);
    return navn.length <= 2 ? navn.join(' og ') : `${navn.slice(0, 2).join(', ')} +${navn.length - 2}`;
  }

  function smakereHtml(smaker) {
    const liste = smakerListe();
    if (!liste.length) return `<div class="tom-tilstand"><span class="stor">👥</span>Ingen har ratet noe ennå.</div>`;
    const flest = liste.filter((s) => s.antall === liste[0].antall);
    const utmerkelser = [{ ikon: '🎅', tittel: 'Flittigst', navn: navneliste(flest), tekst: `${antallTekst(liste[0].antall, 'brus', 'bruser')} ratet` }];
    // Rausest og strengest regnes blant dem som har ratet minst tre bruser (eller like mange som den flittigste)
    const kandidater = liste.filter((s) => s.antall >= Math.min(3, liste[0].antall)).sort((a, b) => b.snitt - a.snitt);
    if (kandidater.length > 1) {
      const raus = kandidater[0];
      const streng = kandidater[kandidater.length - 1];
      utmerkelser.push(
        { ikon: '🎁', tittel: 'Rausest', navn: raus.navn, tekst: `gir i snitt ${fmt(raus.snitt)} av 36` },
        { ikon: '🪨', tittel: 'Strengest', navn: streng.navn, tekst: `gir i snitt ${fmt(streng.snitt)} av 36` },
      );
    }
    const meg = data.navnNokkel(mittNavn);
    const rader = liste.map((s) => {
      const klasser = [s.nokkel === meg ? 'meg' : '', s.nokkel === smaker ? 'valgt' : ''].filter(Boolean).join(' ');
      return `<tr class="${klasser}">
        <td><button class="smaker-lenke" type="button" data-smaker="${esc(s.nokkel)}" title="Vis topplisten til ${esc(s.navn)}">${esc(s.navn)}</button>${s.nokkel === meg ? '<span class="meg-merke">deg</span>' : ''}</td>
        <td>${s.antall}</td>
        ${KATEGORIER.map((k) => `<td><span class="prikk bred s${Math.round(s.kat[k.key])}">${fmt(s.kat[k.key])}</span></td>`).join('')}
        <td>${fmt(s.snitt)}</td>
      </tr>`;
    }).join('');
    return `<div class="utmerkelser">${utmerkelser.map((u) => `<div class="utmerkelse">
        <span class="utmerkelse-ikon" aria-hidden="true">${u.ikon}</span>
        <span class="utmerkelse-tekst"><small>${u.tittel}</small><strong title="${esc(u.navn)}">${esc(u.navn)}</strong>${esc(u.tekst)}</span>
      </div>`).join('')}</div>
      <table class="rating-tabell smaker-tabell">
        <thead><tr><th>Smaker</th><th class="liten" title="Antall bruser ratet">Bruser</th>${KATEGORIER.map((k) => `<th title="Snitt gitt for ${k.navn.toLowerCase()}">${k.ikon}</th>`).join('')}<th title="Snitt totalscore gitt">Snitt</th></tr></thead>
        <tbody>${rader}</tbody>
      </table>`;
  }

  function ingressFor(krit, smaker) {
    if (krit.key === 'smakere') return 'Alle som har ratet, med snittet de gir per kategori. Trykk på et navn for å se topplisten til den personen.';
    const navn = smaker ? (smakerListe().find((s) => s.nokkel === smaker) || {}).navn : '';
    if (krit.key === 'total') {
      return navn ? `Topplisten til ${navn}, etter totalscore (6–36)` : 'Rangert etter gjennomsnittlig totalscore (6–36)';
    }
    const kat = krit.navn.toLowerCase();
    return navn
      ? `Topplisten til ${navn}, etter terningkast for ${kat} (1–6). Likt kast avgjøres av totalscoren.`
      : `Rangert etter gjennomsnittlig terningkast for ${kat} (1–6). Likt snitt avgjøres av sammenlagtscoren.`;
  }

  function aapneStatistikk() {
    aktivLuke = null;
    const smakere = smakerListe();
    if (!smakere.some((s) => s.nokkel === valgtSmaker)) valgtSmaker = '';
    const meg = data.navnNokkel(mittNavn);
    const valg = smakere.slice().sort((a, b) => a.navn.localeCompare(b.navn, 'nb'))
      .map((s) => `<option value="${esc(s.nokkel)}">${esc(s.navn)}${s.nokkel === meg ? ' (deg)' : ''} · ${antallTekst(s.antall, 'brus', 'bruser')}</option>`)
      .join('');
    aapneModal(`<div class="modal-kort topp-modal" role="dialog" aria-modal="true" aria-labelledby="topp-tittel">
      <button class="lukk" type="button" aria-label="Lukk">×</button>
      <header class="stat-hode">
        <h2 id="topp-tittel">🏆 Statistikk</h2>
        <label class="smaker-velger"><span>Toppliste for</span>
          <select class="felt"><option value="">Alle smakere</option>${valg}</select>
        </label>
      </header>
      <p class="ingress"></p>
      <div class="faner stat-faner" role="tablist">${KRITERIER.map((k) => `<button class="fane" type="button" role="tab" data-kriterium="${k.key}">${k.ikon} ${k.navn}</button>`).join('')}</div>
      <div class="stat-innhold" role="tabpanel"></div>
    </div>`);
    const kort = $('.topp-modal', modal);
    const velger = $('.smaker-velger select', kort);
    velger.value = valgtSmaker;
    visStatistikk(kort);
    velger.addEventListener('change', () => {
      valgtSmaker = velger.value;
      // Velger man en person fra Smakerne-fanen, går vi rett til topplisten deres
      visStatistikk(kort, valgtKriterium === 'smakere' && valgtSmaker ? 'total' : valgtKriterium);
    });
    kort.addEventListener('click', (e) => {
      const krit = e.target.closest('[data-kriterium]');
      if (krit) { visStatistikk(kort, krit.dataset.kriterium); return; }
      const person = e.target.closest('[data-smaker]');
      if (person) {
        valgtSmaker = person.dataset.smaker;
        velger.value = valgtSmaker;
        visStatistikk(kort, 'total');
        return;
      }
      const knapp = e.target.closest('[data-vis-luke]');
      if (!knapp) return;
      const n = +knapp.dataset.visLuke;
      if (!apnet.has(n) && erApen(n)) { apnet.add(n); lagret.sett('jb-apnet', [...apnet]); oppdaterLuker(); }
      aapneBrus(n);
    });
  }

  function visStatistikk(kort, key = valgtKriterium) {
    const krit = KRITERIER.find((k) => k.key === key) || KRITERIER[0];
    valgtKriterium = krit.key;
    for (const f of $$('.stat-faner .fane', kort)) f.setAttribute('aria-selected', String(f.dataset.kriterium === krit.key));
    $('.ingress', kort).textContent = ingressFor(krit, valgtSmaker);
    const innhold = $('.stat-innhold', kort);
    innhold.innerHTML = krit.key === 'smakere' ? smakereHtml(valgtSmaker) : topplisteHtml(krit, valgtSmaker);
    innhold.scrollTop = 0;
  }

  // ---------- Data ----------
  let henter = false;
  async function hentData(stille) {
    if (henter) return;
    henter = true;
    try {
      ratinger = (await data.hentAlle()).map((r) => Object.assign({}, r, { luke: +r.luke }));
      oppdaterLuker();
      if (aktivLuke) oppdaterBrusVisning(aktivLuke);
    } catch (err) {
      console.error(err);
      if (!stille) toast('Fikk ikke hentet ratinger – sjekk nettet 📡');
    } finally {
      henter = false;
    }
  }

  // ---------- Oppstart ----------
  function visKalender() {
    $('#app').hidden = false;
    $('#demo-merke').hidden = data.harSupabase;
    byggLuker();
    hentData(false);
    setInterval(() => { if (!document.hidden) hentData(true); }, 45000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { hentData(true); oppdaterLuker(); } });
    $('#knapp-statistikk').addEventListener('click', aapneStatistikk);
    $('#bonus-luker').addEventListener('click', (e) => {
      const luke = e.target.closest('.bonus-luke');
      if (luke) klikkLuke(+luke.dataset.luke, luke);
    });
    const snoKnapp = $('#knapp-sno');
    snoKnapp.setAttribute('aria-pressed', String(snoPaa));
    snoKnapp.addEventListener('click', () => {
      snoPaa = !snoPaa;
      lagret.sett('jb-sno', snoPaa);
      snoKnapp.setAttribute('aria-pressed', String(snoPaa));
    });
  }

  // Bilde som ikke finnes → prøv neste filendelse, til slutt plassholder-flaske
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img.tagName !== 'IMG' || !img.dataset.luke || img.dataset.feil) return;
    const n = +img.dataset.luke;
    const forsok = +(img.dataset.forsok || 0) + 1;
    if (!(BRUSER[n] || {}).bilde && forsok < ENDELSER.length) {
      img.dataset.forsok = forsok;
      img.src = `bilder/${filnavn(n)}.${ENDELSER[forsok]}`;
    } else {
      img.dataset.feil = '1';
      manglerBilde.add(n);
      img.src = plassholder(n);
    }
  }, true);
  // Husk hvilken fil som fantes, så vi slipper å lete igjen
  document.addEventListener('load', (e) => {
    const img = e.target;
    if (img.tagName !== 'IMG' || !img.dataset.luke || img.dataset.feil) return;
    const src = img.getAttribute('src') || '';
    if (!src.startsWith('blob:')) funnetBilde[+img.dataset.luke] = src;
  }, true);

  $('#knapp-snu').addEventListener('click', () => $('#snu').classList.add('lukket'));

  document.documentElement.style.setProperty('--scene', `url("${scene()}")`);
  startSno();
  settOppPort();
})();
