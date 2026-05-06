typedef unsigned char u8;
typedef unsigned short u16;
typedef unsigned int u32;

u32 __aeabi_uidiv(u32 numerator, u32 denominator) {
  u32 quotient = 0;
  if (denominator == 0) return 0;
  while (numerator >= denominator) {
    numerator -= denominator;
    quotient += 1;
  }
  return quotient;
}

#define REG_DISPCNT (*(volatile u16*)0x04000000)
#define REG_VCOUNT (*(volatile u16*)0x04000006)
#define REG_KEYINPUT (*(volatile u16*)0x04000130)
#define VRAM ((volatile u16*)0x06000000)

#define MODE3 0x0003
#define BG2_ENABLE 0x0400

#define KEY_A 0x0001
#define KEY_B 0x0002
#define KEY_SELECT 0x0004
#define KEY_START 0x0008
#define KEY_RIGHT 0x0010
#define KEY_LEFT 0x0020
#define KEY_UP 0x0040
#define KEY_DOWN 0x0080
#define KEY_R 0x0100
#define KEY_L 0x0200

#define RGB(r, g, b) ((u16)((r) | ((g) << 5) | ((b) << 10)))

#define SCREEN_W 240
#define SCREEN_H 160
#define LEVEL_COUNT 3
#define MAP_W 11
#define MAP_H 11
#define TILE 12
#define BOARD_X 4
#define BOARD_Y 4

typedef struct {
  int x;
  int y;
} Point;

typedef struct {
  int x;
  int y;
  int floor;
  int hp;
  int attack;
  int defense;
  int yellow_keys;
  int red_keys;
} Player;

typedef struct {
  int hp;
  int attack;
  int defense;
  char drop;
} EnemyStats;

static const char level_maps[LEVEL_COUNT][MAP_H][MAP_W + 1] = {
  {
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
  },
  {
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
  },
  {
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
  },
};

static char terrain[LEVEL_COUNT][MAP_H][MAP_W];
static char content[LEVEL_COUNT][MAP_H][MAP_W];
static Point starts[LEVEL_COUNT];
static Player player;
static int won;
static int move_count;
static u16 previous_keys;
static char message[48];

static void render(void);

static int is_enemy(char c) {
  return c == 'g' || c == 'r' || c == 's' || c == 'c';
}

static int is_item(char c) {
  return c == 'k' || c == 'h' || c == 'H' || c == 'A' || c == 'D';
}

static int is_door(char c) {
  return c == 'Y' || c == 'R' || c == 'X' || c == 'B';
}

static int is_drop(char c) {
  return c == 'm' || c == 'o' || c == 'b' || c == 'w';
}

static int is_stairs(char c) {
  return c == '>' || c == '<';
}

static int is_terrain(char c) {
  return c == '#' || c == 'F' || c == 'p' || c == 't' || c == 'P' ||
    c == 'V' || c == '|' || c == 'q' || c == 'Q' || is_stairs(c);
}

static void set_message(const char *text) {
  int i = 0;
  while (text[i] && i < (int)sizeof(message) - 1) {
    message[i] = text[i];
    i += 1;
  }
  message[i] = 0;
}

static void parse_levels(void) {
  for (int f = 0; f < LEVEL_COUNT; f += 1) {
    starts[f].x = 1;
    starts[f].y = 1;
    for (int y = 0; y < MAP_H; y += 1) {
      for (int x = 0; x < MAP_W; x += 1) {
        const char c = level_maps[f][y][x];
        terrain[f][y][x] = ' ';
        content[f][y][x] = 0;

        if (c == '@') {
          starts[f].x = x;
          starts[f].y = y;
        } else if (is_terrain(c)) {
          terrain[f][y][x] = c;
        } else if (is_enemy(c) || is_item(c) || is_door(c) || is_drop(c)) {
          content[f][y][x] = c;
        }
      }
    }
  }
}

static void reset_game(int floor) {
  parse_levels();
  player.x = starts[floor].x;
  player.y = starts[floor].y;
  player.floor = floor;
  player.hp = 100;
  player.attack = 12;
  player.defense = 4;
  player.yellow_keys = 0;
  player.red_keys = 0;
  move_count = 0;
  won = 0;
  set_message("D-PAD MOVE  L/R FLOOR");
}

