// =============================================================
//  Innstillinger for julebrus-kalenderen
// =============================================================
window.JB_CONFIG = {
  // Året kalenderen gjelder for. Luke N åpner N. desember dette året.
  aar: 2026,

  // true: alle luker kan åpnes med en gang, uansett dato (f.eks. for å rate bruser på forskudd).
  // false: luke N åpner først N. desember.
  alleLukerApne: true,

  // Supabase (felles lagring av ratinger).
  // Finn verdiene i Supabase → Project Settings → API (eller "Connect"):
  //   supabaseUrl: "Project URL", f.eks. "https://abcdefgh.supabase.co"
  //   supabaseKey: "anon public" key (eller "publishable" key)
  // Nøkkelen er laget for å ligge åpent i nettsider, så den er trygg å legge her.
  // La begge stå tomme for demo-modus: da lagres ratinger bare i din egen nettleser.
  supabaseUrl: "https://sexhteyfnxuxfzllryuw.supabase.co",
  supabaseKey: "sb_publishable_PFhMFZWCYFF0V-j9X_433A_YlWuArHa",
};
