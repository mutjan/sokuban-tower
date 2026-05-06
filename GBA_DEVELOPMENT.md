# GBA ROM Development Notes

This project has a standalone Game Boy Advance port in `gba/`. The port follows
the lightweight homebrew direction collected by
[`awesome-gbadev`](https://github.com/gbadev-org/awesome-gbadev): build a small
bare-metal ROM, write directly to GBA registers/VRAM, and keep the toolchain
simple.

## Toolchain

On macOS, Apple `clang` can emit ARM EABI objects directly. We only need GNU
binutils for the final link and binary extraction:

```sh
brew install arm-none-eabi-binutils
```

The build uses:

- `clang -target arm-none-eabi -mcpu=arm7tdmi -mthumb`
- `arm-none-eabi-ld`
- `arm-none-eabi-objcopy`
- `node gba/tools/fix-gba-header.mjs`

`fix-gba-header.mjs` writes the Nintendo logo, title/game code, fixed byte, and
header checksum so emulators recognize the output as a GBA ROM.

## Build

```sh
make -C gba
```

Output:

```text
dist/sokuban_tower.gba
```

Clean intermediate files:

```sh
make -C gba clean
```

Only the final `.gba` is tracked in git. The ELF, raw binary, and object files
are generated artifacts.

## Port Shape

The GBA version is intentionally a prototype port, not a full UI clone of the
web version.

- Video mode: Mode 3 bitmap.
- Rendering: colored 11x11 tile board plus compact ASCII labels.
- Input: direct polling from `REG_KEYINPUT`.
- Startup: custom `crt0.s`, no libc.
- Game logic: a C port of the current three-level prototype.

Controls:

```text
D-Pad   Move / interact by bumping into adjacent tiles
L / R   Jump between floors for testing
START   Reset current floor
SELECT  Reset full run
```

Implemented mechanics:

- Three levels from the web prototype.
- HP, attack, defense, yellow/red keys.
- Yellow/red doors and red/blue mechanism gates.
- Enemy defeat creates pushable drops.
- Slime fills pits.
- Red gel presses red switches.
- Bone piles press weight switches and can be moved across stairs.
- Bat wings ride wind channels, pass through grates, hit the button wall, and
  stop the fan.

## Validation

After building, check the ROM header:

```sh
node - <<'NODE'
const fs = require('fs');
const rom = fs.readFileSync('dist/sokuban_tower.gba');
let checksum = 0;
for (let i = 0xa0; i <= 0xbc; i += 1) checksum = (checksum - rom[i]) & 0xff;
checksum = (checksum - 0x19) & 0xff;
console.log({
  size: rom.length,
  title: rom.subarray(0xa0, 0xac).toString('ascii').replace(/\0/g, ''),
  code: rom.subarray(0xac, 0xb0).toString('ascii'),
  fixed: rom[0xb2],
  checksum: rom[0xbd],
  expected: checksum,
});
NODE
```

Expected basics:

- `size` is `262144`.
- `title` is `SOKUBANTOWER`.
- `code` is `SKTW`.
- `fixed` is `150` (`0x96`).
- `checksum` equals `expected`.

Also verify with a GBA emulator such as mGBA.
