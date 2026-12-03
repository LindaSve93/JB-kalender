// =============================================================
//  De 24 julebrusene – én linje per luke
// =============================================================
//  navn:     navnet på brusen, f.eks. "Julebrus"
//  bryggeri: hvem som lager den, f.eks. "Hansa"
//  bilde:    la stå null! Bildet hentes automatisk fra mappen bilder/
//            ut fra lukenummeret: bilder/1.jpg → luke 1, bilder/2.png → luke 2 osv.
//            (.jpg, .jpeg, .png og .webp fungerer). Finnes ikke bildet,
//            vises en plassholder-flaske. Vil du bruke et annet filnavn,
//            skriv stien her, f.eks. "bilder/min-brus.jpg".
//
//  Tips: Stående eller kvadratiske bilder på ca. 800 px fungerer best.
//
//  Luker som faller på lørdag eller søndag viser en vits fra js/vitser.js
//  i stedet for en julebrus. Det som står her for de lukene, brukes ikke.
// =============================================================
window.JB_BRUSER = {
  1:  { navn: "", bryggeri: "", bilde: null },
  2:  { navn: "", bryggeri: "", bilde: null },
  3:  { navn: "", bryggeri: "", bilde: null },
  4:  { navn: "", bryggeri: "", bilde: null },
  5:  { navn: "", bryggeri: "", bilde: null }, // lørdag – helgevits (js/vitser.js), ingen brus
  6:  { navn: "", bryggeri: "", bilde: null }, // søndag – helgevits (js/vitser.js), ingen brus
  7:  { navn: "", bryggeri: "", bilde: null },
  8:  { navn: "", bryggeri: "", bilde: null },
  9:  { navn: "", bryggeri: "", bilde: null },
  10: { navn: "", bryggeri: "", bilde: null },
  11: { navn: "", bryggeri: "", bilde: null },
  12: { navn: "", bryggeri: "", bilde: null }, // lørdag – helgevits (js/vitser.js), ingen brus
  13: { navn: "", bryggeri: "", bilde: null }, // søndag – helgevits (js/vitser.js), ingen brus
  14: { navn: "", bryggeri: "", bilde: null },
  15: { navn: "", bryggeri: "", bilde: null },
  16: { navn: "", bryggeri: "", bilde: null },
  17: { navn: "", bryggeri: "", bilde: null },
  18: { navn: "", bryggeri: "", bilde: null },
  19: { navn: "", bryggeri: "", bilde: null }, // lørdag – helgevits (js/vitser.js), ingen brus
  20: { navn: "", bryggeri: "", bilde: null }, // søndag – helgevits (js/vitser.js), ingen brus
  21: { navn: "", bryggeri: "", bilde: null },
  22: { navn: "", bryggeri: "", bilde: null },
  23: { navn: "", bryggeri: "", bilde: null },
  24: { navn: "", bryggeri: "", bilde: null },
};
