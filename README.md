# 🎄 Julebrus-kalenderen

En julekalender for GitHub Pages med én julebrus bak hver hverdagsluke. Luker som faller på lørdag eller søndag har
en julevits i stedet, med mindre det ligger et bilde for luken. Hver brus kan rates med terningkast (1–6) på
**smak, lukt, farge, sprudle, etikett og julestemning**, til sammen 6–36 poeng. Man kan også legge ved en valgfri
kommentar på én linje (maks 100 tegn).

- Passord for å komme inn: `jblover`
- Én luke åpner per dag fra 1. desember. Tidligere luker forblir åpne. Med `alleLukerApne: true` i `js/config.js`
  kan alle lukene åpnes med en gang. En åpnet luke kan lukkes igjen med knappen «Lukk luka igjen».
- Alle kan rate, men må skrive navnet sitt. Hvert navn kan gi én rating per brus, og kan oppdatere den.
- Hver brus viser snitt per kategori og alle enkeltratinger med kommentarer. Statistikksiden har topplister sammenlagt og for hver
  kategori, enten for alle smakere eller for én person, og viser hvem som er flittigst, rausest og strengest.

Siden er ren HTML, CSS og JavaScript uten byggesteg.

## 1. Sett opp databasen (Supabase)

Uten database kjører siden i **demo-modus**: ratinger lagres bare i nettleseren til den enkelte.

1. Lag en gratis konto på [supabase.com](https://supabase.com) og opprett et nytt prosjekt.
2. Gå til **SQL Editor → New query**, lim inn hele innholdet i [`supabase/oppsett.sql`](supabase/oppsett.sql) og trykk **Run**.
3. Gå til **Project Settings → API** (eller **Connect**) og kopier:
   - **Project URL**
   - **anon public** key (eller **publishable** key)
4. Lim dem inn i [`js/config.js`](js/config.js):

   ```js
   supabaseUrl: "https://dittprosjekt.supabase.co",
   supabaseKey: "eyJ...",
   ```

Nøkkelen er laget for å ligge åpent i nettsider. Tilgangsreglene i SQL-filen gjør at besøkende kan lese, legge inn og
oppdatere ratinger, men ikke slette dem. Du kan se og slette ratinger selv i Supabase under **Table Editor → ratings**.

Har du satt opp databasen før kommentarene kom, kjør hele `oppsett.sql` på nytt (det er trygt), eller bare dette:

```sql
alter table public.ratings add column if not exists kommentar text
  check (kommentar is null or char_length(kommentar) <= 100);
```

Til kolonnen finnes, skjuler siden kommentarfeltet og fungerer ellers som før.

Bonuslukene lagrer ratingene sine som luke 25 og 26. Har du satt opp databasen før bonuslukene kom, kjør hele
`oppsett.sql` på nytt, eller bare dette:

```sql
alter table public.ratings drop constraint if exists ratings_luke_check;
alter table public.ratings add constraint ratings_luke_check check (luke between 1 and 26);
```

Til det er gjort, kan bonusbrusene åpnes, men ikke rates.

## 2. Legg inn brusene

1. Legg bildene i mappen `bilder/` og gi dem lukenummeret som navn: `1.jpg`, `2.jpg` … `24.jpg`.
   `.jpg`, `.jpeg`, `.png`, `.webp` og `.avif` fungerer. Stående eller kvadratiske bilder på ca. 800 px fungerer best.
2. Fyll inn navn og bryggeri i [`js/bruser.js`](js/bruser.js). La `bilde` stå som `null`, så hentes bildet automatisk:

   ```js
   1: { navn: "Julebrus", bryggeri: "Hansa", bilde: null },
   ```

Luker uten bilde viser en plassholder-flaske.

## Bonusluker

Øverst ved knappene ligger to små bonusluker med hver sin ekstra julebrus. De kan alltid åpnes, og rates og vises i
statistikken som de andre. Bildene legges i `bilder/` med navnene `bonus` og `bonus2` (f.eks. `bilder/bonus.png` og
`bilder/bonus2.webp`). Navn og bryggeri fylles inn på linje `25` og `26` i [`js/bruser.js`](js/bruser.js).

For å få plass til bonuslukene skjules «x av 24 luker åpne» øverst på skjermer smalere enn 1150 px.

## Helgevitser

Lukene som faller på lørdag eller søndag (i 2026: 5, 6, 12, 13, 19 og 20) ser først etter et bilde i `bilder/`
(f.eks. `bilder/20.png`). Finnes det, blir luken en vanlig julebrus som kan rates. Finnes det ikke, viser luken en vits,
og svaret kommer når man trykker «Vis svaret». Bildesjekken gjøres først når luken har åpnet, så en julebrus på en
helgedag forblir en overraskelse til da.

Helgelukene regnes ut fra `aar` i `js/config.js`. Vitsene står i [`js/vitser.js`](js/vitser.js) og brukes i
rekkefølge på helgelukene.

## 3. Publiser på GitHub Pages

1. Lag et repo på GitHub og push koden til `main`.
2. Gå til **Settings → Pages**, velg **Deploy from a branch**, branch `main` og mappe `/ (root)`.
3. Etter et minutt eller to ligger siden på `https://<brukernavn>.github.io/<repo>/`.

På en gratis GitHub-konto må repoet være offentlig for å bruke Pages.

## Kjør lokalt

```bash
python3 -m http.server 8765
```

Åpne deretter <http://localhost:8765>.

For å teste en annen dato, kjør dette i nettleserkonsollen og last siden på nytt:

```js
localStorage.setItem('jb-simuler-dato', '"2026-12-24"')
```

Fjern det igjen med `localStorage.removeItem('jb-simuler-dato')`.

## Bytte passord

Passordet lagres som en SHA-256-hash i `js/config.js` (små bokstaver). Lag ny hash i Terminal:

```bash
printf '%s' 'nyttpassord' | shasum -a 256
```

og lim den inn som `passordHash`.

Passordet er en enkel lås for å holde nysgjerrige ute. Siden er statisk, så den som leser kildekoden kan komme rundt den.
Det samme gjelder datolåsen på lukene.

## Filer

| Fil | Innhold |
| --- | --- |
| `index.html` | Sidens struktur |
| `css/style.css` | Utseende og animasjoner |
| `js/config.js` | År, Supabase-nøkler og passord-hash |
| `js/bruser.js` | Navn, bryggeri og bilde for hver luke |
| `js/vitser.js` | Vitsene for lukene som faller på helg |
| `js/scene.js` | Vinterscenen bak lukene, plassholder-flasker og vitsebildet |
| `js/data.js` | Lagring (Supabase eller demo-modus) |
| `js/app.js` | Kalender, ratingvindu og statistikk |
| `supabase/oppsett.sql` | Databasetabell og tilgangsregler |
