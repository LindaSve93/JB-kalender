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
  1:  { navn: "Hamar Julebrus", bryggeri: "Hamar Bryggeri", bilde: null },
  2:  { navn: "Lerum Julebrus", bryggeri: "Lerum", bilde: null },
  3:  { navn: "Rudolf og Nissen julebrus", bryggeri: "Oskar Sylte", bilde: null },
  4:  { navn: "Aas Julebrus", bryggeri: "Aas", bilde: null },
  5:  { navn: "Ringnes Julebrus", bryggeri: "Ringnes", bilde: null }, // lørdag – vits hvis det ikke finnes bilde
  6:  { navn: "Hansa Julebrus", bryggeri: "Hansa", bilde: null }, // søndag – vits hvis det ikke finnes bilde
  7:  { navn: "Brune julebrus", bryggeri: "Roma", bilde: null },
  8:  { navn: "Gamlebyens julebrus", bryggeri: "Nøisom", bilde: null },
  9:  { navn: "Spar Julebrus", bryggeri: "fra Spar", bilde: null },
  10: { navn: "Julebrus", bryggeri: "7 fjell", bilde: null },
  11: { navn: "Rudolf og Nissemors", bryggeri: "Oskar Sylte", bilde: null },
  12: { navn: "Apotekarens Julemust", bryggeri: "Apotekarens", bilde: null }, // lørdag – vits hvis det ikke finnes bilde
  13: { navn: "Vaagavatn Julabrus", bryggeri: "Vaagavatn", bilde: null }, // søndag – vits hvis det ikke finnes bilde
  14: { navn: "Austmann Julebrus", bryggeri: "Austmann", bilde: null },
  15: { navn: "Grans Julebrus", bryggeri: "Grans", bilde: null },
  16: { navn: "Julebrus", bryggeri: "Skviz", bilde: null },
  17: { navn: "Økologisk julebrus", bryggeri: "Sunkost", bilde: null },
  18: { navn: "Svensk Julemust", bryggeri: "Roma", bilde: null },
  19: { navn: "Flåklypa Julebrus", bryggeri: "Nøisom", bilde: null }, // lørdag – vits hvis det ikke finnes bilde
  20: { navn: "Røros Julebrus", bryggeri: "Røros Drikkeri", bilde: null }, // søndag – vits hvis det ikke finnes bilde
  21: { navn: "Sagene Julebrus", bryggeri: "Sagene Bryggeri", bilde: null },
  22: { navn: "Coop Julebrus", bryggeri: "Coop", bilde: null },
  23: { navn: "Askim Julebrus", bryggeri: "Askim", bilde: null },
  24: { navn: "Årethun Julebrus", bryggeri: "Årethun", bilde: null },

  // Bonuslukene øverst ved knappene (.jpg/.jpeg/.png/.webp/.avif fungerer):
  25: { navn: "Festbrus frå Voss", bryggeri: "Fellesbryggeriet", bilde: null }, // bonus 1 – bildet hentes fra bilder/bonus.png
  26: { navn: "Flåklypa bringebærbrus", bryggeri: "Nøisom", bilde: null }, // bonus 2 – bildet hentes fra bilder/bonus2.png
};