static char terrain_at(int x, int y) {
  return terrain[player.floor][y][x];
}

static char content_at(int x, int y) {
  return content[player.floor][y][x];
}

static void set_terrain_at(int x, int y, char value) {
  terrain[player.floor][y][x] = value;
}

static void set_content_at(int x, int y, char value) {
  content[player.floor][y][x] = value;
}

static EnemyStats enemy_stats(char c) {
  EnemyStats stats;
  stats.hp = 20;
  stats.attack = 8;
  stats.defense = 1;
  stats.drop = 'm';

  if (c == 'r') {
    stats.hp = 35;
    stats.attack = 14;
    stats.defense = 3;
    stats.drop = 'o';
  } else if (c == 's') {
    stats.hp = 45;
    stats.attack = 16;
    stats.defense = 5;
    stats.drop = 'b';
  } else if (c == 'c') {
    stats.hp = 24;
    stats.attack = 14;
    stats.defense = 2;
    stats.drop = 'w';
  }

  return stats;
}

static int ceil_div_positive(int a, int b) {
  int result = 0;
  int remaining = a;
  while (remaining > 0) {
    remaining -= b;
    result += 1;
  }
  return result;
}

static int fight_damage(char enemy) {
  EnemyStats stats = enemy_stats(enemy);
  int player_damage = stats.attack - player.defense;
  int enemy_damage = player.attack - stats.defense;
  if (player_damage < 0) player_damage = 0;
  if (enemy_damage < 1) enemy_damage = 1;
  int rounds = ceil_div_positive(stats.hp, enemy_damage);
  return player_damage * (rounds - 1);
}

static int red_switch_active(void) {
  for (int y = 0; y < MAP_H; y += 1) {
    for (int x = 0; x < MAP_W; x += 1) {
      if (terrain_at(x, y) == 't' && content_at(x, y) == 'o') return 1;
    }
  }
  return 0;
}

static int blue_switch_active(void) {
  if (terrain_at(player.x, player.y) == 'P') return 1;

  for (int y = 0; y < MAP_H; y += 1) {
    for (int x = 0; x < MAP_W; x += 1) {
      if (terrain_at(x, y) == 'P' && content_at(x, y) == 'b') return 1;
    }
  }
  return 0;
}

static int gate_open(char door) {
  if (door == 'X') return red_switch_active();
  if (door == 'B') return blue_switch_active();
  return 0;
}

static int wind_running(void) {
  for (int y = 0; y < MAP_H; y += 1) {
    for (int x = 0; x < MAP_W; x += 1) {
      if (terrain_at(x, y) == 'Q') return 0;
    }
  }
  return 1;
}

static int player_blocked(char terrain_id) {
  return terrain_id == '#' || terrain_id == 'F' || terrain_id == 'p' ||
    terrain_id == '|' || terrain_id == 'q' || terrain_id == 'Q';
}

static int drop_landing_cell(int floor, int x, int y) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return 0;
  char t = terrain[floor][y][x];
  if (t == '#' || t == 'F' || t == 'p' || t == '|' || t == 'q' || t == 'Q') return 0;
  if (is_stairs(t)) return 0;
  return content[floor][y][x] == 0;
}

static Point find_terrain_in_floor(int floor, char target) {
  Point result;
  result.x = -1;
  result.y = -1;
  for (int y = 0; y < MAP_H; y += 1) {
    for (int x = 0; x < MAP_W; x += 1) {
      if (terrain[floor][y][x] == target) {
        result.x = x;
        result.y = y;
        return result;
      }
    }
  }
  return result;
}

