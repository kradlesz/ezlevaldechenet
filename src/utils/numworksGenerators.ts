export function generateCMainSource(): string {
  return `#include <eadk.h>
#include <math.h>
#include <stdbool.h>
#include <stdint.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

const char eadk_app_name[] __attribute__((section(".rodata.eadk_app_name"))) = "STI2D DS";
const uint32_t eadk_api_level __attribute__((section(".rodata.eadk_api_level"))) = 0;

#define C_WHITE   0xFFFF
#define C_BLACK   0x0000
#define C_DARK    0x10A2
#define C_MUTED   0x6B4D
#define C_BG      0xF79E
#define C_AMBER   0xFDB0
#define C_SEL     0xFEE0
#define C_BORDER  0xCE59
#define C_BLUE    0x1A75
#define C_RED     0xD800
#define C_GREEN   0x04A6
#define C_TEAL    0x04D3
#define C_PURPLE  0x615B

static uint64_t prev_keys = 0;

static bool key_just_pressed(uint64_t state, eadk_key_t key) {
  uint64_t mask = 1ULL << key;
  return (state & mask) && !(prev_keys & mask);
}

static void fill_rect(int16_t x, int16_t y, int16_t w, int16_t h, eadk_color_t c) {
  if (w <= 0 || h <= 0) return;
  eadk_display_push_rect_uniform((eadk_rect_t){x, y, w, h}, c);
}

static void draw_str(const char *txt, int16_t x, int16_t y, bool large, eadk_color_t fg, eadk_color_t bg) {
  eadk_display_draw_string(txt, (eadk_point_t){x, y}, large, fg, bg);
}

static int16_t draw_frac(int16_t x, int16_t y_mid, const char *num, const char *den, eadk_color_t fg, eadk_color_t bg) {
  int16_t nlen = (int16_t)strlen(num);
  int16_t dlen = (int16_t)strlen(den);
  int16_t maxc = (nlen > dlen) ? nlen : dlen;
  int16_t w = (int16_t)(maxc * 7 + 4);
  int16_t nx = (int16_t)(x + (w - nlen * 7) / 2);
  int16_t dx = (int16_t)(x + (w - dlen * 7) / 2);
  draw_str(num, nx, (int16_t)(y_mid - 14), false, fg, bg);
  fill_rect(x, y_mid, w, 1, fg);
  draw_str(den, dx, (int16_t)(y_mid + 2), false, fg, bg);
  return w;
}

static void draw_line(int16_t x0, int16_t y0, int16_t x1, int16_t y1, int16_t thick, eadk_color_t c) {
  int16_t dx = (x1 > x0) ? (x1 - x0) : (x0 - x1);
  int16_t sx = (x0 < x1) ? 1 : -1;
  int16_t dy = (y1 > y0) ? -(y1 - y0) : -(y0 - y1);
  int16_t sy = (y0 < y1) ? 1 : -1;
  int16_t err = dx + dy;
  while (1) {
    fill_rect(x0, y0, thick, thick, c);
    if (x0 == x1 && y0 == y1) break;
    int16_t e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

static void draw_circle_outline(int16_t cx, int16_t cy, int16_t r, int16_t thick, eadk_color_t c) {
  int16_t x = r, y = 0, err = 1 - x;
  while (x >= y) {
    fill_rect(cx + x, cy + y, thick, thick, c);
    fill_rect(cx + y, cy + x, thick, thick, c);
    fill_rect(cx - y, cy + x, thick, thick, c);
    fill_rect(cx - x, cy + y, thick, thick, c);
    fill_rect(cx - x, cy - y, thick, thick, c);
    fill_rect(cx - y, cy - x, thick, thick, c);
    fill_rect(cx + y, cy - x, thick, thick, c);
    fill_rect(cx + x, cy - y, thick, thick, c);
    y++;
    if (err < 0) err += 2 * y + 1;
    else { x--; err += 2 * (y - x + 1); }
  }
}

static void draw_header(const char *title, const char *right_hint) {
  fill_rect(0, 0, 320, 20, C_AMBER);
  draw_str(title, 6, 3, false, C_BLACK, C_AMBER);
  draw_str(right_hint, 236, 3, false, C_DARK, C_AMBER);
}

// Zero-heap string & number formatting helpers
static int str_append(char *dst, int pos, int max_len, const char *src) {
  while (*src && pos < max_len - 1) {
    dst[pos++] = *src++;
  }
  dst[pos] = '\\0';
  return pos;
}

static int fmt_int(char *dst, int pos, int max_len, int32_t v) {
  char tmp[16];
  int t = 0;
  if (v < 0) {
    if (pos < max_len - 1) dst[pos++] = '-';
    v = -v;
  }
  if (v == 0) {
    if (pos < max_len - 1) dst[pos++] = '0';
  } else {
    while (v > 0 && t < 15) {
      tmp[t++] = (char)('0' + (v % 10));
      v /= 10;
    }
    while (t > 0 && pos < max_len - 1) {
      dst[pos++] = tmp[--t];
    }
  }
  dst[pos] = '\\0';
  return pos;
}

static int fmt_float(char *dst, int pos, int max_len, double val, int decimals) {
  if (val < 0.0) {
    if (pos < max_len - 1) dst[pos++] = '-';
    val = -val;
  }
  double scale = 1.0;
  for (int i = 0; i < decimals; i++) scale *= 10.0;
  int64_t rounded = (int64_t)(val * scale + 0.5);
  int64_t ipart = rounded / (int64_t)scale;
  int64_t fpart = rounded % (int64_t)scale;

  pos = fmt_int(dst, pos, max_len, (int32_t)ipart);
  if (decimals > 0 && pos < max_len - 1) {
    dst[pos++] = '.';
    char fbuf[8];
    for (int i = decimals - 1; i >= 0; i--) {
      fbuf[i] = (char)('0' + (fpart % 10));
      fpart /= 10;
    }
    int last_nz = decimals - 1;
    while (last_nz > 0 && fbuf[last_nz] == '0') last_nz--;
    if (last_nz == 0 && fbuf[0] == '0') {
      pos--;
    } else {
      for (int i = 0; i <= last_nz && pos < max_len - 1; i++) {
        dst[pos++] = fbuf[i];
      }
    }
  }
  dst[pos] = '\\0';
  return pos;
}

static double parse_float(const char *s) {
  double sign = 1.0;
  if (*s == '-') { sign = -1.0; s++; }
  else if (*s == '+') { s++; }
  double res = 0.0;
  while (*s >= '0' && *s <= '9') {
    res = res * 10.0 + (*s - '0');
    s++;
  }
  if (*s == '.') {
    s++;
    double frac = 0.1;
    while (*s >= '0' && *s <= '9') {
      res += (*s - '0') * frac;
      frac *= 0.1;
      s++;
    }
  }
  return sign * res;
}

// Hierarchical STI2D Menu Tree: 5 Categories -> 18 Sub-modules
// Module IDs:
// ITEC (0..4): 0=BAME/PFS, 1=Liaisons F6, 2=RDM, 3=Frottement, 4=ACV
// Info (5..7): 5=Chaine Info/FM, 6=CAN/Shannon, 7=IPv4/Bus/PWM
// Archi (8..10): 8=Poutres/Mat, 9=Thermique Rth, 10=Acoust/Lux/RE2020
// Energie (11..13): 11=Chaine En/MCC, 12=Batterie/PV/AC, 13=Thermo Q=mcdT
// Tronc Commun (14..17): 14=TD F-City, 15=SysML/Fonct, 16=Definitions, 17=Conversions SI

typedef struct {
  const char *name;
  const char *tag;
  uint8_t first_mod;
  uint8_t count;
} CatDef;

static const CatDef CATS[5] = {
  {"1. ITEC (Meca, RDM & ACV)", "ITEC", 0, 5},
  {"2. Informatique (SIN, CAN, FM)", "SIN", 5, 3},
  {"3. Architecture (AC & Therm.)", "AC", 8, 3},
  {"4. Energie (EE, MCC & Batt.)", "EE", 11, 3},
  {"5. Tronc Commun (1ere & Tle)", "1/T", 14, 4}
};

static const char *MOD_LABELS[18] = {
  "1.1 BAME & PFS (Photo 7+Calc)",
  "1.2 11 Liaisons F6 & MacPh.",
  "1.3 RDM Flexion & Traction",
  "1.4 Frottement Coulomb (F25)",
  "1.5 ACV (10 Unites) & C2C",
  "2.1 Chaine Info & Ondes FM",
  "2.2 Codage, CAN & Shannon",
  "2.3 IPv4, Bus I2C/SPI & PWM",
  "3.1 Poutres & Materiaux",
  "3.2 Thermique Rth, U & Flux",
  "3.3 Acoustique, Lux & RE2020",
  "4.1 Chaine En. & Moteur MCC",
  "4.2 Batteries DoD, PV & AC",
  "4.3 Thermodynamique Q=mc.dT",
  "5.1 TD Voiture F-City (TP)",
  "5.2 SysML & Analyse Fonct.",
  "5.3 Definitions du cours",
  "5.4 Conversions & Unites SI"
};

static const char *BAME_LINES[5] = {
  "1. Isoler le solide (frontiere)",
  "2. Actions distance: P = m.g (N)",
  "3. Actions contact (liaisons/PAM)",
  "4. Tab BAME: Pt / Dir / Sens / N",
  "5. PFS: Sum F=0 et Sum M_A=0"
};

typedef struct {
  const char *name;
  const char *axis;
  uint8_t ddl;
  uint8_t dof_mask;
  const char *r[3];
  const char *m[3];
  const char *plan2d;
} LiaisonInfo;

static const LiaisonInfo LIAISONS[11] = {
  {"Encastrement", "Aucun (0 DDL)", 0, 0x00, {"X","Y","Z"}, {"L","M","N"}, "2D: {X, Y | N} (3 inc.)"},
  {"Pivot axe x", "Axe (A, x)", 1, 0x08, {"X","Y","Z"}, {"0","M","N"}, "2D: {X, Y | 0} (2 inc.)"},
  {"Glissiere dir x", "Direction x", 1, 0x01, {"0","Y","Z"}, {"L","M","N"}, "2D: {0, Y | N} (2 inc.)"},
  {"Helicoidale", "Axe (A, x) lie", 1, 0x09, {"X","Y","Z"}, {"L*","M","N"}, "L* = +-p/(2pi).X"},
  {"Pivot glissant", "Axe (A, x)", 2, 0x09, {"0","Y","Z"}, {"0","M","N"}, "2D: {0, Y | 0} (1 inc.)"},
  {"Spherique a doigt", "Centre A, bloq z", 2, 0x18, {"X","Y","Z"}, {"0","0","N"}, "2D: {X, Y | N}"},
  {"Appui plan", "Normale (A, x)", 3, 0x0E, {"X","0","0"}, {"0","M","N"}, "2D: {0, Y | N} (2 inc.)"},
  {"Spherique rotule", "Centre A", 3, 0x38, {"X","Y","Z"}, {"0","0","0"}, "2D: {X, Y | 0} (2 inc.)"},
  {"Lin. rectiligne", "Droite (A,y), norm x", 4, 0x1E, {"X","0","0"}, {"0","0","N"}, "2D: {0, Y | 0} (1 inc.)"},
  {"Lin. annulaire", "Axe (A, x)", 4, 0x39, {"0","Y","Z"}, {"0","0","0"}, "2D: {0, Y | 0} (1 inc.)"},
  {"Ponctuelle", "Normale (A, x)", 5, 0x3E, {"X","0","0"}, {"0","0","0"}, "2D: {0, Y | 0} (1 inc.)"}
};

static void draw_liaison_symbol(int id, int16_t bx, int16_t by, int16_t bw, int16_t bh) {
  fill_rect(bx, by, bw, bh, C_WHITE);
  fill_rect(bx, by, bw, 1, C_BORDER);
  fill_rect(bx, by + bh - 1, bw, 1, C_BORDER);
  fill_rect(bx, by, 1, bh, C_BORDER);
  fill_rect(bx + bw - 1, by, 1, bh, C_BORDER);

  int16_t cx = bx + bw / 2;
  int16_t cy = by + bh / 2;

  switch (id) {
    case 0: // Encastrement
      fill_rect(bx + 12, cy + 16, bw - 30, 3, C_BLUE);
      for (int i = 0; i < 8; i++) fill_rect(cx - 10 + i * 2, cy + 16 - i * 2, 14 - i * 2, 2, C_BLUE);
      draw_line(cx + 3, cy, cx + 28, cy - 22, 2, C_RED);
      break;
    case 1: // Pivot
      fill_rect(cx - 22, cy - 10, 44, 2, C_BLUE);
      fill_rect(cx - 22, cy + 8, 44, 2, C_BLUE);
      fill_rect(cx - 22, cy - 10, 2, 20, C_BLUE);
      fill_rect(cx + 20, cy - 10, 2, 20, C_BLUE);
      draw_line(cx, cy - 10, cx + 10, cy - 22, 2, C_BLUE);
      fill_rect(cx - 38, cy - 1, 76, 2, C_RED);
      fill_rect(cx - 28, cy - 16, 2, 32, C_RED);
      fill_rect(cx + 26, cy - 16, 2, 32, C_RED);
      break;
    case 2: // Glissiere
      fill_rect(cx - 26, cy - 9, 36, 2, C_BLUE);
      fill_rect(cx - 26, cy + 7, 36, 2, C_BLUE);
      fill_rect(cx - 26, cy - 9, 2, 18, C_BLUE);
      fill_rect(cx + 8, cy - 9, 2, 18, C_BLUE);
      draw_line(cx - 8, cy - 9, cx + 2, cy - 20, 2, C_BLUE);
      fill_rect(cx - 42, cy - 1, 60, 2, C_RED);
      fill_rect(cx + 24, cy - 9, 18, 2, C_BLUE);
      fill_rect(cx + 24, cy + 7, 18, 2, C_BLUE);
      fill_rect(cx + 24, cy - 9, 2, 18, C_BLUE);
      fill_rect(cx + 40, cy - 9, 2, 18, C_BLUE);
      draw_line(cx + 26, cy - 7, cx + 38, cy + 5, 2, C_RED);
      draw_line(cx + 38, cy - 7, cx + 26, cy + 5, 2, C_RED);
      break;
    case 3: // Helicoidale (strictly bounded inside [cy-10..cy+9])
      fill_rect(cx - 24, cy - 11, 48, 2, C_BLUE);
      fill_rect(cx - 24, cy + 9, 48, 2, C_BLUE);
      draw_line(cx, cy - 11, cx + 10, cy - 22, 2, C_BLUE);
      draw_line(cx - 20, cy - 9, cx - 12, cy + 8, 2, C_BLUE);
      draw_line(cx - 12, cy + 8, cx - 4, cy - 9, 2, C_BLUE);
      draw_line(cx - 4, cy - 9, cx + 4, cy + 8, 2, C_BLUE);
      draw_line(cx + 4, cy + 8, cx + 12, cy - 9, 2, C_BLUE);
      draw_line(cx + 12, cy - 9, cx + 20, cy + 8, 2, C_BLUE);
      fill_rect(cx - 38, cy - 1, 76, 2, C_RED);
      break;
    case 4: // Pivot glissant
      fill_rect(cx - 22, cy - 10, 44, 2, C_BLUE);
      fill_rect(cx - 22, cy + 8, 44, 2, C_BLUE);
      fill_rect(cx - 22, cy - 10, 2, 20, C_BLUE);
      fill_rect(cx + 20, cy - 10, 2, 20, C_BLUE);
      draw_line(cx, cy - 10, cx + 10, cy - 22, 2, C_BLUE);
      fill_rect(cx - 40, cy - 1, 80, 2, C_RED);
      break;
    case 5: // Spherique a doigt
      draw_circle_outline(cx, cy, 15, 2, C_BLUE);
      fill_rect(cx + 6, cy - 10, 12, 20, C_WHITE);
      draw_circle_outline(cx, cy, 9, 2, C_RED);
      fill_rect(cx + 9, cy - 1, 24, 2, C_RED);
      fill_rect(cx - 34, cy - 1, 19, 2, C_BLUE);
      fill_rect(cx - 1, cy - 22, 3, 14, C_RED);
      break;
    case 6: // Appui plan
      fill_rect(cx - 30, cy - 5, 60, 3, C_RED);
      draw_line(cx, cy - 5, cx + 18, cy - 22, 2, C_RED);
      fill_rect(cx - 30, cy + 3, 60, 3, C_BLUE);
      draw_line(cx, cy + 5, cx - 18, cy + 22, 2, C_BLUE);
      break;
    case 7: // Rotule
      draw_circle_outline(cx, cy, 15, 2, C_BLUE);
      fill_rect(cx + 6, cy - 10, 12, 20, C_WHITE);
      draw_circle_outline(cx, cy, 9, 2, C_RED);
      fill_rect(cx + 9, cy - 1, 24, 2, C_RED);
      fill_rect(cx - 34, cy - 1, 19, 2, C_BLUE);
      break;
    case 8: // Lineaire rectiligne
      fill_rect(cx - 24, cy - 12, 48, 2, C_RED);
      draw_line(cx - 24, cy - 12, cx - 8, cy + 8, 2, C_RED);
      draw_line(cx + 24, cy - 12, cx + 8, cy + 8, 2, C_RED);
      fill_rect(cx - 8, cy + 8, 16, 2, C_RED);
      fill_rect(cx - 1, cy - 26, 2, 14, C_RED);
      fill_rect(cx - 32, cy + 11, 64, 3, C_BLUE);
      fill_rect(cx - 1, cy + 14, 2, 14, C_BLUE);
      break;
    case 9: // Lineaire annulaire
      draw_circle_outline(cx, cy - 2, 15, 2, C_BLUE);
      fill_rect(cx - 18, cy - 19, 36, 17, C_WHITE);
      draw_circle_outline(cx, cy - 2, 9, 2, C_RED);
      fill_rect(cx - 1, cy - 26, 2, 15, C_RED);
      fill_rect(cx - 1, cy + 13, 2, 14, C_BLUE);
      break;
    case 10: // Ponctuelle
    default:
      fill_rect(cx - 32, cy + 10, 64, 3, C_BLUE);
      fill_rect(cx - 1, cy + 13, 2, 14, C_BLUE);
      draw_circle_outline(cx, cy, 9, 2, C_RED);
      draw_line(cx + 6, cy - 6, cx + 22, cy - 22, 2, C_RED);
      break;
  }
}

static void draw_bame_photo7(int16_t bx, int16_t by) {
  // Photo 7: Horizontal teal beam (2) on supports 0(A) and 1(B) + A(0->2), B(1->2), G(Terre->2)
  fill_rect(bx, by, 304, 66, C_BG);
  fill_rect(bx + 20, by + 32, 260, 8, C_TEAL);
  draw_str("2", (int16_t)(bx + 284), (int16_t)(by + 30), false, C_TEAL, C_BG);
  // Support 0 (A) & 1 (B)
  draw_line((int16_t)(bx + 42), (int16_t)(by + 40), (int16_t)(bx + 34), (int16_t)(by + 52), 2, C_PURPLE);
  draw_line((int16_t)(bx + 42), (int16_t)(by + 40), (int16_t)(bx + 50), (int16_t)(by + 52), 2, C_PURPLE);
  fill_rect((int16_t)(bx + 32), (int16_t)(by + 52), 20, 2, C_PURPLE);
  draw_str("0", (int16_t)(bx + 22), (int16_t)(by + 46), false, C_PURPLE, C_BG);

  draw_line((int16_t)(bx + 260), (int16_t)(by + 40), (int16_t)(bx + 252), (int16_t)(by + 52), 2, C_PURPLE);
  draw_line((int16_t)(bx + 260), (int16_t)(by + 40), (int16_t)(bx + 268), (int16_t)(by + 52), 2, C_PURPLE);
  fill_rect((int16_t)(bx + 250), (int16_t)(by + 52), 20, 2, C_PURPLE);
  draw_str("1", (int16_t)(bx + 274), (int16_t)(by + 46), false, C_PURPLE, C_BG);

  // Vectors
  fill_rect((int16_t)(bx + 41), (int16_t)(by + 8), 2, 24, C_BLUE);
  draw_str("A(0->2)", (int16_t)(bx + 47), (int16_t)(by + 7), false, C_BLUE, C_BG);
  fill_rect((int16_t)(bx + 259), (int16_t)(by + 8), 2, 24, C_RED);
  draw_str("B(1->2)", (int16_t)(bx + 198), (int16_t)(by + 7), false, C_RED, C_BG);
  fill_rect((int16_t)(bx + 108), (int16_t)(by + 40), 2, 22, C_BLACK);
  draw_str("G(Terre->2)", (int16_t)(bx + 114), (int16_t)(by + 46), false, C_BLACK, C_BG);
}

static const char *ACV_UNITS[10] = {
  "Energie primaire     -> MJ",
  "Ressources non ren.  -> kg Sb eq",
  "Consommation eau     -> m3",
  "Rechauffement (GWP)  -> kg CO2 eq",
  "Acidification air    -> kg SO2 eq",
  "Eutrophisation       -> kg PO4 3- eq",
  "Couche ozone         -> kg CFC-11 eq",
  "Oxydation photochim. -> kg C2H4 eq",
  "Toxicite humaine     -> kg 1,4 DCB eq",
  "Ecotoxicite          -> kg 1,4 DCB eq"
};

typedef struct {
  const char *pt;
  const char *solids;
  const char *liaison;
  const char *clue;
  const char *r[3];
  const char *m[3];
} MacJoint;

static const MacJoint MAC_JOINTS[5] = {
  {"Pt A", "Sol(0) -> Roue(2)", "Ponctuelle (A, z)", "Pointe sur plan Sol", {"0", "0", "ZA"}, {"0", "0", "0"}},
  {"Pt B", "Fusee(3) -> Roue(2)", "Pivot axe (B, x)", "Cylindre + 2 flasques", {"XB", "YB", "ZB"}, {"0", "MB", "NB"}},
  {"Pt C", "Corps(4) -> Tige(3)", "Pivot gliss. (C, u)", "Cylindre SANS flasque", {"0", "YC", "ZC"}, {"0", "MC", "NC"}},
  {"Pt D", "Chass.(1) -> Corps(4)", "Rotule centre D", "Boule dans cuvette C", {"XD", "YD", "ZD"}, {"0", "0", "0"}},
  {"Pt G", "Chass.(1) -> Tri.(5)", "Lin. annul. (G, y)", "Boule dans rigole U", {"XG", "0", "ZG"}, {"0", "0", "0"}}
};

typedef struct {
  const char *title;
  const char *line1;
  const char *line2;
  const char *line3;
} DefItem;

static const DefItem DEFS[12] = {
  {"Signal modulant (F17)", "Signal utile : information a", "transmettre (audio, video,", "donnees analogiques ou num.)."},
  {"Signal porteur (F17)", "Sinusoide HF de frequence fp", "et amplitude Ap constantes.", ""},
  {"Signal module FM (F17)", "Signal HF dont la frequence", "varie selon le modulant.", "f = fp +- df | lambda = c/f."},
  {"Onde EM & Chaine Info (F17)", "c = 300 000 km/s (3e8 m/s).", "Acquerir -> Traiter ->", "Communiquer."},
  {"B.A.M.E. & P.F.S. (F15)", "Bilan Actions Meca Ext.", "Sum F=0 et Sum M=0.", "PAM: F(1->2) = -F(2->1)."},
  {"RDM & Hooke (F12)", "Homogene/isotrope. s=N/S<=Re/s", "Hooke: sigma = E.eps", "IGz > 0 | Fibre neutre y=0."},
  {"I, U, R electriques (F10)", "Amperemetre en SERIE (I).", "Voltmetre en DERIVATION (U).", "U = R.I | Pa=U.I | Pu=C.w."},
  {"Modele MCC & f.e.m. (F10)", "U = E + R.i avec E = Ke.w", "C = Kc.i (K en Nm/A).", "Converter mNm/A / 1000."},
  {"Adherence / Frott. (F25)", "Adherence: mu = tan(phi0).", "Frottement: f = tan(phi).", "Indep. masse et aire contact."},
  {"ACV, UF, 3R & C2C (F31)", "UF: service/duree/perf.", "3R: Reduire/Reutil./Recycler", "C2C: dechet = ressource."},
  {"CAN & Shannon (1ere SIN)", "q = Umax / 2^n (2^n niveaux).", "Shannon: fe >= 2 . fmax.", "t = Taille(bits)/Debit(b/s)."},
  {"SysML & RE2020 (1ere/Tle)", "Bete cornes / Pieuvre / req,", "uc, bdd, ibd, stm.", "RE2020: Bbio, Cep, Ic (CO2)."}
};

typedef struct {
  const char *label;
  const char *unit;
  double val;
} Field;

static void edit_number_popup(const char *prompt, double *target) {
  char buf[24];
  fmt_float(buf, 0, sizeof(buf), *target, 3);
  size_t len = strlen(buf);
  bool done = false;
  bool box_dirty = true;

  fill_rect(20, 75, 280, 90, C_WHITE);
  fill_rect(20, 75, 280, 20, C_DARK);
  fill_rect(20, 75, 280, 1, C_BLACK);
  fill_rect(20, 164, 280, 1, C_BLACK);
  fill_rect(20, 75, 1, 90, C_BLACK);
  fill_rect(299, 75, 1, 90, C_BLACK);
  draw_str(prompt, 28, 78, false, C_WHITE, C_DARK);
  draw_str("0-9 . (-) DEL | OK=Valider BACK=Annul", 26, 146, false, C_MUTED, C_WHITE);

  while (!done) {
    if (box_dirty) {
      fill_rect(32, 108, 256, 26, C_BG);
      draw_str(buf, 38, 114, true, C_BLACK, C_BG);
      box_dirty = false;
    }

    eadk_timing_msleep(20);
    uint64_t k = eadk_keyboard_scan();

    const eadk_key_t digits[10] = {
      eadk_key_zero, eadk_key_one, eadk_key_two, eadk_key_three, eadk_key_four,
      eadk_key_five, eadk_key_six, eadk_key_seven, eadk_key_eight, eadk_key_nine
    };
    for (int d = 0; d < 10; d++) {
      if (key_just_pressed(k, digits[d]) && len < 18) {
        if (len == 1 && buf[0] == '0') len = 0;
        buf[len++] = (char)('0' + d);
        buf[len] = '\\0';
        box_dirty = true;
      }
    }
    if (key_just_pressed(k, eadk_key_dot) && len < 18 && !strchr(buf, '.')) {
      buf[len++] = '.';
      buf[len] = '\\0';
      box_dirty = true;
    }
    if (key_just_pressed(k, eadk_key_minus) && len < 18) {
      if (buf[0] == '-') {
        memmove(buf, buf + 1, len);
        len--;
      } else {
        memmove(buf + 1, buf, len + 1);
        buf[0] = '-';
        len++;
      }
      box_dirty = true;
    }
    if (key_just_pressed(k, eadk_key_backspace) && len > 0) {
      buf[--len] = '\\0';
      box_dirty = true;
    }
    if (key_just_pressed(k, eadk_key_ok) || key_just_pressed(k, eadk_key_exe)) {
      if (len > 0) *target = parse_float(buf);
      done = true;
    }
    if (key_just_pressed(k, eadk_key_back)) {
      done = true;
    }
    prev_keys = k;
  }
}

static void format_field_line(char *out, int max_len, const Field *f) {
  int p = 0;
  p = str_append(out, p, max_len, f->label);
  p = str_append(out, p, max_len, ": ");
  p = fmt_float(out, p, max_len, f->val, 3);
  p = str_append(out, p, max_len, " ");
  str_append(out, p, max_len, f->unit);
}

static void draw_calc_row(const Field *fields, int idx, int16_t y, int16_t h, bool selected) {
  char out[56];
  format_field_line(out, sizeof(out), &fields[idx]);
  eadk_color_t bg = selected ? C_SEL : C_BG;
  fill_rect(8, y, 304, h, bg);
  draw_str(out, 14, (int16_t)(y + 2), false, C_BLACK, bg);
}

static int get_ntabs(int m) {
  if (m == 0 || m == 1) return 4;
  if (m == 17) return 2;
  return 3;
}

static bool has_calc_tab(int m, int t) {
  if (m == 0 && (t == 2 || t == 3)) return true;
  if ((m == 2 || m == 3 || m == 5 || m == 6 || m == 9 || m == 11 || m == 12 || m == 13 || m == 14) && t == 2) return true;
  if (m == 17 && t == 1) return true;
  return false;
}

int main(int argc, char *argv[]) {
  (void)argc;
  (void)argv;

  int nav_level = 0; // 0: 5 categories, 1: sub-menu, 2: active module
  int cat_idx = 0;
  int sub_idx = 0;
  int mod = 0;
  int tab = 0;
  int scroll = 0;

  int prev_lvl = -1;
  int prev_cat = -1;
  int prev_sub = -1;
  int prev_mod = -1;
  int prev_tab = -1;
  int prev_scroll = -1;
  bool force_full = true;

  Field bame_f[5] = {{"Inc(0AB/1P/2a/3L)", "", 0}, {"Poids P", "N", 15000}, {"A(0->2)", "N", 10500}, {"Portee L", "m", 10}, {"Pos. a", "m", 3}};
  Field pfs[4] = {{"F1", "N", 500}, {"a1", "deg", -90}, {"a2", "deg", 30}, {"a3", "deg", 150}};
  Field rdm[6] = {{"L", "m", 8}, {"a", "m", 2.1}, {"P", "N", 1200}, {"b", "mm", 50}, {"h", "mm", 120}, {"E", "GPa", 210}};
  Field frot[3] = {{"Masse", "kg", 10}, {"Angle", "deg", 19}, {"Mu", "-", 0.35}};
  Field fm[3] = {{"f1 max", "Hz", 5000}, {"f2 min", "Hz", 3000}, {"fm", "Hz", 500}};
  Field can_f[4] = {{"Umax", "V", 5}, {"Bits n", "bits", 10}, {"Umes", "V", 3.2}, {"fmax", "Hz", 1000}};
  Field therm_f[4] = {{"Epais e", "cm", 20}, {"Lambda", "W/mK", 0.035}, {"Surf S", "m2", 12}, {"DeltaT", "K", 20}};
  Field mcc[5] = {{"N", "tr/m", 2400}, {"C", "Nm", 0.17}, {"R", "Ohm", 1.5}, {"K", "mNm/A", 40.52}, {"k", "-", 0.316}};
  Field batt_f[4] = {{"U", "V", 72}, {"Cap. Q", "Ah", 200}, {"DoD", "%", 80}, {"Puis P", "W", 3410}};
  Field q_f[4] = {{"Masse m", "kg", 150}, {"c(eau=4185)", "J/kgK", 4185}, {"DeltaT", "K", 35}, {"Duree dt", "s", 3600}};
  Field fcity[4] = {{"Masse", "kg", 870}, {"Pente", "%", 10}, {"Vit.", "km/h", 10}, {"etaT", "-", 0.95}};
  Field conv_f[4] = {{"Vit.", "km/h", 10}, {"Regime", "tr/m", 2400}, {"Young", "GPa", 210}, {"Pente", "%", 10}};

  bool dirty = true;

  while (1) {
    if (dirty) {
      bool full = force_full || (nav_level != prev_lvl) || (mod != prev_mod) || (tab != prev_tab);
      if (full) {
        fill_rect(0, 0, 320, 240, C_WHITE);
      }

      if (nav_level == 0) {
        if (full) {
          draw_header("STI2D 1ERE & TLE", "5 Filieres");
          for (int i = 0; i < 5; i++) {
            int16_t y = (int16_t)(28 + i * 36);
            eadk_color_t bg = (i == cat_idx) ? C_SEL : C_BG;
            fill_rect(8, y, 304, 30, bg);
            draw_str(CATS[i].name, 14, (int16_t)(y + 7), false, C_BLACK, bg);
            draw_str(CATS[i].tag, 272, (int16_t)(y + 7), false, C_MUTED, bg);
          }
          draw_str("Haut/Bas: Filiere | OK: Sous-menu", 8, 220, false, C_MUTED, C_WHITE);
        } else if (cat_idx != prev_cat) {
          for (int k = 0; k < 2; k++) {
            int i = (k == 0) ? prev_cat : cat_idx;
            bool sel = (i == cat_idx);
            int16_t y = (int16_t)(28 + i * 36);
            eadk_color_t bg = sel ? C_SEL : C_BG;
            fill_rect(8, y, 304, 30, bg);
            draw_str(CATS[i].name, 14, (int16_t)(y + 7), false, C_BLACK, bg);
            draw_str(CATS[i].tag, 272, (int16_t)(y + 7), false, C_MUTED, bg);
          }
        }
        prev_cat = cat_idx;
      } else if (nav_level == 1) {
        const CatDef *cat = &CATS[cat_idx];
        if (full) {
          draw_header(cat->name, "BACK:Menu");
          for (int i = 0; i < cat->count; i++) {
            int16_t y = (int16_t)(28 + i * 34);
            eadk_color_t bg = (i == sub_idx) ? C_SEL : C_BG;
            fill_rect(8, y, 304, 28, bg);
            draw_str(MOD_LABELS[cat->first_mod + i], 14, (int16_t)(y + 6), false, C_BLACK, bg);
          }
          draw_str("OK: Ouvrir | BACK: Filieres", 8, 220, false, C_MUTED, C_WHITE);
        } else if (sub_idx != prev_sub) {
          for (int k = 0; k < 2; k++) {
            int i = (k == 0) ? prev_sub : sub_idx;
            if (i >= 0 && i < cat->count) {
              int16_t y = (int16_t)(28 + i * 34);
              eadk_color_t bg = (i == sub_idx) ? C_SEL : C_BG;
              fill_rect(8, y, 304, 28, bg);
              draw_str(MOD_LABELS[cat->first_mod + i], 14, (int16_t)(y + 6), false, C_BLACK, bg);
            }
          }
        }
        prev_sub = sub_idx;
      } else {
        int ntabs = get_ntabs(mod);
        if (full) {
          draw_header(MOD_LABELS[mod], "BACK");
          const char *tabs[4] = {"Cours", "Formules", "Calcul", ""};
          if (mod == 0) { tabs[0]="Methode"; tabs[1]="Ex.BAME"; tabs[2]="Calc.AB"; tabs[3]="Calc.3F"; }
          else if (mod == 1) { tabs[0]="Schema"; tabs[1]="Torseur"; tabs[2]="Cas 2D"; tabs[3]="MacPh."; }
          else if (mod == 4) { tabs[0]="10 Unites"; tabs[1]="UF/Flux"; tabs[2]="3R/C2C"; }
          else if (mod == 5) { tabs[0]="Chaine"; tabs[1]="Formules"; tabs[2]="Calc.FM"; }
          else if (mod == 6) { tabs[0]="Codage"; tabs[1]="Shannon"; tabs[2]="Calc.CAN"; }
          else if (mod == 7) { tabs[0]="Logique"; tabs[1]="Bus I2C"; tabs[2]="IPv4/PWM"; }
          else if (mod == 8) { tabs[0]="Charges"; tabs[1]="Poutres"; tabs[2]="Materiaux"; }
          else if (mod == 9) { tabs[0]="Rth & U"; tabs[1]="Isolants"; tabs[2]="Calc.Flux"; }
          else if (mod == 10) { tabs[0]="Acoust."; tabs[1]="Eclair."; tabs[2]="RE2020"; }
          else if (mod == 11) { tabs[0]="Chaine En"; tabs[1]="Formules"; tabs[2]="Calc.MCC"; }
          else if (mod == 12) { tabs[0]="Batterie"; tabs[1]="PV & AC"; tabs[2]="Calc.Batt"; }
          else if (mod == 13) { tabs[0]="Chaleur"; tabs[1]="Fluides"; tabs[2]="Calc.Q"; }
          else if (mod == 15) { tabs[0]="Besoin"; tabs[1]="SysML"; tabs[2]="FAST"; }
          else if (mod == 16) { tabs[0]="Ondes"; tabs[1]="Meca"; tabs[2]="En/ACV"; }
          else if (mod == 17) { tabs[0]="Tab.SI"; tabs[1]="Convert"; }

          int16_t tw = (int16_t)(320 / ntabs);
          for (int t = 0; t < ntabs; t++) {
            int16_t x = (int16_t)(t * tw);
            eadk_color_t bg = (t == tab) ? C_WHITE : C_BG;
            fill_rect(x, 20, tw, 20, bg);
            draw_str(tabs[t], (int16_t)(x + 6), 24, false, (t == tab) ? C_BLACK : C_MUTED, bg);
          }
          fill_rect(0, 40, 320, 1, C_BORDER);
          draw_str("<- -> Onglet | Haut/Bas | OK Editer", 8, 224, false, C_MUTED, C_WHITE);
        }

        char out1[60] = "";
        char out2[60] = "";
        int p = 0;

        if (mod == 0) { // BAME & PFS
          if (tab == 0) {
            for (int i = 0; i < 5; i++) {
              int16_t y = (int16_t)(48 + i * 28);
              eadk_color_t bg = (i == (scroll % 5)) ? C_SEL : C_BG;
              fill_rect(8, y, 304, 24, bg);
              draw_str(BAME_LINES[i], 12, (int16_t)(y + 5), false, C_BLACK, bg);
            }
          } else if (tab == 1) {
            if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
            if ((scroll % 2) == 0) {
              draw_str("Photo 7: Solide 2 appuis 0(A),1(B)", 8, 43, false, C_TEAL, C_WHITE);
              draw_bame_photo7(8, 60);
              fill_rect(8, 130, 304, 21, C_BG); draw_str("G(Terre->2) | G | Bas  | 15000 N", 12, 133, false, C_BLACK, C_BG);
              fill_rect(8, 152, 304, 21, C_WHITE); draw_str("A(0->2)     | A | Haut | 10500 N", 12, 155, false, C_BLUE, C_WHITE);
              fill_rect(8, 174, 304, 21, C_BG); draw_str("B(1->2)     | B | Haut | 4500 N", 12, 177, false, C_RED, C_BG);
              draw_str("Haut/Bas: Solide 2 <-> 3 Forces", 8, 204, false, C_MUTED, C_WHITE);
            } else {
              draw_str("Ex 2: 3 Forces concourantes en I", 8, 45, false, C_DARK, C_WHITE);
              fill_rect(8, 66, 304, 21, C_BG); draw_str("Poids P  G  Vert. bas  500 N", 12, 70, false, C_BLACK, C_BG);
              fill_rect(8, 88, 304, 21, C_WHITE); draw_str("FA (1-S) A  (AI) 30d   433 N", 12, 92, false, C_BLUE, C_WHITE);
              fill_rect(8, 110, 304, 21, C_BG); draw_str("FB (2-S) B  Passe I    250 N", 12, 114, false, C_RED, C_BG);
              fill_rect(8, 140, 304, 42, C_SEL);
              draw_str("PFS: 2F->droite AB | 3F->Pt I", 12, 152, false, C_BLACK, C_SEL);
              draw_str("Haut/Bas: Solide 2 <-> 3 Forces", 8, 204, false, C_MUTED, C_WHITE);
            }
          } else if (tab == 2) {
            if (full) {
              for (int i = 0; i < 5; i++) draw_calc_row(bame_f, i, (int16_t)(46 + i * 22), 20, i == (scroll % 5));
              int mode = ((int)round(bame_f[0].val)) % 4; if (mode < 0) mode += 4;
              double P = bame_f[1].val, A = bame_f[2].val, L = bame_f[3].val, a = bame_f[4].val, B = 0;
              bool ok = true;
              if (mode == 0) { if (L > 0) { B = P * a / L; A = P - B; } else ok = false; }
              else if (mode == 1) { if (L > 0 && L - a > 1e-6) { P = A * L / (L - a); B = P - A; } else ok = false; }
              else if (mode == 2) { if (P > 0 && L > 0) { B = P - A; a = B * L / P; } else ok = false; }
              else { B = P - A; if (B > 1e-6 && P > 0) { L = P * a / B; } else ok = false; }
              fill_rect(8, 162, 304, 54, C_DARK);
              if (ok) {
                p = str_append(out1, 0, sizeof(out1), "A="); p = fmt_float(out1, p, sizeof(out1), A, 1);
                p = str_append(out1, p, sizeof(out1), "N B="); p = fmt_float(out1, p, sizeof(out1), B, 1);
                p = str_append(out1, p, sizeof(out1), "N P="); fmt_float(out1, p, sizeof(out1), P, 0);
                p = str_append(out2, 0, sizeof(out2), "m="); p = fmt_float(out2, p, sizeof(out2), P/9.81, 1);
                p = str_append(out2, p, sizeof(out2), "kg a="); p = fmt_float(out2, p, sizeof(out2), a, 2);
                p = str_append(out2, p, sizeof(out2), " L="); p = fmt_float(out2, p, sizeof(out2), L, 2);
                str_append(out2, p, sizeof(out2), "m");
                draw_str(out1, 12, 169, false, C_AMBER, C_DARK);
                draw_str(out2, 12, 190, false, C_WHITE, C_DARK);
              } else {
                draw_str("Parametres incompatibles", 14, 178, false, C_AMBER, C_DARK);
              }
            } else {
              int oi = prev_scroll % 5, ni = scroll % 5;
              if (oi != ni) {
                draw_calc_row(bame_f, oi, (int16_t)(46 + oi * 22), 20, false);
                draw_calc_row(bame_f, ni, (int16_t)(46 + ni * 22), 20, true);
              }
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(pfs, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double a1 = pfs[1].val * M_PI / 180.0, a2 = pfs[2].val * M_PI / 180.0, a3 = pfs[3].val * M_PI / 180.0;
              double det = cos(a2)*sin(a3) - sin(a2)*cos(a3);
              fill_rect(8, 165, 304, 48, C_DARK);
              if (fabs(det) > 1e-6) {
                double f1x = pfs[0].val * cos(a1), f1y = pfs[0].val * sin(a1);
                double f2 = (-f1x * sin(a3) + f1y * cos(a3)) / det;
                double f3 = (cos(a2) * -f1y + sin(a2) * f1x) / det;
                p = str_append(out1, 0, sizeof(out1), "||F2|| = "); p = fmt_float(out1, p, sizeof(out1), fabs(f2), 1); str_append(out1, p, sizeof(out1), " N");
                p = str_append(out2, 0, sizeof(out2), "||F3|| = "); p = fmt_float(out2, p, sizeof(out2), fabs(f3), 1); str_append(out2, p, sizeof(out2), " N");
                draw_str(out1, 16, 173, false, C_WHITE, C_DARK);
                draw_str(out2, 16, 192, false, C_AMBER, C_DARK);
              } else {
                draw_str("Directions paralleles", 16, 180, false, C_AMBER, C_DARK);
              }
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) {
                draw_calc_row(pfs, oi, (int16_t)(48 + oi * 24), 21, false);
                draw_calc_row(pfs, ni, (int16_t)(48 + ni * 24), 21, true);
              }
            }
          }
        } else if (mod == 1) { // 11 Liaisons & MacPherson
          if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
          if (tab == 3) {
            const MacJoint *mj = &MAC_JOINTS[scroll % 5];
            fill_rect(8, 45, 304, 20, C_SEL);
            p = str_append(out1, 0, sizeof(out1), mj->pt); p = str_append(out1, p, sizeof(out1), ": "); str_append(out1, p, sizeof(out1), mj->liaison);
            draw_str(out1, 12, 48, false, C_BLACK, C_SEL);
            draw_str(mj->solids, 10, 69, false, C_BLUE, C_WHITE);
            draw_str(mj->clue, 10, 88, false, C_DARK, C_WHITE);
            fill_rect(10, 108, 300, 86, C_BG);
            draw_str("Torseur 3D (Mobilite=1 -> 0):", 16, 113, false, C_MUTED, C_BG);
            const char *fl[3] = {"Fx:", "Fy:", "Fz:"};
            const char *ml[3] = {"L:", "M:", "N:"};
            for (int r = 0; r < 3; r++) {
              int16_t ry = (int16_t)(132 + r * 17);
              char fb[12], mb[12];
              int p1 = str_append(fb, 0, sizeof(fb), fl[r]); str_append(fb, p1, sizeof(fb), mj->r[r]);
              int p2 = str_append(mb, 0, sizeof(mb), ml[r]); str_append(mb, p2, sizeof(mb), mj->m[r]);
              draw_str(fb, 38, ry, false, (mj->r[r][0] != '0') ? C_BLUE : C_MUTED, C_BG);
              draw_str(mb, 132, ry, false, (mj->m[r][0] != '0') ? C_RED : C_MUTED, C_BG);
            }
          } else {
            int idx = scroll % 11;
            const LiaisonInfo *li = &LIAISONS[idx];
            fill_rect(8, 45, 304, 20, C_SEL);
            p = fmt_int(out1, 0, sizeof(out1), idx + 1); p = str_append(out1, p, sizeof(out1), "/11 "); str_append(out1, p, sizeof(out1), li->name);
            draw_str(out1, 12, 48, false, C_BLACK, C_SEL);
            p = fmt_int(out2, 0, sizeof(out2), li->ddl); str_append(out2, p, sizeof(out2), " DDL");
            draw_str(out2, 260, 48, false, C_DARK, C_SEL);
            draw_str(li->axis, 10, 68, false, C_MUTED, C_WHITE);
            if (tab == 0) {
              draw_liaison_symbol(idx, 8, 86, 118, 114);
              fill_rect(132, 86, 180, 114, C_BG);
              draw_str("DDL  Forces  Rot  Mom.", 136, 92, false, C_DARK, C_BG);
              const char *t_lbl[3] = {"Tx:", "Ty:", "Tz:"}; const char *r_lbl[3] = {"Rx:", "Ry:", "Rz:"};
              const char *f_lbl[3] = {"Fx:", "Fy:", "Fz:"}; const char *m_lbl[3] = {"L:", "M:", "N:"};
              for (int ax = 0; ax < 3; ax++) {
                int16_t ry = (int16_t)(116 + ax * 26);
                bool t_ok = (li->dof_mask & (1 << ax)) != 0; bool r_ok = (li->dof_mask & (1 << (ax + 3))) != 0;
                char fbuf[8], mbuf[8];
                int fp2 = str_append(fbuf, 0, sizeof(fbuf), f_lbl[ax]); str_append(fbuf, fp2, sizeof(fbuf), li->r[ax]);
                int mp2 = str_append(mbuf, 0, sizeof(mbuf), m_lbl[ax]); str_append(mbuf, mp2, sizeof(mbuf), li->m[ax]);
                draw_str(t_lbl[ax], 136, ry, false, C_BLACK, C_BG);
                draw_str(t_ok ? "1" : "0", 158, ry, false, t_ok ? C_GREEN : C_RED, C_BG);
                draw_str(fbuf, 174, ry, false, (li->r[ax][0] != '0') ? C_BLUE : C_MUTED, C_BG);
                draw_str(r_lbl[ax], 218, ry, false, C_BLACK, C_BG);
                draw_str(r_ok ? "1" : "0", 240, ry, false, r_ok ? C_GREEN : C_RED, C_BG);
                draw_str(mbuf, 258, ry, false, (li->m[ax][0] != '0') ? C_RED : C_MUTED, C_BG);
              }
            } else if (tab == 1) {
              draw_liaison_symbol(idx, 8, 86, 114, 114);
              fill_rect(128, 86, 184, 114, C_BG);
              draw_str("Torseur 3D { R | M }", 138, 90, false, C_DARK, C_BG);
              const char *f_lbl[3] = {"Fx:", "Fy:", "Fz:"}; const char *m_lbl[3] = {"L:", "M:", "N:"};
              for (int row = 0; row < 3; row++) {
                int16_t ry = (int16_t)(122 + row * 22);
                char fb[10], mb[10];
                int p1 = str_append(fb, 0, sizeof(fb), f_lbl[row]); str_append(fb, p1, sizeof(fb), li->r[row]);
                int p2 = str_append(mb, 0, sizeof(mb), m_lbl[row]); str_append(mb, p2, sizeof(mb), li->m[row]);
                draw_str(fb, 152, ry, false, (li->r[row][0] != '0') ? C_BLUE : C_MUTED, C_BG);
                draw_str(mb, 232, ry, false, (li->m[row][0] != '0') ? C_RED : C_MUTED, C_BG);
              }
            } else {
              fill_rect(10, 88, 300, 108, C_BG);
              draw_str("Simplification plan 2D (x, y) :", 18, 98, false, C_DARK, C_BG);
              draw_str(li->plan2d, 18, 124, false, C_BLUE, C_BG);
            }
          }
          draw_str("Haut/Bas: Defiler | -> Onglet", 8, 206, false, C_MUTED, C_WHITE);
        } else if (mod == 2) { // RDM
          if (tab < 2) {
            if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
            if ((scroll % 2) == 0) {
              draw_str("Tract: s=", 10, 56, false, C_BLACK, C_WHITE); draw_frac(76, 63, "N", "S", C_BLUE, C_WHITE);
              draw_str("<= Rpe=", 102, 56, false, C_BLACK, C_WHITE); draw_frac(154, 63, "Re", "s", C_BLUE, C_WHITE);
              draw_str("Hooke: s = E.eps  eps=", 10, 92, false, C_BLACK, C_WHITE); draw_frac(168, 99, "dl", "l0", C_DARK, C_WHITE);
              draw_str("Flexion: s = -", 10, 128, false, C_BLACK, C_WHITE); draw_frac(110, 135, "Mfz", "IGz", C_RED, C_WHITE); draw_str(".y", 142, 128, false, C_BLACK, C_WHITE);
              draw_str("IGz rect:", 10, 164, false, C_DARK, C_WHITE); draw_frac(76, 171, "bh^3", "12", C_BLUE, C_WHITE);
            } else {
              draw_str("Cas 1 (q):", 10, 48, false, C_DARK, C_WHITE);
              draw_str("RA=", 10, 72, false, C_BLACK, C_WHITE); draw_frac(34, 79, "q.L", "2", C_BLUE, C_WHITE);
              draw_str("M0=", 80, 72, false, C_BLACK, C_WHITE); draw_frac(104, 79, "qL^2", "8", C_RED, C_WHITE);
              draw_str("Cas 2 (P):", 10, 114, false, C_DARK, C_WHITE);
              draw_str("RA=", 10, 138, false, C_BLACK, C_WHITE); draw_frac(34, 145, "P.b", "L", C_BLUE, C_WHITE);
              draw_str("M0=", 84, 138, false, C_BLACK, C_WHITE); draw_frac(108, 145, "Pab", "L", C_RED, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 6; i++) draw_calc_row(rdm, i, (int16_t)(46 + i * 21), 19, i == (scroll % 6));
              double L = rdm[0].val, a = rdm[1].val, P = rdm[2].val, b = rdm[3].val / 1000.0, h = rdm[4].val / 1000.0, E = rdm[5].val * 1e9;
              double bp = L - a, RA = (L > 0) ? P * bp / L : 0, M0 = (L > 0) ? P * a * bp / L : 0, IGz = (b*h*h*h)/12.0;
              double fa = (E*IGz*L > 0) ? (-P*a*a*bp*bp)/(3.0*E*IGz*L)*1000.0 : 0, smax = (IGz > 0) ? (M0/IGz)*(h/2.0)/1e6 : 0;
              fill_rect(8, 176, 304, 42, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "RA="); p = fmt_float(out1, p, sizeof(out1), RA, 0);
              p = str_append(out1, p, sizeof(out1), "N M0="); p = fmt_float(out1, p, sizeof(out1), M0, 1);
              p = str_append(out1, p, sizeof(out1), " fa="); p = fmt_float(out1, p, sizeof(out1), fa, 2); str_append(out1, p, sizeof(out1), "mm");
              p = str_append(out2, 0, sizeof(out2), "sigma_max = "); p = fmt_float(out2, p, sizeof(out2), smax, 2); str_append(out2, p, sizeof(out2), " MPa");
              draw_str(out1, 12, 181, false, C_WHITE, C_DARK); draw_str(out2, 12, 199, false, C_AMBER, C_DARK);
            } else {
              int oi = prev_scroll % 6, ni = scroll % 6;
              if (oi != ni) { draw_calc_row(rdm, oi, (int16_t)(46 + oi * 21), 19, false); draw_calc_row(rdm, ni, (int16_t)(46 + ni * 21), 19, true); }
            }
          }
        } else if (mod == 3) { // Frottement
          if (tab < 2) {
            if (full) {
              draw_str("Adherence:", 10, 60, false, C_BLACK, C_WHITE); draw_frac(84, 67, "T", "N", C_BLUE, C_WHITE);
              draw_str("<= mu = tan(phi0)", 110, 60, false, C_BLACK, C_WHITE);
              draw_str("Glissement: f=", 10, 100, false, C_BLACK, C_WHITE); draw_frac(114, 107, "Tg", "N", C_RED, C_WHITE);
              draw_str("Indep. de masse et surface", 10, 146, false, C_DARK, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 3; i++) draw_calc_row(frot, i, (int16_t)(52 + i * 26), 22, i == (scroll % 3));
              double rad = frot[1].val * M_PI / 180.0, P = frot[0].val * 9.81, N = P * cos(rad), Treq = P * sin(rad), Tmax = frot[2].val * N;
              fill_rect(8, 152, 304, 56, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "phi0="); p = fmt_float(out1, p, sizeof(out1), atan(frot[2].val)*180.0/M_PI, 1);
              p = str_append(out1, p, sizeof(out1), " deg | "); str_append(out1, p, sizeof(out1), (Treq <= Tmax) ? "ADHERENCE" : "GLISSE");
              p = str_append(out2, 0, sizeof(out2), "Treq="); p = fmt_float(out2, p, sizeof(out2), Treq, 1);
              p = str_append(out2, p, sizeof(out2), "N Tmax="); p = fmt_float(out2, p, sizeof(out2), Tmax, 1); str_append(out2, p, sizeof(out2), "N");
              draw_str(out1, 12, 162, false, C_AMBER, C_DARK); draw_str(out2, 12, 184, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 3, ni = scroll % 3;
              if (oi != ni) { draw_calc_row(frot, oi, (int16_t)(52 + oi * 26), 22, false); draw_calc_row(frot, ni, (int16_t)(52 + ni * 26), 22, true); }
            }
          }
        } else if (mod == 4) { // ACV
          if (tab == 0) {
            int idx_sel = scroll % 10, prev_idx_sel = prev_scroll % 10;
            int start = (idx_sel > 5) ? idx_sel - 5 : 0, prev_start = (prev_idx_sel > 5) ? prev_idx_sel - 5 : 0;
            if (full || start != prev_start) {
              if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
              for (int i = 0; i < 6 && start + i < 10; i++) {
                int idx = start + i; int16_t y = (int16_t)(48 + i * 24);
                eadk_color_t bg = (idx == idx_sel) ? C_SEL : C_BG;
                fill_rect(8, y, 304, 21, bg); draw_str(ACV_UNITS[idx], 12, (int16_t)(y + 4), false, C_BLACK, bg);
              }
            } else if (idx_sel != prev_idx_sel) {
              int os = prev_idx_sel - start, ns = idx_sel - start;
              if (os >= 0 && os < 6) { fill_rect(8, (int16_t)(48 + os * 24), 304, 21, C_BG); draw_str(ACV_UNITS[prev_idx_sel], 12, (int16_t)(52 + os * 24), false, C_BLACK, C_BG); }
              if (ns >= 0 && ns < 6) { fill_rect(8, (int16_t)(48 + ns * 24), 304, 21, C_SEL); draw_str(ACV_UNITS[idx_sel], 12, (int16_t)(52 + ns * 24), false, C_BLACK, C_SEL); }
            }
          } else {
            if (full) {
              draw_str("UF: quel service? duree? perf?", 10, 56, false, C_BLACK, C_WHITE);
              draw_str("Flux ref: qte achetee pour UF", 10, 82, false, C_BLACK, C_WHITE);
              draw_str("3R: Reduire, Reutiliser, Recycler", 10, 114, false, C_DARK, C_WHITE);
              draw_str("C2C: Cradle to Cradle | DD 1987", 10, 140, false, C_DARK, C_WHITE);
            }
          }
        } else if (mod == 5) { // Chaine Info & FM
          if (tab == 0) {
            if (full) {
              const char *ib[3] = {"ACQUERIR", "TRAITER", "COMMUNIQ."};
              for (int b = 0; b < 3; b++) {
                int16_t bx = (int16_t)(8 + b * 104);
                fill_rect(bx, 48, 94, 26, C_BG); draw_str(ib[b], (int16_t)(bx + 12), 54, false, C_BLUE, C_BG);
                if (b < 2) fill_rect((int16_t)(bx + 94), 60, 10, 2, C_BLUE);
              }
              draw_str("Modulant: info | Porteur: fp, Ap", 10, 96, false, C_BLUE, C_WHITE);
              draw_str("Module FM: f varie selon l'info", 10, 122, false, C_RED, C_WHITE);
              draw_str("Onde EM: c = 300 000 km/s", 10, 148, false, C_DARK, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_str("fp=", 10, 64, false, C_DARK, C_WHITE); draw_frac(34, 71, "f1+f2", "2", C_BLUE, C_WHITE);
              draw_str("df=", 110, 64, false, C_DARK, C_WHITE); draw_frac(134, 71, "f1-f2", "2", C_RED, C_WHITE);
              draw_str("lambda =", 10, 114, false, C_DARK, C_WHITE); draw_frac(80, 121, "c", "f", C_BLUE, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 3; i++) draw_calc_row(fm, i, (int16_t)(52 + i * 26), 22, i == (scroll % 3));
              double fp = (fm[0].val + fm[1].val) / 2.0, df = fabs(fm[0].val - fm[1].val) / 2.0;
              double m = (fm[2].val > 0) ? df / fm[2].val : 0;
              fill_rect(8, 152, 304, 56, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "fp="); p = fmt_float(out1, p, sizeof(out1), fp, 0);
              p = str_append(out1, p, sizeof(out1), "Hz df="); p = fmt_float(out1, p, sizeof(out1), df, 0);
              p = str_append(out1, p, sizeof(out1), " m="); fmt_float(out1, p, sizeof(out1), m, 2);
              p = str_append(out2, 0, sizeof(out2), "L1="); p = fmt_float(out2, p, sizeof(out2), 3e5/fm[0].val, 1);
              p = str_append(out2, p, sizeof(out2), "km L2="); p = fmt_float(out2, p, sizeof(out2), 3e5/fm[1].val, 1); str_append(out2, p, sizeof(out2), "km");
              draw_str(out1, 12, 162, false, C_AMBER, C_DARK); draw_str(out2, 12, 184, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 3, ni = scroll % 3;
              if (oi != ni) { draw_calc_row(fm, oi, (int16_t)(52 + oi * 26), 22, false); draw_calc_row(fm, ni, (int16_t)(52 + ni * 26), 22, true); }
            }
          }
        } else if (mod == 6) { // Codage, CAN & Shannon
          if (tab < 2) {
            if (full) {
              draw_str("1 octet = 8 bits (0..255 / FF)", 10, 54, false, C_BLUE, C_WHITE);
              draw_str("Quantum CAN: q =", 10, 88, false, C_BLACK, C_WHITE); draw_frac(132, 95, "Umax", "2^n", C_BLUE, C_WHITE);
              draw_str("Shannon: fe >= 2 . fmax", 10, 130, false, C_RED, C_WHITE);
              draw_str("t = Taille(bits) / Debit(b/s)", 10, 162, false, C_DARK, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(can_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double lv = pow(2.0, can_f[1].val), q = (lv > 0) ? can_f[0].val / lv : 0;
              int32_t code = (q > 0) ? (int32_t)(can_f[2].val / q + 0.5) : 0;
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "q="); p = fmt_float(out1, p, sizeof(out1), q*1000.0, 2);
              p = str_append(out1, p, sizeof(out1), "mV ("); p = fmt_int(out1, p, sizeof(out1), (int32_t)lv); str_append(out1, p, sizeof(out1), " niv)");
              p = str_append(out2, 0, sizeof(out2), "Code="); p = fmt_int(out2, p, sizeof(out2), code);
              p = str_append(out2, p, sizeof(out2), " fe_min="); p = fmt_float(out2, p, sizeof(out2), 2.0*can_f[3].val, 0); str_append(out2, p, sizeof(out2), "Hz");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(can_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(can_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        } else if (mod == 7) { // IPv4, Bus & PWM
          if (full) {
            if (tab == 0) {
              draw_str("Logique: ET(a.b) OU(a+b) NON", 10, 56, false, C_BLUE, C_WHITE);
              draw_str("XOR: a(+)b (different=1)", 10, 86, false, C_DARK, C_WHITE);
              draw_str("De Morgan: !(a.b) = !a + !b", 10, 116, false, C_DARK, C_WHITE);
            } else if (tab == 1) {
              draw_str("I2C: 2 fils SDA/SCL (adresses)", 10, 56, false, C_BLUE, C_WHITE);
              draw_str("SPI: 4 fils MISO/MOSI/SCK/CS", 10, 86, false, C_DARK, C_WHITE);
              draw_str("UART: TX/RX asynchrone (bauds)", 10, 116, false, C_DARK, C_WHITE);
            } else {
              draw_str("IPv4 /24 -> 255.255.255.0", 10, 56, false, C_BLUE, C_WHITE);
              draw_str("Nb hotes = 2^(32 - CIDR) - 2", 10, 86, false, C_DARK, C_WHITE);
              draw_str("PWM (MLI): Umoy = alpha . Umax", 10, 116, false, C_RED, C_WHITE);
              draw_str("alpha = t_ON / T (0 <= a <= 1)", 10, 146, false, C_DARK, C_WHITE);
            }
          }
        } else if (mod == 8) { // Archi: Poutres & Materiaux
          if (full) {
            draw_str("Charges G (perm.) + Q (expl.)", 10, 54, false, C_GREEN, C_WHITE);
            draw_str("Cas 1: RA=qL/2 | M0=qL^2/8", 10, 84, false, C_BLACK, C_WHITE);
            draw_str("f = 5qL^4 / (384.E.I)", 10, 112, false, C_DARK, C_WHITE);
            draw_str("Acier 210 | Beton 50 | Bois 12 GPa", 10, 142, false, C_BLUE, C_WHITE);
          }
        } else if (mod == 9) { // Archi: Thermique Rth, U & Flux
          if (tab < 2) {
            if (full) {
              draw_str("Rth =", 10, 62, false, C_BLACK, C_WHITE); draw_frac(54, 69, "e (m)", "lambda", C_BLUE, C_WHITE);
              draw_str("U =", 130, 62, false, C_BLACK, C_WHITE); draw_frac(158, 69, "1", "Rtot", C_RED, C_WHITE);
              draw_str("Rtot = 0.13 + Sum(Rth) + 0.04", 10, 108, false, C_DARK, C_WHITE);
              draw_str("Flux Phi = U . S . dT (Watts)", 10, 142, false, C_GREEN, C_WHITE);
              draw_str("Laine verre lam~0.035 W/m.K", 10, 174, false, C_MUTED, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(therm_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double rth = (therm_f[0].val / 100.0) / therm_f[1].val;
              double rtot = 0.13 + rth + 0.04, U = 1.0 / rtot, phi = U * therm_f[2].val * therm_f[3].val;
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Rth="); p = fmt_float(out1, p, sizeof(out1), rth, 2);
              p = str_append(out1, p, sizeof(out1), " Rtot="); fmt_float(out1, p, sizeof(out1), rtot, 2);
              p = str_append(out2, 0, sizeof(out2), "U="); p = fmt_float(out2, p, sizeof(out2), U, 3);
              p = str_append(out2, p, sizeof(out2), " Phi="); p = fmt_float(out2, p, sizeof(out2), phi, 1); str_append(out2, p, sizeof(out2), "W");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(therm_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(therm_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        } else if (mod == 10) { // Acoustique / Lux / RE2020
          if (full) {
            draw_str("Acoust: L=10.log10(I/I0) dB", 10, 56, false, C_BLACK, C_WHITE);
            draw_str("Doubler puissance -> +3 dB", 10, 86, false, C_DARK, C_WHITE);
            draw_str("Lux: E = Flux(lm) / Surf(m2)", 10, 118, false, C_BLUE, C_WHITE);
            draw_str("RE2020: Bbio, Cep, Ic (CO2)", 10, 150, false, C_GREEN, C_WHITE);
          }
        } else if (mod == 11) { // Energie: Chaine & MCC
          if (tab == 0) {
            if (full) {
              const char *bl[5] = {"ALIM", "DIST", "CONV", "TRAN", "AGIR"};
              for (int b = 0; b < 5; b++) {
                int16_t bx = (int16_t)(6 + b * 63);
                fill_rect(bx, 60, 56, 36, C_SEL); draw_str(bl[b], (int16_t)(bx + 12), 70, false, C_BLACK, C_SEL);
                if (b < 4) fill_rect((int16_t)(bx + 56), 77, 7, 2, C_RED);
              }
              draw_str("MCC: U=E+R.i | E=Ke.w | C=Kc.i", 10, 120, false, C_BLUE, C_WHITE);
              draw_str("Amperem. SERIE | Voltm. DERIV.", 10, 150, false, C_DARK, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_str("Pa=UI  Pu=Cw  eta=", 10, 58, false, C_BLACK, C_WHITE); draw_frac(148, 65, "Pu", "Pa", C_BLUE, C_WHITE);
              draw_str("w=", 10, 98, false, C_BLACK, C_WHITE); draw_frac(30, 105, "2.pi.N", "60", C_BLUE, C_WHITE);
              draw_str("K(mNm/A) / 1000 -> Nm/A", 10, 144, false, C_RED, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 5; i++) draw_calc_row(mcc, i, (int16_t)(48 + i * 22), 20, i == (scroll % 5));
              double w = 2.0*M_PI*mcc[0].val/60.0, K = mcc[3].val/1000.0, cur = mcc[1].val/K, fem = K*w, U = fem + mcc[2].val*cur;
              double Pu = mcc[1].val*w, Pa = U*cur;
              fill_rect(8, 166, 304, 48, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "i="); p = fmt_float(out1, p, sizeof(out1), cur, 2);
              p = str_append(out1, p, sizeof(out1), "A E="); p = fmt_float(out1, p, sizeof(out1), fem, 2);
              p = str_append(out1, p, sizeof(out1), "V U="); p = fmt_float(out1, p, sizeof(out1), U, 2); str_append(out1, p, sizeof(out1), "V");
              p = str_append(out2, 0, sizeof(out2), "Pu="); p = fmt_float(out2, p, sizeof(out2), Pu, 1);
              p = str_append(out2, p, sizeof(out2), "W eta="); p = fmt_float(out2, p, sizeof(out2), (Pa>0)?100*Pu/Pa:0, 1); str_append(out2, p, sizeof(out2), "%");
              draw_str(out1, 12, 173, false, C_WHITE, C_DARK); draw_str(out2, 12, 193, false, C_AMBER, C_DARK);
            } else {
              int oi = prev_scroll % 5, ni = scroll % 5;
              if (oi != ni) { draw_calc_row(mcc, oi, (int16_t)(48 + oi * 22), 20, false); draw_calc_row(mcc, ni, (int16_t)(48 + ni * 22), 20, true); }
            }
          }
        } else if (mod == 12) { // Batteries, PV & AC
          if (tab < 2) {
            if (full) {
              draw_str("Batt: Enom = U.Q (Wh)", 10, 56, false, C_BLACK, C_WHITE);
              draw_str("E_utile = DoD . Enom | t = Eu/P", 10, 86, false, C_BLUE, C_WHITE);
              draw_str("PV: P = Irrad(W/m2) . S . eta", 10, 118, false, C_DARK, C_WHITE);
              draw_str("AC Tri: P = sqrt(3).U.I.cos(phi)", 10, 150, false, C_RED, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(batt_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double enom = batt_f[0].val * batt_f[1].val / 1000.0;
              double eu = enom * (batt_f[2].val / 100.0);
              double aut = (batt_f[3].val > 0) ? (eu * 1000.0) / batt_f[3].val : 0;
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Enom="); p = fmt_float(out1, p, sizeof(out1), enom, 2);
              p = str_append(out1, p, sizeof(out1), "kWh Eut="); p = fmt_float(out1, p, sizeof(out1), eu, 2); str_append(out1, p, sizeof(out1), "kWh");
              p = str_append(out2, 0, sizeof(out2), "Autonomie="); p = fmt_float(out2, p, sizeof(out2), aut, 2);
              p = str_append(out2, p, sizeof(out2), "h I="); p = fmt_float(out2, p, sizeof(out2), batt_f[3].val/batt_f[0].val, 1); str_append(out2, p, sizeof(out2), "A");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(batt_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(batt_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        } else if (mod == 13) { // Thermodynamique Q=mc.dT
          if (tab < 2) {
            if (full) {
              draw_str("Chaleur: Q = m . c . dT (J)", 10, 56, false, C_BLACK, C_WHITE);
              draw_str("Eau liquide: c = 4185 J/(kg.K)", 10, 86, false, C_BLUE, C_WHITE);
              draw_str("Puissance: P = Q / dt (W)", 10, 118, false, C_RED, C_WHITE);
              draw_str("Debit vol: Qv = S . v (m3/s)", 10, 150, false, C_DARK, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(q_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double QJ = q_f[0].val * q_f[1].val * q_f[2].val;
              double PkW = (q_f[3].val > 0) ? (QJ / q_f[3].val) / 1000.0 : 0;
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Q="); p = fmt_float(out1, p, sizeof(out1), QJ/1000.0, 0);
              p = str_append(out1, p, sizeof(out1), "kJ ("); p = fmt_float(out1, p, sizeof(out1), QJ/3.6e6, 2); str_append(out1, p, sizeof(out1), "kWh)");
              p = str_append(out2, 0, sizeof(out2), "Puissance P = "); p = fmt_float(out2, p, sizeof(out2), PkW, 2); str_append(out2, p, sizeof(out2), " kW");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(q_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(q_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        } else if (mod == 14) { // TD F-City
          if (tab < 2) {
            if (full) {
              draw_str("k =", 10, 56, false, C_BLACK, C_WHITE); draw_frac(36, 63, "Z1.Z3", "Z2.Z4", C_BLUE, C_WHITE);
              draw_str("= 0.1005", 90, 56, false, C_BLUE, C_WHITE);
              draw_str("Tr = lmgcosA + Rma + RmgsinA + RF", 10, 100, false, C_DARK, C_WHITE);
              draw_str("Tm=", 10, 140, false, C_BLACK, C_WHITE); draw_frac(40, 147, "Tr.k", "etaT", C_BLUE, C_WHITE);
              draw_str("Ni-Mh 14.4kWh | DoD 80% = 11.52", 10, 184, false, C_MUTED, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(fcity, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double kr = (17.0*13.0)/(50.0*44.0), R = 0.278, al = atan(fcity[1].val/100.0), v = fcity[2].val/3.6;
              double fa = 0.5*1.2*v*v*0.37*2.1, m = fcity[0].val;
              double tr = 0.0104*m*9.81*cos(al) + R*m*9.81*sin(al) + R*fa;
              double tm = (fcity[3].val>0)?(tr*kr)/fcity[3].val:0, wm = v/(R*kr);
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Tr="); p = fmt_float(out1, p, sizeof(out1), tr, 1);
              p = str_append(out1, p, sizeof(out1), "Nm Tm="); p = fmt_float(out1, p, sizeof(out1), tm, 2); str_append(out1, p, sizeof(out1), "Nm");
              p = str_append(out2, 0, sizeof(out2), "wm="); p = fmt_float(out2, p, sizeof(out2), wm, 1);
              p = str_append(out2, p, sizeof(out2), "rd/s P="); p = fmt_float(out2, p, sizeof(out2), (tm*wm)/1000.0, 2); str_append(out2, p, sizeof(out2), "kW");
              draw_str(out1, 12, 168, false, C_WHITE, C_DARK); draw_str(out2, 12, 188, false, C_AMBER, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(fcity, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(fcity, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        } else if (mod == 15) { // SysML & Analyse Fonct.
          if (full) {
            draw_str("Bete a cornes: A qui? Sur quoi? But", 10, 56, false, C_BLUE, C_WHITE);
            draw_str("Pieuvre: FP (2 mil.) | FC (1 mil.)", 10, 86, false, C_DARK, C_WHITE);
            draw_str("SysML: req, uc, bdd, ibd(M/E/I), stm", 10, 118, false, C_BLACK, C_WHITE);
            draw_str("CdCF: Critere + Niveau + Flexib.", 10, 150, false, C_DARK, C_WHITE);
          }
        } else if (mod == 16) { // Definitions
          if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
          int min_i = (tab == 0) ? 0 : (tab == 1) ? 4 : 8;
          int idx = min_i + (scroll % 4);
          const DefItem *d = &DEFS[idx];
          fill_rect(8, 50, 304, 24, C_SEL); draw_str(d->title, 12, 55, false, C_BLACK, C_SEL);
          fill_rect(8, 82, 304, 86, C_BG);
          draw_str(d->line1, 14, 92, false, C_DARK, C_BG);
          draw_str(d->line2, 14, 114, false, C_DARK, C_BG);
          draw_str(d->line3, 14, 136, false, C_DARK, C_BG);
        } else if (mod == 17) { // Conversions SI
          if (tab == 0) {
            if (full) {
              draw_str("1 m/s = 3.6 km/h | w = 2.pi.N / 60", 10, 56, false, C_BLUE, C_WHITE);
              draw_str("1 GPa = 1000 MPa = 1000 N/mm2", 10, 88, false, C_DARK, C_WHITE);
              draw_str("1 kWh = 3.6 MJ | 1 octet = 8 bits", 10, 120, false, C_DARK, C_WHITE);
              draw_str("Pente %: alpha = atan(pente / 100)", 10, 152, false, C_RED, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(conv_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "V="); p = fmt_float(out1, p, sizeof(out1), conv_f[0].val/3.6, 2);
              p = str_append(out1, p, sizeof(out1), "m/s w="); p = fmt_float(out1, p, sizeof(out1), 2.0*M_PI*conv_f[1].val/60.0, 1); str_append(out1, p, sizeof(out1), "rd/s");
              p = str_append(out2, 0, sizeof(out2), "E="); p = fmt_float(out2, p, sizeof(out2), conv_f[2].val*1000.0, 0);
              p = str_append(out2, p, sizeof(out2), "MPa ang="); p = fmt_float(out2, p, sizeof(out2), atan(conv_f[3].val/100.0)*180.0/M_PI, 2); str_append(out2, p, sizeof(out2), "deg");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(conv_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(conv_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        }
      }

      prev_lvl = nav_level;
      prev_mod = mod;
      prev_tab = tab;
      prev_scroll = scroll;
      force_full = false;
      dirty = false;
    }

    eadk_timing_msleep(20);
    uint64_t k = eadk_keyboard_scan();

    if (key_just_pressed(k, eadk_key_home)) {
      nav_level = 0; tab = 0; scroll = 0; dirty = true;
    } else if (nav_level == 0) {
      if (key_just_pressed(k, eadk_key_down)) { cat_idx = (cat_idx + 1) % 5; dirty = true; }
      else if (key_just_pressed(k, eadk_key_up)) { cat_idx = (cat_idx + 4) % 5; dirty = true; }
      else if (key_just_pressed(k, eadk_key_ok) || key_just_pressed(k, eadk_key_exe) || key_just_pressed(k, eadk_key_right)) {
        nav_level = 1; sub_idx = 0; dirty = true;
      }
    } else if (nav_level == 1) {
      int cnt = CATS[cat_idx].count;
      if (key_just_pressed(k, eadk_key_back)) { nav_level = 0; dirty = true; }
      else if (key_just_pressed(k, eadk_key_down)) { sub_idx = (sub_idx + 1) % cnt; dirty = true; }
      else if (key_just_pressed(k, eadk_key_up)) { sub_idx = (sub_idx + cnt - 1) % cnt; dirty = true; }
      else if (key_just_pressed(k, eadk_key_ok) || key_just_pressed(k, eadk_key_exe) || key_just_pressed(k, eadk_key_right)) {
        mod = CATS[cat_idx].first_mod + sub_idx; nav_level = 2; tab = 0; scroll = 0; dirty = true;
      }
    } else {
      int ntabs = get_ntabs(mod);
      if (key_just_pressed(k, eadk_key_back)) { nav_level = 1; scroll = 0; dirty = true; }
      else if (key_just_pressed(k, eadk_key_left)) { tab = (tab + ntabs - 1) % ntabs; scroll = 0; dirty = true; }
      else if (key_just_pressed(k, eadk_key_right)) { tab = (tab + 1) % ntabs; scroll = 0; dirty = true; }
      else if (key_just_pressed(k, eadk_key_down)) { scroll++; dirty = true; }
      else if (key_just_pressed(k, eadk_key_up) && scroll > 0) { scroll--; dirty = true; }
      else if (has_calc_tab(mod, tab) && (key_just_pressed(k, eadk_key_ok) || key_just_pressed(k, eadk_key_exe))) {
        if (mod == 0 && tab == 2) edit_number_popup(bame_f[scroll % 5].label, &bame_f[scroll % 5].val);
        else if (mod == 0 && tab == 3) edit_number_popup(pfs[scroll % 4].label, &pfs[scroll % 4].val);
        else if (mod == 2) edit_number_popup(rdm[scroll % 6].label, &rdm[scroll % 6].val);
        else if (mod == 3) edit_number_popup(frot[scroll % 3].label, &frot[scroll % 3].val);
        else if (mod == 5) edit_number_popup(fm[scroll % 3].label, &fm[scroll % 3].val);
        else if (mod == 6) edit_number_popup(can_f[scroll % 4].label, &can_f[scroll % 4].val);
        else if (mod == 9) edit_number_popup(therm_f[scroll % 4].label, &therm_f[scroll % 4].val);
        else if (mod == 11) edit_number_popup(mcc[scroll % 5].label, &mcc[scroll % 5].val);
        else if (mod == 12) edit_number_popup(batt_f[scroll % 4].label, &batt_f[scroll % 4].val);
        else if (mod == 13) edit_number_popup(q_f[scroll % 4].label, &q_f[scroll % 4].val);
        else if (mod == 14) edit_number_popup(fcity[scroll % 4].label, &fcity[scroll % 4].val);
        else if (mod == 17) edit_number_popup(conv_f[scroll % 4].label, &conv_f[scroll % 4].val);
        force_full = true;
        dirty = true;
      }
    }

    prev_keys = k;
  }
  return 0;
}
`;
}

