# Digital Clock

A sleek, minimalist **Digital Clock** web application displaying real-time local and world times with a modern glassmorphic interface.

## Features

- Real-time clock defaulting to **24-hour format** with instant **12H / 24H** toggle
- Optional **seconds display** and smooth animated 60-second progress bar
- Full date, ISO week number, timezone badge, and time-of-day greeting
- **World Clock** cards for London, New York, Dubai, and Tokyo with day/night indicators
- **Dark / Light** theme toggle and **4 customizable accent colors** (persisted in `localStorage`)
- **Fullscreen** desk-clock mode
- Keyboard shortcuts: `T` (12/24h), `S` (Seconds), `D` (Theme), `F` (Fullscreen)
- Responsive design across mobile, tablet, and widescreen displays

## Local Usage

Open `index.html` directly in your browser, or serve locally:

```bash
npx serve .
```

## Free Deployment

This is a zero-build static web app and can be deployed for free in under a minute:

- **GitHub Pages:** Push to `main`, go to **Settings → Pages**, select **Deploy from a branch** → `main` / `/ (root)`.
- **Vercel:** Import the repository in Vercel — `vercel.json` is pre-configured.
- **Netlify:** Connect the repository in Netlify — `netlify.toml` is pre-configured.

## Author

Vishnu Deb Jha