static Point find_drop_landing(int target_floor, int current_floor) {
  Point none;
  none.x = -1;
  none.y = -1;
  if (target_floor < 0 || target_floor >= LEVEL_COUNT) return none;

  char expected = target_floor > current_floor ? '<' : '>';
  Point stair = find_terrain_in_floor(target_floor, expected);
  if (stair.x < 0) {
    stair = starts[target_floor];
  }

  const int dx[4] = { 0, 1, -1, 0 };
  const int dy[4] = { 1, 0, 0, -1 };
  for (int i = 0; i < 4; i += 1) {
    int x = stair.x + dx[i];
    int y = stair.y + dy[i];
    if (drop_landing_cell(target_floor, x, y)) {
      Point landing;
      landing.x = x;
      landing.y = y;
      return landing;
    }
  }
  return none;
}

static int wind_flight_cell(int x, int y) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return 0;
  if (content_at(x, y) != 0) return 0;
  char t = terrain_at(x, y);
  return t == ' ' || t == 'V' || t == '|';
}

static Point wind_flight(int start_x, int start_y, int *button_hit) {
  Point landing;
  landing.x = -1;
  landing.y = -1;
  *button_hit = 0;
  if (!wind_running()) return landing;
  if (terrain_at(start_x, start_y) != 'V') return landing;

  int x = start_x;
  int y = start_y;
  for (int step = 0; step < MAP_W * MAP_H; step += 1) {
    if (!wind_flight_cell(x, y)) {
      landing.x = -1;
      landing.y = -1;
      return landing;
    }

    landing.x = x;
    landing.y = y;
    int next_y = y + 1;
    if (next_y >= MAP_H) return landing;
    char next_t = terrain_at(x, next_y);
    if (next_t == 'q') {
      *button_hit = 1;
      return landing;
    }
    if (next_t == 'Q') return landing;
    if (!wind_flight_cell(x, next_y)) return landing;
    y = next_y;
  }
  return landing;
}

static int drop_target_valid(int x, int y, char drop) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return 0;
  char t = terrain_at(x, y);
  char c = content_at(x, y);
  if (c != 0) {
    if ((c == 'X' || c == 'B') && gate_open(c)) return 1;
    return 0;
  }
  if (t == '#' || t == 'F') return 0;
  if (t == 'V') {
    if (!wind_running()) return 1;
    if (drop != 'w') return 0;
    int hit = 0;
    Point landing = wind_flight(x, y, &hit);
    return landing.x >= 0;
  }
  if (t == '|' || t == 'q' || t == 'Q') return 0;
  if (is_stairs(t)) {
    int target_floor = player.floor + (t == '>' ? 1 : -1);
    Point landing = find_drop_landing(target_floor, player.floor);
    return landing.x >= 0;
  }
  if (t == 'p') return drop == 'm';
  return 1;
}

static Point player_wind_landing(int start_x, int start_y) {
  Point landing;
  landing.x = start_x;
  landing.y = start_y;
  if (!wind_running()) return landing;
  if (terrain_at(start_x, start_y) != 'V') return landing;

  int x = start_x;
  int y = start_y;
  for (int step = 0; step < MAP_H; step += 1) {
    int next_y = y + 1;
    if (next_y >= MAP_H) return landing;
    char t = terrain_at(x, next_y);
    if (content_at(x, next_y) != 0 || player_blocked(t)) return landing;
    y = next_y;
    landing.y = y;
    if (t != 'V') return landing;
  }
  return landing;
}

static void change_floor(int target_floor) {
  if (target_floor < 0) return;
  if (target_floor >= LEVEL_COUNT) {
    won = 1;
    set_message("PROTOTYPE CLEAR");
    return;
  }

  char expected = target_floor > player.floor ? '<' : '>';
  Point destination = find_terrain_in_floor(target_floor, expected);
  if (destination.x < 0) destination = starts[target_floor];
  player.floor = target_floor;
  player.x = destination.x;
  player.y = destination.y;
}

static void collect_item(char item) {
  if (item == 'k') {
    player.yellow_keys += 1;
    set_message("YELLOW KEY +1");
  } else if (item == 'h') {
    player.red_keys += 1;
    set_message("RED KEY +1");
  } else if (item == 'H') {
    player.hp += 45;
    set_message("HP +45");
  } else if (item == 'A') {
    player.attack += 3;
    set_message("ATTACK +3");
  } else if (item == 'D') {
    player.defense += 3;
    set_message("DEFENSE +3");
  }
}