export function generateMakefile(): string {
  return `CC = arm-none-eabi-gcc
STRIP = arm-none-eabi-strip
NWLINK = npx --yes nwlink@1.0.0

CFLAGS = -std=c99 -Os -Wall $(shell $(NWLINK) eadk-cflags-device)
LDFLAGS = $(shell $(NWLINK) eadk-ldflags-device) -lm

OBJS = target/main.o target/icon.o

all: target/sti2d_ds.nwa

target:
\tmkdir -p target

target/main.o: src/main.c | target
\t$(CC) $(CFLAGS) -c $< -o $@

target/icon.o: src/icon.png | target
\t$(NWLINK) png-icon-o $< $@

target/sti2d_ds.nwa: $(OBJS)
\t$(CC) $(CFLAGS) $(OBJS) $(LDFLAGS) -o $@
\t$(STRIP) --strip-debug $@
\t@echo "Build termine : target/sti2d_ds.nwa"

run: target/sti2d_ds.nwa
\t$(NWLINK) install-nwa $<

clean:
\trm -rf target
`;
}

export function generateGithubWorkflow(): string {
  return `name: Build NumWorks .nwa

on:
  workflow_dispatch:
  push:
    branches: [ main, master ]

jobs:
  build-nwa:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Install ARM Toolchain
        run: |
          sudo apt-get update
          sudo apt-get install -y gcc-arm-none-eabi binutils-arm-none-eabi libnewlib-arm-none-eabi
      - name: Compile .nwa
        run: make
      - name: Upload .nwa artifact
        uses: actions/upload-artifact@v4
        with:
          name: sti2d_ds-nwa
          path: target/sti2d_ds.nwa
`;
}

