# Snapshot

Your day, printed on a receipt.

Open the app and a little wine-red printer shoots out a receipt, which curls through the air and unrolls in the middle of your screen. It has today's calendar, your to-do list, a look at tomorrow, a few ideas for "maybe soon" and a quote. At midnight it prints a new one.

- **On Windows** the receipt floats over your real desktop. Clicks go through everything except the paper.
- **On iPhone** it's a web app on the home screen, with a new background every week.
- **It works offline.** Changes wait on the device and sync later.

To see it with sample data, add `?demo` to the web address.

## Using it

| To | Do this |
|---|---|
| Add to the list | **+ Add**. Press Enter after each item to add more, or paste a whole list. Star the ones that go at the top. |
| Finish something | Tap it. It's crossed out until midnight. Tap again to undo. |
| Open an idea | Tap it. Ideas without a link open your sheet. |
| Put the receipt away (Windows) | **Put away** or Esc. Click the tray icon to print it again. |
| Open it when Windows starts | Right-click the tray icon > **Open when I sign in** (installed app only). |

Anything you don't finish moves to the next day by itself.

## Setup

### 1. Google Sheet and script

1. Make a new Google Sheet, for example *Snapshot*.
2. Go to **Extensions > Apps Script**, delete what's there, paste in [`apps-script/Code.gs`](apps-script/Code.gs) and save.
3. Pick **setup** in the function menu and press **Run**. Allow access when Google asks. Because you wrote the script yourself, Google shows a warning first: choose **Advanced**, then continue.
4. Copy **Your key** from the Execution log.
5. **Deploy > New deployment > Web app**. Set *Execute as* to **Me** and *Who has access* to **Anyone**, then **Deploy** and copy the address ending in `/exec`.

"Anyone" lets the app reach the script without a Google sign-in. Nothing is given out without the key, so treat the key like a password and never put it in this repo.

The sheet now has two tabs. **List** is your to-do list. **Ideas** has the columns *Idea*, *Link* and *Notes*: fill it with cool ideas and three show up each day.

After changing `Code.gs` later, use **Deploy > Manage deployments > Edit > New version** so the address stays the same.

### 2. Web app and iPhone

1. In the repo, go to **Settings > Pages** and set *Source* to **GitHub Actions**.
2. Push to `main`. After a minute or two it's at `https://qafa-17.github.io/snapshot/`.
3. On your iPhone, open that address in Safari, then **Share > Add to Home Screen**.
4. Open Snapshot from the home screen and tap **Settings** to connect. If your laptop is already connected, use **Settings > Copy code for my phone** there and paste it in the first box.

### 3. Windows app

Needs [Node.js](https://nodejs.org) 22 or newer.

```
npm install
npm run desktop     try it
npm run dist        build an installer in release/
```

No Node.js? In the repo's **Actions** tab, run **Build Windows app** and download the installer from the finished run. The installer isn't signed, so Windows may ask you to confirm the first time.

## Making it yours

| To change | Edit |
|---|---|
| Quotes | `src/data/quotes.ts` |
| Suns, dividers, flower stamps (one a day) | `src/art/suns.ts`, `dividers.ts`, `stamps.ts` |
| Weekly backgrounds | `src/art/backgrounds.ts` |
| Bullet colours | `src/art/bullets.ts` |
| Printer | `src/art/printer.webp`, and where its slot is in `src/art/printer.ts` |
| Button colour | `--accent` in `src/styles.css` |
| Ink, paper and sheen | the constants at the top of `src/receipt/receipt.ts` |

Every library goes through everything once, in a shuffled order, before anything repeats. The choice depends only on the date, so your phone and laptop always match.

## How it works

```
src/data/       dates, sync, what goes on today's receipt
src/receipt/    text.ts     prints letters on a real receipt printer's dot grid
                receipt.ts  lays out and draws the paper
                paper3d.ts  bends it in 3D with Three.js
src/art/        every drawing, made in code with a wobbly ink pen, and the printer
src/app.ts      the printing sequence, tapping, midnight
apps-script/    reads Google Calendar, keeps the list and ideas in a Google Sheet
electron/       the see-through Windows app
```

The receipt is drawn once and used twice: first as the texture on a 3D ribbon, then as a flat, sharp page you can tap. The 3D lighting is set up so that flat paper comes out exactly the colour of the drawing, which hides the swap. If the animation can't run for any reason, the receipt still appears.

`npm run dev` starts a local version and `npm test` runs the tests.

## Credits

All artwork was made for this project. The printer was modelled and rendered in Blender. The receipt letters are based on [PT Mono](https://fonts.google.com/specimen/PT+Mono) by ParaType, under the SIL Open Font License.