static void move_player_to(int x, int y, int collect) {
  Point landing = player_wind_landing(x, y);
  player.x = landing.x;
  player.y = landing.y;

  if (landing.x != x || landing.y != y) {
    set_message("BLOWN BY FAN");
  }

  char item = content_at(player.x, player.y);
  if (collect && is_item(item)) {
    set_content_at(player.x, player.y, 0);
    collect_item(item);
  }

  char t = terrain_at(player.x, player.y);
  if (is_stairs(t)) {
    change_floor(player.floor + (t == '>' ? 1 : -1));
  }
}

static void fight_enemy(int x, int y) {
  char enemy = content_at(x, y);
  int damage = fight_damage(enemy);
  if (player.hp <= damage) {
    set_message("TOO DANGEROUS");
    return;
  }

  EnemyStats stats = enemy_stats(enemy);
  player.hp -= damage;
  set_content_at(x, y, stats.drop);
  set_message("ENEMY BECAME DROP");
  move_count += 1;
}

static void push_drop(int x, int y, int dx, int dy) {
  char drop = content_at(x, y);
  int tx = x + dx;
  int ty = y + dy;
  if (!drop_target_valid(tx, ty, drop)) {
    set_message("DROP WON'T MOVE");
    return;
  }

  char target_terrain = terrain_at(tx, ty);
  if (target_terrain == 'p' && drop == 'm') {
    set_terrain_at(tx, ty, ' ');
    set_content_at(x, y, 0);
    move_player_to(x, y, 0);
    set_message("PIT FILLED");
    move_count += 1;
    return;
  }

  if (target_terrain == 'V' && wind_running() && drop == 'w') {
    int button_hit = 0;
    Point landing = wind_flight(tx, ty, &button_hit);
    set_content_at(x, y, 0);
    set_content_at(landing.x, landing.y, drop);
    if (button_hit) {
      set_terrain_at(landing.x, landing.y + 1, 'Q');
      set_message("FAN STOPPED");
    } else {
      set_message("WING RIDES WIND");
    }
    move_player_to(x, y, 0);
    move_count += 1;
    return;
  }

  if (is_stairs(target_terrain)) {
    int target_floor = player.floor + (target_terrain == '>' ? 1 : -1);
    Point landing = find_drop_landing(target_floor, player.floor);
    if (landing.x < 0) {
      set_message("NO DROP LANDING");
      return;
    }
    set_content_at(x, y, 0);
    content[target_floor][landing.y][landing.x] = drop;
    move_player_to(x, y, 0);
    set_message("DROP SENT UPSTAIRS");
    move_count += 1;
    return;
  }

  set_content_at(tx, ty, drop);
  set_content_at(x, y, 0);
  move_player_to(x, y, 0);
  if (target_terrain == 't' && drop == 'o') set_message("RED GATE OPEN");
  else if (target_terrain == 'P' && drop == 'b') set_message("BLUE GATE OPEN");
  else set_message("DROP PUSHED");
  move_count += 1;
}

static void enter_door(int x, int y) {
  char door = content_at(x, y);
  if (door == 'X' || door == 'B') {
    if (!gate_open(door)) {
      set_message("GATE CLOSED");
      return;
    }
    move_player_to(x, y, 1);
    set_message("PASSED GATE");
    move_count += 1;
    return;
  }

  if (door == 'Y') {
    if (player.yellow_keys < 1) {
      set_message("NO YELLOW KEY");
      return;
    }
    player.yellow_keys -= 1;
  } else if (door == 'R') {
    if (player.red_keys < 1) {
      set_message("NO RED KEY");
      return;
    }
    player.red_keys -= 1;
  }

  set_content_at(x, y, 0);
  move_player_to(x, y, 1);
  set_message("DOOR OPENED");
  move_count += 1;
}

