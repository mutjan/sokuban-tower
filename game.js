const LEVEL = [
  "######>####",
  "#     X   #",
  "# ####H## #",
  "# #   s # #",
  "# #     #k#",
  "# ## r###Y#",
  "#      t  #",
  "####p######",
  "# @  g    #",
  "#    #   A#",
  "###########",
];

const LEVEL_TWO = [
  "######<####",
  "#    @    #",
  "# ####Y## #",
  "#  k#  #rA#",
  "### #   ###",
  "#  D#P    #",
  "# ### ### #",
  "#B  #    Y#",
  "# #####R#A#",
  ">       #H#",
  "###########",
];

const LEVEL_THREE = [
  "#####F#####",
  "#   #V    #",
  "# # cV### #",
  "# #  V  # #",
  "# ## V ## #",
  "#    V  > #",
  "### #V# # #",
  "#   #V#   #",
  "# ###|### #",
  "@       H #",
  "#####q#####",
];

const FIXED_LEVELS_STORAGE_KEY = "sokuban_tower_fixed_levels";
const FIXED_LEVELS_REVISION = 5;

const LEVELS = [
  {
    name: "第一层：死亡物流",
    rows: LEVEL,
  },
  {
    name: "第二层：骨堆物流",
    rows: LEVEL_TWO,
  },
  {
    name: "第三层：风道物流",
    rows: LEVEL_THREE,
  },
];

const BRUSHES = [
  { char: " ", label: "地板" },
  { char: "#", label: "墙" },
  { char: "p", label: "坑" },
  { char: "t", label: "红机关" },
  { char: "P", label: "重量机关" },
  { char: ">", label: "上楼梯" },
  { char: "<", label: "下楼梯" },
  { char: "@", label: "玩家" },
  { char: "Y", label: "黄门" },
  { char: "R", label: "红门" },
  { char: "X", label: "红机关门" },
  { char: "B", label: "蓝机关门" },
  { char: "F", label: "风扇墙" },
  { char: "V", label: "下行风道" },
  { char: "|", label: "栅栏" },
  { char: "q", label: "按钮墙" },
  { char: "k", label: "黄钥匙" },
  { char: "h", label: "红钥匙" },
  { char: "H", label: "血瓶" },
  { char: "A", label: "红宝石" },
  { char: "D", label: "蓝宝石" },
  { char: "g", label: "绿史莱姆" },
  { char: "r", label: "红史莱姆" },
  { char: "s", label: "骷髅" },
  { char: "c", label: "小蝙蝠" },
  { char: "m", label: "粘液块" },
  { char: "o", label: "红胶块" },
  { char: "b", label: "骨堆" },
  { char: "w", label: "蝠翼" },
];

const ENEMIES = {
  green_slime: {
    id: "green_slime",
    name: "绿史莱姆",
    glyph: "g",
    hp: 20,
    attack: 8,
    defense: 1,
    drop: "slime_block",
    className: "enemy-green",
  },
  red_slime: {
    id: "red_slime",
    name: "红史莱姆",
    glyph: "r",
    hp: 35,
    attack: 14,
    defense: 3,
    drop: "red_gel",
    className: "enemy-red",
  },
  skeleton: {
    id: "skeleton",
    name: "骷髅",
    glyph: "s",
    hp: 45,
    attack: 16,
    defense: 5,
    drop: "bone_pile",
    className: "enemy-skeleton",
  },
  bat: {
    id: "bat",
    name: "小蝙蝠",
    glyph: "c",
    hp: 24,
    attack: 14,
    defense: 2,
    drop: "bat_wing",
    className: "enemy-bat",
  },
};

const DROPS = {
  slime_block: {
    id: "slime_block",
    name: "粘液块",
    glyph: "m",
    className: "drop-slime",
    fillPit: true,
    presses: [],
  },
  red_gel: {
    id: "red_gel",
    name: "红胶块",
    glyph: "o",
    className: "drop-gel",
    fillPit: false,
    presses: ["red"],
  },
  bone_pile: {
    id: "bone_pile",
    name: "骨堆",
    glyph: "b",
    className: "drop-bone",
    fillPit: false,
    presses: ["blue"],
  },
  bat_wing: {
    id: "bat_wing",
    name: "蝠翼",
    glyph: "w",
    className: "drop-wing",
    fillPit: false,
    presses: [],
    windborne: true,
  },
};

const ITEMS = {
  yellow_key: {
    name: "黄钥匙",
    glyph: "K",
    className: "item-key",
    apply(player) {
      player.keys.yellow += 1;
      return "获得黄钥匙。";
    },
  },
  red_key: {
    name: "红钥匙",
    glyph: "R",
    className: "item-red-key",
    apply(player) {
      player.keys.red += 1;
      return "获得红钥匙。";
    },
  },
  potion: {
    name: "血瓶",
    glyph: "HP",
    className: "item-potion",
    apply(player) {
      player.hp += 45;
      return "喝下血瓶，HP +45。";
    },
  },
  ruby: {
    name: "红宝石",
    glyph: "ATK",
    className: "item-gem",
    apply(player) {
      player.attack += 3;
      return "获得红宝石，攻击 +3。";
    },
  },
  sapphire: {
    name: "蓝宝石",
    glyph: "DEF",
    className: "item-defense",
    apply(player) {
      player.defense += 3;
      return "获得蓝宝石，防御 +3。";
    },
  },
};