export function generateReadme(): string {
  return `# STI2D DS Pack — Application Externe NumWorks (.nwa)

Application native C (EADK) pour calculatrice NumWorks (Epsilon 20+ / 23+) avec menu hiérarchique 1ère & Terminale STI2D :
- **1. ITEC** : BAME & PFS (schéma Photo 7 + solveur toutes inconnues AB/P/a/L & 3F), 11 Liaisons Fiche 6 + MacPherson, RDM, Frottement, ACV (10 unités)
- **2. Informatique (SIN)** : Chaîne d'information & Ondes FM, Codage/CAN/Shannon (solveur), IPv4/Bus I2C/SPI/PWM
- **3. Architecture (AC)** : Descente de charges & Poutres, Thermique paroi Rth/U/Flux (solveur), Acoustique/Lux/RE2020
- **4. Énergie (EE)** : Chaîne d'énergie & MCC (solveur), Batteries DoD/PV/AC (solveur), Thermodynamique Q=mcΔT (solveur)
- **5. Tronc Commun (1ère & Tle)** : TD Voiture F-City, SysML & Analyse Fonctionnelle, Définitions, Conversions SI

## Installation sur NumWorks
Branchez votre NumWorks en USB et envoyez \`sti2d_ds.nwa\` via **https://my.numworks.com/apps** (ou \`npx nwlink install-nwa sti2d_ds.nwa\`).
`;
}