static void attempt_move(int dx, int dy) {
  if (won) return;

  int x = player.x + dx;
  int y = player.y + dy;
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return;

  char t = terrain_at(x, y);
  char c = content_at(x, y);
  if (c != 0) {
    if (is_enemy(c)) fight_enemy(x, y);
    else if (is_drop(c)) push_drop(x, y, dx, dy);
    else if (is_door(c)) enter_door(x, y);
    else if (is_item(c)) {
      move_player_to(x, y, 1);
      move_count += 1;
    }
    return;
  }

  if (player_blocked(t)) {
    if (t == 'p') set_message("PIT BLOCKS YOU");
    else if (t == 'V') set_message("FAN BLOCKS YOU");
    else set_message("BLOCKED");
    return;
  }

  move_player_to(x, y, 1);
  move_count += 1;
}

static void wait_vblank(void) {
  while (REG_VCOUNT >= 160) {}
  while (REG_VCOUNT < 160) {}
}

static void plot(int x, int y, u16 color) {
  if (x < 0 || y < 0 || x >= SCREEN_W || y >= SCREEN_H) return;
  VRAM[y * SCREEN_W + x] = color;
}

static void rect(int x, int y, int w, int h, u16 color) {
  for (int py = 0; py < h; py += 1) {
    for (int px = 0; px < w; px += 1) {
      plot(x + px, y + py, color);
    }
  }
}

static u16 glyph(char c) {
  switch (c) {
    case '0': return 0x7b6f;
    case '1': return 0x2492;
    case '2': return 0x73e7;
    case '3': return 0x73cf;
    case '4': return 0x5bc9;
    case '5': return 0x79cf;
    case '6': return 0x79ef;
    case '7': return 0x7249;
    case '8': return 0x7bef;
    case '9': return 0x7bcf;
    case 'A': return 0x5bef;
    case 'B': return 0x79ed;
    case 'C': return 0x7927;
    case 'D': return 0x6bad;
    case 'E': return 0x79e7;
    case 'F': return 0x79e4;
    case 'G': return 0x79af;
    case 'H': return 0x5bed;
    case 'I': return 0x7497;
    case 'J': return 0x124e;
    case 'K': return 0x5b75;
    case 'L': return 0x4927;
    case 'M': return 0x5ffd;
    case 'N': return 0x5f6d;
    case 'O': return 0x5b6d;
    case 'P': return 0x5be4;
    case 'Q': return 0x5b7f;
    case 'R': return 0x5bf5;
    case 'S': return 0x79cf;
    case 'T': return 0x7492;
    case 'U': return 0x5b6f;
    case 'V': return 0x5b6a;
    case 'W': return 0x5ffd;
    case 'X': return 0x5aad;
    case 'Y': return 0x5a92;
    case 'Z': return 0x72a7;
    case '@': return 0x7aef;
    case '>': return 0x2294;
    case '<': return 0x1491;
    case '/': return 0x12a4;
    case '-': return 0x01c0;
    case ':': return 0x0410;
    case '.': return 0x0008;
    default: return 0x0000;
  }
}

static void draw_char(int x, int y, char c, u16 color) {
  u16 bits = glyph(c);
  for (int row = 0; row < 5; row += 1) {
    for (int col = 0; col < 3; col += 1) {
      int shift = (4 - row) * 3 + (2 - col);
      if ((bits >> shift) & 1) {
        plot(x + col, y + row, color);
      }
    }
  }
}

static void draw_text(int x, int y, const char *text, u16 color) {
  int cx = x;
  for (int i = 0; text[i] != 0; i += 1) {
    if (text[i] == ' ') {
      cx += 4;
    } else {
      draw_char(cx, y, text[i], color);
      cx += 4;
    }
  }
}

static void draw_small_number(int x, int y, int value, u16 color) {
  if (value < 0) value = 0;
  if (value > 999) value = 999;
  int hundreds = 0;
  while (value >= 100) {
    value -= 100;
    hundreds += 1;
  }
  int tens = 0;
  while (value >= 10) {
    value -= 10;
    tens += 1;
  }
  if (hundreds) {
    draw_char(x, y, (char)('0' + hundreds), color);
    draw_char(x + 4, y, (char)('0' + tens), color);
    draw_char(x + 8, y, (char)('0' + value), color);
  } else if (tens) {
    draw_char(x, y, (char)('0' + tens), color);
    draw_char(x + 4, y, (char)('0' + value), color);
  } else {
    draw_char(x, y, (char)('0' + value), color);
  }
}