const DOORS = {
  yellow_door: {
    name: "黄门",
    glyph: "Y",
    className: "yellow-door",
    key: "yellow",
  },
  red_door: {
    name: "红门",
    glyph: "R",
    className: "red-door",
    key: "red",
  },
  gate_red: {
    name: "红机关门",
    glyph: "X",
    className: "gate-red",
    gate: "red",
  },
  gate_blue: {
    name: "蓝机关门",
    glyph: "B",
    className: "gate-blue",
    gate: "blue",
  },
};

const TERRAIN = {
  wall: {
    name: "墙",
    glyph: "",
    className: "wall",
  },
  floor: {
    name: "地板",
    glyph: "",
    className: "floor",
  },
  pit: {
    name: "坑",
    glyph: "p",
    className: "pit",
  },
  switch_red: {
    name: "红机关",
    glyph: "t",
    className: "switch-red",
  },
  switch_blue: {
    name: "重量机关",
    glyph: "P",
    className: "switch-blue",
  },
  fan_wall: {
    name: "风扇墙",
    glyph: "F",
    className: "fan-wall",
  },
  wind_down: {
    name: "下行风道",
    glyph: "V",
    className: "wind-down",
    wind: {
      dx: 0,
      dy: 1,
    },
  },
  grate: {
    name: "栅栏",
    glyph: "|",
    className: "grate",
  },
  wind_button: {
    name: "按钮墙",
    glyph: "q",
    className: "wind-button",
  },
  wind_button_pressed: {
    name: "已按按钮",
    glyph: "Q",
    className: "wind-button-pressed",
  },
  stairs_up: {
    name: "上楼梯",
    glyph: ">",
    className: "stairs",
  },
  stairs_down: {
    name: "下楼梯",
    glyph: "<",
    className: "stairs-down",
  },
};

const DIRS = [
  { dx: 0, dy: -1, label: "上" },
  { dx: 1, dy: 0, label: "右" },
  { dx: 0, dy: 1, label: "下" },
  { dx: -1, dy: 0, label: "左" },
];

const board = document.querySelector("#board");
const hpText = document.querySelector("#hpText");
const attackText = document.querySelector("#attackText");
const defenseText = document.querySelector("#defenseText");
const yellowKeyText = document.querySelector("#yellowKeyText");
const redKeyText = document.querySelector("#redKeyText");
const moveText = document.querySelector("#moveText");
const messageText = document.querySelector("#messageText");
const statusText = document.querySelector("#statusText");
const combatPreview = document.querySelector("#combatPreview");
const undoButton = document.querySelector("#undoButton");
const restartButton = document.querySelector("#restartButton");
const editToggle = document.querySelector("#editToggle");
const brushPalette = document.querySelector("#brushPalette");
const selectedBrushText = document.querySelector("#selectedBrushText");
const copyMapButton = document.querySelector("#copyMapButton");
const saveFixedLevelButton = document.querySelector("#saveFixedLevelButton");
const defaultLevelButton = document.querySelector("#defaultLevelButton");
const mapText = document.querySelector("#mapText");
const floorSelect = document.querySelector("#floorSelect");

let currentLevels = loadFixedLevels() || factoryLevels();
let editor = {
  enabled: false,
  brush: " ",
};
let state = createInitialState(currentLevels);
let history = [];

function createInitialState(levelRowsList = currentLevels, startFloor = 0) {
  const levels = levelRowsList.map((levelRows) => parseLevelRows(levelRows));
  const safeFloor = Math.min(Math.max(startFloor, 0), levels.length - 1);
  const playerStart = levels[safeFloor].playerStart;
  const player = {
    x: playerStart.x,
    y: playerStart.y,
    floor: safeFloor,
    hp: 100,
    attack: 12,
    defense: 4,
    keys: {
      yellow: 0,
      red: 0,
    },
  };

  const nextState = {
    levels,
    cells: levels[safeFloor].cells,
    player,
    floorEntries: {
      [safeFloor]: clone(player),
    },
    currentFloor: safeFloor,
    moves: 0,
    won: false,
    message: "方向键移动。打倒敌人后，它会在原地变成可推的掉落物。",
  };

  return nextState;
}