export function generatePythonScript(): string {
  return `# STI2D DS PACK (Menu 1ere & Tle STI2D) - NumWorks (kandinsky + ion + math)
# A transferer directement via my.numworks.com/python

from kandinsky import fill_rect, draw_string
from ion import keydown, KEY_UP, KEY_DOWN, KEY_LEFT, KEY_RIGHT, KEY_OK, KEY_BACK, KEY_EXE
from math import pi, sin, cos, atan, fabs
from time import sleep

AMBER = (255, 183, 52)
WHITE = (255, 255, 255)
BLACK = (15, 23, 42)
BG = (241, 245, 249)
SEL = (254, 240, 199)
DARK = (30, 41, 59)
MUTED = (100, 116, 139)
BLUE = (29, 78, 216)
RED = (220, 38, 38)
GREEN = (5, 150, 105)
TEAL = (15, 118, 110)
PURPLE = (109, 40, 217)
BORDER = (203, 213, 225)

CATS = [
  ("1. ITEC (Meca, RDM & ACV)", "ITEC", (0, 1, 2, 3, 4)),
  ("2. Informatique (SIN, CAN, FM)", "SIN", (5, 6, 7)),
  ("3. Architecture (AC & Therm.)", "AC", (8, 9, 10)),
  ("4. Energie (EE, MCC & Batt.)", "EE", (11, 12, 13)),
  ("5. Tronc Commun (1ere & Tle)", "1/T", (14, 15, 16, 17)),
]

MODS = [
  "1.1 BAME & PFS (Photo 7+Calc)",
  "1.2 11 Liaisons F6 & MacPh.",
  "1.3 RDM Flexion & Traction",
  "1.4 Frottement Coulomb (F25)",
  "1.5 ACV (10 Unites) & C2C",
  "2.1 Chaine Info & Ondes FM",
  "2.2 Codage, CAN & Shannon",
  "2.3 IPv4, Bus I2C/SPI & PWM",
  "3.1 Poutres & Materiaux",
  "3.2 Thermique Rth, U & Flux",
  "3.3 Acoustique, Lux & RE2020",
  "4.1 Chaine En. & Moteur MCC",
  "4.2 Batteries DoD, PV & AC",
  "4.3 Thermodynamique Q=mc.dT",
  "5.1 TD Voiture F-City (TP)",
  "5.2 SysML & Analyse Fonct.",
  "5.3 Definitions du cours",
  "5.4 Conversions & Unites SI",
]

LIAISONS = [
  ("Encastrement", "Aucun (0 DDL)", 0, 0x00, ("X","Y","Z"), ("L","M","N"), "2D: {X, Y | N}"),
  ("Pivot axe x", "Axe (A, x)", 1, 0x08, ("X","Y","Z"), ("0","M","N"), "2D: {X, Y | 0}"),
  ("Glissiere x", "Direction x", 1, 0x01, ("0","Y","Z"), ("L","M","N"), "2D: {0, Y | N}"),
  ("Helicoidale", "Axe (A, x) lie", 1, 0x09, ("X","Y","Z"), ("L*","M","N"), "L* = +-p/(2pi).X"),
  ("Pivot gliss.", "Axe (A, x)", 2, 0x09, ("0","Y","Z"), ("0","M","N"), "2D: {0, Y | 0}"),
  ("Spher. doigt", "Centre A, bloq z", 2, 0x18, ("X","Y","Z"), ("0","0","N"), "2D: {X, Y | N}"),
  ("Appui plan", "Normale (A, x)", 3, 0x0E, ("X","0","0"), ("0","M","N"), "2D: {0, Y | N}"),
  ("Rotule", "Centre A", 3, 0x38, ("X","Y","Z"), ("0","0","0"), "2D: {X, Y | 0}"),
  ("Lin. rect.", "Droite (A,y)", 4, 0x1E, ("X","0","0"), ("0","0","N"), "2D: {0, Y | 0}"),
  ("Lin. annul.", "Axe (A, x)", 4, 0x39, ("0","Y","Z"), ("0","0","0"), "2D: {0, Y | 0}"),
  ("Ponctuelle", "Normale (A, x)", 5, 0x3E, ("X","0","0"), ("0","0","0"), "2D: {0, Y | 0}"),
]

MAC_JOINTS = [
  ("Pt A", "Sol(0)->Roue(2)", "Ponctuelle (A, z)", "Pointe sur plan Sol", ("0","0","ZA"), ("0","0","0")),
  ("Pt B", "Fusee(3)->Roue(2)", "Pivot axe (B, x)", "Cylindre + 2 flasques", ("XB","YB","ZB"), ("0","MB","NB")),
  ("Pt C", "Corps(4)->Tige(3)", "Pivot gliss. (C, u)", "Cylindre SANS flasque", ("0","YC","ZC"), ("0","MC","NC")),
  ("Pt D", "Chass.(1)->Corps(4)", "Rotule centre D", "Boule dans cuvette C", ("XD","YD","ZD"), ("0","0","0")),
  ("Pt G", "Chass.(1)->Tri.(5)", "Lin. annul. (G, y)", "Boule dans rigole U", ("XG","0","ZG"), ("0","0","0")),
]

ACV = [
  "Energie prim. -> MJ",
  "Ress. non ren -> kg Sb eq",
  "Eau           -> m3",
  "Effet serre   -> kg CO2 eq",
  "Acidification -> kg SO2 eq",
  "Eutrophisat.  -> kg PO4 3- eq",
  "Ozone         -> kg CFC-11 eq",
  "Oxyd. photo.  -> kg C2H4 eq",
  "Tox. humaine  -> kg 1,4 DCB eq",
  "Ecotoxicite   -> kg 1,4 DCB eq",
]

DEFS = [
  ("Modulant / Porteur (F17)", "Modulant = info utile (BF).", "Porteur = sinusoide HF cste."),
  ("Module FM / Onde EM", "FM: freq varie selon info.", "c=300000 km/s | lambda=c/f."),
  ("BAME & PFS (F15)", "Isoler -> P=mg -> Contact/PAM.", "Sum F=0 et Sum M_A=0."),
  ("RDM & Hooke (F12)", "sigma=N/S<=Re/s | s=E.eps.", "IGz=bh^3/12 > 0."),
  ("I, U, R, MCC (F10)", "I serie, U deriv. U=E+R.i.", "E=Ke.w, C=Kc.i (K/1000)."),
  ("Adherence / Frott. (F25)", "Adh: mu=tan(phi0) statique.", "Indep. masse et aire contact."),
  ("ACV, UF, 3R (F31)", "UF: service/duree/perf.", "3R: Reduire/Reutil./Recycler."),
  ("CAN & Shannon (1ere)", "q=Umax/2^n | fe >= 2.fmax.", "SysML: req, uc, bdd, ibd, stm."),
]

def draw_line(x0, y0, x1, y1, th, c):
  dx, sx = abs(x1 - x0), 1 if x0 < x1 else -1
  dy, sy = -abs(y1 - y0), 1 if y0 < y1 else -1
  err = dx + dy
  while True:
    fill_rect(x0, y0, th, th, c)
    if x0 == x1 and y0 == y1: break
    e2 = 2 * err
    if e2 >= dy: err += dy; x0 += sx
    if e2 <= dx: err += dx; y0 += sy

def draw_circle(cx, cy, r, th, c):
  x, y, err = r, 0, 1 - r
  while x >= y:
    for px, py in ((cx+x,cy+y),(cx+y,cy+x),(cx-y,cy+x),(cx-x,cy+y),(cx-x,cy-y),(cx-y,cy-x),(cx+y,cy-x),(cx+x,cy-y)):
      fill_rect(px, py, th, th, c)
    y += 1
    if err < 0: err += 2*y + 1
    else: x -= 1; err += 2*(y - x + 1)

def draw_liaison(idx, bx, by, bw, bh):
  fill_rect(bx, by, bw, bh, WHITE)
  fill_rect(bx, by, bw, 1, BORDER); fill_rect(bx, by+bh-1, bw, 1, BORDER)
  fill_rect(bx, by, 1, bh, BORDER); fill_rect(bx+bw-1, by, 1, bh, BORDER)
  cx, cy = bx + bw // 2, by + bh // 2
  if idx == 0:
    fill_rect(bx+12, cy+16, bw-30, 3, BLUE)
    for i in range(8): fill_rect(cx-10+i*2, cy+16-i*2, 14-i*2, 2, BLUE)
    draw_line(cx+3, cy, cx+28, cy-22, 2, RED)
  elif idx == 1:
    fill_rect(cx-22, cy-10, 44, 2, BLUE); fill_rect(cx-22, cy+8, 44, 2, BLUE)
    fill_rect(cx-22, cy-10, 2, 20, BLUE); fill_rect(cx+20, cy-10, 2, 20, BLUE)
    fill_rect(cx-38, cy-1, 76, 2, RED)
    fill_rect(cx-28, cy-16, 2, 32, RED); fill_rect(cx+26, cy-16, 2, 32, RED)
  elif idx == 2:
    fill_rect(cx-26, cy-9, 36, 2, BLUE); fill_rect(cx-26, cy+7, 36, 2, BLUE)
    fill_rect(cx-26, cy-9, 2, 18, BLUE); fill_rect(cx+8, cy-9, 2, 18, BLUE)
    fill_rect(cx-42, cy-1, 60, 2, RED)
    fill_rect(cx+24, cy-9, 18, 2, BLUE); fill_rect(cx+24, cy+7, 18, 2, BLUE)
    fill_rect(cx+24, cy-9, 2, 18, BLUE); fill_rect(cx+40, cy-9, 2, 18, BLUE)
    draw_line(cx+26, cy-7, cx+38, cy+5, 2, RED); draw_line(cx+38, cy-7, cx+26, cy+5, 2, RED)
  elif idx == 3:
    fill_rect(cx-24, cy-11, 48, 2, BLUE); fill_rect(cx-24, cy+9, 48, 2, BLUE)
    for px in (-20, -4, 12):
      draw_line(cx+px, cy-9, cx+px+8, cy+8, 2, BLUE); draw_line(cx+px+8, cy+8, cx+px+16, cy-9, 2, BLUE)
    fill_rect(cx-38, cy-1, 76, 2, RED)
  elif idx == 4:
    fill_rect(cx-22, cy-10, 44, 2, BLUE); fill_rect(cx-22, cy+8, 44, 2, BLUE)
    fill_rect(cx-22, cy-10, 2, 20, BLUE); fill_rect(cx+20, cy-10, 2, 20, BLUE)
    fill_rect(cx-40, cy-1, 80, 2, RED)
  elif idx in (5, 7):
    draw_circle(cx, cy, 15, 2, BLUE); fill_rect(cx+6, cy-10, 12, 20, WHITE)
    draw_circle(cx, cy, 9, 2, RED)
    fill_rect(cx+9, cy-1, 24, 2, RED); fill_rect(cx-34, cy-1, 19, 2, BLUE)
    if idx == 5: fill_rect(cx-1, cy-22, 3, 14, RED)
  elif idx == 6:
    fill_rect(cx-30, cy-5, 60, 3, RED); draw_line(cx, cy-5, cx+18, cy-22, 2, RED)
    fill_rect(cx-30, cy+3, 60, 3, BLUE); draw_line(cx, cy+5, cx-18, cy+22, 2, BLUE)
  elif idx == 8:
    fill_rect(cx-24, cy-12, 48, 2, RED)
    draw_line(cx-24, cy-12, cx-8, cy+8, 2, RED); draw_line(cx+24, cy-12, cx+8, cy+8, 2, RED)
    fill_rect(cx-8, cy+8, 16, 2, RED); fill_rect(cx-1, cy-26, 2, 14, RED)
    fill_rect(cx-32, cy+11, 64, 3, BLUE); fill_rect(cx-1, cy+14, 2, 14, BLUE)
  elif idx == 9:
    draw_circle(cx, cy-2, 15, 2, BLUE); fill_rect(cx-18, cy-19, 36, 17, WHITE)
    draw_circle(cx, cy-2, 9, 2, RED); fill_rect(cx-1, cy-26, 2, 15, RED); fill_rect(cx-1, cy+13, 2, 14, BLUE)
  else:
    fill_rect(cx-32, cy+10, 64, 3, BLUE); fill_rect(cx-1, cy+13, 2, 14, BLUE)
    draw_circle(cx, cy, 9, 2, RED); draw_line(cx+6, cy-6, cx+22, cy-22, 2, RED)

def wait_release():
  while any(keydown(k) for k in (KEY_UP, KEY_DOWN, KEY_LEFT, KEY_RIGHT, KEY_OK, KEY_BACK, KEY_EXE)):
    sleep(0.02)

def header(t, r=""):
  fill_rect(0, 0, 320, 20, AMBER)
  draw_string(t, 6, 2, BLACK, AMBER)
  if r: draw_string(r, 236, 2, DARK, AMBER)

def ask_float(label, current):
  fill_rect(0, 195, 320, 45, DARK)
  draw_string("Saisie: " + label, 8, 200, AMBER, DARK)
  draw_string("Actuel: " + str(current), 8, 218, WHITE, DARK)
  try:
    v = input(label + " [" + str(current) + "] = ")
    return float(v) if v.strip() != "" else current
  except Exception:
    return current

def run():
  lvl, cat_i, sub_i, mod, tab, scr = 0, 0, 0, 0, 0, 0
  p_lvl, p_cat, p_sub, p_mod, p_tab, p_scr = -1, -1, -1, -1, -1, -1
  force_full = True

  bame_v = [0.0, 15000.0, 10500.0, 10.0, 3.0]
  pfs_v = [500.0, -90.0, 30.0, 150.0]
  rdm_v = [8.0, 2.1, 1200.0, 50.0, 120.0, 210.0]
  frot_v = [10.0, 19.0, 0.35]
  fm_v = [5000.0, 3000.0, 500.0]
  can_v = [5.0, 10.0, 3.2, 1000.0]
  th_v = [20.0, 0.035, 12.0, 20.0]
  mcc_v = [2400.0, 0.17, 1.5, 40.52, 0.316]
  bat_v = [72.0, 200.0, 80.0, 3410.0]
  q_v = [150.0, 4185.0, 35.0, 3600.0]
  fc_v = [870.0, 10.0, 10.0, 0.95]
  conv_v = [10.0, 2400.0, 210.0, 10.0]

  while True:
    full = force_full or (lvl != p_lvl) or (mod != p_mod) or (tab != p_tab)
    if full: fill_rect(0, 0, 320, 240, WHITE)

    if lvl == 0:
      if full:
        header("STI2D 1ERE & TLE", "5 Fil.")
        for i, c in enumerate(CATS):
          bg = SEL if i == cat_i else BG
          fill_rect(8, 28 + i*36, 304, 30, bg)
          draw_string(c[0], 14, 34 + i*36, BLACK, bg)
          draw_string(c[1], 272, 34 + i*36, MUTED, bg)
        draw_string("OK: Sous-menu | Haut/Bas", 8, 220, MUTED, WHITE)
      elif cat_i != p_cat:
        for i in (p_cat, cat_i):
          bg = SEL if i == cat_i else BG
          fill_rect(8, 28 + i*36, 304, 30, bg)
          draw_string(CATS[i][0], 14, 34 + i*36, BLACK, bg)
          draw_string(CATS[i][1], 272, 34 + i*36, MUTED, bg)
    elif lvl == 1:
      subs = CATS[cat_i][2]
      if full:
        header(CATS[cat_i][0], "BACK")
        for i, m_id in enumerate(subs):
          bg = SEL if i == sub_i else BG
          fill_rect(8, 28 + i*34, 304, 28, bg)
          draw_string(MODS[m_id], 14, 33 + i*34, BLACK, bg)
        draw_string("OK: Ouvrir | BACK: Filieres", 8, 220, MUTED, WHITE)
      elif sub_i != p_sub:
        for i in (p_sub, sub_i):
          if 0 <= i < len(subs):
            bg = SEL if i == sub_i else BG
            fill_rect(8, 28 + i*34, 304, 28, bg)
            draw_string(MODS[subs[i]], 14, 33 + i*34, BLACK, bg)
    else:
      ntabs = 4 if mod in (0, 1) else (2 if mod == 17 else 3)
      if full:
        header(MODS[mod], "BACK")
        tabs = ["Cours", "Formules", "Calcul"]
        if mod == 0: tabs = ["Methode", "Ex.BAME", "Calc.AB", "Calc.3F"]
        elif mod == 1: tabs = ["Schema", "Torseur", "Cas 2D", "MacPh."]
        elif mod == 17: tabs = ["Tab.SI", "Convert"]
        tw = 320 // ntabs
        for t_i, t_lbl in enumerate(tabs):
          bg = WHITE if t_i == tab else BG
          fill_rect(t_i*tw, 20, tw, 20, bg)
          draw_string(t_lbl, t_i*tw + 4, 22, BLACK if t_i == tab else MUTED, bg)
        fill_rect(0, 40, 320, 1, BORDER)

      if mod == 0:
        if tab == 0 and full:
          for i, s in enumerate(("1. Isoler solide (2)", "2. Dist: P=m.g (9.81)", "3. Contact: appuis 0,1/PAM", "4. Tab: Pt/Dir/Sens/N", "5. PFS: Sum F=0, Sum M=0")):
            draw_string(s, 10, 48 + i*26, BLACK, WHITE)
        elif tab == 1:
          if not full: fill_rect(0, 42, 320, 178, WHITE)
          if scr % 2 == 0:
            draw_string("Photo 7: Solide 2 sur 0(A), 1(B)", 8, 43, TEAL, WHITE)
            fill_rect(8, 60, 304, 58, BG)
            fill_rect(26, 86, 260, 8, TEAL); draw_string("2", 290, 82, TEAL, BG)
            fill_rect(44, 64, 2, 22, BLUE); draw_string("A(0->2)=10500N", 50, 62, BLUE, BG)
            fill_rect(264, 64, 2, 22, RED); draw_string("B=4500N", 204, 62, RED, BG)
            fill_rect(112, 94, 2, 20, BLACK); draw_string("G(Terre->2)=15000N", 118, 97, BLACK, BG)
            draw_string("A=Pb/L=10500N | B=Pa/L=4500N", 10, 134, DARK, WHITE)
          else:
            draw_string("Ex 2: 3 Forces conc. en I", 8, 48, DARK, WHITE)
            draw_string("P=500N | FA=433N | FB=250N", 10, 84, BLUE, WHITE)
        elif tab == 2:
          lbls = ["Inc(0AB/1P/2a/3L)", "Poids P(N)", "A(0->2)(N)", "L(m)", "a(m)"]
          if full:
            for i in range(5):
              bg = SEL if scr%5 == i else BG
              fill_rect(8, 46+i*22, 304, 20, bg)
              draw_string("%s: %.4g" % (lbls[i], bame_v[i]), 12, 48+i*22, BLACK, bg)
            md = int(round(bame_v[0])) % 4
            P, A, L, a = bame_v[1], bame_v[2], bame_v[3], bame_v[4]
            B = 0.0
            if md == 0 and L > 0: B = P*a/L; A = P - B
            elif md == 1 and L > 0 and L-a > 0: P = A*L/(L-a); B = P - A
            elif md == 2 and P > 0 and L > 0: B = P - A; a = B*L/P
            elif md == 3 and P-A > 0: B = P - A; L = P*a/B
            fill_rect(8, 162, 304, 54, DARK)
            draw_string("A=%.1fN B=%.1fN P=%.0fN" % (A, B, P), 12, 168, AMBER, DARK)
            draw_string("m=%.1fkg a=%.2fm L=%.2fm" % (P/9.81, a, L), 12, 188, WHITE, DARK)
          else:
            for idx_u in (p_scr%5, scr%5):
              bg = SEL if idx_u == scr%5 else BG
              fill_rect(8, 46+idx_u*22, 304, 20, bg)
              draw_string("%s: %.4g" % (lbls[idx_u], bame_v[idx_u]), 12, 48+idx_u*22, BLACK, bg)
        else:
          lbls = ["F1(N)", "a1(d)", "a2(d)", "a3(d)"]
          if full:
            for i in range(4):
              bg = SEL if scr%4 == i else BG
              fill_rect(8, 48+i*24, 304, 21, bg); draw_string("%s: %.4g" % (lbls[i], pfs_v[i]), 14, 50+i*24, BLACK, bg)
            a1, a2, a3 = [x*pi/180 for x in pfs_v[1:]]
            det = cos(a2)*sin(a3) - sin(a2)*cos(a3)
            fill_rect(8, 160, 304, 48, DARK)
            if fabs(det) > 1e-6:
              f1x, f1y = pfs_v[0]*cos(a1), pfs_v[0]*sin(a1)
              f2 = (-f1x*sin(a3)+f1y*cos(a3))/det; f3 = (cos(a2)*-f1y+sin(a2)*f1x)/det
              draw_string("F2=%.1fN F3=%.1fN" % (fabs(f2), fabs(f3)), 14, 174, AMBER, DARK)
      elif mod == 1:
        if not full: fill_rect(0, 42, 320, 178, WHITE)
        if tab == 3:
          mj = MAC_JOINTS[scr % 5]
          fill_rect(8, 45, 304, 20, SEL); draw_string("%s: %s" % (mj[0], mj[2]), 12, 47, BLACK, SEL)
          draw_string(mj[1], 10, 70, BLUE, WHITE); draw_string(mj[3], 10, 92, DARK, WHITE)
          draw_string("Fx:%s Fy:%s Fz:%s" % mj[4], 16, 126, BLUE, WHITE)
          draw_string("L:%s M:%s N:%s" % mj[5], 16, 150, RED, WHITE)
        else:
          idx = scr % 11; li = LIAISONS[idx]
          fill_rect(8, 45, 304, 20, SEL); draw_string("%d/11 %s (%d DDL)" % (idx+1, li[0], li[2]), 12, 47, BLACK, SEL)
          if tab == 0:
            draw_liaison(idx, 8, 84, 118, 114)
            draw_string("Fx:%s Fy:%s Fz:%s" % li[4], 136, 100, BLUE, WHITE)
            draw_string("L:%s M:%s N:%s" % li[5], 136, 128, RED, WHITE)
          elif tab == 1:
            draw_liaison(idx, 8, 84, 114, 114)
            draw_string("Fx:%s | L:%s" % (li[4][0], li[5][0]), 136, 100, BLUE, WHITE)
            draw_string("Fy:%s | M:%s" % (li[4][1], li[5][1]), 136, 124, BLUE, WHITE)
            draw_string("Fz:%s | N:%s" % (li[4][2], li[5][2]), 136, 148, BLUE, WHITE)
          else:
            draw_string(li[6], 16, 100, BLUE, WHITE)
      elif mod in (6, 9, 12, 13, 14, 17) and ((mod == 17 and tab == 1) or (mod != 17 and tab == 2)):
        arr = can_v if mod==6 else th_v if mod==9 else bat_v if mod==12 else q_v if mod==13 else fc_v if mod==14 else conv_v
        lbls = ["Umax","Bits","Umes","fmax"] if mod==6 else ["e(cm)","lam","S(m2)","dT"] if mod==9 else ["U(V)","Q(Ah)","DoD%","P(W)"] if mod==12 else ["m(kg)","c","dT","dt(s)"] if mod==13 else ["Masse","Pente%","Vit","etaT"] if mod==14 else ["km/h","tr/m","GPa","Pente%"]
        if full:
          for i in range(4):
            bg = SEL if scr%4 == i else BG
            fill_rect(8, 48+i*24, 304, 21, bg); draw_string("%s=%.4g" % (lbls[i], arr[i]), 14, 50+i*24, BLACK, bg)
          fill_rect(8, 158, 304, 52, DARK)
          if mod == 6:
            lv = 2**arr[1]; q = arr[0]/lv
            draw_string("q=%.2fmV Code=%d fe>=%.0fHz" % (q*1000, round(arr[2]/q), 2*arr[3]), 12, 174, AMBER, DARK)
          elif mod == 9:
            rt = 0.13 + (arr[0]/100)/arr[1] + 0.04; U = 1/rt
            draw_string("Rtot=%.2f U=%.3f Phi=%.1fW" % (rt, U, U*arr[2]*arr[3]), 12, 174, AMBER, DARK)
          elif mod == 12:
            eu = arr[0]*arr[1]*arr[2]/100000.0
            draw_string("Eut=%.2fkWh t=%.2fh" % (eu, eu*1000/arr[3]), 12, 174, AMBER, DARK)
          elif mod == 13:
            Q = arr[0]*arr[1]*arr[2]
            draw_string("Q=%.0fkJ P=%.2fkW" % (Q/1000, Q/arr[3]/1000), 12, 174, AMBER, DARK)
          elif mod == 14:
            kr = (17*13)/(50*44); R=0.278; al=atan(arr[1]/100); v=arr[2]/3.6
            tr = 0.0104*arr[0]*9.81*cos(al)+R*arr[0]*9.81*sin(al)+R*0.5*1.2*v*v*0.37*2.1
            tm = tr*kr/arr[3]; wm=v/(R*kr)
            draw_string("Tm=%.2fNm P=%.2fkW" % (tm, tm*wm/1000), 12, 174, AMBER, DARK)
          else:
            draw_string("%.2fm/s %.1frd/s %.1fdeg" % (arr[0]/3.6, 2*pi*arr[1]/60, atan(arr[3]/100)*180/pi), 12, 174, AMBER, DARK)
        else:
          for idx_u in (p_scr%4, scr%4):
            bg = SEL if idx_u == scr%4 else BG
            fill_rect(8, 48+idx_u*24, 304, 21, bg); draw_string("%s=%.4g" % (lbls[idx_u], arr[idx_u]), 14, 50+idx_u*24, BLACK, bg)
      elif mod == 4 and tab == 0:
        idx = scr % 10; st = max(0, idx - 5)
        if not full: fill_rect(0, 42, 320, 178, WHITE)
        for i in range(6):
          if st + i < 10:
            bg = SEL if st+i == idx else BG
            fill_rect(8, 48+i*24, 304, 21, bg); draw_string(ACV[st+i], 12, 50+i*24, BLACK, bg)
      elif mod == 16:
        if not full: fill_rect(0, 42, 320, 178, WHITE)
        d = DEFS[scr % len(DEFS)]
        fill_rect(8, 52, 304, 24, SEL); draw_string(d[0], 12, 56, BLACK, SEL)
        draw_string(d[1], 12, 92, DARK, WHITE); draw_string(d[2], 12, 114, DARK, WHITE)
      else:
        if full:
          draw_string(MODS[mod], 12, 56, BLUE, WHITE)
          draw_string("Voir onglet Calcul ou Cours ->", 12, 92, DARK, WHITE)

    p_lvl, p_cat, p_sub, p_mod, p_tab, p_scr = lvl, cat_i, sub_i, mod, tab, scr
    force_full = False

    while True:
      if keydown(KEY_DOWN):
        if lvl == 0: cat_i = (cat_i + 1) % 5
        elif lvl == 1: sub_i = (sub_i + 1) % len(CATS[cat_i][2])
        else: scr += 1
        wait_release(); break
      if keydown(KEY_UP):
        if lvl == 0: cat_i = (cat_i - 1) % 5
        elif lvl == 1: sub_i = (sub_i - 1) % len(CATS[cat_i][2])
        elif scr > 0: scr -= 1
        wait_release(); break
      if keydown(KEY_LEFT) and lvl == 2:
        tab = (tab - 1) % ntabs; scr = 0; wait_release(); break
      if keydown(KEY_RIGHT):
        if lvl == 0: lvl = 1; sub_i = 0; wait_release(); break
        elif lvl == 1: mod = CATS[cat_i][2][sub_i]; lvl = 2; tab = 0; scr = 0; wait_release(); break
        else: tab = (tab + 1) % ntabs; scr = 0; wait_release(); break
      if keydown(KEY_BACK) and lvl > 0:
        lvl -= 1; scr = 0; wait_release(); break
      if keydown(KEY_OK) or keydown(KEY_EXE):
        wait_release()
        if lvl == 0: lvl = 1; sub_i = 0; break
        elif lvl == 1: mod = CATS[cat_i][2][sub_i]; lvl = 2; tab = 0; scr = 0; break
        elif mod == 0 and tab == 2: bame_v[scr%5] = ask_float("Val", bame_v[scr%5]); force_full = True; break
        elif mod == 0 and tab == 3: pfs_v[scr%4] = ask_float("Val", pfs_v[scr%4]); force_full = True; break
        elif mod == 6 and tab == 2: can_v[scr%4] = ask_float("Val", can_v[scr%4]); force_full = True; break
        elif mod == 9 and tab == 2: th_v[scr%4] = ask_float("Val", th_v[scr%4]); force_full = True; break
        elif mod == 12 and tab == 2: bat_v[scr%4] = ask_float("Val", bat_v[scr%4]); force_full = True; break
        elif mod == 13 and tab == 2: q_v[scr%4] = ask_float("Val", q_v[scr%4]); force_full = True; break
        elif mod == 14 and tab == 2: fc_v[scr%4] = ask_float("Val", fc_v[scr%4]); force_full = True; break
        elif mod == 17 and tab == 1: conv_v[scr%4] = ask_float("Val", conv_v[scr%4]); force_full = True; break
      sleep(0.02)

run()
`;
}