static u16 terrain_color(char t) {
  if (t == '#') return RGB(9, 10, 11);
  if (t == 'F') return RGB(8, 18, 18);
  if (t == 'p') return RGB(5, 5, 8);
  if (t == 't') return RGB(27, 17, 15);
  if (t == 'P') return RGB(14, 20, 25);
  if (t == 'V') return wind_running() ? RGB(15, 25, 27) : RGB(15, 18, 18);
  if (t == '|') return RGB(18, 18, 18);
  if (t == 'q') return RGB(7, 9, 12);
  if (t == 'Q') return RGB(15, 24, 16);
  if (t == '>') return RGB(15, 24, 14);
  if (t == '<') return RGB(20, 16, 25);
  return RGB(25, 23, 18);
}

static u16 content_color(char c) {
  if (c == 'g') return RGB(9, 25, 10);
  if (c == 'r') return RGB(26, 8, 7);
  if (c == 's') return RGB(24, 22, 18);
  if (c == 'c') return RGB(12, 8, 15);
  if (c == 'm') return RGB(16, 27, 13);
  if (c == 'o') return RGB(29, 12, 10);
  if (c == 'b') return RGB(27, 24, 18);
  if (c == 'w') return RGB(20, 28, 29);
  if (c == 'Y' || c == 'k') return RGB(30, 25, 8);
  if (c == 'R' || c == 'h') return RGB(24, 7, 7);
  if (c == 'X') return red_switch_active() ? RGB(21, 18, 24) : RGB(18, 7, 18);
  if (c == 'B') return blue_switch_active() ? RGB(18, 20, 24) : RGB(6, 12, 18);
  if (c == 'H') return RGB(21, 29, 30);
  if (c == 'A') return RGB(28, 18, 16);
  if (c == 'D') return RGB(16, 24, 29);
  return RGB(31, 31, 31);
}

static void label_for_cell(char t, char c, char out[3]) {
  out[0] = 0;
  out[1] = 0;
  out[2] = 0;
  if (c) {
    if (c == 'g') { out[0] = 'G'; return; }
    if (c == 'r') { out[0] = 'R'; return; }
    if (c == 's') { out[0] = 'S'; out[1] = 'K'; return; }
    if (c == 'c') { out[0] = 'B'; out[1] = 'T'; return; }
    if (c == 'm') { out[0] = 'S'; out[1] = 'L'; return; }
    if (c == 'o') { out[0] = 'G'; out[1] = 'L'; return; }
    if (c == 'b') { out[0] = 'B'; out[1] = 'N'; return; }
    if (c == 'w') { out[0] = 'W'; out[1] = 'G'; return; }
    if (c == 'k') { out[0] = 'Y'; out[1] = 'K'; return; }
    if (c == 'h') { out[0] = 'R'; out[1] = 'K'; return; }
    if (c == 'H') { out[0] = 'H'; out[1] = 'P'; return; }
    if (c == 'A') { out[0] = 'A'; out[1] = 'T'; return; }
    if (c == 'D') { out[0] = 'D'; out[1] = 'F'; return; }
    out[0] = c;
    return;
  }
  if (t == 'F') { out[0] = 'F'; out[1] = 'N'; return; }
  if (t == 'V') { out[0] = 'V'; return; }
  if (t == '|') { out[0] = '|'; return; }
  if (t == 'q') { out[0] = 'B'; out[1] = 'U'; return; }
  if (t == 'Q') { out[0] = 'O'; out[1] = 'F'; return; }
  if (t == 'p') { out[0] = 'P'; return; }
  if (t == 't') { out[0] = 'R'; out[1] = 'S'; return; }
  if (t == 'P') { out[0] = 'W'; out[1] = 'T'; return; }
  if (t == '>' || t == '<') { out[0] = t; return; }
}