function parseLevelRows(levelRows) {
  const cells = [];
  let hasPlayer = false;
  let playerStart = {
    x: 0,
    y: 0,
  };

  levelRows.forEach((row, y) => {
    const cellRow = [];
    [...row].forEach((char, x) => {
      const cell = createCellFromChar(char);
      if (char === "@") {
        playerStart = {
          x,
          y,
        };
        hasPlayer = true;
      }

      cellRow.push(cell);
    });
    cells.push(cellRow);
  });

  if (!hasPlayer) {
    const fallback = findFirstOpenCell(cells);
    playerStart = fallback;
  }

  return {
    cells,
    playerStart,
  };
}

function createCellFromChar(char) {
  const cell = {
    terrain: "floor",
    item: null,
    enemy: null,
    drop: null,
    door: null,
  };

  if (char === "#") cell.terrain = "wall";
  if (char === "p") cell.terrain = "pit";
  if (char === "t") cell.terrain = "switch_red";
  if (char === "P") cell.terrain = "switch_blue";
  if (char === "F") cell.terrain = "fan_wall";
  if (char === "V") cell.terrain = "wind_down";
  if (char === "|") cell.terrain = "grate";
  if (char === "q") cell.terrain = "wind_button";
  if (char === "Q") cell.terrain = "wind_button_pressed";
  if (char === ">") cell.terrain = "stairs_up";
  if (char === "<") cell.terrain = "stairs_down";
  if (char === "g") cell.enemy = "green_slime";
  if (char === "r") cell.enemy = "red_slime";
  if (char === "s") cell.enemy = "skeleton";
  if (char === "c") cell.enemy = "bat";
  if (char === "k") cell.item = "yellow_key";
  if (char === "h") cell.item = "red_key";
  if (char === "H") cell.item = "potion";
  if (char === "A") cell.item = "ruby";
  if (char === "D") cell.item = "sapphire";
  if (char === "Y") cell.door = "yellow_door";
  if (char === "R") cell.door = "red_door";
  if (char === "X") cell.door = "gate_red";
  if (char === "B") cell.door = "gate_blue";
  if (char === "m") cell.drop = "slime_block";
  if (char === "o") cell.drop = "red_gel";
  if (char === "b") cell.drop = "bone_pile";
  if (char === "w") cell.drop = "bat_wing";

  return cell;
}

function findFirstOpenCell(cells) {
  for (let y = 0; y < cells.length; y += 1) {
    for (let x = 0; x < cells[y].length; x += 1) {
      if (cells[y][x].terrain === "floor") return { x, y };
    }
  }
  return { x: 0, y: 0 };
}

function factoryLevels() {
  return LEVELS.map((level) => [...level.rows]);
}

function loadFixedLevels() {
  try {
    const raw = globalThis.localStorage?.getItem(FIXED_LEVELS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.revision !== FIXED_LEVELS_REVISION) return null;
    return isValidLevelSet(parsed.levels) ? parsed.levels : null;
  } catch {
    return null;
  }
}

function saveFixedLevels() {
  try {
    const payload = {
      revision: FIXED_LEVELS_REVISION,
      levels: currentLevels,
    };
    globalThis.localStorage?.setItem(FIXED_LEVELS_STORAGE_KEY, JSON.stringify(payload));
    state.message = "已固定当前双层关卡。刷新后会继续加载这一版。";
  } catch {
    state.message = "固定失败：浏览器本地存储不可用。";
  }
  render();
}

async function copyCurrentMap() {
  const text = currentLevels[state.currentFloor].join("\n");
  try {
    await navigator.clipboard.writeText(text);
    state.message = "已复制当前楼层地图。";
  } catch {
    mapText.focus();
    mapText.select();
    state.message = "无法自动复制，已选中地图文本。";
  }
  render();
}

function clearFixedLevels() {
  try {
    globalThis.localStorage?.removeItem(FIXED_LEVELS_STORAGE_KEY);
  } catch {
    // Ignore storage errors; restoring the in-memory defaults is still useful.
  }
}

