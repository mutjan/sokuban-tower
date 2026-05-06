#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const VALID_CHARS = new Set(" #ptP><@YRXBFkhHADgrscmobwV|qQ");
const LEVEL_CONSTS = ["LEVEL", "LEVEL_TWO", "LEVEL_THREE"];
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const GAME_FILE = resolve(ROOT, "game.js");

const usage = `Usage:
  node scripts/freeze-levels.mjs levels.txt
  node scripts/freeze-levels.mjs level1.txt level2.txt level3.txt
  node scripts/freeze-levels.mjs < levels.txt

Input may contain three fenced code blocks, or three plain sections headed by 第一层, 第二层, and 第三层.`;

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    console.log(usage);
    return;
  }

  const levels = await readLevels(args);
  levels.forEach((level, index) => {
    validateLevel(level, LEVEL_CONSTS[index]);
  });

  const source = await readFile(GAME_FILE, "utf8");
  const next = bumpRevision(
    levels.reduce(
      (updated, level, index) => replaceArray(updated, LEVEL_CONSTS[index], level),
      source,
    ),
  );

  await writeFile(GAME_FILE, next);
  console.log("Frozen LEVEL, LEVEL_TWO, and LEVEL_THREE into game.js.");
}

async function readLevels(args) {
  if (args.length === LEVEL_CONSTS.length) {
    return Promise.all(args.map((arg) => readLevelFile(arg)));
  }

  const input = args.length === 1
    ? await readFile(resolve(process.cwd(), args[0]), "utf8")
    : await readStdin();

  const fenced = [...input.matchAll(/```(?:text)?\s*\n([\s\S]*?)```/g)]
    .map((match) => lines(match[1]))
    .filter((block) => block.length);

  if (fenced.length >= LEVEL_CONSTS.length) return fenced.slice(0, LEVEL_CONSTS.length);

  const sectionMatch = input.match(/第一层\s*([\s\S]*?)第二层\s*([\s\S]*?)第三层\s*([\s\S]*)/);
  if (sectionMatch) return [lines(sectionMatch[1]), lines(sectionMatch[2]), lines(sectionMatch[3])];

  throw new Error("Expected three level maps. Run with --help for accepted formats.");
}

async function readLevelFile(path) {
  return lines(await readFile(resolve(process.cwd(), path), "utf8"));
}

function readStdin() {
  return new Promise((resolveInput, rejectInput) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => {
      data += chunk;
    });
    process.stdin.on("end", () => resolveInput(data));
    process.stdin.on("error", rejectInput);
  });
}

function lines(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter((line) => line.length);
}

function validateLevel(rows, name) {
  if (rows.length !== 11) {
    throw new Error(`${name} must have 11 rows; got ${rows.length}.`);
  }

  const width = rows[0].length;
  if (width !== 11) {
    throw new Error(`${name} must be 11 columns wide; got ${width}.`);
  }

  rows.forEach((row, index) => {
    if (row.length !== width) {
      throw new Error(`${name} row ${index + 1} has width ${row.length}; expected ${width}.`);
    }

    for (const char of row) {
      if (!VALID_CHARS.has(char)) {
        throw new Error(`${name} row ${index + 1} contains unsupported tile "${char}".`);
      }
    }
  });

  const playerCount = rows.join("").split("@").length - 1;
  if (playerCount !== 1) {
    throw new Error(`${name} must contain exactly one player "@"; got ${playerCount}.`);
  }
}

function replaceArray(source, name, rows) {
  const arraySource = rows.map((row) => `  ${JSON.stringify(row)},`).join("\n");
  const pattern = new RegExp(`const ${name} = \\[[\\s\\S]*?\\];`);
  if (!pattern.test(source)) throw new Error(`Could not find const ${name} in game.js.`);
  return source.replace(pattern, `const ${name} = [\n${arraySource}\n];`);
}

function bumpRevision(source) {
  const pattern = /const FIXED_LEVELS_REVISION = (\d+);/;
  const match = source.match(pattern);
  if (!match) throw new Error("Could not find FIXED_LEVELS_REVISION in game.js.");
  return source.replace(pattern, `const FIXED_LEVELS_REVISION = ${Number(match[1]) + 1};`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
