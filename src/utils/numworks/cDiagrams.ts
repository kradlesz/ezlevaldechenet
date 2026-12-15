export function getCDiagramsSource(): string {
  return `
static void draw_liaison_symbol(int id, int16_t bx, int16_t by, int16_t bw, int16_t bh) {
  fill_rect(bx, by, bw, bh, C_WHITE);
  fill_rect(bx, by, bw, 1, C_BORDER);
  fill_rect(bx, (int16_t)(by + bh - 1), bw, 1, C_BORDER);
  fill_rect(bx, by, 1, bh, C_BORDER);
  fill_rect((int16_t)(bx + bw - 1), by, 1, bh, C_BORDER);

  int16_t cx = (int16_t)(bx + bw / 2);
  int16_t cy = (int16_t)(by + bh / 2);

  switch (id) {
    case 0:
      fill_rect((int16_t)(bx + 12), (int16_t)(cy + 16), (int16_t)(bw - 30), 3, C_BLUE);
      for (int i = 0; i < 8; i++) fill_rect((int16_t)(cx - 10 + i * 2), (int16_t)(cy + 16 - i * 2), (int16_t)(14 - i * 2), 2, C_BLUE);
      draw_line((int16_t)(cx + 3), cy, (int16_t)(cx + 28), (int16_t)(cy - 22), 2, C_RED);
      break;
    case 1:
      fill_rect((int16_t)(cx - 22), (int16_t)(cy - 10), 44, 2, C_BLUE);
      fill_rect((int16_t)(cx - 22), (int16_t)(cy + 8), 44, 2, C_BLUE);
      fill_rect((int16_t)(cx - 22), (int16_t)(cy - 10), 2, 20, C_BLUE);
      fill_rect((int16_t)(cx + 20), (int16_t)(cy - 10), 2, 20, C_BLUE);
      draw_line(cx, (int16_t)(cy - 10), (int16_t)(cx + 10), (int16_t)(cy - 22), 2, C_BLUE);
      fill_rect((int16_t)(cx - 38), (int16_t)(cy - 1), 76, 2, C_RED);
      fill_rect((int16_t)(cx - 28), (int16_t)(cy - 16), 2, 32, C_RED);
      fill_rect((int16_t)(cx + 26), (int16_t)(cy - 16), 2, 32, C_RED);
      break;
    case 2:
      fill_rect((int16_t)(cx - 26), (int16_t)(cy - 9), 36, 2, C_BLUE);
      fill_rect((int16_t)(cx - 26), (int16_t)(cy + 7), 36, 2, C_BLUE);
      fill_rect((int16_t)(cx - 26), (int16_t)(cy - 9), 2, 18, C_BLUE);
      fill_rect((int16_t)(cx + 8), (int16_t)(cy - 9), 2, 18, C_BLUE);
      draw_line((int16_t)(cx - 8), (int16_t)(cy - 9), (int16_t)(cx + 2), (int16_t)(cy - 20), 2, C_BLUE);
      fill_rect((int16_t)(cx - 42), (int16_t)(cy - 1), 60, 2, C_RED);
      fill_rect((int16_t)(cx + 24), (int16_t)(cy - 9), 18, 2, C_BLUE);
      fill_rect((int16_t)(cx + 24), (int16_t)(cy + 7), 18, 2, C_BLUE);
      fill_rect((int16_t)(cx + 24), (int16_t)(cy - 9), 2, 18, C_BLUE);
      fill_rect((int16_t)(cx + 40), (int16_t)(cy - 9), 2, 18, C_BLUE);
      draw_line((int16_t)(cx + 26), (int16_t)(cy - 7), (int16_t)(cx + 38), (int16_t)(cy + 5), 2, C_RED);
      draw_line((int16_t)(cx + 38), (int16_t)(cy - 7), (int16_t)(cx + 26), (int16_t)(cy + 5), 2, C_RED);
      break;
    case 3:
      fill_rect((int16_t)(cx - 24), (int16_t)(cy - 11), 48, 2, C_BLUE);
      fill_rect((int16_t)(cx - 24), (int16_t)(cy + 9), 48, 2, C_BLUE);
      draw_line(cx, (int16_t)(cy - 11), (int16_t)(cx + 10), (int16_t)(cy - 22), 2, C_BLUE);
      draw_line((int16_t)(cx - 20), (int16_t)(cy - 9), (int16_t)(cx - 12), (int16_t)(cy + 8), 2, C_BLUE);
      draw_line((int16_t)(cx - 12), (int16_t)(cy + 8), (int16_t)(cx - 4), (int16_t)(cy - 9), 2, C_BLUE);
      draw_line((int16_t)(cx - 4), (int16_t)(cy - 9), (int16_t)(cx + 4), (int16_t)(cy + 8), 2, C_BLUE);
      draw_line((int16_t)(cx + 4), (int16_t)(cy + 8), (int16_t)(cx + 12), (int16_t)(cy - 9), 2, C_BLUE);
      draw_line((int16_t)(cx + 12), (int16_t)(cy - 9), (int16_t)(cx + 20), (int16_t)(cy + 8), 2, C_BLUE);
      fill_rect((int16_t)(cx - 38), (int16_t)(cy - 1), 76, 2, C_RED);
      break;
    case 4:
      fill_rect((int16_t)(cx - 22), (int16_t)(cy - 10), 44, 2, C_BLUE);
      fill_rect((int16_t)(cx - 22), (int16_t)(cy + 8), 44, 2, C_BLUE);
      fill_rect((int16_t)(cx - 22), (int16_t)(cy - 10), 2, 20, C_BLUE);
      fill_rect((int16_t)(cx + 20), (int16_t)(cy - 10), 2, 20, C_BLUE);
      draw_line(cx, (int16_t)(cy - 10), (int16_t)(cx + 10), (int16_t)(cy - 22), 2, C_BLUE);
      fill_rect((int16_t)(cx - 40), (int16_t)(cy - 1), 80, 2, C_RED);
      break;
    case 5:
      draw_circle_outline(cx, cy, 15, 2, C_BLUE);
      fill_rect((int16_t)(cx + 6), (int16_t)(cy - 10), 12, 20, C_WHITE);
      draw_circle_outline(cx, cy, 9, 2, C_RED);
      fill_rect((int16_t)(cx + 9), (int16_t)(cy - 1), 24, 2, C_RED);
      fill_rect((int16_t)(cx - 34), (int16_t)(cy - 1), 19, 2, C_BLUE);
      fill_rect((int16_t)(cx - 1), (int16_t)(cy - 22), 3, 14, C_RED);
      break;
    case 6:
      fill_rect((int16_t)(cx - 30), (int16_t)(cy - 5), 60, 3, C_RED);
      draw_line(cx, (int16_t)(cy - 5), (int16_t)(cx + 18), (int16_t)(cy - 22), 2, C_RED);
      fill_rect((int16_t)(cx - 30), (int16_t)(cy + 3), 60, 3, C_BLUE);
      draw_line(cx, (int16_t)(cy + 5), (int16_t)(cx - 18), (int16_t)(cy + 22), 2, C_BLUE);
      break;
    case 7:
      draw_circle_outline(cx, cy, 15, 2, C_BLUE);
      fill_rect((int16_t)(cx + 6), (int16_t)(cy - 10), 12, 20, C_WHITE);
      draw_circle_outline(cx, cy, 9, 2, C_RED);
      fill_rect((int16_t)(cx + 9), (int16_t)(cy - 1), 24, 2, C_RED);
      fill_rect((int16_t)(cx - 34), (int16_t)(cy - 1), 19, 2, C_BLUE);
      break;
    case 8:
      fill_rect((int16_t)(cx - 24), (int16_t)(cy - 12), 48, 2, C_RED);
      draw_line((int16_t)(cx - 24), (int16_t)(cy - 12), (int16_t)(cx - 8), (int16_t)(cy + 8), 2, C_RED);
      draw_line((int16_t)(cx + 24), (int16_t)(cy - 12), (int16_t)(cx + 8), (int16_t)(cy + 8), 2, C_RED);
      fill_rect((int16_t)(cx - 8), (int16_t)(cy + 8), 16, 2, C_RED);
      fill_rect((int16_t)(cx - 1), (int16_t)(cy - 26), 2, 14, C_RED);
      fill_rect((int16_t)(cx - 32), (int16_t)(cy + 11), 64, 3, C_BLUE);
      fill_rect((int16_t)(cx - 1), (int16_t)(cy + 14), 2, 14, C_BLUE);
      break;
    case 9:
      draw_circle_outline(cx, (int16_t)(cy - 2), 15, 2, C_BLUE);
      fill_rect((int16_t)(cx - 18), (int16_t)(cy - 19), 36, 17, C_WHITE);
      draw_circle_outline(cx, (int16_t)(cy - 2), 9, 2, C_RED);
      fill_rect((int16_t)(cx - 1), (int16_t)(cy - 26), 2, 15, C_RED);
      fill_rect((int16_t)(cx - 1), (int16_t)(cy + 13), 2, 14, C_BLUE);
      break;
    default:
      fill_rect((int16_t)(cx - 32), (int16_t)(cy + 10), 64, 3, C_BLUE);
      fill_rect((int16_t)(cx - 1), (int16_t)(cy + 13), 2, 14, C_BLUE);
      draw_circle_outline(cx, cy, 9, 2, C_RED);
      draw_line((int16_t)(cx + 6), (int16_t)(cy - 6), (int16_t)(cx + 22), (int16_t)(cy - 22), 2, C_RED);
      break;
  }
}

static void draw_bame_photo7(int16_t bx, int16_t by) {
  fill_rect(bx, by, 304, 64, C_BG);
  fill_rect((int16_t)(bx + 16), (int16_t)(by + 27), 268, 14, C_BORDER);
  fill_rect((int16_t)(bx + 18), (int16_t)(by + 29), 264, 10, C_BG);
  fill_rect((int16_t)(bx + 20), (int16_t)(by + 30), 260, 8, C_TEAL);
  draw_str("2", (int16_t)(bx + 286), (int16_t)(by + 28), false, C_TEAL, C_BG);
  draw_line((int16_t)(bx + 42), (int16_t)(by + 38), (int16_t)(bx + 34), (int16_t)(by + 50), 2, C_PURPLE);
  draw_line((int16_t)(bx + 42), (int16_t)(by + 38), (int16_t)(bx + 50), (int16_t)(by + 50), 2, C_PURPLE);
  fill_rect((int16_t)(bx + 32), (int16_t)(by + 50), 20, 2, C_PURPLE);
  draw_str("0", (int16_t)(bx + 20), (int16_t)(by + 44), false, C_PURPLE, C_BG);

  draw_line((int16_t)(bx + 260), (int16_t)(by + 38), (int16_t)(bx + 252), (int16_t)(by + 50), 2, C_PURPLE);
  draw_line((int16_t)(bx + 260), (int16_t)(by + 38), (int16_t)(bx + 268), (int16_t)(by + 50), 2, C_PURPLE);
  fill_rect((int16_t)(bx + 250), (int16_t)(by + 50), 20, 2, C_PURPLE);
  draw_str("1", (int16_t)(bx + 274), (int16_t)(by + 44), false, C_PURPLE, C_BG);

  fill_rect((int16_t)(bx + 41), (int16_t)(by + 6), 2, 24, C_BLUE);
  draw_str("A(0->2)", (int16_t)(bx + 47), (int16_t)(by + 5), false, C_BLUE, C_BG);
  fill_rect((int16_t)(bx + 259), (int16_t)(by + 6), 2, 24, C_RED);
  draw_str("B(1->2)", (int16_t)(bx + 200), (int16_t)(by + 5), false, C_RED, C_BG);
  fill_rect((int16_t)(bx + 108), (int16_t)(by + 38), 2, 20, C_BLACK);
  draw_str("G(Terre->2)", (int16_t)(bx + 114), (int16_t)(by + 43), false, C_BLACK, C_BG);
}

static void draw_verin_schema(int16_t bx, int16_t by) {
  fill_rect(bx, by, 304, 62, C_BG);
  fill_rect((int16_t)(bx + 22), (int16_t)(by + 12), 146, 38, C_WHITE);
  fill_rect((int16_t)(bx + 22), (int16_t)(by + 12), 146, 2, C_BLUE);
  fill_rect((int16_t)(bx + 22), (int16_t)(by + 48), 146, 2, C_BLUE);
  fill_rect((int16_t)(bx + 22), (int16_t)(by + 12), 2, 38, C_BLUE);
  fill_rect((int16_t)(bx + 24), (int16_t)(by + 14), 52, 34, C_SEL);
  draw_str("p", (int16_t)(bx + 46), (int16_t)(by + 24), false, C_DARK, C_SEL);
  fill_rect((int16_t)(bx + 76), (int16_t)(by + 14), 14, 34, C_RED);
  fill_rect((int16_t)(bx + 90), (int16_t)(by + 25), 144, 12, C_RED);
  draw_line((int16_t)(bx + 96), (int16_t)(by + 31), (int16_t)(bx + 206), (int16_t)(by + 31), 2, C_TEAL);
  draw_str("F+=p.S ->", (int16_t)(bx + 174), (int16_t)(by + 12), false, C_TEAL, C_BG);
  draw_str("<- F_ch", (int16_t)(bx + 238), (int16_t)(by + 38), false, C_BLACK, C_BG);
}

static void draw_potence_bame(int16_t bx, int16_t by) {
  fill_rect(bx, by, 304, 68, C_BG);
  fill_rect((int16_t)(bx + 16), (int16_t)(by + 5), 10, 58, C_PURPLE);
  draw_str("0", (int16_t)(bx + 5), (int16_t)(by + 8), false, C_PURPLE, C_BG);
  fill_rect((int16_t)(bx + 24), (int16_t)(by + 25), 184, 14, C_BORDER);
  fill_rect((int16_t)(bx + 26), (int16_t)(by + 27), 180, 10, C_BG);
  fill_rect((int16_t)(bx + 26), (int16_t)(by + 29), 178, 6, C_TEAL);
  draw_str("2", (int16_t)(bx + 195), (int16_t)(by + 17), false, C_TEAL, C_BG);
  draw_line((int16_t)(bx + 26), (int16_t)(by + 8), (int16_t)(bx + 115), (int16_t)(by + 29), 3, C_RED);
  draw_line((int16_t)(bx + 115), (int16_t)(by + 29), (int16_t)(bx + 204), (int16_t)(by + 50), 1, C_RED);
  draw_str("Fv=4000N", (int16_t)(bx + 76), (int16_t)(by + 5), false, C_RED, C_BG);
  draw_line((int16_t)(bx + 204), (int16_t)(by + 35), (int16_t)(bx + 204), (int16_t)(by + 60), 2, C_BLACK);
  draw_str("P=1kN", (int16_t)(bx + 209), (int16_t)(by + 35), false, C_BLACK, C_BG);
  fill_rect((int16_t)(bx + 202), (int16_t)(by + 48), 5, 5, C_AMBER);
  draw_str("I", (int16_t)(bx + 210), (int16_t)(by + 50), false, C_AMBER, C_BG);
  draw_line((int16_t)(bx + 28), (int16_t)(by + 32), (int16_t)(bx + 204), (int16_t)(by + 50), 1, C_BLUE);
  draw_line((int16_t)(bx + 28), (int16_t)(by + 32), (int16_t)(bx + 72), (int16_t)(by + 36), 2, C_BLUE);
  draw_str("A(AI)", (int16_t)(bx + 32), (int16_t)(by + 45), false, C_BLUE, C_BG);
  draw_line((int16_t)(bx + 286), (int16_t)(by + 30), (int16_t)(bx + 286), (int16_t)(by + 58), 2, C_BLACK);
  draw_line((int16_t)(bx + 286), (int16_t)(by + 58), (int16_t)(bx + 252), (int16_t)(by + 16), 2, C_RED);
  draw_line((int16_t)(bx + 252), (int16_t)(by + 16), (int16_t)(bx + 286), (int16_t)(by + 30), 2, C_BLUE);
  draw_str("P+Fv+A", (int16_t)(bx + 252), (int16_t)(by + 4), false, C_TEAL, C_BG);
}

static void draw_tp_r410a(int16_t bx, int16_t by) {
  fill_rect(bx, by, 304, 108, C_BG);
  draw_line((int16_t)(bx + 52), (int16_t)(by + 92), (int16_t)(bx + 150), (int16_t)(by + 18), 1, C_MUTED);
  draw_line((int16_t)(bx + 150), (int16_t)(by + 18), (int16_t)(bx + 248), (int16_t)(by + 92), 1, C_MUTED);
  fill_rect((int16_t)(bx + 92), (int16_t)(by + 30), 124, 3, C_RED);
  fill_rect((int16_t)(bx + 92), (int16_t)(by + 30), 3, 46, C_AMBER);
  fill_rect((int16_t)(bx + 92), (int16_t)(by + 74), 140, 3, C_BLUE);
  draw_line((int16_t)(bx + 232), (int16_t)(by + 74), (int16_t)(bx + 216), (int16_t)(by + 30), 3, C_BLACK);
  draw_str("3", (int16_t)(bx + 80), (int16_t)(by + 24), false, C_RED, C_BG);
  draw_str("2", (int16_t)(bx + 220), (int16_t)(by + 24), false, C_RED, C_BG);
  draw_str("4", (int16_t)(bx + 80), (int16_t)(by + 74), false, C_BLUE, C_BG);
  draw_str("1", (int16_t)(bx + 236), (int16_t)(by + 74), false, C_BLACK, C_BG);
  draw_str("2->3 Cond. HP", (int16_t)(bx + 106), (int16_t)(by + 12), false, C_RED, C_BG);
  draw_str("4->1 Evap. BP", (int16_t)(bx + 112), (int16_t)(by + 84), false, C_BLUE, C_BG);
  draw_str("H3=H4", (int16_t)(bx + 36), (int16_t)(by + 48), false, C_AMBER, C_BG);
  draw_str("Comp.", (int16_t)(bx + 234), (int16_t)(by + 48), false, C_BLACK, C_BG);
}

static void draw_tp_pid(int16_t bx, int16_t by) {
  fill_rect(bx, by, 304, 108, C_BG);
  fill_rect((int16_t)(bx + 22), (int16_t)(by + 12), 2, 82, C_MUTED);
  fill_rect((int16_t)(bx + 22), (int16_t)(by + 92), 266, 2, C_MUTED);
  for (int x = 24; x < 284; x += 6) fill_rect((int16_t)(bx + x), (int16_t)(by + 42), 3, 1, C_GREEN);
  draw_line((int16_t)(bx + 24), (int16_t)(by + 92), (int16_t)(bx + 70), (int16_t)(by + 42), 2, C_BLUE);
  draw_line((int16_t)(bx + 70), (int16_t)(by + 42), (int16_t)(bx + 94), (int16_t)(by + 18), 2, C_BLUE);
  draw_line((int16_t)(bx + 94), (int16_t)(by + 18), (int16_t)(bx + 132), (int16_t)(by + 52), 2, C_BLUE);
  draw_line((int16_t)(bx + 132), (int16_t)(by + 52), (int16_t)(bx + 170), (int16_t)(by + 39), 2, C_BLUE);
  draw_line((int16_t)(bx + 170), (int16_t)(by + 39), (int16_t)(bx + 280), (int16_t)(by + 42), 2, C_BLUE);
  fill_rect((int16_t)(bx + 93), (int16_t)(by + 18), 2, 24, C_RED);
  draw_str("A1%", (int16_t)(bx + 98), (int16_t)(by + 20), false, C_RED, C_BG);
  draw_str("Consigne", (int16_t)(bx + 220), (int16_t)(by + 26), false, C_GREEN, C_BG);
  draw_str("TM(90%)", (int16_t)(bx + 42), (int16_t)(by + 74), false, C_DARK, C_BG);
  draw_str("TPR +-5%", (int16_t)(bx + 160), (int16_t)(by + 58), false, C_DARK, C_BG);
}

static void draw_tp_km2(int16_t bx, int16_t by) {
  fill_rect(bx, by, 304, 108, C_BG);
  fill_rect((int16_t)(bx + 6), (int16_t)(by + 8), 142, 92, C_WHITE);
  draw_str("95-96(F1)->1-2(S0)", (int16_t)(bx + 12), (int16_t)(by + 16), false, C_BLUE, C_WHITE);
  draw_str("(S1+13-14)->21-22", (int16_t)(bx + 12), (int16_t)(by + 38), false, C_DARK, C_WHITE);
  draw_str("-> Bob. A1-A2 KM1", (int16_t)(bx + 12), (int16_t)(by + 60), false, C_RED, C_WHITE);
  draw_str("Dbl verr: meca+21-22", (int16_t)(bx + 12), (int16_t)(by + 80), false, C_AMBER, C_WHITE);
  fill_rect((int16_t)(bx + 156), (int16_t)(by + 8), 142, 92, C_WHITE);
  draw_str("Verin DE <-> 4/2,5/2", (int16_t)(bx + 162), (int16_t)(by + 16), false, C_TEAL, C_WHITE);
  draw_str("Verin SE <-> 3/2", (int16_t)(bx + 162), (int16_t)(by + 38), false, C_DARK, C_WHITE);
  draw_str("RDU sur ECHAPPEMENT", (int16_t)(bx + 162), (int16_t)(by + 60), false, C_RED, C_WHITE);
  draw_str("P=F/S | PT100 4-20mA", (int16_t)(bx + 162), (int16_t)(by + 80), false, C_BLUE, C_WHITE);
}

static void draw_quad_graph(double a, double b, double c, double x0) {
  int16_t gx = 8, gy = 44, gw = 304, gh = 132;
  fill_rect(gx, gy, gw, gh, C_BG);
  fill_rect(gx, gy, gw, 1, C_BORDER);
  fill_rect(gx, (int16_t)(gy + gh - 1), gw, 1, C_BORDER);

  double alpha = (fabs(a) > 1e-8) ? (-b / (2.0 * a)) : 0.0;
  double span = 8.0;
  double xmin = alpha - span * 0.5, xmax = alpha + span * 0.5;
  double ymin = 1e9, ymax = -1e9;
  for (int i = 0; i <= 60; i++) {
    double x = xmin + (xmax - xmin) * i / 60.0;
    double y = a * x * x + b * x + c;
    if (y < ymin) ymin = y;
    if (y > ymax) ymax = y;
  }
  if (0 < ymin) ymin = 0;
  if (0 > ymax) ymax = 0;
  double yr = ymax - ymin;
  if (yr < 2.0) yr = 2.0;
  ymin -= yr * 0.12;
  ymax += yr * 0.12;

  int16_t oy = (int16_t)(gy + gh - (int16_t)((0.0 - ymin) / (ymax - ymin) * (gh - 8)) - 4);
  if (oy >= gy + 2 && oy <= gy + gh - 2) fill_rect(gx + 2, oy, gw - 4, 1, C_MUTED);
  int16_t ox = (int16_t)(gx + (int16_t)((0.0 - xmin) / (xmax - xmin) * (gw - 8)) + 4);
  if (ox >= gx + 2 && ox <= gx + gw - 2) fill_rect(ox, gy + 2, 1, gh - 4, C_MUTED);

  int16_t px_prev = -1, py_prev = -1;
  for (int i = 0; i <= 120; i++) {
    double x = xmin + (xmax - xmin) * i / 120.0;
    double y = a * x * x + b * x + c;
    int16_t px = (int16_t)(gx + 4 + (int16_t)((x - xmin) / (xmax - xmin) * (gw - 8)));
    int16_t py = (int16_t)(gy + gh - 4 - (int16_t)((y - ymin) / (ymax - ymin) * (gh - 8)));
    if (py >= gy + 1 && py <= gy + gh - 2) {
      if (px_prev >= 0 && py_prev >= gy + 1 && py_prev <= gy + gh - 2) {
        draw_line(px_prev, py_prev, px, py, 2, C_INDIGO);
      }
    }
    px_prev = px; py_prev = py;
  }

  // Tangent line at x0
  double y0 = a * x0 * x0 + b * x0 + c;
  double fp = 2.0 * a * x0 + b;
  double tx1 = x0 - 1.5, ty1 = fp * (tx1 - x0) + y0;
  double tx2 = x0 + 1.5, ty2 = fp * (tx2 - x0) + y0;
  int16_t ptx1 = (int16_t)(gx + 4 + (int16_t)((tx1 - xmin) / (xmax - xmin) * (gw - 8)));
  int16_t pty1 = (int16_t)(gy + gh - 4 - (int16_t)((ty1 - ymin) / (ymax - ymin) * (gh - 8)));
  int16_t ptx2 = (int16_t)(gx + 4 + (int16_t)((tx2 - xmin) / (xmax - xmin) * (gw - 8)));
  int16_t pty2 = (int16_t)(gy + gh - 4 - (int16_t)((ty2 - ymin) / (ymax - ymin) * (gh - 8)));
  draw_line(ptx1, pty1, ptx2, pty2, 1, C_GREEN);

  // Vertex marker
  double beta = a * alpha * alpha + b * alpha + c;
  int16_t sx = (int16_t)(gx + 4 + (int16_t)((alpha - xmin) / (xmax - xmin) * (gw - 8)));
  int16_t sy = (int16_t)(gy + gh - 4 - (int16_t)((beta - ymin) / (ymax - ymin) * (gh - 8)));
  fill_rect((int16_t)(sx - 3), (int16_t)(sy - 3), 6, 6, C_BLUE);

  // Roots markers if Delta >= 0
  double disc = b * b - 4.0 * a * c;
  if (fabs(a) > 1e-8 && disc >= 0) {
    double r1 = (-b - sqrt(disc)) / (2.0 * a);
    double r2 = (-b + sqrt(disc)) / (2.0 * a);
    int16_t rx1 = (int16_t)(gx + 4 + (int16_t)((r1 - xmin) / (xmax - xmin) * (gw - 8)));
    int16_t rx2 = (int16_t)(gx + 4 + (int16_t)((r2 - xmin) / (xmax - xmin) * (gw - 8)));
    if (rx1 >= gx && rx1 <= gx + gw && oy >= gy && oy <= gy + gh) fill_rect((int16_t)(rx1 - 3), (int16_t)(oy - 3), 6, 6, C_RED);
    if (rx2 >= gx && rx2 <= gx + gw && oy >= gy && oy <= gy + gh) fill_rect((int16_t)(rx2 - 3), (int16_t)(oy - 3), 6, 6, C_RED);
  }
}

static void draw_argand(double re, double im) {
  int16_t gx = 8, gy = 44, gw = 148, gh = 132;
  fill_rect(gx, gy, gw, gh, C_BG);
  int16_t cx = (int16_t)(gx + gw / 2), cy = (int16_t)(gy + gh / 2);
  fill_rect(gx + 4, cy, gw - 8, 1, C_MUTED);
  fill_rect(cx, gy + 4, 1, gh - 8, C_MUTED);
  draw_str("Re", (int16_t)(gx + gw - 18), (int16_t)(cy + 3), false, C_MUTED, C_BG);
  draw_str("Im", (int16_t)(cx + 4), (int16_t)(gy + 4), false, C_MUTED, C_BG);

  double modz = sqrt(re * re + im * im);
  int16_t r_px = 46;
  draw_circle_outline(cx, cy, r_px, 1, C_BORDER);
  if (modz > 1e-9) {
    int16_t vx = (int16_t)(cx + (int16_t)(re / modz * r_px));
    int16_t vy = (int16_t)(cy - (int16_t)(im / modz * r_px));
    draw_line(vx, cy, vx, vy, 1, C_BLUE);
    draw_line(cx, vy, vx, vy, 1, C_BLUE);
    draw_line(cx, cy, vx, vy, 2, C_RED);
    fill_rect((int16_t)(vx - 3), (int16_t)(vy - 3), 6, 6, C_RED);
  }
}

static void draw_rc_curve(double E, double tau_ms) {
  int16_t gx = 8, gy = 44, gw = 304, gh = 122;
  fill_rect(gx, gy, gw, gh, C_BG);
  fill_rect((int16_t)(gx + 20), (int16_t)(gy + gh - 16), (int16_t)(gw - 32), 1, C_BLACK);
  fill_rect((int16_t)(gx + 20), (int16_t)(gy + 8), 1, (int16_t)(gh - 24), C_BLACK);
  // tau vertical marker (t = 1/5 of width)
  int16_t tx = (int16_t)(gx + 20 + (gw - 40) / 5);
  int16_t y63 = (int16_t)(gy + gh - 16 - (int16_t)(0.632 * (gh - 28)));
  for (int16_t x = gx + 20; x < tx; x += 4) fill_rect(x, y63, 2, 1, C_RED);
  for (int16_t y = y63; y < gy + gh - 16; y += 4) fill_rect(tx, y, 1, 2, C_RED);
  int16_t px0 = (int16_t)(gx + 20), py0 = (int16_t)(gy + gh - 16);
  for (int i = 1; i <= 80; i++) {
    double t_ratio = 5.0 * i / 80.0;
    double u = 1.0 - exp(-t_ratio);
    int16_t px1 = (int16_t)(gx + 20 + (int16_t)((gw - 40) * i / 80.0));
    int16_t py1 = (int16_t)(gy + gh - 16 - (int16_t)(u * (gh - 28)));
    draw_line(px0, py0, px1, py1, 2, C_BLUE);
    px0 = px1; py0 = py1;
  }
  draw_str("0.63E", (int16_t)(gx + 24), (int16_t)(y63 - 13), false, C_RED, C_BG);
  char tb[24];
  int p = str_append(tb, 0, sizeof(tb), "tau="); p = fmt_float(tb, p, sizeof(tb), tau_ms, 1); str_append(tb, p, sizeof(tb), "ms");
  draw_str(tb, (int16_t)(tx - 12), (int16_t)(gy + gh - 14), false, C_RED, C_BG);
  char eb[20];
  p = str_append(eb, 0, sizeof(eb), "E="); p = fmt_float(eb, p, sizeof(eb), E, 1); str_append(eb, p, sizeof(eb), "V");
  draw_str(eb, (int16_t)(gx + 24), (int16_t)(gy + 8), false, C_BLUE, C_BG);
  draw_str("5*tau (99%)", (int16_t)(gx + gw - 90), (int16_t)(gy + gh - 14), false, C_DARK, C_BG);
}

static void draw_fm_waves(int16_t bx, int16_t by) {
  fill_rect(bx, by, 304, 114, C_BG);
  draw_str("Modulant", (int16_t)(bx + 4), (int16_t)(by + 4), false, C_BLUE, C_BG);
  draw_str("Porteur", (int16_t)(bx + 4), (int16_t)(by + 40), false, C_DARK, C_BG);
  draw_str("Module FM", (int16_t)(bx + 4), (int16_t)(by + 76), false, C_RED, C_BG);
  int16_t sx = (int16_t)(bx + 76), w = 220;
  for (int i = 0; i < w - 1; i++) {
    double t1 = (double)i / w, t2 = (double)(i + 1) / w;
    int16_t y1m = (int16_t)(by + 16 - (int16_t)(10 * sin(2 * M_PI * 2 * t1)));
    int16_t y2m = (int16_t)(by + 16 - (int16_t)(10 * sin(2 * M_PI * 2 * t2)));
    draw_line((int16_t)(sx + i), y1m, (int16_t)(sx + i + 1), y2m, 1, C_BLUE);

    int16_t y1p = (int16_t)(by + 52 - (int16_t)(10 * sin(2 * M_PI * 10 * t1)));
    int16_t y2p = (int16_t)(by + 52 - (int16_t)(10 * sin(2 * M_PI * 10 * t2)));
    draw_line((int16_t)(sx + i), y1p, (int16_t)(sx + i + 1), y2p, 1, C_DARK);

    int16_t y1f = (int16_t)(by + 88 - (int16_t)(10 * cos(2 * M_PI * 10 * t1 + 3.2 * sin(2 * M_PI * 2 * t1))));
    int16_t y2f = (int16_t)(by + 88 - (int16_t)(10 * cos(2 * M_PI * 10 * t2 + 3.2 * sin(2 * M_PI * 2 * t2))));
    draw_line((int16_t)(sx + i), y1f, (int16_t)(sx + i + 1), y2f, 1, C_RED);
  }
}

static void draw_can_stair(int16_t bx, int16_t by) {
  fill_rect(bx, by, 304, 110, C_BG);
  draw_str("Signal analogique vs Escalier CAN", (int16_t)(bx + 8), (int16_t)(by + 4), false, C_DARK, C_BG);
  int16_t ox = (int16_t)(bx + 14), oy = (int16_t)(by + 96), w = 276, h = 68;
  fill_rect(ox, oy, w, 1, C_BLACK);
  fill_rect(ox, (int16_t)(by + 24), 1, 72, C_BLACK);
  for (int i = 0; i < 16; i++) {
    double t = (double)i / 16.0;
    double val = 0.5 - 0.45 * cos(M_PI * 1.5 * t);
    int q_lvl = (int)(val * 8.0 + 0.5);
    int16_t x1 = (int16_t)(ox + i * (w / 16));
    int16_t x2 = (int16_t)(ox + (i + 1) * (w / 16));
    int16_t yq = (int16_t)(oy - q_lvl * (h / 8));
    fill_rect(x1, yq, (int16_t)(x2 - x1), 2, C_RED);
    if (i > 0) {
      double pt = (double)(i - 1) / 16.0;
      double pval = 0.5 - 0.45 * cos(M_PI * 1.5 * pt);
      int pq = (int)(pval * 8.0 + 0.5);
      int16_t pyq = (int16_t)(oy - pq * (h / 8));
      draw_line(x1, pyq, x1, yq, 1, C_RED);
    }
    int16_t ya = (int16_t)(oy - (int16_t)(val * h));
    double nt = (double)(i + 1) / 16.0;
    int16_t ya2 = (int16_t)(oy - (int16_t)((0.5 - 0.45 * cos(M_PI * 1.5 * nt)) * h));
    draw_line(x1, ya, x2, ya2, 1, C_BLUE);
  }
}

static void draw_therm_profile(int16_t bx, int16_t by) {
  fill_rect(bx, by, 304, 66, C_BG);
  fill_rect((int16_t)(bx + 60), (int16_t)(by + 8), 44, 50, C_BORDER);
  fill_rect((int16_t)(bx + 104), (int16_t)(by + 8), 88, 50, C_SEL);
  fill_rect((int16_t)(bx + 192), (int16_t)(by + 8), 38, 50, C_BORDER);
  draw_str("Ti", (int16_t)(bx + 14), (int16_t)(by + 12), false, C_RED, C_BG);
  draw_str("Isolant", (int16_t)(bx + 122), (int16_t)(by + 44), false, C_DARK, C_SEL);
  draw_str("Te", (int16_t)(bx + 250), (int16_t)(by + 42), false, C_BLUE, C_BG);
  draw_line((int16_t)(bx + 28), (int16_t)(by + 16), (int16_t)(bx + 104), (int16_t)(by + 20), 2, C_RED);
  draw_line((int16_t)(bx + 104), (int16_t)(by + 20), (int16_t)(bx + 192), (int16_t)(by + 46), 2, C_RED);
  draw_line((int16_t)(bx + 192), (int16_t)(by + 46), (int16_t)(bx + 246), (int16_t)(by + 48), 2, C_BLUE);
}

static void draw_incline_frot(int16_t bx, int16_t by) {
  fill_rect(bx, by, 304, 60, C_BG);
  draw_line((int16_t)(bx + 28), (int16_t)(by + 50), (int16_t)(bx + 268), (int16_t)(by + 50), 2, C_DARK);
  draw_line((int16_t)(bx + 28), (int16_t)(by + 50), (int16_t)(bx + 220), (int16_t)(by + 12), 2, C_DARK);
  fill_rect((int16_t)(bx + 120), (int16_t)(by + 18), 28, 16, C_TEAL);
  draw_line((int16_t)(bx + 134), (int16_t)(by + 26), (int16_t)(bx + 134), (int16_t)(by + 52), 2, C_BLACK);
  draw_line((int16_t)(bx + 134), (int16_t)(by + 26), (int16_t)(bx + 158), (int16_t)(by + 20), 2, C_RED);
  draw_str("P", (int16_t)(bx + 138), (int16_t)(by + 36), false, C_BLACK, C_BG);
  draw_str("T<=mu.N", (int16_t)(bx + 164), (int16_t)(by + 10), false, C_RED, C_BG);
  draw_str("phi0=atan(mu)", (int16_t)(bx + 14), (int16_t)(by + 8), false, C_BLUE, C_BG);
}

static void draw_launcher_bg_rect(int16_t rx, int16_t ry, int16_t rw, int16_t rh) {
  fill_rect(rx, ry, rw, rh, C_LAUNCH_BG);
  int16_t x_end = (int16_t)(rx + rw);
  int16_t y_end = (int16_t)(ry + rh);
  for (int16_t y = ry; y < y_end; y += 4) {
    for (int16_t x = rx; x < x_end; x += 4) {
      if (((x + y) & 15) == 0) {
        fill_rect(x, y, 2, 2, C_LAUNCH_STR);
      }
    }
  }
}

static void draw_tile_box(int16_t x, int16_t y, bool selected) {
  int16_t w = 58;
  eadk_color_t bc = selected ? C_GOLD : C_WHITE;
  fill_rect((int16_t)(x + 4), (int16_t)(y + 2), (int16_t)(w - 8), (int16_t)(w - 4), C_TILE_BG);
  fill_rect((int16_t)(x + 2), (int16_t)(y + 4), (int16_t)(w - 4), (int16_t)(w - 8), C_TILE_BG);
  // Rounded outer border (2px)
  fill_rect((int16_t)(x + 5), y, (int16_t)(w - 10), 2, bc);
  fill_rect((int16_t)(x + 5), (int16_t)(y + w - 2), (int16_t)(w - 10), 2, bc);
  fill_rect(x, (int16_t)(y + 5), 2, (int16_t)(w - 10), bc);
  fill_rect((int16_t)(x + w - 2), (int16_t)(y + 5), 2, (int16_t)(w - 10), bc);
  // Rounded corners
  fill_rect((int16_t)(x + 2), (int16_t)(y + 2), 3, 2, bc);
  fill_rect((int16_t)(x + 2), (int16_t)(y + 2), 2, 3, bc);
  fill_rect((int16_t)(x + w - 5), (int16_t)(y + 2), 3, 2, bc);
  fill_rect((int16_t)(x + w - 4), (int16_t)(y + 2), 2, 3, bc);
  fill_rect((int16_t)(x + 2), (int16_t)(y + w - 4), 3, 2, bc);
  fill_rect((int16_t)(x + 2), (int16_t)(y + w - 5), 2, 3, bc);
  fill_rect((int16_t)(x + w - 5), (int16_t)(y + w - 4), 3, 2, bc);
  fill_rect((int16_t)(x + w - 4), (int16_t)(y + w - 5), 2, 3, bc);
  if (selected) {
    // 3 signature golden sparkle ticks outside top-right corner
    draw_line((int16_t)(x + w - 1), (int16_t)(y - 5), (int16_t)(x + w + 1), (int16_t)(y - 2), 2, C_GOLD);
    draw_line((int16_t)(x + w + 2), (int16_t)(y - 3), (int16_t)(x + w + 5), (int16_t)(y - 5), 2, C_GOLD);
    draw_line((int16_t)(x + w + 2), (int16_t)(y + 1), (int16_t)(x + w + 5), (int16_t)(y + 1), 2, C_GOLD);
  }
}

static void draw_spec_icon(int16_t x, int16_t y, int spec_idx, eadk_color_t fg) {
  int16_t cx = (int16_t)(x + 29);
  if (spec_idx == 0) { // ITEC: Beam + supports + Force arrow
    fill_rect((int16_t)(x + 11), (int16_t)(y + 30), 36, 4, fg);
    draw_line((int16_t)(x + 15), (int16_t)(y + 34), (int16_t)(x + 11), (int16_t)(y + 43), 2, fg);
    draw_line((int16_t)(x + 15), (int16_t)(y + 34), (int16_t)(x + 19), (int16_t)(y + 43), 2, fg);
    draw_line((int16_t)(x + 43), (int16_t)(y + 34), (int16_t)(x + 39), (int16_t)(y + 43), 2, fg);
    draw_line((int16_t)(x + 43), (int16_t)(y + 34), (int16_t)(x + 47), (int16_t)(y + 43), 2, fg);
    draw_line(cx, (int16_t)(y + 12), cx, (int16_t)(y + 29), 2, C_GOLD);
    draw_line((int16_t)(cx - 4), (int16_t)(y + 24), cx, (int16_t)(y + 29), 2, C_GOLD);
    draw_line((int16_t)(cx + 4), (int16_t)(y + 24), cx, (int16_t)(y + 29), 2, C_GOLD);
  } else if (spec_idx == 1) { // SIN: Square wave + 0101
    fill_rect((int16_t)(x + 11), (int16_t)(y + 28), 8, 2, fg);
    fill_rect((int16_t)(x + 19), (int16_t)(y + 16), 2, 14, fg);
    fill_rect((int16_t)(x + 19), (int16_t)(y + 16), 10, 2, fg);
    fill_rect((int16_t)(x + 29), (int16_t)(y + 16), 2, 14, fg);
    fill_rect((int16_t)(x + 29), (int16_t)(y + 28), 10, 2, fg);
    fill_rect((int16_t)(x + 39), (int16_t)(y + 16), 2, 14, fg);
    fill_rect((int16_t)(x + 39), (int16_t)(y + 16), 8, 2, fg);
    draw_str("0101", (int16_t)(x + 15), (int16_t)(y + 36), false, C_GOLD, C_TILE_BG);
  } else if (spec_idx == 2) { // AC: Wall layers + thermal flux
    fill_rect((int16_t)(x + 12), (int16_t)(y + 14), 8, 30, C_MUTED);
    fill_rect((int16_t)(x + 21), (int16_t)(y + 14), 12, 30, fg);
    fill_rect((int16_t)(x + 34), (int16_t)(y + 14), 12, 30, C_MUTED);
    draw_line((int16_t)(x + 14), (int16_t)(y + 29), (int16_t)(x + 44), (int16_t)(y + 29), 2, C_GOLD);
    draw_line((int16_t)(x + 39), (int16_t)(y + 25), (int16_t)(x + 44), (int16_t)(y + 29), 2, C_GOLD);
    draw_line((int16_t)(x + 39), (int16_t)(y + 33), (int16_t)(x + 44), (int16_t)(y + 29), 2, C_GOLD);
  } else { // EE: Energy motor + battery bolt
    draw_circle_outline(cx, (int16_t)(y + 26), 12, 2, fg);
    draw_str("M", (int16_t)(cx - 4), (int16_t)(y + 18), false, C_GOLD, C_TILE_BG);
    fill_rect((int16_t)(x + 15), (int16_t)(y + 42), 28, 4, C_GOLD);
  }
}

static void draw_home_icon(int16_t x, int16_t y, int home_idx, eadk_color_t fg) {
  int16_t cx = (int16_t)(x + 29), cy = (int16_t)(y + 29);
  if (home_idx == 0) { // Maths: Parabola + axes
    fill_rect((int16_t)(x + 11), (int16_t)(cy + 12), 36, 1, C_MUTED);
    fill_rect(cx, (int16_t)(y + 11), 1, 34, C_MUTED);
    int16_t px0 = (int16_t)(x + 13), py0 = (int16_t)(y + 15);
    for (int i = 1; i <= 16; i++) {
      double u = (i - 8) / 8.0;
      int16_t px1 = (int16_t)(x + 13 + i * 2);
      int16_t py1 = (int16_t)(y + 39 - (int16_t)(24.0 * u * u));
      draw_line(px0, py0, px1, py1, 2, fg);
      px0 = px1; py0 = py1;
    }
  } else if (home_idx == 1) { // Physique-Chimie: RC curve
    fill_rect((int16_t)(x + 11), (int16_t)(y + 42), 36, 2, C_MUTED);
    fill_rect((int16_t)(x + 11), (int16_t)(y + 13), 2, 31, C_MUTED);
    int16_t px0 = (int16_t)(x + 13), py0 = (int16_t)(y + 41);
    for (int i = 1; i <= 16; i++) {
      double t = 4.0 * i / 16.0;
      int16_t px1 = (int16_t)(x + 13 + i * 2);
      int16_t py1 = (int16_t)(y + 41 - (int16_t)(24.0 * (1.0 - exp(-t))));
      draw_line(px0, py0, px1, py1, 2, fg);
      px0 = px1; py0 = py1;
    }
    fill_rect((int16_t)(x + 20), (int16_t)(y + 24), 4, 4, C_GOLD);
  } else if (home_idx == 2) { // Specialite: 4-quadrant STI2D mini-grid + gear/beam
    fill_rect((int16_t)(x + 13), (int16_t)(y + 13), 13, 13, fg);
    fill_rect((int16_t)(x + 32), (int16_t)(y + 13), 13, 13, C_GOLD);
    fill_rect((int16_t)(x + 13), (int16_t)(y + 32), 13, 13, C_GOLD);
    fill_rect((int16_t)(x + 32), (int16_t)(y + 32), 13, 13, fg);
  } else { // Solveur: "x = []"
    draw_str("x=", (int16_t)(x + 12), (int16_t)(y + 20), true, fg, C_TILE_BG);
    fill_rect((int16_t)(x + 35), (int16_t)(y + 22), 11, 12, fg);
  }
}

static void draw_mod_icon(int16_t x, int16_t y, int mod_idx, eadk_color_t fg) {
  int16_t cx = (int16_t)(x + 29), cy = (int16_t)(y + 29);
  if (mod_idx == 0) { // 2nd deg: parabola + roots
    draw_home_icon(x, y, 0, fg);
    fill_rect((int16_t)(x + 18), (int16_t)(cy + 10), 4, 4, C_GOLD);
    fill_rect((int16_t)(x + 36), (int16_t)(cy + 10), 4, 4, C_GOLD);
  } else if (mod_idx == 1) { // Complexes: Argand circle + vector
    fill_rect((int16_t)(x + 11), cy, 36, 1, C_MUTED);
    fill_rect(cx, (int16_t)(y + 11), 1, 36, C_MUTED);
    draw_circle_outline(cx, cy, 14, 1, fg);
    draw_line(cx, cy, (int16_t)(cx + 11), (int16_t)(cy - 10), 2, C_GOLD);
  } else if (mod_idx == 2) { // Derivees / Primitives: f'(x) + tangent
    draw_line((int16_t)(x + 12), (int16_t)(y + 42), (int16_t)(x + 44), (int16_t)(y + 14), 2, C_GOLD);
    draw_str("f'", (int16_t)(x + 14), (int16_t)(y + 14), true, fg, C_TILE_BG);
  } else if (mod_idx == 3) { // Suites: staircase bars
    for (int b = 0; b < 4; b++) {
      int16_t bh = (int16_t)(8 + b * 7);
      fill_rect((int16_t)(x + 12 + b * 9), (int16_t)(y + 44 - bh), 6, bh, (b == 3) ? C_GOLD : fg);
    }
  } else if (mod_idx == 4) { // Meca Ec: vector + block
    fill_rect((int16_t)(x + 12), (int16_t)(y + 38), 34, 2, C_MUTED);
    fill_rect((int16_t)(x + 14), (int16_t)(y + 24), 16, 14, fg);
    draw_line((int16_t)(x + 31), (int16_t)(y + 30), (int16_t)(x + 46), (int16_t)(y + 30), 2, C_GOLD);
    draw_line((int16_t)(x + 41), (int16_t)(y + 26), (int16_t)(x + 46), (int16_t)(y + 30), 2, C_GOLD);
  } else if (mod_idx == 5) { // Elec RC
    draw_home_icon(x, y, 1, fg);
  } else if (mod_idx == 6) { // Son / Chimie
    draw_str("pH", (int16_t)(x + 18), (int16_t)(y + 14), true, fg, C_TILE_BG);
    draw_str("dB", (int16_t)(x + 18), (int16_t)(y + 32), false, C_GOLD, C_TILE_BG);
  } else if (mod_idx == 7) { // BAME/PFS
    draw_spec_icon(x, y, 0, fg);
  } else if (mod_idx == 8) { // Potence + Verin
    fill_rect((int16_t)(x + 14), (int16_t)(y + 13), 4, 32, fg);
    fill_rect((int16_t)(x + 14), (int16_t)(y + 13), 30, 4, fg);
    draw_line((int16_t)(x + 18), (int16_t)(y + 34), (int16_t)(x + 36), (int16_t)(y + 17), 2, C_GOLD);
  } else if (mod_idx == 9) { // 11 Liaisons
    draw_circle_outline(cx, cy, 10, 2, fg);
    draw_line((int16_t)(x + 12), cy, (int16_t)(x + 46), cy, 2, C_GOLD);
  } else if (mod_idx == 10) { // RDM
    draw_line((int16_t)(x + 11), (int16_t)(y + 22), cx, (int16_t)(y + 34), 2, fg);
    draw_line(cx, (int16_t)(y + 34), (int16_t)(x + 47), (int16_t)(y + 22), 2, fg);
    draw_line(cx, (int16_t)(y + 12), cx, (int16_t)(y + 32), 2, C_GOLD);
  } else if (mod_idx == 11) { // Frottement & ACV
    draw_line((int16_t)(x + 11), (int16_t)(y + 42), (int16_t)(x + 46), (int16_t)(y + 42), 2, fg);
    draw_line((int16_t)(x + 11), (int16_t)(y + 42), (int16_t)(x + 44), (int16_t)(y + 22), 2, fg);
    fill_rect((int16_t)(x + 25), (int16_t)(y + 22), 10, 8, C_GOLD);
  } else if (mod_idx == 12) { // Ondes FM
    int16_t px0 = (int16_t)(x + 11), py0 = cy;
    for (int i = 1; i <= 18; i++) {
      int16_t px1 = (int16_t)(x + 11 + i * 2);
      int16_t py1 = (int16_t)(cy - (int16_t)(12.0 * sin(i * 0.9)));
      draw_line(px0, py0, px1, py1, 2, (i % 2) ? fg : C_GOLD);
      px0 = px1; py0 = py1;
    }
  } else if (mod_idx == 13) { // CAN Shannon
    for (int s = 0; s < 4; s++) {
      fill_rect((int16_t)(x + 12 + s * 8), (int16_t)(y + 38 - s * 7), 8, 2, fg);
      if (s < 3) fill_rect((int16_t)(x + 20 + s * 8), (int16_t)(y + 31 - s * 7), 2, 7, fg);
    }
  } else if (mod_idx == 14) { // IPv4 ET
    draw_str("IP&", (int16_t)(x + 15), (int16_t)(y + 13), true, fg, C_TILE_BG);
    draw_str("0101", (int16_t)(x + 15), (int16_t)(y + 35), false, C_GOLD, C_TILE_BG);
  } else if (mod_idx == 15) { // Paroi Rth
    draw_spec_icon(x, y, 2, fg);
  } else if (mod_idx == 16) { // Poutres / RE2020
    draw_str("RE", (int16_t)(x + 18), (int16_t)(y + 13), true, fg, C_TILE_BG);
    draw_str("2020", (int16_t)(x + 15), (int16_t)(y + 35), false, C_GOLD, C_TILE_BG);
  } else if (mod_idx == 17) { // MCC & Batt
    draw_spec_icon(x, y, 3, fg);
  } else if (mod_idx == 18) { // Thermo Q
    draw_str("Q=", (int16_t)(x + 12), (int16_t)(y + 16), true, fg, C_TILE_BG);
    draw_str("mc.dT", (int16_t)(x + 11), (int16_t)(y + 36), false, C_GOLD, C_TILE_BG);
  } else if (mod_idx == 19) { // TP Energie 08-14 bis
    draw_str("TP", (int16_t)(x + 12), (int16_t)(y + 12), true, fg, C_TILE_BG);
    draw_line((int16_t)(x + 36), (int16_t)(y + 12), (int16_t)(x + 26), (int16_t)(y + 28), 2, C_GOLD);
    draw_line((int16_t)(x + 26), (int16_t)(y + 28), (int16_t)(x + 36), (int16_t)(y + 28), 2, C_GOLD);
    draw_line((int16_t)(x + 36), (int16_t)(y + 28), (int16_t)(x + 26), (int16_t)(y + 44), 2, C_GOLD);
  } else if (mod_idx == 20) { // Solveur Univ
    draw_home_icon(x, y, 3, fg);
  } else if (mod_idx == 21) { // F-City
    fill_rect((int16_t)(x + 13), (int16_t)(y + 24), 32, 10, fg);
    draw_circle_outline((int16_t)(x + 20), (int16_t)(y + 37), 5, 2, C_GOLD);
    draw_circle_outline((int16_t)(x + 38), (int16_t)(y + 37), 5, 2, C_GOLD);
  } else if (mod_idx == 22) { // Cours DS
    fill_rect((int16_t)(x + 14), (int16_t)(y + 14), 30, 30, fg);
    fill_rect((int16_t)(x + 18), (int16_t)(y + 20), 22, 2, C_TILE_BG);
    fill_rect((int16_t)(x + 18), (int16_t)(y + 27), 22, 2, C_TILE_BG);
    fill_rect((int16_t)(x + 18), (int16_t)(y + 34), 14, 2, C_TILE_BG);
  } else { // Conversions SI
    draw_str("SI", (int16_t)(x + 18), (int16_t)(y + 14), true, fg, C_TILE_BG);
    draw_str("<->", (int16_t)(x + 18), (int16_t)(y + 35), false, C_GOLD, C_TILE_BG);
  }
}

static void get_launcher_tile_pos(int slot, int total, int16_t *out_x, int16_t *out_y) {
  if (total == 4) {
    int col = slot % 2, row = slot / 2;
    *out_x = (int16_t)(66 + col * 130);
    *out_y = (int16_t)(32 + row * 90);
  } else if (total <= 2) {
    *out_x = (int16_t)(66 + slot * 130);
    *out_y = 76;
  } else if (total == 3) {
    *out_x = (int16_t)(34 + slot * 97);
    *out_y = 76;
  } else {
    int col = slot % 3, row = slot / 3;
    *out_x = (int16_t)(34 + col * 97);
    *out_y = (int16_t)(32 + row * 90);
  }
}

// icon_kind: 0=Home, 1=Spec, 2=Module
static void draw_launcher_item(int slot, int total, const char *lbl, int icon_kind, int id_val, bool selected) {
  int16_t tx = 0, ty = 0;
  get_launcher_tile_pos(slot, total, &tx, &ty);
  draw_launcher_bg_rect((int16_t)(tx - 10), (int16_t)(ty - 7), 78, 86);
  draw_tile_box(tx, ty, selected);
  eadk_color_t fg = selected ? C_GOLD : C_WHITE;
  if (icon_kind == 0) draw_home_icon(tx, ty, id_val, fg);
  else if (icon_kind == 1) draw_spec_icon(tx, ty, id_val, fg);
  else draw_mod_icon(tx, ty, id_val, fg);
  int llen = (int)strlen(lbl);
  int16_t lx = (int16_t)(tx + 29 - (llen * 7) / 2);
  draw_str(lbl, lx, (int16_t)(ty + 62), false, selected ? C_GOLD : C_WHITE, C_LAUNCH_BG);
}
`;
}