function isValidLevelSet(levels) {
  if (!Array.isArray(levels) || levels.length !== LEVELS.length) return false;
  return levels.every((rows) => {
    if (!Array.isArray(rows) || rows.length !== LEVEL.length) return false;
    return rows.every((row) => typeof row === "string" && row.length === LEVEL[0].length);
  });
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function snapshot() {
  return {
    levels: clone(state.levels),
    player: clone(state.player),
    floorEntries: clone(state.floorEntries),
    currentFloor: state.currentFloor,
    moves: state.moves,
    won: state.won,
    message: state.message,
  };
}

function restore(snap) {
  state = clone(snap);
  activateFloor(state.currentFloor);
}

function activateFloor(floor) {
  state.currentFloor = floor;
  state.player.floor = floor;
  state.cells = state.levels[floor].cells;
}

function getCell(x, y) {
  if (y < 0 || y >= state.cells.length) return null;
  if (x < 0 || x >= state.cells[y].length) return null;
  return state.cells[y][x];
}

function activeSwitches() {
  const active = {
    red: false,
    blue: false,
  };

  state.cells.forEach((row) => {
    row.forEach((cell) => {
      if (!cell.drop) return;
      const drop = DROPS[cell.drop];
      if (cell.terrain === "switch_red" && drop.presses.includes("red")) {
        active.red = true;
      }
      if (cell.terrain === "switch_blue" && drop.presses.includes("blue")) {
        active.blue = true;
      }
    });
  });

  const playerCell = getCell(state.player.x, state.player.y);
  if (playerCell?.terrain === "switch_blue") {
    active.blue = true;
  }

  return active;
}

function isWindRunning() {
  return !state.cells.some((row) =>
    row.some((cell) => cell.terrain === "wind_button_pressed"),
  );
}

function isGateOpen(doorId) {
  const door = DOORS[doorId];
  if (!door.gate) return false;
  return activeSwitches()[door.gate];
}

function isPlayerTerrainBlocked(cell) {
  return [
    "wall",
    "fan_wall",
    "pit",
    "grate",
    "wind_button",
    "wind_button_pressed",
  ].includes(cell.terrain);
}

function isDropTargetValid(cell, dropId, x = null, y = null) {
  if (!cell) return false;
  if (cell.enemy || cell.drop || cell.item) return false;
  if (cell.door && !isGateOpen(cell.door)) return false;
  if (["wall", "fan_wall"].includes(cell.terrain)) return false;
  if (cell.terrain === "wind_down") {
    if (!isWindRunning()) return true;
    if (!DROPS[dropId].windborne || x == null || y == null) return false;
    return Boolean(findWindFlight(x, y, dropId));
  }
  if (["grate", "wind_button", "wind_button_pressed"].includes(cell.terrain)) {
    return false;
  }
  if (isStairsTerrain(cell.terrain)) return Boolean(findDropLanding(stairTargetFloor(cell.terrain)));
  if (cell.terrain === "pit") return DROPS[dropId].fillPit;
  return true;
}

function findPlayerWindLanding(startX, startY) {
  if (!isWindRunning()) return null;

  const start = getCell(startX, startY);
  const direction = TERRAIN[start?.terrain]?.wind;
  if (!direction) return null;

  let x = startX;
  let y = startY;

  for (let step = 0; step < state.cells.length * state.cells[0].length; step += 1) {
    const nextX = x + direction.dx;
    const nextY = y + direction.dy;
    const next = getCell(nextX, nextY);

    if (!isPlayerWindLandingCell(next)) {
      return { x, y };
    }

    x = nextX;
    y = nextY;

    if (next.terrain !== "wind_down") {
      return { x, y };
    }
  }

  return { x, y };
}

function isPlayerWindLandingCell(cell) {
  if (!cell || cell.enemy || cell.drop || cell.item || cell.door) return false;
  return ![
    "wall",
    "fan_wall",
    "pit",
    "grate",
    "wind_button",
    "wind_button_pressed",
  ].includes(cell.terrain);
}

function findWindFlight(startX, startY, dropId) {
  if (!isWindRunning()) return null;

  const drop = DROPS[dropId];
  const start = getCell(startX, startY);
  const direction = TERRAIN[start?.terrain]?.wind;
  if (!drop?.windborne || !direction) return null;

  let x = startX;
  let y = startY;
  let landing = null;

  for (let step = 0; step < state.cells.length * state.cells[0].length; step += 1) {
    const cell = getCell(x, y);
    if (!isWindFlightCell(cell)) return null;

    landing = {
      x,
      y,
    };

    const nextX = x + direction.dx;
    const nextY = y + direction.dy;
    const next = getCell(nextX, nextY);

    if (!next) return { landing };
    if (next.terrain === "wind_button") {
      return {
        landing,
        button: {
          x: nextX,
          y: nextY,
        },
      };
    }
    if (next.terrain === "wind_button_pressed") {
      return { landing };
    }
    if (!isWindFlightCell(next)) return { landing };

    x = nextX;
    y = nextY;
  }

  return null;
}

function isWindFlightCell(cell) {
  if (!cell || cell.enemy || cell.drop || cell.item || cell.door) return false;
  return ["floor", "wind_down", "grate"].includes(cell.terrain);
}

function isStairsTerrain(terrain) {
  return terrain === "stairs_up" || terrain === "stairs_down";
}

function stairTargetFloor(terrain) {
  if (terrain === "stairs_up") return state.currentFloor + 1;
  if (terrain === "stairs_down") return state.currentFloor - 1;
  return null;
}

function findDropLanding(targetFloor) {
  if (targetFloor == null || targetFloor < 0 || targetFloor >= state.levels.length) {
    return null;
  }

  const stair = findCounterpartStair(targetFloor);
  if (!stair) return null;

  const preferences = [
    [0, 1],
    [1, 0],
    [-1, 0],
    [0, -1],
  ];

  for (const [dx, dy] of preferences) {
    const x = stair.x + dx;
    const y = stair.y + dy;
    const cell = state.levels[targetFloor].cells[y]?.[x];
    if (cell && isDropLandingCell(cell)) return { x, y };
  }

  return null;
}

function isDropLandingCell(cell) {
  if (["wall", "fan_wall", "pit", "grate", "wind_button", "wind_button_pressed"].includes(cell.terrain)) {
    return false;
  }
  if (isStairsTerrain(cell.terrain)) return false;
  return !cell.item && !cell.enemy && !cell.drop && !cell.door;
}

function findCounterpartStair(targetFloor) {
  const expectedTerrain = targetFloor > state.currentFloor ? "stairs_down" : "stairs_up";
  return findTerrainInLevel(targetFloor, expectedTerrain);
}

function findTerrainInLevel(floor, terrain) {
  const cells = state.levels[floor]?.cells;
  if (!cells) return null;

  for (let y = 0; y < cells.length; y += 1) {
    for (let x = 0; x < cells[y].length; x += 1) {
      if (cells[y][x].terrain === terrain) return { x, y };
    }
  }

  return null;
}

function fightDamage(enemyId) {
  const enemy = ENEMIES[enemyId];
  const playerDamage = Math.max(enemy.attack - state.player.defense, 0);
  const enemyDamage = Math.max(state.player.attack - enemy.defense, 1);
  const roundsToKill = Math.ceil(enemy.hp / enemyDamage);
  const totalDamage = playerDamage * Math.max(roundsToKill - 1, 0);
  return {
    enemy,
    playerDamage,
    enemyDamage,
    roundsToKill,
    totalDamage,
    canWin: state.player.hp > totalDamage,
  };
}

function attemptMove(dx, dy) {
  if (editor.enabled) {
    setMessage("编辑模式中。");
    return;
  }
  if (state.won) return;

  const from = {
    x: state.player.x,
    y: state.player.y,
  };
  const x = from.x + dx;
  const y = from.y + dy;
  const target = getCell(x, y);

  if (!target) return;
  if (target.terrain === "wall") {
    setMessage("墙挡住了路。");
    return;
  }

  if (target.enemy) {
    fightEnemy(x, y);
    return;
  }

  if (target.drop) {
    pushDrop(x, y, dx, dy);
    return;
  }

  if (target.door) {
    enterDoor(x, y);
    return;
  }

  if (isPlayerTerrainBlocked(target)) {
    if (target.terrain === "pit") setMessage("坑太深，玩家不能直接走进去。");
    return;
  }

  commit(() => {
    movePlayerTo(x, y);
  });
}

function fightEnemy(x, y) {
  const cell = getCell(x, y);
  const result = fightDamage(cell.enemy);
  if (!result.canWin) {
    setMessage(
      `${result.enemy.name}太危险：预计损失 ${result.totalDamage} HP，当前 HP 不够。`,
    );
    return;
  }

  commit(() => {
    state.player.hp -= result.totalDamage;
    cell.enemy = null;
    cell.drop = result.enemy.drop;
    const dropName = DROPS[result.enemy.drop].name;
    state.message = `击败${result.enemy.name}，损失 ${result.totalDamage} HP。它在原地变成了${dropName}。`;
  });
}

function pushDrop(x, y, dx, dy) {
  const cell = getCell(x, y);
  const target = getCell(x + dx, y + dy);
  const dropId = cell.drop;
  const drop = DROPS[dropId];

  if (!isDropTargetValid(target, dropId, x + dx, y + dy)) {
    setMessage(`${drop.name}推不过去。`);
    return;
  }

  commit(() => {
    const windFlight = findWindFlight(x + dx, y + dy, dropId);
    if (windFlight) {
      const landing = getCell(windFlight.landing.x, windFlight.landing.y);
      cell.drop = null;
      landing.drop = dropId;
      if (windFlight.button) {
        const button = getCell(windFlight.button.x, windFlight.button.y);
        button.terrain = "wind_button_pressed";
      }
      movePlayerTo(x, y, { collect: false });
      state.message = windFlight.button
        ? `${drop.name}被风道吹过栅栏，撞上按钮墙，风扇停止了。`
        : `${drop.name}被风道吹到了${columnName(windFlight.landing.x)}${windFlight.landing.y + 1}。`;
      return;
    }

    if (target.terrain === "pit" && drop.fillPit) {
      target.terrain = "floor";
      cell.drop = null;
      movePlayerTo(x, y, { collect: false });
      state.message = `${drop.name}填平了坑，通路出现了。`;
      return;
    }

    if (isStairsTerrain(target.terrain)) {
      const targetFloor = stairTargetFloor(target.terrain);
      const landing = findDropLanding(targetFloor);
      if (!landing) {
        state.message = `${drop.name}找不到跨层落点。`;
        return;
      }

      cell.drop = null;
      state.levels[targetFloor].cells[landing.y][landing.x].drop = dropId;
      movePlayerTo(x, y, { collect: false });
      state.message = `${drop.name}被推上楼梯，运到了${LEVELS[targetFloor].name}。`;
      return;
    }

    target.drop = dropId;
    cell.drop = null;
    movePlayerTo(x, y, { collect: false });
    const targetName = TERRAIN[target.terrain].name;
    state.message = `推动${drop.name}到${targetName}。`;

    if (target.terrain === "switch_red" && drop.presses.includes("red")) {
      state.message = `${drop.name}压住红机关，红机关门打开了。`;
    }
  });
}

function enterDoor(x, y) {
  const cell = getCell(x, y);
  const door = DOORS[cell.door];

  if (door.gate) {
    if (!isGateOpen(cell.door)) {
      setMessage(`${door.name}还关着，需要对应掉落物压住机关。`);
      return;
    }

    commit(() => {
      movePlayerTo(x, y);
      state.message = `穿过${door.name}。`;
    });
    return;
  }

  if (state.player.keys[door.key] <= 0) {
    setMessage(`没有${door.name}需要的钥匙。`);
    return;
  }

  commit(() => {
    state.player.keys[door.key] -= 1;
    cell.door = null;
    movePlayerTo(x, y);
    state.message = `打开${door.name}。`;
  });
}

function movePlayerTo(x, y, options = {}) {
  const { collect = true } = options;
  const windLanding = findPlayerWindLanding(x, y);
  const windMoved = windLanding && (windLanding.x !== x || windLanding.y !== y);
  if (windLanding) {
    x = windLanding.x;
    y = windLanding.y;
  }

  const cell = getCell(x, y);
  state.player.x = x;
  state.player.y = y;

  if (windMoved) {
    state.message = `被风道吹到${columnName(x)}${y + 1}。`;
  }

  if (collect && cell.item) {
    const item = ITEMS[cell.item];
    const itemMessage = item.apply(state.player);
    cell.item = null;
    state.message = itemMessage;
  }

  if (cell.terrain === "stairs_up") {
    const targetFloor = state.currentFloor + 1;
    if (targetFloor >= state.levels.length) {
      state.won = true;
      state.message = "到达上楼梯。原型通关。";
      return;
    }

    changeFloor(targetFloor);
    state.message = `来到${LEVELS[targetFloor].name}。`;
  }

  if (cell.terrain === "stairs_down") {
    const targetFloor = state.currentFloor - 1;
    if (targetFloor < 0) return;

    changeFloor(targetFloor);
    state.message = `回到${LEVELS[targetFloor].name}。`;
  }
}

function changeFloor(targetFloor) {
  const destination = findCounterpartStair(targetFloor) || state.levels[targetFloor].playerStart;
  activateFloor(targetFloor);
  state.player.x = destination.x;
  state.player.y = destination.y;
  state.floorEntries[targetFloor] = clone(state.player);
}

function commit(mutator) {
  history.push(snapshot());
  mutator();
  state.moves += 1;
  render();
}

function setMessage(message) {
  state.message = message;
  render();
}

function undo() {
  const previous = history.pop();
  if (!previous) {
    setMessage("没有可撤销的动作。");
    return;
  }

  restore(previous);
  state.message = "撤销了一步。";
  render();
}

function restart() {
  if (state.currentFloor === 0) {
    state = createInitialState(currentLevels, 0);
    state.message = "已重置第一层。";
  } else {
    resetCurrentFloor(state.currentFloor);
  }
  history = [];
  render();
}

function resetCurrentFloor(floor) {
  const entryPlayer = clone(state.floorEntries?.[floor] || state.player);
  const parsedLevel = parseLevelRows(currentLevels[floor]);
  state.levels[floor] = parsedLevel;
  activateFloor(floor);
  state.player = {
    ...entryPlayer,
    floor,
    x: parsedLevel.playerStart.x,
    y: parsedLevel.playerStart.y,
  };
  state.floorEntries[floor] = clone(state.player);
  state.won = false;
  state.moves = 0;
  state.message = `已重置${LEVELS[floor].name}。`;
}

function render() {
  renderBoard();
  renderStats();
  renderFloorSelect();
  renderCombatPreview();
  renderEditor();
}

function renderBoard() {
  board.innerHTML = "";
  board.classList.toggle("is-editing", editor.enabled);
  const switches = activeSwitches();
  const width = state.cells[0].length;
  const height = state.cells.length;

  board.style.gridTemplateColumns = `28px repeat(${width}, var(--tile))`;
  board.style.gridTemplateRows = `28px repeat(${height}, var(--tile))`;

  appendCoordLabel("", 1, 1, "corner");
  for (let x = 0; x < width; x += 1) {
    appendCoordLabel(columnName(x), x + 2, 1, "col");
  }
  for (let y = 0; y < height; y += 1) {
    appendCoordLabel(String(y + 1), 1, y + 2, "row");
  }

  state.cells.forEach((row, y) => {
    row.forEach((cell, x) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.setAttribute("role", "gridcell");
      tile.style.gridColumn = x + 2;
      tile.style.gridRow = y + 2;

      const terrain = TERRAIN[cell.terrain];
      tile.classList.add(terrain.className);
      tile.textContent = cell.terrain === "floor" ? "" : terrain.name;

      if (cell.terrain === "switch_red") {
        tile.classList.add("switch-red");
      }

      let name = terrain.name;

      if (cell.door) {
        const door = DOORS[cell.door];
        tile.classList.add(door.className);
        if (door.gate && switches[door.gate]) {
          tile.classList.add("gate-open");
        }
        tile.textContent = door.name;
        name = door.name;
      }

      if (cell.item) {
        const item = ITEMS[cell.item];
        tile.classList.add(item.className);
        tile.textContent = item.name;
        name = item.name;
      }

      if (cell.enemy) {
        const enemy = ENEMIES[cell.enemy];
        tile.classList.add(enemy.className);
        tile.textContent = enemy.name;
        name = enemy.name;
      }

      if (cell.drop) {
        const drop = DROPS[cell.drop];
        tile.classList.add(drop.className);
        tile.textContent = drop.name;
        name = drop.name;
      }

      if (state.player.x === x && state.player.y === y) {
        tile.classList.add("player");
        tile.textContent = "玩家";
        name = "玩家";
      }

      if (editor.enabled) {
        tile.classList.add("editable");
        tile.addEventListener("click", () => {
          paintCell(x, y);
        });
      } else if (isAdjacentToPlayer(x, y)) {
        tile.classList.add("adjacent");
        tile.addEventListener("click", () => {
          attemptMove(x - state.player.x, y - state.player.y);
        });
      }

      const coord = `${columnName(x)}${y + 1}`;
      tile.title = `${coord} ${name}`;
      tile.setAttribute("aria-label", `${coord} ${name}`);
      board.appendChild(tile);
    });
  });
}

