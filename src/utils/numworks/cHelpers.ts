export function getCHelpersSource(): string {
  return `#include <eadk.h>
#include <math.h>
#include <stdbool.h>
#include <stdint.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

const char eadk_app_name[] __attribute__((section(".rodata.eadk_app_name"))) = "STI2D Pack";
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
#define C_INDIGO  0x41B7
#define C_LAUNCH_BG  0x21A6
#define C_LAUNCH_STR 0x2A07
#define C_TILE_BG    0x1945
#define C_GOLD       0xF669
#define C_LAUNCH_BAR 0x1104

static uint64_t prev_keys = 0;

static bool key_just_pressed(uint64_t state, eadk_key_t key) {
  uint64_t mask = 1ULL << key;
  return (state & mask) && !(prev_keys & mask);
}

static void fill_rect(int16_t x, int16_t y, int16_t w, int16_t h, eadk_color_t c) {
  if (w <= 0 || h <= 0) return;
  if (x < 0) { w += x; x = 0; }
  if (y < 0) { h += y; y = 0; }
  if (x >= 320 || y >= 240) return;
  if (x + w > 320) w = (int16_t)(320 - x);
  if (y + h > 240) h = (int16_t)(240 - y);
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
  int guard = 0;
  while (guard++ < 800) {
    fill_rect(x0, y0, thick, thick, c);
    if (x0 == x1 && y0 == y1) break;
    int16_t e2 = (int16_t)(2 * err);
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

static void draw_circle_outline(int16_t cx, int16_t cy, int16_t r, int16_t thick, eadk_color_t c) {
  int16_t x = r, y = 0, err = (int16_t)(1 - x);
  while (x >= y) {
    fill_rect((int16_t)(cx + x), (int16_t)(cy + y), thick, thick, c);
    fill_rect((int16_t)(cx + y), (int16_t)(cy + x), thick, thick, c);
    fill_rect((int16_t)(cx - y), (int16_t)(cy + x), thick, thick, c);
    fill_rect((int16_t)(cx - x), (int16_t)(cy + y), thick, thick, c);
    fill_rect((int16_t)(cx - x), (int16_t)(cy - y), thick, thick, c);
    fill_rect((int16_t)(cx - y), (int16_t)(cy - x), thick, thick, c);
    fill_rect((int16_t)(cx + y), (int16_t)(cy - x), thick, thick, c);
    fill_rect((int16_t)(cx + x), (int16_t)(cy - y), thick, thick, c);
    y++;
    if (err < 0) err += (int16_t)(2 * y + 1);
    else { x--; err += (int16_t)(2 * (y - x + 1)); }
  }
}

static void draw_header(const char *title, const char *right_hint) {
  fill_rect(0, 0, 320, 20, C_AMBER);
  draw_str(title, 6, 3, false, C_BLACK, C_AMBER);
  draw_str(right_hint, 240, 3, false, C_DARK, C_AMBER);
}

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
  if (isnan(val) || isinf(val)) {
    return str_append(dst, pos, max_len, "err");
  }
  if (fabs(val) < 1e-9) val = 0.0;
  if (val < 0.0) {
    if (pos < max_len - 1) dst[pos++] = '-';
    val = -val;
  }
  if (val >= 1e7) {
    int exp = 0;
    while (val >= 10.0) { val /= 10.0; exp++; }
    pos = fmt_float(dst, pos, max_len, val, 2);
    pos = str_append(dst, pos, max_len, "e");
    return fmt_int(dst, pos, max_len, exp);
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

static int fmt_bin8(char *dst, int pos, int max_len, uint8_t v) {
  for (int b = 7; b >= 0 && pos < max_len - 1; b--) {
    dst[pos++] = ((v >> b) & 1) ? '1' : '0';
  }
  dst[pos] = '\\0';
  return pos;
}

static int fmt_hex2(char *dst, int pos, int max_len, uint8_t v) {
  const char *hex = "0123456789ABCDEF";
  if (pos < max_len - 1) dst[pos++] = hex[(v >> 4) & 0xF];
  if (pos < max_len - 1) dst[pos++] = hex[v & 0xF];
  dst[pos] = '\\0';
  return pos;
}

static int fmt_ipv4(char *dst, int pos, int max_len, uint8_t a, uint8_t b, uint8_t c, uint8_t d) {
  pos = fmt_int(dst, pos, max_len, a); pos = str_append(dst, pos, max_len, ".");
  pos = fmt_int(dst, pos, max_len, b); pos = str_append(dst, pos, max_len, ".");
  pos = fmt_int(dst, pos, max_len, c); pos = str_append(dst, pos, max_len, ".");
  return fmt_int(dst, pos, max_len, d);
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

  fill_rect(20, 74, 280, 92, C_WHITE);
  fill_rect(20, 74, 280, 20, C_DARK);
  fill_rect(20, 74, 280, 1, C_BLACK);
  fill_rect(20, 165, 280, 1, C_BLACK);
  fill_rect(20, 74, 1, 92, C_BLACK);
  fill_rect(299, 74, 1, 92, C_BLACK);
  draw_str(prompt, 28, 77, false, C_WHITE, C_DARK);
  draw_str("0-9 . (-) DEL | OK:Valider BACK:Annul", 24, 146, false, C_MUTED, C_WHITE);

  while (!done) {
    if (box_dirty) {
      fill_rect(32, 106, 256, 26, C_BG);
      draw_str(buf, 38, 112, true, C_BLACK, C_BG);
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

static void draw_calc_row(const Field *fields, int idx, int16_t y, int16_t h, bool selected) {
  char out[56];
  int p = 0;
  p = str_append(out, p, sizeof(out), fields[idx].label);
  p = str_append(out, p, sizeof(out), ": ");
  p = fmt_float(out, p, sizeof(out), fields[idx].val, 3);
  p = str_append(out, p, sizeof(out), " ");
  str_append(out, p, sizeof(out), fields[idx].unit);
  eadk_color_t bg = selected ? C_SEL : C_BG;
  fill_rect(8, y, 304, h, bg);
  draw_str(out, 14, (int16_t)(y + 2), false, C_BLACK, bg);
}
`;
}
