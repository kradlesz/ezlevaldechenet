export function getCDataAndSolversSource(): string {
  return `
typedef struct {
  const char *name;
  const char *tag;
  uint8_t first_mod;
  uint8_t count;
} CatDef;

static const CatDef CATS[7] = {
  {"1. Mathematiques (NumSolve)", "MATH", 0, 4},
  {"2. Physique-Chimie (1/T)", "PHYS", 4, 3},
  {"ITEC : BAME, Potence, Liaisons, RDM", "ITEC", 7, 5},
  {"SIN : Ondes FM, CAN & IPv4 (ET)", "SIN", 12, 3},
  {"AC : Paroi Rth, Poutres & RE2020", "AC", 15, 2},
  {"EE : Chaine En., MCC, Thermo & TP", "EE", 17, 3},
  {"4. Solveur Univ., F-City & Unit.SI", "SOLV", 20, 4}
};

static const char *HOME_SHORT[4] = {
  "Maths", "Physique", "Specialite", "Solveur"
};

static const char *HOME_LABELS[4] = {
  "1. Mathematiques (NumSolve)",
  "2. Physique-Chimie (1ere / Tle)",
  "3. Specialites STI2D (ITEC, SIN, AC, EE)",
  "4. Solveur Univ., F-City & Unit.SI"
};

static const char *SPEC_SHORT[4] = {
  "ITEC", "SIN", "AC", "EE"
};

static const char *CAT_SHORT[7] = {
  "Maths", "Physique", "ITEC", "SIN", "AC", "EE", "Solveur"
};

static const char *MOD_LABELS[24] = {
  "1.1 2nd Degre & Tang. (NumSolve)",
  "1.2 Complexes z=a+ib & Trigo",
  "1.3 Derivees, Primitives, Exp/Ln",
  "1.4 Suites Arith./Geom. & Somme",
  "2.1 Meca, Energie Ec/Ep & Debit",
  "2.2 Elec U=RI, Diviseur & RC",
  "2.3 Son dB, Optique & Chimie",
  "3.1 BAME & PFS (Pont / 3F)",
  "3.2 Potence + Verin (F = p.S)",
  "3.3 11 Liaisons F6 & MacPherson",
  "3.4 RDM Flexion & Traction",
  "3.5 Frottement & ACV (10 Unites)",
  "4.1 Chaine Info & Ondes FM",
  "4.2 Codage, CAN & Shannon",
  "4.3 IPv4 (ET), Binaire & Bus",
  "5.1 Thermique Paroi Rth, U, Flux",
  "5.2 Poutres, Acoust. & RE2020",
  "5.3 Chaine En., MCC & Batteries",
  "5.4 Thermodynamique Q=mc.dT",
  "5.5 TP Energie (TP08 a TP14 bis)",
  "6.1 Solveur Equations + Unites",
  "6.2 TD Voiture F-City & SysML",
  "6.3 Definitions du cours (DS)",
  "6.4 Conversions & Constantes SI"
};

static const char *MOD_SHORT[24] = {
  "2nd Deg.", "Complex.", "Deriv/Pr", "Suites",
  "Meca Ec", "Elec RC", "Son/Chim",
  "BAME/PFS", "Potence", "Liaisons", "RDM", "Frot/ACV",
  "Ondes FM", "CAN/Shan", "IPv4 ET",
  "Paroi Rth", "Pout/RE", "MCC/Batt", "Thermo Q", "TP 08-14",
  "Eq+Unit", "F-City", "Cours DS", "Unit.SI"
};

static const char *BAME_LINES[5] = {
  "1. Isoler le solide (frontiere)",
  "2. Actions distance: P = m.g (N)",
  "3. Actions contact (appuis/PAM)",
  "4. Tab BAME: Pt / Dir / Sens / N",
  "5. PFS: Sum F=0 et Sum M_A=0"
};

static const char *DERIV_ROWS[8] = {
  "f(x)=k          -> f'(x)=0",
  "f(x)=a.x + b    -> f'(x)=a",
  "f(x)=x^n        -> f'(x)=n.x^(n-1)",
  "f(x)=1/x        -> f'(x)=-1/x^2",
  "f(x)=sqrt(x)    -> f'(x)=1/(2.sqrt(x))",
  "f(x)=e^(a.x)    -> f'(x)=a.e^(a.x)",
  "f(x)=ln(x)      -> f'(x)=1/x (x>0)",
  "f(x)=cos(ax+b)  -> -a.sin(ax+b)"
};

static const char *PRIM_ROWS[7] = {
  "f(x)=k          -> F(x)=k.x",
  "f(x)=x^n        -> F(x)=x^(n+1)/(n+1)",
  "f(x)=1/x        -> F(x)=ln(x) (x>0)",
  "f(x)=e^(ax)     -> F(x)=e^(ax)/a",
  "f(x)=u'.e^u     -> F(x)=e^u",
  "f(x)=u'/u       -> F(x)=ln|u|",
  "Int[a,b] f(t)dt = F(b) - F(a)"
};

static const char *EXPLN_ROWS[6] = {
  "e^(a+b)=e^a.e^b | e^(-a)=1/e^a",
  "ln(a.b)=ln a+ln b | ln(a^n)=n.ln a",
  "y=e^x <=> x=ln(y) | ln(1)=0, ln(e)=1",
  "Taux tau=(y2-y1)/y1 | Coeff CM=1+t",
  "Demi-vie: e^(-kt)=0.5 => t=ln2/k",
  "Tangente en a: y=f'(a)(x-a)+f(a)"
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
  {"Modele MCC & f.e.m. (F10)", "U = E + R.i avec E = Ke.w", "C = Kc.i (K en Nm/A).", "Convertir mNm/A / 1000."},
  {"Adherence / Frott. (F25)", "Adherence: mu = tan(phi0).", "Frottement: f = tan(phi).", "Indep. masse et aire contact."},
  {"ACV, UF, 3R & C2C (F31)", "UF: service/duree/perf.", "3R: Reduire/Reutil./Recycler", "C2C: dechet = ressource."},
  {"CAN & Shannon (1ere SIN)", "q = Umax / 2^n (2^n niveaux).", "Shannon: fe >= 2 . fmax.", "t = Taille(bits)/Debit(b/s)."},
  {"Physique-Chimie (1/T)", "n=m/M | C=n/V | pH=-log[H3O+]", "tau=R.C | L=10log(I/I0) dB", "Ec=0.5mv^2 | Ep=mgh."}
};

// --- Universal Unit System for Equation Solver ---
enum {
  UK_NONE = 0, UK_LEN, UK_FORCE, UK_PRESS, UK_AREA, UK_VOLT,
  UK_CURR, UK_RES, UK_CAP, UK_FREQ, UK_SPEED, UK_MASS,
  UK_ENERGY, UK_POWER, UK_TIME, UK_VOL, UK_TORQ, UK_OMEGA,
  UK_TEMP, UK_LAMBDA, UK_RTH, UK_DB, UK_INT, UK_MOL, UK_MMOL, UK_CONC
};

typedef struct {
  const char *name;
  double factor; // SI = val * factor
} UnitOpt;

typedef struct {
  uint8_t count;
  UnitOpt opts[4];
} UnitGroup;

static const UnitGroup UGROUPS[26] = {
  {1, {{"-", 1.0}}},
  {3, {{"m", 1.0}, {"cm", 0.01}, {"mm", 0.001}}},
  {2, {{"N", 1.0}, {"kN", 1000.0}}},
  {4, {{"MPa", 1e6}, {"Pa", 1.0}, {"bar", 1e5}, {"GPa", 1e9}}},
  {3, {{"mm2", 1e-6}, {"cm2", 1e-4}, {"m2", 1.0}}},
  {2, {{"V", 1.0}, {"mV", 1e-3}}},
  {2, {{"A", 1.0}, {"mA", 1e-3}}},
  {2, {{"Ohm", 1.0}, {"kOhm", 1000.0}}},
  {3, {{"uF", 1e-6}, {"mF", 1e-3}, {"F", 1.0}}},
  {3, {{"Hz", 1.0}, {"kHz", 1000.0}, {"MHz", 1e6}}},
  {2, {{"m/s", 1.0}, {"km/h", 1.0 / 3.6}}},
  {3, {{"kg", 1.0}, {"g", 0.001}, {"t", 1000.0}}},
  {4, {{"J", 1.0}, {"kJ", 1000.0}, {"Wh", 3600.0}, {"kWh", 3.6e6}}},
  {2, {{"W", 1.0}, {"kW", 1000.0}}},
  {3, {{"s", 1.0}, {"min", 60.0}, {"h", 3600.0}}},
  {3, {{"L", 1.0}, {"mL", 0.001}, {"m3", 1000.0}}},
  {1, {{"Nm", 1.0}}},
  {2, {{"rd/s", 1.0}, {"tr/m", 2.0 * M_PI / 60.0}}},
  {1, {{"K", 1.0}}},
  {1, {{"W/mK", 1.0}}},
  {1, {{"m2K/W", 1.0}}},
  {1, {{"dB", 1.0}}},
  {1, {{"W/m2", 1.0}}},
  {2, {{"mol", 1.0}, {"mmol", 0.001}}},
  {1, {{"g/mol", 1.0}}},
  {2, {{"mol/L", 1.0}, {"mmol/L", 0.001}}}
};

typedef struct {
  const char *name;
  const char *formula;
  uint8_t nvars;
  const char *vname[4];
  const char *vsym[4];
  uint8_t ukind[4];
  uint8_t def_uidx[4];
  double def_val[4];
} EqDef;

static const EqDef EQS[16] = {
  {"Traction RDM", "sigma = N / S", 3, {"Contrainte s", "Effort N", "Section S"}, {"s", "N", "S"}, {UK_PRESS, UK_FORCE, UK_AREA}, {0, 0, 0}, {120.0, 24000.0, 200.0}},
  {"Loi de Hooke", "sigma = E . eps", 3, {"Contrainte s", "Module Young E", "Deformation"}, {"s", "E", "eps"}, {UK_PRESS, UK_PRESS, UK_NONE}, {0, 3, 0}, {210.0, 210.0, 0.001}},
  {"Verin F = p.S", "F = p . S", 3, {"Effort F", "Pression p", "Surface S"}, {"F", "p", "S"}, {UK_FORCE, UK_PRESS, UK_AREA}, {0, 2, 0}, {3015.9, 6.0, 5026.5}},
  {"Loi d'Ohm", "U = R . I", 3, {"Tension U", "Resistance R", "Courant I"}, {"U", "R", "I"}, {UK_VOLT, UK_RES, UK_CURR}, {0, 0, 0}, {12.0, 470.0, 0.0255}},
  {"Puissance Elec", "P = U . I", 3, {"Puissance P", "Tension U", "Courant I"}, {"P", "U", "I"}, {UK_POWER, UK_VOLT, UK_CURR}, {0, 0, 0}, {360.0, 24.0, 15.0}},
  {"Constante RC", "tau = R . C", 3, {"Constante tau", "Resistance R", "Capacite C"}, {"tau", "R", "C"}, {UK_TIME, UK_RES, UK_CAP}, {0, 1, 0}, {0.47, 10.0, 47.0}},
  {"Energie Cinet.", "Ec = 0.5.m.v^2", 3, {"Energie Ec", "Masse m", "Vitesse v"}, {"Ec", "m", "v"}, {UK_ENERGY, UK_MASS, UK_SPEED}, {1, 0, 1}, {100.0, 800.0, 50.0}},
  {"Energie Potent.", "Ep = m . g . h", 3, {"Energie Ep", "Masse m", "Hauteur h"}, {"Ep", "m", "h"}, {UK_ENERGY, UK_MASS, UK_LEN}, {1, 0, 0}, {9.81, 100.0, 10.0}},
  {"Puissance Meca", "P = C . omega", 3, {"Puissance P", "Couple C", "Vitesse w"}, {"P", "C", "w"}, {UK_POWER, UK_TORQ, UK_OMEGA}, {1, 0, 1}, {3.0, 12.0, 2400.0}},
  {"Onde EM c/f", "lambda = c / f", 2, {"Longueur lam", "Frequence f"}, {"lam", "f"}, {UK_LEN, UK_FREQ}, {0, 2}, {3.0, 100.0}},
  {"Thermique Paroi", "Rth = e / lam", 3, {"Res. Rth", "Epaisseur e", "Conduct. lam"}, {"Rth", "e", "lam"}, {UK_RTH, UK_LEN, UK_LAMBDA}, {0, 1, 0}, {5.71, 20.0, 0.035}},
  {"Chaleur Q=mc.dT", "Q = m . c . dT", 4, {"Chaleur Q", "Masse m", "Capacite c", "Ecart dT"}, {"Q", "m", "c", "dT"}, {UK_ENERGY, UK_MASS, UK_NONE, UK_TEMP}, {1, 0, 0, 0}, {4185.0, 50.0, 4185.0, 20.0}},
  {"Energie E = P.t", "E = P . t", 3, {"Energie E", "Puissance P", "Duree t"}, {"E", "P", "t"}, {UK_ENERGY, UK_POWER, UK_TIME}, {3, 1, 2}, {6.0, 2.0, 3.0}},
  {"Moles n = m/M", "n = m / M", 3, {"Quantite n", "Masse m", "Masse mol. M"}, {"n", "m", "M"}, {UK_MOL, UK_MASS, UK_MMOL}, {0, 1, 0}, {0.5, 29.2, 58.44}},
  {"Conc. C = n/V", "C = n / V", 3, {"Conc. C", "Quantite n", "Volume V"}, {"C", "n", "V"}, {UK_CONC, UK_MOL, UK_VOL}, {0, 0, 0}, {0.25, 0.5, 2.0}},
  {"Son L=10log(I)", "L=10log(I/1e-12)", 2, {"Niveau L(dB)", "Intensite I"}, {"L", "I"}, {UK_DB, UK_INT}, {0, 0}, {80.0, 1e-4}}
};

static bool solve_universal_eq(int eq_i, int unk_i, const double si[4], double *out_si, char *step_str, int slen) {
  const EqDef *e = &EQS[eq_i];
  double r = 0.0;
  int p = 0;
  *out_si = 0.0;
  switch (eq_i) {
    case 0: // s = N / S
    case 13: // n = m / M (Note: m in kg -> g? handle below)
    case 14: // C = n / V
    {
      double k_conv = (eq_i == 13) ? 1000.0 : 1.0; // m_kg*1000 = m_g
      if (unk_i == 0) {
        if (fabs(si[2]) < 1e-18) return false;
        r = (si[1] * k_conv) / si[2];
        p = str_append(step_str, 0, slen, e->vsym[0]); p = str_append(step_str, p, slen, " = ");
        p = str_append(step_str, p, slen, e->vsym[1]); p = str_append(step_str, p, slen, " / "); str_append(step_str, p, slen, e->vsym[2]);
      } else if (unk_i == 1) {
        r = (si[0] * si[2]) / k_conv;
        p = str_append(step_str, 0, slen, e->vsym[1]); p = str_append(step_str, p, slen, " = ");
        p = str_append(step_str, p, slen, e->vsym[0]); p = str_append(step_str, p, slen, " * "); str_append(step_str, p, slen, e->vsym[2]);
      } else {
        if (fabs(si[0]) < 1e-18) return false;
        r = (si[1] * k_conv) / si[0];
        p = str_append(step_str, 0, slen, e->vsym[2]); p = str_append(step_str, p, slen, " = ");
        p = str_append(step_str, p, slen, e->vsym[1]); p = str_append(step_str, p, slen, " / "); str_append(step_str, p, slen, e->vsym[0]);
      }
      break;
    }
    case 1: case 2: case 3: case 4: case 5: case 8: case 12: // v0 = v1 * v2
    {
      if (unk_i == 0) {
        r = si[1] * si[2];
        p = str_append(step_str, 0, slen, e->vsym[0]); p = str_append(step_str, p, slen, " = ");
        p = str_append(step_str, p, slen, e->vsym[1]); p = str_append(step_str, p, slen, " * "); str_append(step_str, p, slen, e->vsym[2]);
      } else if (unk_i == 1) {
        if (fabs(si[2]) < 1e-18) return false;
        r = si[0] / si[2];
        p = str_append(step_str, 0, slen, e->vsym[1]); p = str_append(step_str, p, slen, " = ");
        p = str_append(step_str, p, slen, e->vsym[0]); p = str_append(step_str, p, slen, " / "); str_append(step_str, p, slen, e->vsym[2]);
      } else {
        if (fabs(si[1]) < 1e-18) return false;
        r = si[0] / si[1];
        p = str_append(step_str, 0, slen, e->vsym[2]); p = str_append(step_str, p, slen, " = ");
        p = str_append(step_str, p, slen, e->vsym[0]); p = str_append(step_str, p, slen, " / "); str_append(step_str, p, slen, e->vsym[1]);
      }
      break;
    }
    case 6: // Ec = 0.5 * m * v^2
    {
      if (unk_i == 0) { r = 0.5 * si[1] * si[2] * si[2]; str_append(step_str, 0, slen, "Ec = 0.5 * m * v^2"); }
      else if (unk_i == 1) { if (fabs(si[2]) < 1e-9) return false; r = (2.0 * si[0]) / (si[2] * si[2]); str_append(step_str, 0, slen, "m = 2*Ec / v^2"); }
      else { if (si[1] <= 0 || si[0] < 0) return false; r = sqrt((2.0 * si[0]) / si[1]); str_append(step_str, 0, slen, "v = sqrt(2*Ec / m)"); }
      break;
    }
    case 7: // Ep = m * 9.81 * h
    {
      if (unk_i == 0) { r = si[1] * 9.81 * si[2]; str_append(step_str, 0, slen, "Ep = m * g * h"); }
      else if (unk_i == 1) { if (fabs(si[2]) < 1e-9) return false; r = si[0] / (9.81 * si[2]); str_append(step_str, 0, slen, "m = Ep / (g * h)"); }
      else { if (fabs(si[1]) < 1e-9) return false; r = si[0] / (9.81 * si[1]); str_append(step_str, 0, slen, "h = Ep / (m * g)"); }
      break;
    }
    case 9: // lam = 3e8 / f
    {
      if (unk_i == 0) { if (fabs(si[1]) < 1e-9) return false; r = 3e8 / si[1]; str_append(step_str, 0, slen, "lam = c / f"); }
      else { if (fabs(si[0]) < 1e-12) return false; r = 3e8 / si[0]; str_append(step_str, 0, slen, "f = c / lam"); }
      break;
    }
    case 10: // Rth = e / lam
    {
      if (unk_i == 0) { if (fabs(si[2]) < 1e-9) return false; r = si[1] / si[2]; str_append(step_str, 0, slen, "Rth = e / lam"); }
      else if (unk_i == 1) { r = si[0] * si[2]; str_append(step_str, 0, slen, "e = Rth * lam"); }
      else { if (fabs(si[0]) < 1e-9) return false; r = si[1] / si[0]; str_append(step_str, 0, slen, "lam = e / Rth"); }
      break;
    }
    case 11: // Q = m * c * dT
    {
      if (unk_i == 0) { r = si[1] * si[2] * si[3]; str_append(step_str, 0, slen, "Q = m * c * dT"); }
      else if (unk_i == 1) { if (fabs(si[2]*si[3]) < 1e-9) return false; r = si[0]/(si[2]*si[3]); str_append(step_str, 0, slen, "m = Q / (c*dT)"); }
      else if (unk_i == 2) { if (fabs(si[1]*si[3]) < 1e-9) return false; r = si[0]/(si[1]*si[3]); str_append(step_str, 0, slen, "c = Q / (m*dT)"); }
      else { if (fabs(si[1]*si[2]) < 1e-9) return false; r = si[0]/(si[1]*si[2]); str_append(step_str, 0, slen, "dT = Q / (m*c)"); }
      break;
    }
    case 15: // L = 10*log10(I/1e-12)
    {
      if (unk_i == 0) { if (si[1] <= 0) return false; r = 10.0 * log10(si[1] / 1e-12); str_append(step_str, 0, slen, "L = 10*log10(I/I0)"); }
      else { r = 1e-12 * pow(10.0, si[0] / 10.0); str_append(step_str, 0, slen, "I = I0 * 10^(L/10)"); }
      break;
    }
    default: return false;
  }
  *out_si = r;
  return true;
}

typedef struct {
  const char *title;
  const char *l1;
  const char *l2;
  const char *l3;
} TpCard;

static const TpCard TP_EE_CARDS[7] = {
  {"1. TP08 Moteurs tri & Schemas", "Bobine A1-A2|Puiss 1-2,3-4,5-6", "NO 13-14|NF 21-22|F1 95-96/97-98", "KM1=Q2./F1./S0.(S1+KM1)./KM2"},
  {"2. TP09 PAC rev. Cycle R410A", "Pu=0.34.Qv(m3/h).dT (x60 min->h)", "Phi0=Qm.dH | COP=Pu/Pa=(H1-H4)/dHc", "1->2 Comp|2->3 Cond|3->4 Det|4->1 Ev"},
  {"3. TP10 Eclairage & Algorig.", "N=(E.a.b.d)/(eta.F.u) -> ENTIER SUP", "500lx EN12464|d:1.2/1.4/1.6|>=0.4", "Oval Deb|Rect Inf|Losange 2 sorties"},
  {"4. TP11 Pompage & Bilan En.", "Phyd=P(Pa).Q(m3/s) | 1bar=1e5Pa", "Q(m3/s)=Q(L/h)/3600000|eta=Ph/Pel", "Crepine,Clapet,Vessie,Pres. 2-2.5b"},
  {"5. TP12 Volet & NF C 18-510", "KM1=/F1./haut.(sol.auto+I6./auto)", "KM2=/F1./bas.(/sol.auto+I7./auto)", "V=d/t=R.w>=3cm/s|B0,B1,B2,B2V,BR"},
  {"6. TP13 Eolienne & MAS Tri", "230/400V->Etoile Y|g=(ns-n)/ns", "P=v3.U.I.cosphi|Q=v3.U.I.sinphi", "Pvent=0.5.rho.S.V^3|Betz 16/27=59%"},
  {"7. TP14 & 14b PID & Pneum.", "P:rapid.|I:prec(es=0)|D:stab/amort", "A1%=(Pic-Fin)/Fin.100|TM 90|TPR100", "DE:4/2,5/2 bist|SE:3/2|RDU echapp."}
};

static const TpCard TP_EE_NORMS[7] = {
  {"TP08 Protections & Bornes", "Q1/Q2 sectionneur (a vide)+fusib.", "F1 surcharge 95-96|T1 230->24V AC", "BP Arret 1-2 NF|Marche 3-4 NO|X1-X2"},
  {"TP09 Inverter & Pieges PAC", "230V->Pont(AC->DC)->Ondul.(DC->AC)", "COP theo > COP reel (pertes comp)", "Froid: Evap=Int / Cond=Ext | 4V"},
  {"TP10 DIALux & Courbes Isolux", "LOR=flux sortant/lampes interne", "Isolux: meme eclairement (lux)", "Algorig: fleches H/V uniquement"},
  {"TP11 Hauteur Manom. & Optimal", "1 bar = 10 mCE (metres col. eau)", "Hors point optimal: eta s'effondre", "Pressostat: 2b->on / 2.5b->off"},
  {"TP12 Habilitations C 18-510", "Domaine BT: <=1000V AC|B0 non elec", "B1 exec.|B2 charge|B2V vois.|BR dep", "Eleve en formation: non habilite"},
  {"TP13 Couplage & Fact. Puiss.", "Plaque 230/400V sur 400V => Y", "g<0 generatrice | g>0 moteur", "cos(phi)~1 limite Q | TD: rho.S.V^3"},
  {"TP14 & 14b Reg & Diagnostic", "Regul(cons. cste) vs Asserv.(var.)", "PT100 4-20mA | P=F/S (Pa=N/m2)", "Panne capt/cabl vs energ/pre/act"}
};
`;
}