function appendCoordLabel(text, gridColumn, gridRow, kind) {
  const label = document.createElement("div");
  label.className = `coord-label coord-${kind}`;
  label.textContent = text;
  label.style.gridColumn = gridColumn;
  label.style.gridRow = gridRow;
  label.setAttribute("aria-hidden", "true");
  board.appendChild(label);
}

function columnName(x) {
  return String.fromCharCode(65 + x);
}

function paintCell(x, y) {
  const brush = selectedBrush();
  const coord = `${columnName(x)}${y + 1}`;

  if (brush.char !== "@" && state.player.x === x && state.player.y === y) {
    state.message = `${coord} 是玩家位置，先用玩家画笔把玩家移走。`;
    render();
    return;
  }

  if (brush.char === "@") {
    state.player.x = x;
    state.player.y = y;
    state.cells[y][x] = createCellFromChar(" ");
  } else {
    state.cells[y][x] = createCellFromChar(brush.char);
  }

  state.won = false;
  state.moves = 0;
  currentLevels[state.currentFloor] = serializeLevel();
  const floor = state.currentFloor;
  history = [];
  state = createInitialState(currentLevels, floor);
  state.message = `${coord} 改为${brush.label}。`;
  render();
}

function selectedBrush() {
  return BRUSHES.find((brush) => brush.char === editor.brush) || BRUSHES[0];
}

