# Sokuban Tower

A browser prototype that mixes Sokoban-style pushing with tower RPG map logic.

## Local Preview

Open `index.html` directly, or run a simple static server:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:4173/`.

## Freeze Level Text

The in-page editor can copy map text. To freeze edited maps into `game.js`, run:

```sh
node scripts/freeze-levels.mjs levels.txt
```

The file may contain two fenced map blocks or sections headed by level names.

## GitHub Pages

This repository includes a GitHub Actions workflow in `.github/workflows/pages.yml`.
After the repo is pushed to GitHub and Pages is configured to use GitHub Actions,
the site deploys from the `main` branch.
