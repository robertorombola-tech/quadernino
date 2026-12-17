# Quadernino · 2ª elementare

Un'app per imparare il programma di seconda elementare giocando: italiano, matematica, scienze, storia, geografia, inglese, coding, logica e arte. Ci sono quiz, matrici e rompicapi, sudoku, memory, palloncini, dettati grafici, regoli, abaco, cornicette, unisci i puntini, disegni da colorare e giochi da fare a voce.

## Usarla

- **Dal browser** (telefono, tablet o computer): apri il sito di GitHub Pages di questo repository. Su Android e iPhone puoi poi scegliere «Aggiungi a schermata Home».
- **App Android**: scarica `quadernino.apk` dall'ultima versione in **Releases** e aprilo sul telefono. La prima volta Android chiede di permettere l'installazione da questa fonte.

I progressi (stelle e adesivi) restano salvati solo sul dispositivo.

## Come è fatta

- App web senza dipendenze: `index.html`, `css/`, `js/` (`core.js` strumenti, `engines.js` motori dei giochi, `content/` una materia per file).
- `android/`: una WebView che contiene l'app web, con voce e microfono del telefono collegati tramite il ponte `AndroidApp`.
- `.github/workflows/`: a ogni modifica su `main` si aggiornano il sito (`pages.yml`) e l'APK firmato (`apk.yml`). L'APK usa i segreti `KEYSTORE_B64` e `KEYSTORE_PASSWORD`.