function serializeLevel() {
  return state.cells.map((row, y) =>
    row.map((cell, x) => {
      if (state.player.x === x && state.player.y === y) return "@";
      return charFromCell(cell);
    }).join(""),
  );
}

function charFromCell(cell) {
  if (cell.terrain === "wall") return "#";
  if (cell.terrain === "pit") return "p";
  if (cell.door === "yellow_door") return "Y";
  if (cell.door === "red_door") return "R";
  if (cell.door === "gate_red") return "X";
  if (cell.door === "gate_blue") return "B";
  if (cell.item === "yellow_key") return "k";
  if (cell.item === "red_key") return "h";
  if (cell.item === "potion") return "H";
  if (cell.item === "ruby") return "A";
  if (cell.item === "sapphire") return "D";
  if (cell.enemy === "green_slime") return "g";
  if (cell.enemy === "red_slime") return "r";
  if (cell.enemy === "skeleton") return "s";
  if (cell.enemy === "bat") return "c";
  if (cell.drop === "slime_block") return "m";
  if (cell.drop === "red_gel") return "o";
  if (cell.drop === "bone_pile") return "b";
  if (cell.drop === "bat_wing") return "w";
  if (cell.terrain === "switch_red") return "t";
  if (cell.terrain === "switch_blue") return "P";
  if (cell.terrain === "fan_wall") return "F";
  if (cell.terrain === "wind_down") return "V";
  if (cell.terrain === "grate") return "|";
  if (cell.terrain === "wind_button") return "q";
  if (cell.terrain === "wind_button_pressed") return "Q";
  if (cell.terrain === "stairs_up") return ">";
  if (cell.terrain === "stairs_down") return "<";
  return " ";
}

