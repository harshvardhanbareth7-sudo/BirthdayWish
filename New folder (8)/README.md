# 🎁 Happy Birthday Jan ❤️

A magical, luxury birthday surprise website — glassmorphism, floating particles,
confetti, fireworks, and a full interactive journey from loading screen to final
celebration.

## ✨ What's inside

```
happy-birthday-jan/
├── index.html          # Full site markup (all scenes)
├── style.css            # Glassmorphism / pink-lavender-rose-gold theme + animations
├── script.js             # All interactivity: scenes, confetti, fireworks, quiz, etc.
├── assets/
│   ├── photos/
│   │   ├── photo1.jpg    # Memory gallery photo 1 (already included)
│   │   ├── photo2.jpg    # Memory gallery photo 2 (already included)
│   │   ├── photo3.jpg    # Memory gallery photo 3 (already included)
│   │   └── photo4.jpg    # Memory gallery photo 4 (already included)
│   └── music/
│       └── music.mp3     # ⚠️ placeholder — add your own song here (see below)
└── README.md
```

## 🚀 Run it locally

Just open `index.html` in any modern browser — no build step, no dependencies.

For the best experience (and so the browser doesn't block audio autoplay
quirks), serve it locally instead of double-clicking the file:

```bash
# Option A — Python
python3 -m http.server 5500

# Option B — Node
npx serve .
```

Then visit `http://localhost:5500`.

## 🎵 Adding background music

Drop any MP3 file into `assets/music/` and name it `music.mp3` (or update the
`<source>` path inside `index.html`). The floating button in the top-right
corner plays/pauses it. If no file is present, the site still works perfectly
— the button will just prompt you to add a track when tapped.

## 🖼️ Swapping photos

Replace any of the four files in `assets/photos/` — keep the same file names
(`photo1.jpg`–`photo4.jpg`) or update the `src` attributes in the **Memory
Gallery** section of `index.html`. Captions live right next to each `<img>`
tag and inside the `figcaption`.

## ✏️ Personalizing the text

All copy — the welcome message, typewriter story, gift messages, quiz
questions, and final letter — lives directly in `index.html` and `script.js`
in plain, readable strings. Search for:

- `story-text` → opening typewriter story
- `giftMessages` (in `script.js`) → the 6 gift box messages
- `quizQuestions` (in `script.js`) → the friendship quiz
- `letter-text` → the final typewriter letter
- `final-heading` → the last big celebration line

## 🧭 The journey

1. **Loading screen** — animated heart + progress bar
2. **Welcome** — glass card with the "Start the Surprise" button (also starts music)
3. **Typewriter story** — an emotional message, typed out live
4. **Memory gallery** — 4 hanging Polaroid photos, click to enlarge
5. **Open Me gifts** — 6 tappable gift boxes with hidden messages + confetti
6. **Friendship quiz** — 3 lighthearted questions with confetti feedback
7. **Balloons** — floating, poppable balloons
8. **Countdown** — 5 → 1 with a magical background shift
9. **Birthday cake** — tap to light 3 candles, then "Make A Wish"
10. **Fireworks + final letter** — emotional typewriter closing letter
11. **Final celebration** — glowing headline, fireworks, confetti, floating hearts, Replay button

## 📱 Responsive

Built mobile-first and tested down to small phone widths — polaroids, gift
grid, and typography all reflow gracefully across phone, tablet, and desktop.

## ☁️ Deploying

**Netlify**
1. Drag the whole `happy-birthday-jan` folder onto [app.netlify.com/drop](https://app.netlify.com/drop)
2. Done — you'll get a live link instantly.

**Vercel**
1. `npm i -g vercel` (if you don't have it)
2. Run `vercel` inside this folder and follow the prompts.

No build step or framework required — it's static HTML/CSS/JS the whole way through.

---

Made with ❤️ for Jan's birthday.
