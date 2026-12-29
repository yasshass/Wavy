# يزي بلا لعب! · Yezzi bla l3eb!

Party games in Tunisian dialect, for 3 to 12 players. Everyone plays on their own phone, in the browser, with nothing to install. If there is a TV in the room, it joins in.

| Game | Players | In one line |
| --- | --- | --- |
| عالموجة · 3al Mouja | 3+ | Place everybody's answer on a scale (a cousin of Wavelength) |
| كلمة السرّ · Kelmet esserr | 4+, in teams | One word from the captain opens the right shutters of a wall (a cousin of Codenames) |
| فيسع فيسع · Fisa3 fisa3 | 4+, in teams | The same words three times: told, in one word, then mimed |
| ما تقولهاش! · Ma t9oulhech! | 4+, in teams | Make your team say a word without the forbidden ones |
| شكون ورايا؟ · Chkoun wraya? | 3+ | Everybody sees the card but you: ask yes or no questions |
| مثل بلا كلام · Mthal bla klem | 3+ | Mime a proverb whose words light up one by one |

The host picks the game in the lobby, and can stop it at any time to go back there.

## 3al Mouja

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

## كلمة السرّ

A wall of shutters, with a word on each. Behind them hide the people of two teams, sleeping cats, and a couscoussier about to boil over. Each team has a captain, and only the two captains see the map, on their own phones.

1. The captain types one word and a number: "بلاج، 2" means that two shutters have to do with the beach. A word that is on the wall is refused.
2. The rest of the team votes on their phones. When more than half agree on a shutter, one of those who voted for it opens it.
3. One of ours: the team goes on, up to the number and one more, or stops. A cat or somebody of the other team: the turn is over. The couscoussier: the round is lost at once.
4. The first team whose people have all been found wins the round.

**Points:** the winners get the number of words of the team that started, and one more (7, 8 or 10 points for 16, 20 or 25 words). The others get one point for each of their people who was found.

The host chooses 16, 20 or 25 words, 1 to 4 rounds, 0 to 3 couscoussiers, a clock for each turn (none by default), and whether the teams stay the same. With new teams in every round, the points belong to each player. Everybody becomes captain in turn, and anybody can take the map before a round begins.

**With a TV**, the wall fills the screen, the votes appear on the shutters, and they open there. The TV never receives the map. **Without one**, the same wall is on every phone.

## The four games against the clock

They all go the same way: one player is on stage, presses "go" when ready, and the clock runs. When the time is up, the table reads what was found and can correct mistakes. Then comes the next player.

- **فيسع فيسع.** The teams play the same 12 to 60 words in up to three passes: explain, say one word, mime. A pass ends when every word has been found. The player on stage taps the head of the teammate who found the word. Each word is 1 point for the team.
- **ما تقولهاش!** The other team sees the word and what may not be said, and holds the horn. A slip loses the card, or also a point if the host wants it so. Each word is 1 point for the team.
- **شكون ورايا؟** The card says who and doing what. With a TV, it is on the screen, behind the player's back. Without one, the player holds the phone against their forehead. Each half is 1 point.
- **مثل بلا كلام.** The player mimes a proverb and taps each word that the others say. It lights up on every screen. Small words are lit from the start. A finished proverb is 1 point for the player and 1 for whoever completed it.

In the team games, the last screen also names the players who told and found the most.

## The players' own cards

In the lobby, each player can add up to 8 cards per game: scales, words, forbidden words, characters, proverbs, words for the wall. They come out early, once each. A proverb goes to the player who wrote it, and nobody has to guess their own character.

## The TV

Open the address of the game in the TV's browser. If it shows the phone page, add `/tv` to the address. Then scan the code on the screen with a phone that is at the table (or that is about to open one). Pressing OK on the remote turns the sound on.

`/tv/test` tells whether a TV is able to play. The TV page is written for browsers as old as Chrome 38, so its files must stay plain: `npm test` checks that.

The TV is never needed, and it never changes the order in which a game is played. It only shows what everybody may see: it never receives a secret zone before the door opens, nor the word a player is explaining, nor the map of the captains.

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
- **Words of the other games:** `words/`, one card per line, Arabic and Latin separated by `|`.
- **Texts of the phones:** `public/i18n.js`. **Texts of the TV:** the top of `public/tv.js`, `public/tv-turns.js` and `public/tv-serr.js`. All in both scripts.
- **Drawings:** `public/art.js`, the 12 heads and the host, سي بمبالوني.
- **Rules, points and timers of a game:** `games/`. What the four games against the clock share (teams, turns, corrections) is in `games/turns.js`, the wall is in `games/serr.js`, and what every game shares (players, TVs, saving) is in `table.js`.
- **Tests:** `npm test`.

Fonts: Lalezar and Readex Pro (SIL Open Font License, see `public/fonts`). The `.woff` files are for old TVs: they were made from the `.woff2` files, at one fixed weight and without the "overlap" flag that browsers from before 2016 refuse. QR codes: qrcode-generator (MIT).