function renderEditor() {
  if (editToggle) {
    editToggle.setAttribute("aria-pressed", String(editor.enabled));
  }
  if (selectedBrushText) {
    selectedBrushText.textContent = `当前：${selectedBrush().label}`;
  }
  if (mapText) {
    mapText.value = currentLevels[state.currentFloor].join("\n");
  }
  document.querySelectorAll("[data-brush]").forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.brush === editor.brush);
  });
}

function renderBrushPalette() {
  brushPalette.innerHTML = "";
  BRUSHES.forEach((brush) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "brush-button";
    button.dataset.brush = brush.char;
    button.textContent = brush.label;
    button.addEventListener("click", () => {
      editor.brush = brush.char;
      renderEditor();
    });
    brushPalette.appendChild(button);
  });
}

function toggleEditor(nextEnabled = !editor.enabled) {
  editor.enabled = nextEnabled;
  const floor = state.currentFloor;
  if (editor.enabled) {
    state = createInitialState(currentLevels, floor);
    history = [];
    state.message = "编辑模式中。";
  } else {
    state = createInitialState(currentLevels, floor);
    history = [];
    state.message = "试玩模式。";
  }
  render();
}

function restoreDefaultLevel() {
  clearFixedLevels();
  currentLevels = factoryLevels();
  state = createInitialState(currentLevels, 0);
  history = [];
  state.message = "已恢复代码默认关卡，并清除页面固定版本。";
  render();
}

