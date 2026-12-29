# يزي بلا لعب! · Yezzi bla l3eb!

Party games in Tunisian dialect, for 3 to 12 players. Everyone plays on their own phone, in the browser, with nothing to install. If there is a TV in the room, it joins in.

First game: **عالموجة / 3al Mouja**, a cousin of Wavelength.

## How a round of 3al Mouja works

1. Each player gets a scale (رخيص ↔ غالي) and a secret coloured zone, all at the same time.
2. Each player types one answer that hints at where their zone is.
3. Everyone reads all the other answers and drags their own head to where they think each zone is.
4. When everybody has finished, the doors open one by one and the zones appear.

**Points:** 4, 3, 2 or 0 depending on the distance from the centre of the zone. The author earns the average of the guessers' points, rounded to the nearest whole number. Players who did not guess do not lower that average.

Everybody places a cursor on all the answers first. The reveals come at the end, one after the other. **With a TV** it is the same game: the doors open on the big screen and the heads drop one by one. The host can also choose to play "together": the whole table argues about one answer, which is revealed before the next one.

The host chooses 1 to 5 rounds, the themes of the scales, and a timer:

| Timer | Writing | Guessing alone | Arguing together |
| --- | --- | --- | --- |
| بلا وقت | no limit | no limit | no limit |
| بالعقل | 2 min | 40 s per answer | 60 s per answer |
| فيسع | 1 min | 20 s per answer | 30 s per answer |

Players can add their own scales in the lobby. Those come out early in the game, once each.

## The TV

Open the address of the game in the TV's browser. If it shows the phone page, add `/tv` to the address. Then scan the code on the screen with a phone that is at the table (or that is about to open one). Pressing OK on the remote turns the sound on.

`/tv/test` tells whether a TV is able to play. The TV page is written for browsers as old as Chrome 38, so its files must stay plain: `npm test` checks that.

The TV only shows what everybody may see. It never receives a secret zone before the door opens.

## Put it online (Render, free)

1. Push this folder to a GitHub repository.
2. On [render.com](https://render.com), choose **New → Blueprint** and pick the repository. `render.yaml` holds all the settings.
3. Open the address Render gives you. That is the link to share.

If the service was created by hand instead of with the Blueprint, add an environment variable named `TABLE_KEY` with a long random value.

**Restarts.** A free Render service sleeps after 15 minutes without visitors and takes about a minute to wake up. Tables live in memory, but every phone keeps a sealed copy of its table. After a restart the phones hand it back and the game goes on where it was, for up to 7 days. The copy is encrypted with `TABLE_KEY`, so nobody can read the secrets in it. Without that key, a restart ends the games in progress.

## Play on the same Wi-Fi

```bash
npm install
```

```bash
npm start
```

Open the "Same Wi-Fi" address it prints, not `localhost`, so the QR code works for the other phones and the TV.

## Changing things

- **Scales:** `scales.js`, one line per scale, in Arabic and Latin letters, grouped by theme.
- **Texts of the phones:** `public/i18n.js`. **Texts of the TV:** the top of `public/tv.js`. Both in both scripts.
- **Drawings:** `public/art.js`, the 12 heads and the host, سي بمبالوني.
- **Rules, points and timers of a game:** `games/`. What every game shares (players, TVs, saving) is in `table.js`.
- **Tests:** `npm test`.

Fonts: Lalezar and Readex Pro (SIL Open Font License, see `public/fonts`). The `.woff` files are for old TVs: they were made from the `.woff2` files, at one fixed weight and without the "overlap" flag that browsers from before 2016 refuse. QR codes: qrcode-generator (MIT).
