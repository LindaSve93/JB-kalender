// =============================================================
//  De 24 julebrusene – én linje per luke
// =============================================================
//  navn:     navnet på brusen, f.eks. "Julebrus"
//  bryggeri: hvem som lager den, f.eks. "Hansa"
//  bilde:    la stå null! Bildet hentes automatisk fra mappen bilder/
//            ut fra lukenummeret: bilder/1.jpg → luke 1, bilder/2.png → luke 2 osv.
//            (.jpg, .jpeg, .png, .webp og .avif fungerer). Finnes ikke bildet,
//            vises en plassholder-flaske. Vil du bruke et annet filnavn,
//            skriv stien her, f.eks. "bilder/min-brus.jpg".
//
//  Tips: Stående eller kvadratiske bilder på ca. 800 px fungerer best.
//
//  Luker som faller på lørdag eller søndag viser en vits fra js/vitser.js,
//  med mindre det ligger et bilde for luken i bilder/ (f.eks. bilder/20.png).
//  Da blir det en vanlig julebrus, og navn og bryggeri her brukes som ellers.
// =============================================================
window.JB_BRUSER = {
  1:  { navn: "", bryggeri: "", bilde: null },
  2:  { navn: "", bryggeri: "", bilde: null },
  3:  { navn: "", bryggeri: "", bilde: null },
  4:  { navn: "", bryggeri: "", bilde: null },
  5:  { navn: "", bryggeri: "", bilde: null }, // lørdag – vits hvis det ikke finnes bilde
  6:  { navn: "", bryggeri: "", bilde: null }, // søndag – vits hvis det ikke finnes bilde
  7:  { navn: "", bryggeri: "", bilde: null },
  8:  { navn: "", bryggeri: "", bilde: null },
  9:  { navn: "", bryggeri: "", bilde: null },
  10: { navn: "", bryggeri: "", bilde: null },
  11: { navn: "", bryggeri: "", bilde: null },
  12: { navn: "", bryggeri: "", bilde: null }, // lørdag – vits hvis det ikke finnes bilde
  13: { navn: "", bryggeri: "", bilde: null }, // søndag – vits hvis det ikke finnes bilde
  14: { navn: "", bryggeri: "", bilde: null },
  15: { navn: "", bryggeri: "", bilde: null },
  16: { navn: "", bryggeri: "", bilde: null },
  17: { navn: "", bryggeri: "", bilde: null },
  18: { navn: "", bryggeri: "", bilde: null },
  19: { navn: "", bryggeri: "", bilde: null }, // lørdag – vits hvis det ikke finnes bilde
  20: { navn: "", bryggeri: "", bilde: null }, // søndag – vits hvis det ikke finnes bilde
  21: { navn: "", bryggeri: "", bilde: null },
  22: { navn: "", bryggeri: "", bilde: null },
  23: { navn: "", bryggeri: "", bilde: null },
  24: { navn: "", bryggeri: "", bilde: null },

  // Bonuslukene øverst ved knappene (.jpg/.jpeg/.png/.webp/.avif fungerer):
  25: { navn: "", bryggeri: "", bilde: null }, // bonus 1 – bildet hentes fra bilder/bonus.png
  26: { navn: "", bryggeri: "", bilde: null }, // bonus 2 – bildet hentes fra bilder/bonus2.png
};