function renderFloorSelect() {
  if (!floorSelect) return;

  floorSelect.innerHTML = "";
  LEVELS.forEach((level, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "floor-button";
    button.textContent = `${index + 1}`;
    button.title = level.name;
    button.setAttribute("aria-label", level.name);
    button.setAttribute("aria-pressed", String(index === state.currentFloor));
    button.classList.toggle("is-selected", index === state.currentFloor);
    button.addEventListener("click", () => {
      selectFloor(index);
    });
    floorSelect.appendChild(button);
  });
}

function selectFloor(floor) {
  if (floor === state.currentFloor && !editor.enabled) {
    state.message = `已经在${LEVELS[floor].name}。`;
    render();
    return;
  }

  state = createInitialState(currentLevels, floor);
  history = [];
  editor.enabled = false;
  state.message = `测试跳转到${LEVELS[floor].name}。`;
  render();
}

function renderStats() {
  hpText.textContent = state.player.hp;
  attackText.textContent = state.player.attack;
  defenseText.textContent = state.player.defense;
  yellowKeyText.textContent = state.player.keys.yellow;
  redKeyText.textContent = state.player.keys.red;
  moveText.textContent = state.moves;
  messageText.textContent = state.message;
  statusText.textContent = editor.enabled
    ? `关卡编辑中：${LEVELS[state.currentFloor].name}`
    : state.won
      ? "原型通关"
      : LEVELS[state.currentFloor].name;
}

function renderCombatPreview() {
  const previews = DIRS.map(({ dx, dy, label }) => {
    const cell = getCell(state.player.x + dx, state.player.y + dy);
    if (!cell || !cell.enemy) return null;
    const result = fightDamage(cell.enemy);
    const verdict = result.canWin ? "可战斗" : "危险";
    return `${label}：${result.enemy.name}，${verdict}，损失 ${result.totalDamage} HP，${result.roundsToKill} 回合`;
  }).filter(Boolean);

  combatPreview.textContent = previews.length ? previews.join("；") : "周围没有敌人。";
}

function isAdjacentToPlayer(x, y) {
  const dx = Math.abs(x - state.player.x);
  const dy = Math.abs(y - state.player.y);
  return dx + dy === 1;
}

document.addEventListener("keydown", (event) => {
  if (editor.enabled) {
    if (event.key === "Escape") {
      event.preventDefault();
      toggleEditor(false);
    }
    return;
  }

  const keyMap = {
    ArrowUp: [0, -1],
    ArrowRight: [1, 0],
    ArrowDown: [0, 1],
    ArrowLeft: [-1, 0],
    w: [0, -1],
    d: [1, 0],
    s: [0, 1],
    a: [-1, 0],
    z: "undo",
  };

  const action = keyMap[event.key];
  if (!action) return;

  event.preventDefault();
  if (action === "undo") {
    undo();
    return;
  }
  attemptMove(action[0], action[1]);
});

document.querySelectorAll("[data-move]").forEach((button) => {
  button.addEventListener("click", () => {
    const [dx, dy] = button.dataset.move.split(",").map(Number);
    attemptMove(dx, dy);
  });
});

undoButton.addEventListener("click", undo);
restartButton.addEventListener("click", restart);
editToggle.addEventListener("click", () => {
  toggleEditor();
});
copyMapButton.addEventListener("click", copyCurrentMap);
saveFixedLevelButton.addEventListener("click", saveFixedLevels);
defaultLevelButton.addEventListener("click", restoreDefaultLevel);

renderBrushPalette();
render();
