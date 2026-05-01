#!/usr/bin/env node

import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const VALID_CHARS = new Set(" #ptP><@YRXBkhHADgrsmob");
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const GAME_FILE = resolve(ROOT, "game.js");

const usage = `Usage:
  node scripts/freeze-levels.mjs levels.txt
  node scripts/freeze-levels.mjs level1.txt level2.txt
  node scripts/freeze-levels.mjs < levels.txt

Input may contain two fenced code blocks, or two plain sections headed by 第一层 and 第二层.`;

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    console.log(usage);
    return;
  }

  const [levelOne, levelTwo] = await readLevels(args);
  validateLevel(levelOne, "LEVEL");
  validateLevel(levelTwo, "LEVEL_TWO");

  const source = await readFile(GAME_FILE, "utf8");
  const next = bumpRevision(
    replaceArray(
      replaceArray(source, "LEVEL", levelOne),
      "LEVEL_TWO",
      levelTwo,
    ),
  );

  await writeFile(GAME_FILE, next);
  console.log("Frozen LEVEL and LEVEL_TWO into game.js.");
}

async function readLevels(args) {
  if (args.length === 2) {
    return Promise.all(args.map((arg) => readLevelFile(arg)));
  }

  const input = args.length === 1
    ? await readFile(resolve(process.cwd(), args[0]), "utf8")
    : await readStdin();

  const fenced = [...input.matchAll(/```(?:text)?\s*\n([\s\S]*?)```/g)]
    .map((match) => lines(match[1]))
    .filter((block) => block.length);

  if (fenced.length >= 2) return [fenced[0], fenced[1]];

  const sectionMatch = input.match(/第一层\s*([\s\S]*?)第二层\s*([\s\S]*)/);
  if (sectionMatch) return [lines(sectionMatch[1]), lines(sectionMatch[2])];

  throw new Error("Expected two level maps. Run with --help for accepted formats.");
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