static void draw_cell(int x, int y) {
  int sx = BOARD_X + x * TILE;
  int sy = BOARD_Y + y * TILE;
  char t = terrain_at(x, y);
  char c = content_at(x, y);
  u16 base = c ? content_color(c) : terrain_color(t);
  rect(sx, sy, TILE - 1, TILE - 1, base);

  char label[3];
  label_for_cell(t, c, label);
  if (player.x == x && player.y == y && !won) {
    rect(sx, sy, TILE - 1, TILE - 1, RGB(30, 24, 5));
    label[0] = '@';
    label[1] = 0;
  }

  if (label[0]) {
    draw_text(sx + 2, sy + 4, label, RGB(0, 0, 0));
  }
}

static void render(void) {
  rect(0, 0, SCREEN_W, SCREEN_H, RGB(4, 4, 5));
  for (int y = 0; y < MAP_H; y += 1) {
    for (int x = 0; x < MAP_W; x += 1) {
      draw_cell(x, y);
    }
  }

  int px = 142;
  draw_text(px, 6, "SOKUBAN", RGB(31, 30, 25));
  draw_text(px, 14, "TOWER GBA", RGB(31, 30, 25));
  draw_text(px, 28, "FLOOR", RGB(22, 24, 25));
  draw_small_number(px + 28, 28, player.floor + 1, RGB(31, 31, 31));
  draw_text(px, 40, "HP", RGB(22, 24, 25));
  draw_small_number(px + 16, 40, player.hp, RGB(31, 31, 31));
  draw_text(px, 52, "AT", RGB(22, 24, 25));
  draw_small_number(px + 16, 52, player.attack, RGB(31, 31, 31));
  draw_text(px, 64, "DF", RGB(22, 24, 25));
  draw_small_number(px + 16, 64, player.defense, RGB(31, 31, 31));
  draw_text(px, 76, "YK", RGB(22, 24, 25));
  draw_small_number(px + 16, 76, player.yellow_keys, RGB(31, 31, 31));
  draw_text(px, 88, "RK", RGB(22, 24, 25));
  draw_small_number(px + 16, 88, player.red_keys, RGB(31, 31, 31));
  draw_text(px, 100, "MV", RGB(22, 24, 25));
  draw_small_number(px + 16, 100, move_count, RGB(31, 31, 31));
  draw_text(px, 116, "L/R FLOOR", RGB(20, 24, 20));
  draw_text(px, 124, "START RESET", RGB(20, 24, 20));
  draw_text(4, 142, message, RGB(31, 31, 28));
}

int main(void) {
  REG_DISPCNT = MODE3 | BG2_ENABLE;
  reset_game(0);
  previous_keys = 0;
  render();

  while (1) {
    wait_vblank();
    u16 keys = (u16)(~REG_KEYINPUT & 0x03ff);
    u16 pressed = (u16)(keys & ~previous_keys);
    previous_keys = keys;

    if (pressed & KEY_L) {
      int next = player.floor - 1;
      if (next < 0) next = LEVEL_COUNT - 1;
      reset_game(next);
      set_message("TEST FLOOR");
      render();
    } else if (pressed & KEY_R) {
      int next = player.floor + 1;
      if (next >= LEVEL_COUNT) next = 0;
      reset_game(next);
      set_message("TEST FLOOR");
      render();
    } else if (pressed & KEY_START) {
      int floor = player.floor;
      reset_game(floor);
      set_message("RESET FLOOR");
      render();
    } else if (pressed & KEY_SELECT) {
      reset_game(0);
      set_message("RESET RUN");
      render();
    } else if (pressed & KEY_UP) {
      attempt_move(0, -1);
      render();
    } else if (pressed & KEY_DOWN) {
      attempt_move(0, 1);
      render();
    } else if (pressed & KEY_LEFT) {
      attempt_move(-1, 0);
      render();
    } else if (pressed & KEY_RIGHT) {
      attempt_move(1, 0);
      render();
    } else if (pressed & KEY_A) {
      set_message("A UNUSED");
      render();
    } else if (pressed & KEY_B) {
      set_message("B UNUSED");
      render();
    }
  }
}
