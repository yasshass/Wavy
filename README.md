# عالموجة · 3al Mouja

A Wavelength-style party game in Tunisian dialect. Everyone plays on their own phone, in the browser, with nothing to install. For 3 to 12 players.

## How a round works

1. Each player gets a scale (رخيص ↔ غالي) and a secret coloured zone, all at the same time.
2. Each player types one answer that hints at where their zone is.
3. Everyone reads the other answers and places a cursor on each scale.
4. The zones are revealed one by one.

**Points:** a cursor earns 4, 3, 2 or 0 depending on its distance from the centre of the zone. The author earns the average of the guessers' points, rounded to the nearest whole number. Players who did not guess do not lower that average.

The host chooses 1 to 5 rounds and an optional timer:

| Timer | Writing | Guessing |
| --- | --- | --- |
| بلا وقت | no limit | no limit |
| بالعقل | 2 min | 40 s per answer |
| فيسع | 1 min | 20 s per answer |

## Put it online (Render, free)

1. Push this folder to a GitHub repository.
2. On [render.com](https://render.com), choose **New → Blueprint** and pick the repository. `render.yaml` holds all the settings.
3. Open the address Render gives you. That is the link to share.

A free Render service sleeps after 15 minutes without visitors and takes about a minute to wake up. Tables live in memory, so a restart or a new deploy ends games in progress.

## Play on the same Wi-Fi

```bash
npm install
```

```bash
npm start
```

Open the "Same Wi-Fi" address it prints, not `localhost`, so the QR code works for the other phones.

## Changing things

- **Scales:** `scales.js`, one line per scale, in Arabic and Latin letters.
- **Texts:** `public/i18n.js`, also in both scripts.
- **Rules, points and timers:** `game.js`.
- **Tests:** `npm test`.

Fonts: Lalezar and Readex Pro (SIL Open Font License, see `public/fonts`). QR codes: qrcode-generator (MIT).
