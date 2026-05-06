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

The file may contain three fenced map blocks or sections headed by level names.

## GitHub Pages

This repository includes a GitHub Actions workflow in `.github/workflows/pages.yml`.
After the repo is pushed to GitHub and Pages is configured to use GitHub Actions,
the site deploys from the `main` branch.

## GBA ROM

The `gba/` folder contains a standalone Game Boy Advance port of the prototype.
It uses Apple `clang` for ARM code generation and `arm-none-eabi-binutils` for
linking and ROM extraction.

```sh
brew install arm-none-eabi-binutils
make -C gba
```

The ROM is written to `dist/sokuban_tower.gba`.