export async function generateIconPngBytes(): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = 55;
  canvas.height = 56;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 55, 56);
    ctx.fillStyle = '#FFB734';
    ctx.fillRect(4, 4, 47, 16);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('STI2D', 11, 15);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('DS.NWA', 6, 36);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '8px monospace';
    ctx.fillText('BAME·RDM', 7, 48);
  }
  return new Promise((resolve) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        resolve(new Uint8Array());
        return;
      }
      const buf = await blob.arrayBuffer();
      resolve(new Uint8Array(buf));
    }, 'image/png');
  });
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export interface ZipEntryInput {
  path: string;
  data: Uint8Array | string;
}

export function buildZipBlob(entries: ZipEntryInput[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path);
    const dataBytes =
      typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data;
    const crc = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const cp of centralParts) centralSize += cp.length;

  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, endRecord] as BlobPart[], {
    type: 'application/zip',
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function downloadPrebuiltNwa(): Promise<number> {
  const res = await fetch('/sti2d_ds.nwa', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const buf = await res.arrayBuffer();
  const bytes = new Uint8Array(buf);
  if (
    bytes.length < 4 ||
    bytes[0] !== 0x7f ||
    bytes[1] !== 0x45 ||
    bytes[2] !== 0x4c ||
    bytes[3] !== 0x46
  ) {
    throw new Error('Fichier .nwa invalide (en-tête ELF manquant)');
  }
  const blob = new Blob([bytes], { type: 'application/octet-stream' });
  triggerBlobDownload(blob, 'sti2d_ds.nwa');
  return bytes.length;
}
