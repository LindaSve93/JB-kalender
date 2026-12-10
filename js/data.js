// =============================================================
//  Lagring av ratinger – Supabase, eller nettleseren i demo-modus
// =============================================================
(function () {
  'use strict';
  const cfg = window.JB_CONFIG || {};
  const url = (cfg.supabaseUrl || '').trim().replace(/\/+$/, '');
  const key = (cfg.supabaseKey || '').trim();
  const harSupabase = !!(url && key);
  const tabell = `${url}/rest/v1/ratings`;
  const FELT = 'luke,navn,smak,lukt,farge,sprudle,etikett,julestemning,total,opprettet,oppdatert';
  const LOKAL_NOKKEL = 'jb-demo-ratinger';
  const KOMMENTAR_MAKS = 100;
  // Blir false hvis databasen mangler kolonnen «kommentar» (se supabase/oppsett.sql)
  let kommentarStotte = true;

  function normNavn(navn) {
    return String(navn || '').trim().replace(/\s+/g, ' ');
  }
  function navnNokkel(navn) {
    return normNavn(navn).toLowerCase();
  }
  function normKommentar(tekst) {
    return String(tekst || '').trim().replace(/\s+/g, ' ').slice(0, KOMMENTAR_MAKS);
  }

  function hoder(ekstra) {
    const h = { apikey: key, 'Content-Type': 'application/json' };
    // Gamle "anon"-nøkler er JWT-er og sendes også som Bearer. Nye "publishable"-nøkler gjør ikke det.
    if (key.startsWith('eyJ')) h.Authorization = `Bearer ${key}`;
    return Object.assign(h, ekstra || {});
  }

  function lokalHent() {
    try {
      return JSON.parse(localStorage.getItem(LOKAL_NOKKEL) || '[]');
    } catch (e) {
      return [];
    }
  }
  function lokalLagre(liste) {
    try {
      localStorage.setItem(LOKAL_NOKKEL, JSON.stringify(liste));
    } catch (e) { /* privat modus e.l. */ }
  }

  function medTotal(r) {
    const total = r.smak + r.lukt + r.farge + r.sprudle + r.etikett + r.julestemning;
    return Object.assign({}, r, { total });
  }

  async function hentAlle() {
    if (!harSupabase) return lokalHent().map(medTotal);
    const hent = (felt) => fetch(`${tabell}?select=${felt}&order=oppdatert.desc`, { headers: hoder(), cache: 'no-store' });
    let svar = await hent(kommentarStotte ? `${FELT},kommentar` : FELT);
    if (svar.status === 400 && kommentarStotte) {
      // Kolonnen «kommentar» finnes ikke ennå: hent uten, og skjul kommentarfeltet
      kommentarStotte = false;
      svar = await hent(FELT);
    }
    if (!svar.ok) throw new Error(`Kunne ikke hente ratinger (${svar.status})`);
    return svar.json();
  }

  // Lagrer eller oppdaterer (én rating per navn per luke)
  async function lagre(rating) {
    const naa = new Date().toISOString();
    const rad = {
      luke: rating.luke,
      navn: normNavn(rating.navn),
      smak: rating.smak, lukt: rating.lukt, farge: rating.farge,
      sprudle: rating.sprudle, etikett: rating.etikett, julestemning: rating.julestemning,
      oppdatert: naa,
    };
    if (kommentarStotte) rad.kommentar = normKommentar(rating.kommentar) || null;
    if (!harSupabase) {
      const liste = lokalHent();
      const i = liste.findIndex((r) => r.luke === rad.luke && navnNokkel(r.navn) === navnNokkel(rad.navn));
      if (i >= 0) liste[i] = Object.assign({}, liste[i], rad);
      else liste.push(Object.assign({ opprettet: naa }, rad));
      lokalLagre(liste);
      return medTotal(i >= 0 ? liste[i] : liste[liste.length - 1]);
    }
    const svar = await fetch(`${tabell}?on_conflict=luke,navn_key`, {
      method: 'POST',
      headers: hoder({ Prefer: 'resolution=merge-duplicates,return=minimal' }),
      body: JSON.stringify(rad),
    });
    if (!svar.ok) {
      let melding = '';
      try { melding = (await svar.json()).message || ''; } catch (e) { /* ignorer */ }
      throw new Error(`Kunne ikke lagre (${svar.status}) ${melding}`.trim());
    }
    return medTotal(rad);
  }

  window.JB_DATA = {
    harSupabase, hentAlle, lagre, normNavn, navnNokkel, normKommentar, KOMMENTAR_MAKS,
    harKommentar: () => kommentarStotte,
  };
})();
