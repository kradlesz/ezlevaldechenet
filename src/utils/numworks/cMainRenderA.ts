export function getCMainRenderASource(): string {
  return `
static int get_ntabs(int m) {
  if (m == 7 || m == 9 || m == 17 || m == 19) return 4;
  return 3;
}

static bool has_calc_tab(int m, int t) {
  if ((m == 0 || m == 1) && t == 2) return true;
  if (m == 3 && t == 1) return true;
  if (m == 4 && t == 1) return true;
  if ((m == 5 || m == 6) && t == 2) return true;
  if (m == 7 && (t == 2 || t == 3)) return true;
  if (m == 8 && (t == 1 || t == 2)) return true;
  if ((m == 10 || m == 11 || m == 12 || m == 13 || m == 15 || m == 18 || m == 21 || m == 23) && t == 2) return true;
  if (m == 14 && (t == 1 || t == 2)) return true;
  if (m == 17 && (t == 2 || t == 3)) return true;
  if (m == 19 && t == 3) return true;
  if (m == 20 && t == 0) return true;
  return false;
}

static void sync_tp_ee_labels(Field tp[5], bool reset_vals) {
  int mode = ((int)round(tp[0].val)) % 5;
  if (mode < 0) mode += 5;
  tp[0].val = (double)mode;
  static const char *L[5][4] = {
    {"Deb. Qv", "Ecart dT", "Puis. Pa", "dH evap"},
    {"Eclair. E", "Surf a.b", "Flux F", "LOR eta"},
    {"Pres. P", "Deb. Q", "P_elec", "H_opt"},
    {"Course d", "Duree t", "Rayon R", "Omega w"},
    {"Vent V", "Rayon r", "Vit. n", "Sync ns"}
  };
  static const char *U[5][4] = {
    {"m3/m", "degC", "W", "kJ/kg"},
    {"lux", "m2", "lm", "0-1"},
    {"bar", "L/h", "W", "mCE"},
    {"m", "s", "m", "rd/s"},
    {"km/h", "m", "tr/m", "tr/m"}
  };
  static const double D[5][4] = {
    {17.0, 12.0, 2500.0, 165.0},
    {500.0, 40.0, 3600.0, 0.80},
    {2.5, 3600.0, 650.0, 25.0},
    {1.8, 45.0, 0.04, 1.0},
    {36.0, 2.0, 1440.0, 1500.0}
  };
  for (int i = 0; i < 4; i++) {
    tp[i + 1].label = L[mode][i];
    tp[i + 1].unit = U[mode][i];
    if (reset_vals) tp[i + 1].val = D[mode][i];
  }
}

static void init_eq_state(int eq_i, double vals[4], uint8_t uidx[4], int *unk) {
  const EqDef *e = &EQS[eq_i];
  for (int i = 0; i < 4; i++) {
    vals[i] = e->def_val[i];
    uidx[i] = e->def_uidx[i];
  }
  *unk = 0;
}

int main(int argc, char *argv[]) {
  (void)argc;
  (void)argv;

  int nav_level = 0; // 0: Home (Maths/Physique/Specialite/Solveur), 1: Spec (ITEC/SIN/AC/EE), 2: Sub-menu, 3: Active module
  int home_idx = 0;
  int spec_idx = 0;
  int cat_idx = 0;
  int sub_idx = 0;
  int mod = 0;
  int tab = 0;
  int scroll = 0;

  int prev_lvl = -1;
  int prev_home = -1;
  int prev_spec = -1;
  int prev_sub = -1;
  int prev_mod = -1;
  int prev_tab = -1;
  int prev_scroll = -1;
  bool force_full = true;

  Field quad_f[4] = {{"Coeff a", "", 1}, {"Coeff b", "", -3}, {"Coeff c", "", 2}, {"Tang. x0", "", 2}};
  Field cpx_f[2]  = {{"Re(z) a", "", 1}, {"Im(z) b", "", 1.732}};
  Field sui_f[4]  = {{"Type(0Ar/1Ge)", "", 1}, {"u0", "", 100}, {"Raison r/q", "", 1.05}, {"Rang n", "", 10}};

  Field meca_f[3] = {{"Masse m", "kg", 10}, {"Vitesse v", "m/s", 5}, {"Hauteur h", "m", 4}};
  Field elec_f[4] = {{"Ue", "V", 12}, {"R1", "kOhm", 10}, {"R2", "kOhm", 10}, {"Cond. C", "uF", 47}};
  Field pc_f[4]   = {{"Masse m", "g", 5.84}, {"Masse mol M", "g/mol", 58.44}, {"Volume V", "L", 0.5}, {"pH", "-", 3.0}};

  Field bame_f[5]  = {{"Inc(0AB/1P/2a/3L)", "", 0}, {"Poids P", "N", 15000}, {"A(0->2)", "N", 10500}, {"Portee L", "m", 10}, {"Pos. a", "m", 3}};
  Field pfs[4]     = {{"F1", "N", 500}, {"a1", "deg", -90}, {"a2", "deg", 30}, {"a3", "deg", 150}};
  Field verin_f[5] = {{"Inc(0F/1p/2D/3d)", "", 0}, {"Pression p", "bar", 6}, {"Alesage D", "mm", 80}, {"Tige d", "mm", 25}, {"Effort F", "N", 3015.9}};
  Field pot_f[5]   = {{"Inc(0Fv/1Pmax)", "", 0}, {"Portee L_AC", "m", 2.4}, {"Att. d_AB", "m", 1.2}, {"Angle alp", "deg", 30}, {"Charge P/Fv", "N", 1000}};
  Field rdm[6]     = {{"L", "m", 8}, {"a", "m", 2.1}, {"P", "N", 1200}, {"b", "mm", 50}, {"h", "mm", 120}, {"E", "GPa", 210}};
  Field frot[3]    = {{"Masse", "kg", 10}, {"Angle", "deg", 19}, {"Mu", "-", 0.35}};

  Field fm[3]     = {{"f1 max", "Hz", 5000}, {"f2 min", "Hz", 3000}, {"fm", "Hz", 500}};
  Field can_f[4]  = {{"Umax", "V", 5}, {"Bits n", "bits", 10}, {"Umes", "V", 3.2}, {"fmax", "Hz", 1000}};
  Field ip_f[5]   = {{"Octet 1", "", 192}, {"Octet 2", "", 168}, {"Octet 3", "", 1}, {"Octet 4", "", 45}, {"CIDR /n", "", 24}};
  Field bin_f[2]  = {{"Val A (0-255)", "", 192}, {"Val B (0-255)", "", 255}};

  Field therm_f[4] = {{"Epais e", "cm", 20}, {"Lambda", "W/mK", 0.035}, {"Surf S", "m2", 12}, {"DeltaT", "K", 20}};
  Field mcc[5]     = {{"N", "tr/m", 2400}, {"C", "Nm", 0.17}, {"R", "Ohm", 1.5}, {"K", "mNm/A", 40.52}, {"k", "-", 0.316}};
  Field batt_f[4]  = {{"U", "V", 72}, {"Cap. Q", "Ah", 200}, {"DoD", "%", 80}, {"Puis P", "W", 3410}};
  Field q_f[4]     = {{"Masse m", "kg", 150}, {"c(eau=4185)", "J/kgK", 4185}, {"DeltaT", "K", 35}, {"Duree dt", "s", 3600}};
  Field fcity[4]   = {{"Masse", "kg", 870}, {"Pente", "%", 10}, {"Vit.", "km/h", 10}, {"etaT", "-", 0.95}};
  Field conv_f[4]  = {{"Vit.", "km/h", 10}, {"Regime", "tr/m", 2400}, {"Young", "GPa", 210}, {"Pente", "%", 10}};
  Field tp_ee_f[5] = {{"TP(0:PAC 1:Lux 2:Pmp 3:Vol 4:Eol)", "mode", 0}, {"Deb. Qv", "m3/m", 17}, {"Ecart dT", "degC", 12}, {"Puis. Pa", "W", 2500}, {"dH evap", "kJ/kg", 165}};

  int eq_idx = 0;
  int eq_unk = 0;
  double eq_vals[4];
  uint8_t eq_uidx[4];
  init_eq_state(0, eq_vals, eq_uidx, &eq_unk);

  bool dirty = true;

  while (1) {
    if (dirty) {
      bool full = force_full || (nav_level != prev_lvl) || (mod != prev_mod) || (tab != prev_tab);
      if (full) {
        if (nav_level < 3) draw_launcher_bg_rect(0, 0, 320, 240);
        else fill_rect(0, 0, 320, 240, C_WHITE);
      }

      if (nav_level == 0) {
        if (full) {
          draw_str("Applications", 16, 4, false, C_GOLD, C_LAUNCH_BG);
          fill_rect(16, 20, 88, 2, C_GOLD);
          draw_str("STI2D & Sciences", 184, 5, false, C_WHITE, C_LAUNCH_BG);
          for (int i = 0; i < 4; i++) {
            draw_launcher_item(i, 4, HOME_SHORT[i], 0, i, i == home_idx);
          }
        } else if (home_idx != prev_home) {
          if (prev_home >= 0 && prev_home < 4) draw_launcher_item(prev_home, 4, HOME_SHORT[prev_home], 0, prev_home, false);
          draw_launcher_item(home_idx, 4, HOME_SHORT[home_idx], 0, home_idx, true);
        }
        if (full || home_idx != prev_home) {
          fill_rect(0, 214, 320, 26, C_LAUNCH_BAR);
          draw_str(HOME_LABELS[home_idx], 10, 219, false, C_GOLD, C_LAUNCH_BAR);
          draw_str("OK", 296, 219, false, C_WHITE, C_LAUNCH_BAR);
        }
        prev_home = home_idx;
      } else if (nav_level == 1) {
        if (full) {
          draw_str("Specialite STI2D", 16, 4, false, C_GOLD, C_LAUNCH_BG);
          fill_rect(16, 20, 114, 2, C_GOLD);
          draw_str("BACK: Menu", 232, 5, false, C_WHITE, C_LAUNCH_BG);
          for (int i = 0; i < 4; i++) {
            draw_launcher_item(i, 4, SPEC_SHORT[i], 1, i, i == spec_idx);
          }
        } else if (spec_idx != prev_spec) {
          if (prev_spec >= 0 && prev_spec < 4) draw_launcher_item(prev_spec, 4, SPEC_SHORT[prev_spec], 1, prev_spec, false);
          draw_launcher_item(spec_idx, 4, SPEC_SHORT[spec_idx], 1, spec_idx, true);
        }
        if (full || spec_idx != prev_spec) {
          fill_rect(0, 214, 320, 26, C_LAUNCH_BAR);
          draw_str(CATS[2 + spec_idx].name, 10, 219, false, C_GOLD, C_LAUNCH_BAR);
          draw_str("OK", 296, 219, false, C_WHITE, C_LAUNCH_BAR);
        }
        prev_spec = spec_idx;
      } else if (nav_level == 2) {
        const CatDef *cat = &CATS[cat_idx];
        if (full) {
          draw_str(CAT_SHORT[cat_idx], 16, 4, false, C_GOLD, C_LAUNCH_BG);
          fill_rect(16, 20, 96, 2, C_GOLD);
          draw_str((cat_idx >= 2 && cat_idx <= 5) ? "BACK: Spe." : "BACK: Menu", 230, 5, false, C_WHITE, C_LAUNCH_BG);
          for (int i = 0; i < cat->count; i++) {
            int m = cat->first_mod + i;
            draw_launcher_item(i, cat->count, MOD_SHORT[m], 2, m, i == sub_idx);
          }
        } else if (sub_idx != prev_sub) {
          if (prev_sub >= 0 && prev_sub < cat->count) {
            int pm = cat->first_mod + prev_sub;
            draw_launcher_item(prev_sub, cat->count, MOD_SHORT[pm], 2, pm, false);
          }
          int nm = cat->first_mod + sub_idx;
          draw_launcher_item(sub_idx, cat->count, MOD_SHORT[nm], 2, nm, true);
        }
        if (full || sub_idx != prev_sub) {
          fill_rect(0, 214, 320, 26, C_LAUNCH_BAR);
          draw_str(MOD_LABELS[cat->first_mod + sub_idx], 10, 219, false, C_GOLD, C_LAUNCH_BAR);
        }
        prev_sub = sub_idx;
      } else {
        int ntabs = get_ntabs(mod);
        if (full) {
          draw_header(MOD_LABELS[mod], "BACK");
          const char *tabs[4] = {"Cours", "Formules", "Calcul", ""};
          if (mod == 0) { tabs[0]="Etapes"; tabs[1]="Graphe"; tabs[2]="Regler"; }
          else if (mod == 1) { tabs[0]="Etapes"; tabs[1]="Argand"; tabs[2]="Regler"; }
          else if (mod == 2) { tabs[0]="Derivees"; tabs[1]="Primit."; tabs[2]="Exp/Ln"; }
          else if (mod == 3) { tabs[0]="Formules"; tabs[1]="Calcul"; tabs[2]="Etapes"; }
          else if (mod == 4) { tabs[0]="Formules"; tabs[1]="Calc.Ec"; tabs[2]="Fluides"; }
          else if (mod == 5) { tabs[0]="Lois"; tabs[1]="Courbe RC"; tabs[2]="Calc.RC"; }
          else if (mod == 6) { tabs[0]="Son/Opt"; tabs[1]="Chimie"; tabs[2]="Calc.PC"; }
          else if (mod == 7) { tabs[0]="Methode"; tabs[1]="Ex.BAME"; tabs[2]="Calc.AB"; tabs[3]="Calc.3F"; }
          else if (mod == 8) { tabs[0]="Schemas"; tabs[1]="Calc.Ver"; tabs[2]="Calc.Pot"; }
          else if (mod == 9) { tabs[0]="Schema"; tabs[1]="Torseur"; tabs[2]="Cas 2D"; tabs[3]="MacPh."; }
          else if (mod == 10) { tabs[0]="Formules"; tabs[1]="Young E"; tabs[2]="Calc.RDM"; }
          else if (mod == 11) { tabs[0]="Coulomb"; tabs[1]="10 ACV"; tabs[2]="Calc.Fr"; }
          else if (mod == 12) { tabs[0]="Ondes FM"; tabs[1]="Formules"; tabs[2]="Calc.FM"; }
          else if (mod == 13) { tabs[0]="Codage"; tabs[1]="Escalier"; tabs[2]="Calc.CAN"; }
          else if (mod == 14) { tabs[0]="Log/Bus"; tabs[1]="IPv4 ET"; tabs[2]="Bin/Hex"; }
          else if (mod == 15) { tabs[0]="Rth/Prof"; tabs[1]="Isolants"; tabs[2]="Calc.Th"; }
          else if (mod == 16) { tabs[0]="Poutres"; tabs[1]="Acoust."; tabs[2]="RE2020"; }
          else if (mod == 17) { tabs[0]="Chaine"; tabs[1]="Batt/PV"; tabs[2]="Calc.MCC"; tabs[3]="Calc.Bat"; }
          else if (mod == 18) { tabs[0]="Chaleur"; tabs[1]="Carnot"; tabs[2]="Calc.Q"; }
          else if (mod == 19) { tabs[0]="TP 08-14"; tabs[1]="Normes"; tabs[2]="Schemas"; tabs[3]="Calc.TP"; }
          else if (mod == 20) { tabs[0]="Solveur"; tabs[1]="Catalog."; tabs[2]="Etapes"; }
          else if (mod == 21) { tabs[0]="F-City"; tabs[1]="SysML"; tabs[2]="Calc.TP"; }
          else if (mod == 22) { tabs[0]="Ondes"; tabs[1]="Meca"; tabs[2]="En/PC"; }
          else if (mod == 23) { tabs[0]="Tab.SI"; tabs[1]="Const."; tabs[2]="Convert"; }

          int16_t tw = (int16_t)(320 / ntabs);
          for (int t = 0; t < ntabs; t++) {
            int16_t x = (int16_t)(t * tw);
            eadk_color_t bg = (t == tab) ? C_WHITE : C_BG;
            fill_rect(x, 20, tw, 20, bg);
            draw_str(tabs[t], (int16_t)(x + 4), 24, false, (t == tab) ? C_BLACK : C_MUTED, bg);
          }
          fill_rect(0, 40, 320, 1, C_BORDER);
          draw_str("<- -> Onglet | Haut/Bas | OK Editer", 8, 224, false, C_MUTED, C_WHITE);
        }

        char out1[60] = "";
        char out2[60] = "";
        int p = 0;

        // ===== POLE 1: MATHEMATIQUES (NUMSOLVE) mods 0..3 =====
        if (mod == 0) { // 2nd Degre + Tangente
          double a = quad_f[0].val, b = quad_f[1].val, c = quad_f[2].val, x0 = quad_f[3].val;
          double disc = b * b - 4.0 * a * c;
          if (tab == 0) { // NumSolve step-by-step
            if (full) {
              fill_rect(8, 45, 304, 22, C_SEL);
              p = fmt_float(out1, 0, sizeof(out1), a, 2); p = str_append(out1, p, sizeof(out1), "x^2 + ");
              p = fmt_float(out1, p, sizeof(out1), b, 2); p = str_append(out1, p, sizeof(out1), "x + ");
              p = fmt_float(out1, p, sizeof(out1), c, 2); str_append(out1, p, sizeof(out1), " = 0");
              draw_str(out1, 12, 49, false, C_INDIGO, C_SEL);

              p = str_append(out1, 0, sizeof(out1), "1) Delta = b^2-4ac = "); fmt_float(out1, p, sizeof(out1), disc, 3);
              fill_rect(8, 71, 304, 22, C_BG); draw_str(out1, 12, 75, false, C_BLACK, C_BG);

              fill_rect(8, 97, 304, 44, C_WHITE);
              if (fabs(a) < 1e-9) {
                draw_str("2) Eq. lineaire (a=0)", 12, 99, false, C_RED, C_WHITE);
                if (fabs(b) > 1e-9) {
                  p = str_append(out2, 0, sizeof(out2), "3) x = -c/b = "); fmt_float(out2, p, sizeof(out2), -c/b, 4);
                  draw_str(out2, 12, 118, false, C_BLUE, C_WHITE);
                }
              } else if (disc > 1e-9) {
                double sd = sqrt(disc), r1 = (-b - sd)/(2*a), r2 = (-b + sd)/(2*a);
                draw_str("2) Delta > 0 : 2 racines reelles", 12, 99, false, C_GREEN, C_WHITE);
                p = str_append(out2, 0, sizeof(out2), "3) x1="); p = fmt_float(out2, p, sizeof(out2), r1, 3);
                p = str_append(out2, p, sizeof(out2), " | x2="); fmt_float(out2, p, sizeof(out2), r2, 3);
                draw_str(out2, 12, 118, false, C_BLUE, C_WHITE);
              } else if (fabs(disc) <= 1e-9) {
                draw_str("2) Delta = 0 : 1 racine double", 12, 99, false, C_BLUE, C_WHITE);
                p = str_append(out2, 0, sizeof(out2), "3) x0 = -b/(2a) = "); fmt_float(out2, p, sizeof(out2), -b/(2*a), 3);
                draw_str(out2, 12, 118, false, C_BLUE, C_WHITE);
              } else {
                double re = -b/(2*a), im = sqrt(-disc)/fabs(2*a);
                draw_str("2) Delta < 0 : racines complexes", 12, 99, false, C_RED, C_WHITE);
                p = str_append(out2, 0, sizeof(out2), "3) z1,2 = "); p = fmt_float(out2, p, sizeof(out2), re, 2);
                p = str_append(out2, p, sizeof(out2), " +- i."); fmt_float(out2, p, sizeof(out2), im, 2);
                draw_str(out2, 12, 118, false, C_INDIGO, C_WHITE);
              }

              double alpha = (fabs(a)>1e-9)?-b/(2*a):0, beta = a*alpha*alpha+b*alpha+c;
              double fx0 = a*x0*x0+b*x0+c, fpx0 = 2*a*x0+b;
              fill_rect(8, 146, 304, 68, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "4) Sommet S("); p = fmt_float(out1, p, sizeof(out1), alpha, 2);
              p = str_append(out1, p, sizeof(out1), " ; "); p = fmt_float(out1, p, sizeof(out1), beta, 2); str_append(out1, p, sizeof(out1), ")");
              draw_str(out1, 12, 154, false, C_AMBER, C_DARK);
              p = str_append(out2, 0, sizeof(out2), "Tang. x0="); p = fmt_float(out2, p, sizeof(out2), x0, 1);
              p = str_append(out2, p, sizeof(out2), ": y="); p = fmt_float(out2, p, sizeof(out2), fpx0, 2);
              p = str_append(out2, p, sizeof(out2), "(x-x0)+"); fmt_float(out2, p, sizeof(out2), fx0, 2);
              draw_str(out2, 12, 176, false, C_WHITE, C_DARK);
              draw_str("Onglet -> Graphe ou -> Regler a,b,c", 12, 196, false, C_MUTED, C_DARK);
            }
          } else if (tab == 1) {
            if (full) {
              draw_quad_graph(a, b, c, x0);
              fill_rect(8, 180, 304, 38, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "D="); p = fmt_float(out1, p, sizeof(out1), disc, 2);
              if (disc >= 0 && fabs(a) > 1e-9) {
                p = str_append(out1, p, sizeof(out1), " | x1="); p = fmt_float(out1, p, sizeof(out1), (-b-sqrt(disc))/(2*a), 2);
                p = str_append(out1, p, sizeof(out1), " x2="); fmt_float(out1, p, sizeof(out1), (-b+sqrt(disc))/(2*a), 2);
              } else { str_append(out1, p, sizeof(out1), " (racines complexes)"); }
              draw_str(out1, 12, 190, false, C_AMBER, C_DARK);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(quad_f, i, (int16_t)(48 + i * 25), 22, i == (scroll % 4));
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Delta = "); fmt_float(out1, p, sizeof(out1), disc, 3);
              draw_str(out1, 14, 174, false, C_AMBER, C_DARK);
              draw_str("Voir <- Etapes ou Graphe", 14, 194, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(quad_f, oi, (int16_t)(48 + oi * 25), 22, false); draw_calc_row(quad_f, ni, (int16_t)(48 + ni * 25), 22, true); }
            }
          }
        } else if (mod == 1) { // Complexes & Trigo
          double re = cpx_f[0].val, im = cpx_f[1].val;
          double r = sqrt(re*re + im*im), th = atan2(im, re), deg = th * 180.0 / M_PI;
          if (tab == 0) {
            if (full) {
              fill_rect(8, 45, 304, 22, C_SEL);
              p = str_append(out1, 0, sizeof(out1), "z = "); p = fmt_float(out1, p, sizeof(out1), re, 3);
              p = str_append(out1, p, sizeof(out1), " + i."); fmt_float(out1, p, sizeof(out1), im, 3);
              draw_str(out1, 12, 49, false, C_INDIGO, C_SEL);

              p = str_append(out1, 0, sizeof(out1), "1) |z|=sqrt(a^2+b^2) = "); fmt_float(out1, p, sizeof(out1), r, 3);
              fill_rect(8, 72, 304, 22, C_BG); draw_str(out1, 12, 76, false, C_BLACK, C_BG);

              p = str_append(out1, 0, sizeof(out1), "2) cos="); p = fmt_float(out1, p, sizeof(out1), (r>1e-9)?re/r:0, 3);
              p = str_append(out1, p, sizeof(out1), "  sin="); fmt_float(out1, p, sizeof(out1), (r>1e-9)?im/r:0, 3);
              draw_str(out1, 12, 102, false, C_BLUE, C_WHITE);

              p = str_append(out1, 0, sizeof(out1), "3) arg(z) = "); p = fmt_float(out1, p, sizeof(out1), th, 3);
              p = str_append(out1, p, sizeof(out1), " rd ("); p = fmt_float(out1, p, sizeof(out1), deg, 1); str_append(out1, p, sizeof(out1), "d)");
              draw_str(out1, 12, 126, false, C_RED, C_WHITE);

              fill_rect(8, 152, 304, 62, C_DARK);
              p = str_append(out2, 0, sizeof(out2), "4) z = "); p = fmt_float(out2, p, sizeof(out2), r, 2);
              p = str_append(out2, p, sizeof(out2), " . e^(i."); p = fmt_float(out2, p, sizeof(out2), th, 2); str_append(out2, p, sizeof(out2), ")");
              draw_str(out2, 12, 162, false, C_AMBER, C_DARK);
              draw_str("Trigo: cos^2+sin^2=1 | e^(ipi)=-1", 12, 186, false, C_WHITE, C_DARK);
            }
          } else if (tab == 1) {
            if (full) {
              draw_argand(re, im);
              fill_rect(162, 44, 150, 132, C_WHITE);
              draw_str("Valeurs Trigo:", 164, 46, false, C_INDIGO, C_WHITE);
              draw_str("0   : cos=1   sin=0", 164, 66, false, C_DARK, C_WHITE);
              draw_str("pi/6: v3/2    1/2", 164, 86, false, C_DARK, C_WHITE);
              draw_str("pi/4: v2/2    v2/2", 164, 106, false, C_DARK, C_WHITE);
              draw_str("pi/3: 1/2     v3/2", 164, 126, false, C_DARK, C_WHITE);
              draw_str("pi/2: 0       1", 164, 146, false, C_DARK, C_WHITE);
              fill_rect(8, 182, 304, 34, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "|z|="); p = fmt_float(out1, p, sizeof(out1), r, 3);
              p = str_append(out1, p, sizeof(out1), "  th="); p = fmt_float(out1, p, sizeof(out1), deg, 1); str_append(out1, p, sizeof(out1), " deg");
              draw_str(out1, 14, 191, false, C_AMBER, C_DARK);
            }
          } else {
            if (full) {
              for (int i = 0; i < 2; i++) draw_calc_row(cpx_f, i, (int16_t)(54 + i * 28), 24, i == (scroll % 2));
              fill_rect(8, 140, 304, 62, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "|z|="); p = fmt_float(out1, p, sizeof(out1), r, 3);
              p = str_append(out1, p, sizeof(out1), "  arg="); p = fmt_float(out1, p, sizeof(out1), th, 3); str_append(out1, p, sizeof(out1), " rad");
              draw_str(out1, 14, 160, false, C_AMBER, C_DARK);
            } else {
              int oi = prev_scroll % 2, ni = scroll % 2;
              if (oi != ni) { draw_calc_row(cpx_f, oi, (int16_t)(54 + oi * 28), 24, false); draw_calc_row(cpx_f, ni, (int16_t)(54 + ni * 28), 24, true); }
            }
          }
        } else if (mod == 2) { // Derivees, Primitives, Exp/Ln
          const char **rows = (tab == 0) ? DERIV_ROWS : (tab == 1) ? PRIM_ROWS : EXPLN_ROWS;
          int count = (tab == 0) ? 8 : (tab == 1) ? 7 : 6;
          int idx_sel = scroll % count, prev_idx_sel = prev_scroll % count;
          int start = (idx_sel > 5) ? idx_sel - 5 : 0, prev_start = (prev_idx_sel > 5) ? prev_idx_sel - 5 : 0;
          if (full || start != prev_start) {
            if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
            for (int i = 0; i < 6 && start + i < count; i++) {
              int idx = start + i; int16_t y = (int16_t)(46 + i * 28);
              eadk_color_t bg = (idx == idx_sel) ? C_SEL : C_BG;
              fill_rect(8, y, 304, 24, bg);
              draw_str(rows[idx], 12, (int16_t)(y + 5), false, C_BLACK, bg);
            }
          } else if (idx_sel != prev_idx_sel) {
            int os = prev_idx_sel - start, ns = idx_sel - start;
            if (os >= 0 && os < 6) { fill_rect(8, (int16_t)(46+os*28), 304, 24, C_BG); draw_str(rows[prev_idx_sel], 12, (int16_t)(51+os*28), false, C_BLACK, C_BG); }
            if (ns >= 0 && ns < 6) { fill_rect(8, (int16_t)(46+ns*28), 304, 24, C_SEL); draw_str(rows[idx_sel], 12, (int16_t)(51+ns*28), false, C_BLACK, C_SEL); }
          }
        } else if (mod == 3) { // Suites
          int geo = ((int)round(sui_f[0].val)) % 2;
          double u0 = sui_f[1].val, rq = sui_f[2].val, n = floor(sui_f[3].val);
          if (n < 0) n = 0;
          double un = geo ? (u0 * pow(rq, n)) : (u0 + n * rq);
          double sn = geo ? ((fabs(1.0 - rq) > 1e-9) ? u0 * (1.0 - pow(rq, n + 1)) / (1.0 - rq) : u0 * (n + 1))
                          : ((n + 1) * (u0 + un) / 2.0);
          if (tab == 0) {
            if (full) {
              draw_str("Arithm.: u(n+1)=u(n)+r | u(n)=u0+nr", 10, 52, false, C_BLUE, C_WHITE);
              draw_str("Somme: S=(nb_termes)*(u0+un)/2", 10, 78, false, C_DARK, C_WHITE);
              draw_str("Geomet.: u(n+1)=q.u(n) | u(n)=u0.q^n", 10, 114, false, C_RED, C_WHITE);
              draw_str("Somme: S=u0.(1-q^(n+1))/(1-q)", 10, 140, false, C_DARK, C_WHITE);
              draw_str("Si q>1 suite croit; 0<q<1 -> 0", 10, 174, false, C_MUTED, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(sui_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              fill_rect(8, 158, 304, 54, C_DARK);
              p = str_append(out1, 0, sizeof(out1), geo ? "Geom. u(n) = " : "Arith. u(n) = "); fmt_float(out1, p, sizeof(out1), un, 3);
              p = str_append(out2, 0, sizeof(out2), "Somme S_n = "); fmt_float(out2, p, sizeof(out2), sn, 3);
              draw_str(out1, 14, 168, false, C_AMBER, C_DARK); draw_str(out2, 14, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(sui_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(sui_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          } else {
            if (full) {
              draw_str(geo ? "Suite Geometriq. pas-a-pas:" : "Suite Arithmet. pas-a-pas:", 10, 48, false, C_INDIGO, C_WHITE);
              p = str_append(out1, 0, sizeof(out1), geo ? "1) u(n)=u0.q^n = " : "1) u(n)=u0+n.r = "); fmt_float(out1, p, sizeof(out1), un, 3);
              draw_str(out1, 10, 78, false, C_BLACK, C_WHITE);
              p = str_append(out2, 0, sizeof(out2), "2) Nb termes = "); fmt_int(out2, p, sizeof(out2), (int32_t)(n + 1));
              draw_str(out2, 10, 104, false, C_BLUE, C_WHITE);
              p = str_append(out1, 0, sizeof(out1), "3) Somme S = "); fmt_float(out1, p, sizeof(out1), sn, 3);
              draw_str(out1, 10, 130, false, C_RED, C_WHITE);
            }
          }

        // ===== POLE 2: PHYSIQUE-CHIMIE mods 4..6 =====
        } else if (mod == 4) { // Meca, Energie & Debit
          if (tab == 0) {
            if (full) {
              draw_str("Ec = 0.5 . m . v^2 (J)  [g=9.81]", 10, 52, false, C_BLUE, C_WHITE);
              draw_str("Ep = m . g . h (J) | Em = Ec + Ep", 10, 82, false, C_DARK, C_WHITE);
              draw_str("Chute libre: v = sqrt(2.g.h) (m/s)", 10, 112, false, C_RED, C_WHITE);
              draw_str("Pression: p = F / S (Pa = N/m2)", 10, 142, false, C_DARK, C_WHITE);
              draw_str("Archimede: Fa = rho . V . g (N)", 10, 172, false, C_TEAL, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              for (int i = 0; i < 3; i++) draw_calc_row(meca_f, i, (int16_t)(52 + i * 26), 22, i == (scroll % 3));
              double ec = 0.5 * meca_f[0].val * meca_f[1].val * meca_f[1].val;
              double ep = meca_f[0].val * 9.81 * meca_f[2].val;
              double vc = (meca_f[2].val >= 0) ? sqrt(2.0 * 9.81 * meca_f[2].val) : 0.0;
              fill_rect(8, 152, 304, 58, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Ec="); p = fmt_float(out1, p, sizeof(out1), ec, 1);
              p = str_append(out1, p, sizeof(out1), "J  Ep="); p = fmt_float(out1, p, sizeof(out1), ep, 1); str_append(out1, p, sizeof(out1), "J");
              p = str_append(out2, 0, sizeof(out2), "Em="); p = fmt_float(out2, p, sizeof(out2), ec + ep, 1);
              p = str_append(out2, p, sizeof(out2), "J  v_ch="); p = fmt_float(out2, p, sizeof(out2), vc, 2); str_append(out2, p, sizeof(out2), "m/s");
              draw_str(out1, 12, 162, false, C_AMBER, C_DARK); draw_str(out2, 12, 184, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 3, ni = scroll % 3;
              if (oi != ni) { draw_calc_row(meca_f, oi, (int16_t)(52 + oi * 26), 22, false); draw_calc_row(meca_f, ni, (int16_t)(52 + ni * 26), 22, true); }
            }
          } else {
            if (full) {
              draw_str("Debit vol.: Qv = S . v (m3/s)", 10, 56, false, C_BLUE, C_WHITE);
              draw_str("Continuite: S1 . v1 = S2 . v2", 10, 88, false, C_DARK, C_WHITE);
              draw_str("Hydrostat.: pB - pA = rho . g . h", 10, 120, false, C_RED, C_WHITE);
              draw_str("1 bar = 10^5 Pa | Eau: 1000 kg/m3", 10, 152, false, C_MUTED, C_WHITE);
            }
          }
        } else if (mod == 5) { // Elec U=RI, Diviseur & RC
          double Ue = elec_f[0].val, R1 = elec_f[1].val * 1000.0, R2 = elec_f[2].val * 1000.0, C = elec_f[3].val * 1e-6;
          double Us = (R1 + R2 > 0) ? Ue * R2 / (R1 + R2) : 0.0;
          double tau_ms = R1 * C * 1000.0;
          if (tab == 0) {
            if (full) {
              draw_str("Loi d'Ohm: U = R . I | P = U . I", 10, 52, false, C_BLUE, C_WHITE);
              draw_str("Pont Div.: Us = Ue . R2 / (R1+R2)", 10, 82, false, C_RED, C_WHITE);
              draw_str("Dipole RC: tau = R . C (en sec.)", 10, 112, false, C_TEAL, C_WHITE);
              draw_str("Charge 63% a t=tau | 99% a 5.tau", 10, 142, false, C_DARK, C_WHITE);
              draw_str("Frequence coupure: fc=1/(2.pi.R.C)", 10, 172, false, C_MUTED, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_rc_curve(Ue, tau_ms);
              fill_rect(8, 172, 304, 42, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "tau=R1.C="); p = fmt_float(out1, p, sizeof(out1), tau_ms, 1);
              p = str_append(out1, p, sizeof(out1), "ms | 5tau="); p = fmt_float(out1, p, sizeof(out1), 5*tau_ms, 1); str_append(out1, p, sizeof(out1), "ms");
              draw_str(out1, 12, 184, false, C_AMBER, C_DARK);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(elec_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double fc = (tau_ms > 1e-9) ? 1000.0 / (2.0 * M_PI * tau_ms) : 0.0;
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Us_div="); p = fmt_float(out1, p, sizeof(out1), Us, 2);
              p = str_append(out1, p, sizeof(out1), "V | I="); p = fmt_float(out1, p, sizeof(out1), (R1+R2>0)?1000*Ue/(R1+R2):0, 2); str_append(out1, p, sizeof(out1), "mA");
              p = str_append(out2, 0, sizeof(out2), "tau="); p = fmt_float(out2, p, sizeof(out2), tau_ms, 1);
              p = str_append(out2, p, sizeof(out2), "ms | fc="); p = fmt_float(out2, p, sizeof(out2), fc, 2); str_append(out2, p, sizeof(out2), "Hz");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(elec_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(elec_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        } else if (mod == 6) { // Son dB, Optique & Chimie
          if (tab == 0) {
            if (full) {
              draw_str("Son: L = 10.log10(I / 1e-12) (dB)", 10, 52, false, C_BLUE, C_WHITE);
              draw_str("2 sources = +3 dB | Dist x2 = -6dB", 10, 82, false, C_DARK, C_WHITE);
              draw_str("Snell-Descartes: n1.sini1=n2.sini2", 10, 114, false, C_RED, C_WHITE);
              draw_str("Photon: E = h.f = h.c / lambda", 10, 146, false, C_DARK, C_WHITE);
              draw_str("Effet Doppler: df/f0 = v / c", 10, 176, false, C_MUTED, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_str("Quantite: n = m / M (mol)", 10, 52, false, C_TEAL, C_WHITE);
              draw_str("Concentr.: C = n / V (mol/L)", 10, 82, false, C_DARK, C_WHITE);
              draw_str("pH = -log10[H3O+] | [H3O+]=10^-pH", 10, 114, false, C_RED, C_WHITE);
              draw_str("Dilution: C1.V1 = C2.V2", 10, 144, false, C_BLUE, C_WHITE);
              draw_str("Redox/Faraday: Q = I.t = n(e-).F", 10, 174, false, C_DARK, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(pc_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double n_mol = (pc_f[1].val > 0) ? pc_f[0].val / pc_f[1].val : 0.0;
              double conc = (pc_f[2].val > 0) ? n_mol / pc_f[2].val : 0.0;
              double h3o = pow(10.0, -pc_f[3].val);
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "n="); p = fmt_float(out1, p, sizeof(out1), n_mol, 4);
              p = str_append(out1, p, sizeof(out1), "mol | C="); p = fmt_float(out1, p, sizeof(out1), conc, 3); str_append(out1, p, sizeof(out1), "mol/L");
              p = str_append(out2, 0, sizeof(out2), "[H3O+]=10^-"); p = fmt_float(out2, p, sizeof(out2), pc_f[3].val, 2);
              p = str_append(out2, p, sizeof(out2), " = "); p = fmt_float(out2, p, sizeof(out2), h3o * 1000.0, 3); str_append(out2, p, sizeof(out2), "mmol/L");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(pc_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(pc_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }

        // ===== POLE 3: SPE. ITEC mods 7..11 =====
        } else if (mod == 7) { // BAME & PFS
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
              draw_bame_photo7(8, 58);
              fill_rect(8, 124, 304, 21, C_BG); draw_str("G(Terre->2) | G | Bas  | 15000 N", 12, 127, false, C_BLACK, C_BG);
              fill_rect(8, 146, 304, 21, C_WHITE); draw_str("A(0->2)     | A | Haut | 10500 N", 12, 149, false, C_BLUE, C_WHITE);
              fill_rect(8, 168, 304, 21, C_BG); draw_str("B(1->2)     | B | Haut | 4500 N", 12, 171, false, C_RED, C_BG);
              draw_str("Haut/Bas: Solide 2 <-> 3 Forces", 8, 198, false, C_MUTED, C_WHITE);
            } else {
              draw_str("Ex 2: 3 Forces concourantes en I", 8, 45, false, C_DARK, C_WHITE);
              fill_rect(8, 66, 304, 21, C_BG); draw_str("Poids P  G  Vert. bas  500 N", 12, 70, false, C_BLACK, C_BG);
              fill_rect(8, 88, 304, 21, C_WHITE); draw_str("FA (1-S) A  (AI) 30d   433 N", 12, 92, false, C_BLUE, C_WHITE);
              fill_rect(8, 110, 304, 21, C_BG); draw_str("FB (2-S) B  Passe I    250 N", 12, 114, false, C_RED, C_BG);
              fill_rect(8, 140, 304, 42, C_SEL);
              draw_str("PFS: 2F->droite AB | 3F->Pt I", 12, 152, false, C_BLACK, C_SEL);
              draw_str("Haut/Bas: Solide 2 <-> 3 Forces", 8, 198, false, C_MUTED, C_WHITE);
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
              } else { draw_str("Parametres incompatibles", 14, 178, false, C_AMBER, C_DARK); }
            } else {
              int oi = prev_scroll % 5, ni = scroll % 5;
              if (oi != ni) { draw_calc_row(bame_f, oi, (int16_t)(46 + oi * 22), 20, false); draw_calc_row(bame_f, ni, (int16_t)(46 + ni * 22), 20, true); }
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
                draw_str(out1, 16, 173, false, C_WHITE, C_DARK); draw_str(out2, 16, 192, false, C_AMBER, C_DARK);
              } else { draw_str("Directions paralleles", 16, 180, false, C_AMBER, C_DARK); }
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(pfs, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(pfs, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        } else if (mod == 8) { // Potence + Verin
          if (tab == 0) {
            if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
            if ((scroll % 2) == 0) {
              draw_str("Potence ABC + Verin (BAME 3 Forces)", 8, 43, false, C_TEAL, C_WHITE);
              draw_potence_bame(8, 58);
              fill_rect(8, 128, 304, 21, C_BG); draw_str("P(Terre->2) | C | Bas  | 1000 N", 12, 131, false, C_BLACK, C_BG);
              fill_rect(8, 150, 304, 21, C_WHITE); draw_str("Fv(Verin->2)| B | (DB) | 4000 N", 12, 153, false, C_RED, C_WHITE);
              fill_rect(8, 172, 304, 21, C_BG); draw_str("A(Mat->2)   | A | (AI) | 3606 N", 12, 175, false, C_BLUE, C_BG);
              draw_str("Haut/Bas: Potence <-> Verin", 8, 198, false, C_MUTED, C_WHITE);
            } else {
              draw_str("Verin (2): Poussee F+ & Rentree F-", 8, 43, false, C_TEAL, C_WHITE);
              draw_verin_schema(8, 58);
              draw_str("F+ = p(MPa).pi.D^2/4 (p: 1bar=0.1MPa)", 10, 128, false, C_BLACK, C_WHITE);
              draw_str("F- = p(MPa).pi.(D^2-d^2)/4", 10, 152, false, C_BLUE, C_WHITE);
              draw_str("Unites: F(N), p(bar/MPa), D,d(mm)", 10, 178, false, C_RED, C_WHITE);
              draw_str("Haut/Bas: Potence <-> Verin", 8, 198, false, C_MUTED, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              for (int i = 0; i < 5; i++) draw_calc_row(verin_f, i, (int16_t)(46 + i * 22), 20, i == (scroll % 5));
              int mode = ((int)round(verin_f[0].val)) % 4; if (mode < 0) mode += 4;
              double p_bar = verin_f[1].val, p_mpa = p_bar * 0.1, D = verin_f[2].val, d = verin_f[3].val, F = verin_f[4].val;
              if (mode == 0) { F = p_mpa * M_PI * D * D / 4.0; }
              else if (mode == 1 && D > 0) { p_mpa = F / (M_PI * D * D / 4.0); p_bar = p_mpa * 10.0; }
              else if (mode == 2 && p_mpa > 0) { D = sqrt(4.0 * F / (M_PI * p_mpa)); }
              else if (mode == 3 && p_mpa > 0) { double a2 = D*D - 4.0*F/(M_PI*p_mpa); d = (a2>0)?sqrt(a2):0; }
              double Fpull = p_mpa * M_PI * (D*D - d*d) / 4.0;
              fill_rect(8, 162, 304, 54, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "F+="); p = fmt_float(out1, p, sizeof(out1), F, 0);
              p = str_append(out1, p, sizeof(out1), "N F-="); p = fmt_float(out1, p, sizeof(out1), Fpull, 0);
              p = str_append(out1, p, sizeof(out1), "N p="); fmt_float(out1, p, sizeof(out1), p_bar, 1);
              p = str_append(out2, 0, sizeof(out2), "D="); p = fmt_float(out2, p, sizeof(out2), D, 1);
              p = str_append(out2, p, sizeof(out2), "mm d="); p = fmt_float(out2, p, sizeof(out2), d, 1); str_append(out2, p, sizeof(out2), "mm");
              draw_str(out1, 12, 169, false, C_AMBER, C_DARK); draw_str(out2, 12, 190, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 5, ni = scroll % 5;
              if (oi != ni) { draw_calc_row(verin_f, oi, (int16_t)(46 + oi * 22), 20, false); draw_calc_row(verin_f, ni, (int16_t)(46 + ni * 22), 20, true); }
            }
          } else {
            if (full) {
              for (int i = 0; i < 5; i++) draw_calc_row(pot_f, i, (int16_t)(46 + i * 22), 20, i == (scroll % 5));
              int mode = ((int)round(pot_f[0].val)) % 2;
              double L = pot_f[1].val, dab = pot_f[2].val, al = pot_f[3].val * M_PI / 180.0, val = pot_f[4].val;
              double Fv = 0, P = 0;
              if (mode == 0) { P = val; Fv = (dab * sin(al) > 1e-6) ? (P * L) / (dab * sin(al)) : 0; }
              else { Fv = val; P = (L > 1e-6) ? (Fv * dab * sin(al)) / L : 0; }
              double Ax = Fv * cos(al), Ay = P - Fv * sin(al), Anorm = sqrt(Ax*Ax + Ay*Ay);
              fill_rect(8, 162, 304, 54, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Fv="); p = fmt_float(out1, p, sizeof(out1), Fv, 0);
              p = str_append(out1, p, sizeof(out1), "N h="); p = fmt_float(out1, p, sizeof(out1), dab*sin(al), 2);
              p = str_append(out1, p, sizeof(out1), "m P="); fmt_float(out1, p, sizeof(out1), P, 0);
              p = str_append(out2, 0, sizeof(out2), "Ax="); p = fmt_float(out2, p, sizeof(out2), Ax, 0);
              p = str_append(out2, p, sizeof(out2), " Ay="); p = fmt_float(out2, p, sizeof(out2), Ay, 0);
              p = str_append(out2, p, sizeof(out2), " |A|="); fmt_float(out2, p, sizeof(out2), Anorm, 0);
              draw_str(out1, 12, 169, false, C_AMBER, C_DARK); draw_str(out2, 12, 190, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 5, ni = scroll % 5;
              if (oi != ni) { draw_calc_row(pot_f, oi, (int16_t)(46 + oi * 22), 20, false); draw_calc_row(pot_f, ni, (int16_t)(46 + ni * 22), 20, true); }
            }
          }
        } else if (mod == 9) { // 11 Liaisons F6 & MacPherson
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
            const char *fl[3] = {"Fx:", "Fy:", "Fz:"}; const char *ml[3] = {"L:", "M:", "N:"};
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
        } else if (mod == 10) { // RDM
          if (tab == 0) {
            if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
            if ((scroll % 2) == 0) {
              draw_str("Tract: s=", 10, 56, false, C_BLACK, C_WHITE); draw_frac(76, 63, "N", "S", C_BLUE, C_WHITE);
              draw_str("<= Rpe=", 102, 56, false, C_BLACK, C_WHITE); draw_frac(154, 63, "Re", "s", C_BLUE, C_WHITE);
              draw_str("Hooke: s = E.eps  eps=", 10, 92, false, C_BLACK, C_WHITE); draw_frac(168, 99, "dl", "l0", C_DARK, C_WHITE);
              draw_str("Flexion: s = -", 10, 128, false, C_BLACK, C_WHITE); draw_frac(110, 135, "Mfz", "IGz", C_RED, C_WHITE); draw_str(".y", 142, 128, false, C_BLACK, C_WHITE);
              draw_str("IGz rect:", 10, 164, false, C_DARK, C_WHITE); draw_frac(76, 171, "bh^3", "12", C_BLUE, C_WHITE);
              draw_str("OK: Ouvrir Solveur Traction", 10, 196, false, C_INDIGO, C_WHITE);
            } else {
              draw_str("Cas 1 (q):", 10, 48, false, C_DARK, C_WHITE);
              draw_str("RA=", 10, 72, false, C_BLACK, C_WHITE); draw_frac(34, 79, "q.L", "2", C_BLUE, C_WHITE);
              draw_str("M0=", 80, 72, false, C_BLACK, C_WHITE); draw_frac(104, 79, "qL^2", "8", C_RED, C_WHITE);
              draw_str("Cas 2 (P):", 10, 114, false, C_DARK, C_WHITE);
              draw_str("RA=", 10, 138, false, C_BLACK, C_WHITE); draw_frac(34, 145, "P.b", "L", C_BLUE, C_WHITE);
              draw_str("M0=", 84, 138, false, C_BLACK, C_WHITE); draw_frac(108, 145, "Pab", "L", C_RED, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_str("Acier S235/S355 : E = 210 GPa", 10, 50, false, C_BLUE, C_WHITE);
              draw_str("Alliage Alu      : E = 70 GPa", 10, 76, false, C_DARK, C_WHITE);
              draw_str("Beton / Verre    : E = 30-70 GPa", 10, 102, false, C_DARK, C_WHITE);
              draw_str("Bois / Chene     : E = 12 GPa", 10, 128, false, C_DARK, C_WHITE);
              draw_str("1 GPa = 1000 MPa = 1000 N/mm2", 10, 162, false, C_RED, C_WHITE);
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
        } else if (mod == 11) { // Frottement & ACV
          if (tab == 0) {
            if (full) {
              draw_incline_frot(8, 44);
              draw_str("Adherence: T/N <= mu = tan(phi0)", 10, 114, false, C_BLUE, C_WHITE);
              draw_str("Glissement: f = Tg/N = tan(phi)", 10, 142, false, C_RED, C_WHITE);
              draw_str("Independant de masse & surface", 10, 172, false, C_DARK, C_WHITE);
            }
          } else if (tab == 1) {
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
`;
}
