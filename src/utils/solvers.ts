export interface RdmFlexionInput {
  L: number;
  a: number;
  P: number;
  q: number;
  bSec: number;
  hSec: number;
  E_GPa: number;
  y_mm: number;
  mode: 'concentree' | 'repartie';
}

export interface RdmFlexionResult {
  RA: number;
  RB: number;
  Mmax: number;
  IGz_m4: number;
  flechePoint_mm: number;
  flecheMax_mm: number;
  sigmaY_MPa: number;
  sigmaMax_MPa: number;
}

export function solveRdmFlexion(input: RdmFlexionInput): RdmFlexionResult {
  const L = Math.max(input.L, 1e-6);
  const a = Math.min(Math.max(input.a, 0), L);
  const bPos = L - a;
  const bSecM = Math.max(input.bSec, 1e-3) / 1000;
  const hSecM = Math.max(input.hSec, 1e-3) / 1000;
  const E_Pa = Math.max(input.E_GPa, 1e-3) * 1e9;
  const yM = input.y_mm / 1000;

  const IGz_m4 = (bSecM * Math.pow(hSecM, 3)) / 12;

  let RA = 0;
  let RB = 0;
  let Mmax = 0;
  let flechePoint_m = 0;
  let flecheMax_m = 0;

  if (input.mode === 'concentree') {
    RA = (input.P * bPos) / L;
    RB = (input.P * a) / L;
    Mmax = (input.P * a * bPos) / L;
    flechePoint_m = (-input.P * a * a * bPos * bPos) / (3 * E_Pa * IGz_m4 * L);
    // Exact max deflection position when b >= a: x_max = sqrt((L^2 - a^2)/3) from B
    const big = Math.max(a, bPos);
    const small = Math.min(a, bPos);
    flecheMax_m =
      (-input.P * small * Math.pow(L * L - small * small, 1.5)) /
      (9 * Math.sqrt(3) * E_Pa * IGz_m4 * L);
    if (big === 0) flecheMax_m = 0;
  } else {
    RA = (input.q * L) / 2;
    RB = RA;
    Mmax = (input.q * L * L) / 8;
    flecheMax_m = (-5 * input.q * Math.pow(L, 4)) / (384 * E_Pa * IGz_m4);
    flechePoint_m = flecheMax_m;
  }

  const sigmaY_MPa = ((-Mmax / IGz_m4) * yM) / 1e6;
  const sigmaMax_MPa = ((Mmax / IGz_m4) * (hSecM / 2)) / 1e6;

  return {
    RA,
    RB,
    Mmax,
    IGz_m4,
    flechePoint_mm: flechePoint_m * 1000,
    flecheMax_mm: flecheMax_m * 1000,
    sigmaY_MPa,
    sigmaMax_MPa,
  };
}

export interface RdmTractionResult {
  sigma_MPa: number;
  Rpe_MPa: number;
  ok: boolean;
  epsilon: number;
  deltaL_mm: number;
}

export function solveRdmTraction(
  N_val: number,
  S_mm2: number,
  Re_MPa: number,
  s: number,
  E_GPa: number,
  L0_mm: number
): RdmTractionResult {
  const S = Math.max(S_mm2, 1e-6);
  const sec = Math.max(s, 0.1);
  const E_MPa = Math.max(E_GPa, 1e-3) * 1000;
  const sigma_MPa = N_val / S;
  const Rpe_MPa = Re_MPa / sec;
  const epsilon = sigma_MPa / E_MPa;
  const deltaL_mm = epsilon * L0_mm;
  return {
    sigma_MPa,
    Rpe_MPa,
    ok: Math.abs(sigma_MPa) <= Rpe_MPa,
    epsilon,
    deltaL_mm,
  };
}

export interface MccResult {
  omega_rads: number;
  current_A: number;
  fem_V: number;
  tension_V: number;
  Pa_W: number;
  Pu_W: number;
  eta_pct: number;
  vitesseLin_kmh: number;
}

export function solveMcc(
  N_trmin: number,
  C_Nm: number,
  R_ohm: number,
  K_mNmA: number,
  k_red: number,
  diam_mm: number
): MccResult {
  const omega_rads = (2 * Math.PI * N_trmin) / 60;
  const K = Math.max(K_mNmA, 1e-6) / 1000;
  const current_A = C_Nm / K;
  const fem_V = K * omega_rads;
  const tension_V = fem_V + R_ohm * current_A;
  const Pu_W = C_Nm * omega_rads;
  const Pa_W = tension_V * current_A;
  const eta_pct = Pa_W > 1e-9 ? (100 * Pu_W) / Pa_W : 0;
  const omegaRoue = omega_rads * k_red;
  const rayon_m = diam_mm / 2000;
  const vitesseLin_kmh = omegaRoue * rayon_m * 3.6;

  return {
    omega_rads,
    current_A,
    fem_V,
    tension_V,
    Pa_W,
    Pu_W,
    eta_pct,
    vitesseLin_kmh,
  };
}

export interface Pfs3Result {
  valid: boolean;
  F2: number;
  F3: number;
  error?: string;
}

export function solvePfs3Forces(
  F1: number,
  a1_deg: number,
  a2_deg: number,
  a3_deg: number
): Pfs3Result {
  const r1 = (a1_deg * Math.PI) / 180;
  const r2 = (a2_deg * Math.PI) / 180;
  const r3 = (a3_deg * Math.PI) / 180;

  const det = Math.cos(r2) * Math.sin(r3) - Math.sin(r2) * Math.cos(r3);
  if (Math.abs(det) < 1e-6) {
    return {
      valid: false,
      F2: 0,
      F3: 0,
      error: 'Les directions de F2 et F3 sont parallèles (triangle impossible).',
    };
  }
  const f1x = F1 * Math.cos(r1);
  const f1y = F1 * Math.sin(r1);
  const F2 = (-f1x * Math.sin(r3) + f1y * Math.cos(r3)) / det;
  const F3 = (Math.cos(r2) * -f1y + Math.sin(r2) * f1x) / det;

  return { valid: true, F2, F3 };
}

export interface FrictionResult {
  phi0_deg: number;
  normal_N: number;
  tangentialReq_N: number;
  tangentialMax_N: number;
  adheres: boolean;
}

export function solveFrictionIncline(
  mass_kg: number,
  theta_deg: number,
  mu: number
): FrictionResult {
  const rad = (theta_deg * Math.PI) / 180;
  const P = mass_kg * 9.81;
  const normal_N = P * Math.cos(rad);
  const tangentialReq_N = Math.abs(P * Math.sin(rad));
  const tangentialMax_N = Math.max(mu, 0) * normal_N;
  const phi0_deg = (Math.atan(Math.max(mu, 0)) * 180) / Math.PI;
  return {
    phi0_deg,
    normal_N,
    tangentialReq_N,
    tangentialMax_N,
    adheres: tangentialReq_N <= tangentialMax_N + 1e-9,
  };
}

export interface FmWaveResult {
  fp_Hz: number;
  deltaF_Hz: number;
  indexM: number;
  omegaP_rads: number;
  lambda1_m: number;
  lambda2_m: number;
}

export function solveFmWave(f1_Hz: number, f2_Hz: number, fm_Hz: number): FmWaveResult {
  const c = 3e8;
  const fp_Hz = (f1_Hz + f2_Hz) / 2;
  const deltaF_Hz = Math.abs(f1_Hz - f2_Hz) / 2;
  const indexM = fm_Hz > 1e-6 ? deltaF_Hz / fm_Hz : 0;
  const omegaP_rads = 2 * Math.PI * fp_Hz;
  const lambda1_m = f1_Hz > 1e-6 ? c / f1_Hz : 0;
  const lambda2_m = f2_Hz > 1e-6 ? c / f2_Hz : 0;
  return {
    fp_Hz,
    deltaF_Hz,
    indexM,
    omegaP_rads,
    lambda1_m,
    lambda2_m,
  };
}

export interface FCityInput {
  mass_kg: number;
  slope_pct: number;
  speed_kmh: number;
  accel_ms2: number;
  wheelRadius_m: number;
  lambda_m: number;
  cx: number;
  area_m2: number;
  rhoAir: number;
  etaT: number;
  Z1: number;
  Z2: number;
  Z3: number;
  Z4: number;
  pNom_W: number;
}

export interface FCityResult {
  k: number;
  alpha_deg: number;
  speed_ms: number;
  Faero_N: number;
  Troues_Nm: number;
  Tmot_Nm: number;
  omegaMot_rads: number;
  Nmot_trmin: number;
  Pmot_W: number;
  validVsNominal: boolean;
}

export function solveFCityClimb(input: FCityInput): FCityResult {
  const g = 9.81;
  const k = (input.Z1 * input.Z3) / Math.max(input.Z2 * input.Z4, 1);
  const alphaRad = Math.atan(input.slope_pct / 100);
  const alpha_deg = (alphaRad * 180) / Math.PI;
  const speed_ms = input.speed_kmh / 3.6;
  const Faero_N = 0.5 * input.rhoAir * speed_ms * speed_ms * input.cx * input.area_m2;
  const Troues_Nm =
    input.lambda_m * input.mass_kg * g * Math.cos(alphaRad) +
    input.wheelRadius_m * input.mass_kg * input.accel_ms2 +
    input.wheelRadius_m * input.mass_kg * g * Math.sin(alphaRad) +
    input.wheelRadius_m * Faero_N;
  const Tmot_Nm = (Troues_Nm * k) / Math.max(input.etaT, 0.01);
  const omegaMot_rads = speed_ms / (Math.max(input.wheelRadius_m, 1e-4) * Math.max(k, 1e-4));
  const Nmot_trmin = (omegaMot_rads * 60) / (2 * Math.PI);
  const Pmot_W = Tmot_Nm * omegaMot_rads;

  return {
    k,
    alpha_deg,
    speed_ms,
    Faero_N,
    Troues_Nm,
    Tmot_Nm,
    omegaMot_rads,
    Nmot_trmin,
    Pmot_W,
    validVsNominal: Pmot_W <= input.pNom_W,
  };
}

// --- Universal BAME / PFS Beam Unknowns Solver (Photo 7: Solide 2 sur appuis 0(A) et 1(B)) ---
export type BameBeamUnknown = 'AB' | 'P' | 'a' | 'L';

export interface BameBeamInput {
  unknown: BameBeamUnknown;
  L: number;
  a: number;
  P: number;
  RA: number;
  RB: number;
}

export interface BameBeamResult {
  valid: boolean;
  error?: string;
  L: number;
  a: number;
  b: number;
  P: number;
  mass_kg: number;
  RA: number;
  RB: number;
  sumFy: number;
  sumMA: number;
}

export function solveBameBeamUnknowns(inp: BameBeamInput): BameBeamResult {
  const g = 9.81;
  let L = inp.L;
  let a = inp.a;
  let P = inp.P;
  let RA = inp.RA;
  let RB = inp.RB;

  if (inp.unknown === 'AB') {
    if (L <= 0 || a < 0 || a > L) {
      return {
        valid: false,
        error: 'Portée L > 0 et position 0 ≤ a ≤ L requises.',
        L,
        a,
        b: L - a,
        P,
        mass_kg: P / g,
        RA: 0,
        RB: 0,
        sumFy: 0,
        sumMA: 0,
      };
    }
    const b = L - a;
    RB = (P * a) / L;
    RA = (P * b) / L;
  } else if (inp.unknown === 'P') {
    if (L <= 0 || a < 0 || a >= L) {
      return {
        valid: false,
        error: 'Pour trouver P depuis A(0→2), il faut L > 0 et 0 ≤ a < L.',
        L,
        a,
        b: L - a,
        P: 0,
        mass_kg: 0,
        RA,
        RB: 0,
        sumFy: 0,
        sumMA: 0,
      };
    }
    const b = L - a;
    P = (RA * L) / b;
    RB = P - RA;
  } else if (inp.unknown === 'a') {
    if (L <= 0 || P <= 0) {
      return {
        valid: false,
        error: 'Poids P > 0 et portée L > 0 requis pour calculer la position a.',
        L,
        a: 0,
        b: 0,
        P,
        mass_kg: P / g,
        RA,
        RB: 0,
        sumFy: 0,
        sumMA: 0,
      };
    }
    RB = P - RA;
    a = (RB * L) / P;
    if (a < 0 || a > L) {
      return {
        valid: false,
        error: 'Incohérence statique : il faut 0 ≤ A(0→2) ≤ P pour rester entre A et B.',
        L,
        a,
        b: L - a,
        P,
        mass_kg: P / g,
        RA,
        RB,
        sumFy: 0,
        sumMA: 0,
      };
    }
  } else {
    // unknown === 'L'
    RB = P - RA;
    if (P <= 0 || RB <= 1e-6 || a <= 0) {
      return {
        valid: false,
        error: 'P > 0, a > 0 et B = P − A > 0 requis pour calculer la portée L.',
        L: 0,
        a,
        b: 0,
        P,
        mass_kg: P / g,
        RA,
        RB,
        sumFy: 0,
        sumMA: 0,
      };
    }
    L = (P * a) / RB;
  }

  const b = L - a;
  return {
    valid: true,
    L,
    a,
    b,
    P,
    mass_kg: P / g,
    RA,
    RB,
    sumFy: RA + RB - P,
    sumMA: RB * L - P * a,
  };
}

// --- Lever / Moment Equilibrium Solver (F1 * d1 = F2 * d2) ---
export type LeverUnknown = 'F1' | 'd1' | 'F2' | 'd2';

export function solveLeverUnknown(
  unknown: LeverUnknown,
  F1: number,
  d1: number,
  F2: number,
  d2: number
): { valid: boolean; value: number; moment_Nm: number; error?: string } {
  if (unknown === 'F1') {
    if (Math.abs(d1) < 1e-6) return { valid: false, value: 0, moment_Nm: 0, error: 'Bras d1 ≠ 0 requis.' };
    const val = (F2 * d2) / d1;
    return { valid: true, value: val, moment_Nm: F2 * d2 };
  }
  if (unknown === 'd1') {
    if (Math.abs(F1) < 1e-6) return { valid: false, value: 0, moment_Nm: 0, error: 'Force F1 ≠ 0 requise.' };
    const val = (F2 * d2) / F1;
    return { valid: true, value: val, moment_Nm: F2 * d2 };
  }
  if (unknown === 'F2') {
    if (Math.abs(d2) < 1e-6) return { valid: false, value: 0, moment_Nm: 0, error: 'Bras d2 ≠ 0 requis.' };
    const val = (F1 * d1) / d2;
    return { valid: true, value: val, moment_Nm: F1 * d1 };
  }
  if (Math.abs(F2) < 1e-6) return { valid: false, value: 0, moment_Nm: 0, error: 'Force F2 ≠ 0 requise.' };
  const val = (F1 * d1) / F2;
  return { valid: true, value: val, moment_Nm: F1 * d1 };
}

// --- STI2D Spécialités Calculators (1ère & Terminale) ---
export function solveCanShannon(
  uMax_V: number,
  bits: number,
  uMeas_V: number,
  fMax_Hz: number
): {
  levels: number;
  quantum_mV: number;
  digitalCode: number;
  maxError_mV: number;
  feMinShannon_Hz: number;
} {
  const n = Math.max(1, Math.min(24, Math.round(bits)));
  const levels = Math.pow(2, n);
  const quantum_V = uMax_V / levels;
  const clampedU = Math.min(Math.max(uMeas_V, 0), uMax_V);
  const digitalCode = Math.min(levels - 1, Math.round(clampedU / Math.max(quantum_V, 1e-9)));
  return {
    levels,
    quantum_mV: quantum_V * 1000,
    digitalCode,
    maxError_mV: (quantum_V * 1000) / 2,
    feMinShannon_Hz: 2 * fMax_Hz,
  };
}

export function solveThermalWall(
  e_cm: number,
  lambda_WmK: number,
  rsi: number,
  rse: number,
  surface_m2: number,
  deltaT_K: number
): { Rth_layer: number; Rtot: number; U_Wm2K: number; flux_W: number } {
  const e_m = Math.max(e_cm, 0) / 100;
  const Rth_layer = e_m / Math.max(lambda_WmK, 1e-5);
  const Rtot = Math.max(rsi + Rth_layer + rse, 1e-5);
  const U_Wm2K = 1 / Rtot;
  const flux_W = U_Wm2K * surface_m2 * deltaT_K;
  return { Rth_layer, Rtot, U_Wm2K, flux_W };
}

export function solveBatteryAutonomy(
  voltage_V: number,
  capacity_Ah: number,
  dod_pct: number,
  powerLoad_W: number
): { eNom_Wh: number; eUsable_Wh: number; autonomy_h: number; current_A: number } {
  const eNom_Wh = voltage_V * capacity_Ah;
  const eUsable_Wh = eNom_Wh * (Math.min(Math.max(dod_pct, 0), 100) / 100);
  const autonomy_h = powerLoad_W > 1e-6 ? eUsable_Wh / powerLoad_W : 0;
  const current_A = voltage_V > 1e-6 ? powerLoad_W / voltage_V : 0;
  return { eNom_Wh, eUsable_Wh, autonomy_h, current_A };
}

export function solveThermalEnergy(
  mass_kg: number,
  c_JkgK: number,
  deltaT_K: number,
  time_s: number
): { Q_kJ: number; Q_Wh: number; power_W: number } {
  const Q_J = mass_kg * c_JkgK * deltaT_K;
  const Q_kJ = Q_J / 1000;
  const Q_Wh = Q_J / 3600;
  const power_W = time_s > 1e-6 ? Q_J / time_s : 0;
  return { Q_kJ, Q_Wh, power_W };
}

// --- Vérin Hydraulique / Pneumatique (BAME Tige/Piston & F = p · S) ---
export type CylinderUnknown = 'F' | 'p_bar' | 'D_mm' | 'd_mm';

export interface CylinderResult {
  valid: boolean;
  error?: string;
  p_bar: number;
  p_MPa: number;
  D_mm: number;
  d_mm: number;
  Spiston_mm2: number;
  Sann_mm2: number;
  Fpush_N: number;
  Fpull_N: number;
}

export function solveCylinderUnknown(
  unknown: CylinderUnknown,
  p_bar: number,
  D_mm: number,
  d_mm: number,
  F_target_N: number
): CylinderResult {
  let p = p_bar;
  let D = D_mm;
  let d = d_mm;

  if (unknown === 'F') {
    if (p < 0 || D <= 0 || d < 0 || d >= D) {
      return {
        valid: false,
        error: 'Il faut p ≥ 0 bar, D > 0 mm et 0 ≤ d < D.',
        p_bar: p,
        p_MPa: p * 0.1,
        D_mm: D,
        d_mm: d,
        Spiston_mm2: 0,
        Sann_mm2: 0,
        Fpush_N: 0,
        Fpull_N: 0,
      };
    }
  } else if (unknown === 'p_bar') {
    if (D <= 0 || F_target_N < 0) {
      return {
        valid: false,
        error: 'Alésage D > 0 mm et effort F ≥ 0 N requis.',
        p_bar: 0,
        p_MPa: 0,
        D_mm: D,
        d_mm: d,
        Spiston_mm2: 0,
        Sann_mm2: 0,
        Fpush_N: F_target_N,
        Fpull_N: 0,
      };
    }
    const Sp = (Math.PI * D * D) / 4;
    const pMPa = F_target_N / Sp;
    p = pMPa * 10;
  } else if (unknown === 'D_mm') {
    if (p <= 1e-6 || F_target_N <= 0) {
      return {
        valid: false,
        error: 'Pression p > 0 bar et effort poussée F > 0 N requis.',
        p_bar: p,
        p_MPa: p * 0.1,
        D_mm: 0,
        d_mm: d,
        Spiston_mm2: 0,
        Sann_mm2: 0,
        Fpush_N: F_target_N,
        Fpull_N: 0,
      };
    }
    const pMPa = p * 0.1;
    const Sp = F_target_N / pMPa;
    D = Math.sqrt((4 * Sp) / Math.PI);
  } else {
    // unknown === 'd_mm' from pull force F_target_N
    if (p <= 1e-6 || D <= 0 || F_target_N <= 0) {
      return {
        valid: false,
        error: 'Pression p > 0, D > 0 et effort rentrée F > 0 N requis.',
        p_bar: p,
        p_MPa: p * 0.1,
        D_mm: D,
        d_mm: 0,
        Spiston_mm2: 0,
        Sann_mm2: 0,
        Fpush_N: 0,
        Fpull_N: F_target_N,
      };
    }
    const pMPa = p * 0.1;
    const Sp = (Math.PI * D * D) / 4;
    const Sann = F_target_N / pMPa;
    const Srod = Sp - Sann;
    if (Srod < 0) {
      return {
        valid: false,
        error: 'Effort de rentrée supérieur à la poussée maximale (F_tir > p·S_piston).',
        p_bar: p,
        p_MPa: pMPa,
        D_mm: D,
        d_mm: 0,
        Spiston_mm2: Sp,
        Sann_mm2: Sann,
        Fpush_N: pMPa * Sp,
        Fpull_N: F_target_N,
      };
    }
    d = Math.sqrt((4 * Srod) / Math.PI);
  }

  const p_MPa = p * 0.1;
  const Spiston_mm2 = (Math.PI * D * D) / 4;
  const Sann_mm2 = (Math.PI * (D * D - d * d)) / 4;
  return {
    valid: true,
    p_bar: p,
    p_MPa,
    D_mm: D,
    d_mm: d,
    Spiston_mm2,
    Sann_mm2,
    Fpush_N: p_MPa * Spiston_mm2,
    Fpull_N: p_MPa * Sann_mm2,
  };
}

// --- BAME Potence / Bras articulé avec Vérin (3 Forces en A, B, C) ---
export type CraneUnknown = 'Fverin' | 'Pmax';

export interface CraneArmResult {
  valid: boolean;
  error?: string;
  P_N: number;
  mass_kg: number;
  Fverin_N: number;
  Ax_N: number;
  Ay_N: number;
  A_norm_N: number;
  moment_Nm: number;
}

export function solveCraneArmBame(
  unknown: CraneUnknown,
  L_AC_m: number,
  d_AB_m: number,
  alpha_deg: number,
  P_N: number,
  Fverin_N: number
): CraneArmResult {
  const rad = (alpha_deg * Math.PI) / 180;
  const sinA = Math.sin(rad);
  if (L_AC_m <= 0 || d_AB_m <= 0 || Math.abs(sinA) < 1e-4) {
    return {
      valid: false,
      error: 'Longueurs > 0 et angle α ≠ 0° / 180° requis.',
      P_N,
      mass_kg: P_N / 9.81,
      Fverin_N,
      Ax_N: 0,
      Ay_N: 0,
      A_norm_N: 0,
      moment_Nm: 0,
    };
  }

  let P = P_N;
  let Fv = Fverin_N;
  if (unknown === 'Fverin') {
    Fv = (P * L_AC_m) / (d_AB_m * sinA);
  } else {
    P = (Fv * d_AB_m * sinA) / L_AC_m;
  }

  // Balance at pivot A: Fv points upward-left at angle alpha above horizontal (-Fv cos a, +Fv sin a)
  const Ax_N = Fv * Math.cos(rad);
  const Ay_N = P - Fv * sinA;
  const A_norm_N = Math.hypot(Ax_N, Ay_N);

  return {
    valid: true,
    P_N: P,
    mass_kg: P / 9.81,
    Fverin_N: Fv,
    Ax_N,
    Ay_N,
    A_norm_N,
    moment_Nm: P * L_AC_m,
  };
}

// --- Universal STI2D, Math & Physique-Chimie Equation Solver with Units ---
export type UnitKind =
  | 'stress'
  | 'force'
  | 'area'
  | 'length_mm'
  | 'length_m'
  | 'pressure'
  | 'power'
  | 'speed'
  | 'energy_j'
  | 'energy_wh'
  | 'freq'
  | 'mass'
  | 'volume_l'
  | 'resistance'
  | 'capacitance'
  | 'current'
  | 'voltage';

export interface UnitOption {
  label: string;
  factorToBase: number;
}

export const UNIT_OPTIONS_BY_KIND: Record<UnitKind, UnitOption[]> = {
  stress: [
    { label: 'MPa', factorToBase: 1 },
    { label: 'GPa', factorToBase: 1000 },
    { label: 'Pa', factorToBase: 1e-6 },
    { label: 'kPa', factorToBase: 1e-3 },
  ],
  force: [
    { label: 'N', factorToBase: 1 },
    { label: 'kN', factorToBase: 1000 },
    { label: 'daN', factorToBase: 10 },
  ],
  area: [
    { label: 'mm²', factorToBase: 1 },
    { label: 'cm²', factorToBase: 100 },
    { label: 'm²', factorToBase: 1e6 },
  ],
  length_mm: [
    { label: 'mm', factorToBase: 1 },
    { label: 'cm', factorToBase: 10 },
    { label: 'm', factorToBase: 1000 },
  ],
  length_m: [
    { label: 'm', factorToBase: 1 },
    { label: 'cm', factorToBase: 0.01 },
    { label: 'mm', factorToBase: 0.001 },
    { label: 'km', factorToBase: 1000 },
  ],
  pressure: [
    { label: 'MPa', factorToBase: 1 },
    { label: 'bar', factorToBase: 0.1 },
    { label: 'kPa', factorToBase: 0.001 },
    { label: 'Pa', factorToBase: 1e-6 },
  ],
  power: [
    { label: 'W', factorToBase: 1 },
    { label: 'kW', factorToBase: 1000 },
    { label: 'mW', factorToBase: 0.001 },
  ],
  speed: [
    { label: 'm/s', factorToBase: 1 },
    { label: 'km/h', factorToBase: 1 / 3.6 },
  ],
  energy_j: [
    { label: 'J', factorToBase: 1 },
    { label: 'kJ', factorToBase: 1000 },
    { label: 'MJ', factorToBase: 1e6 },
    { label: 'Wh', factorToBase: 3600 },
    { label: 'kWh', factorToBase: 3.6e6 },
  ],
  energy_wh: [
    { label: 'Wh', factorToBase: 1 },
    { label: 'kWh', factorToBase: 1000 },
    { label: 'J', factorToBase: 1 / 3600 },
  ],
  freq: [
    { label: 'Hz', factorToBase: 1 },
    { label: 'kHz', factorToBase: 1e3 },
    { label: 'MHz', factorToBase: 1e6 },
    { label: 'GHz', factorToBase: 1e9 },
  ],
  mass: [
    { label: 'kg', factorToBase: 1 },
    { label: 'g', factorToBase: 0.001 },
    { label: 't', factorToBase: 1000 },
  ],
  volume_l: [
    { label: 'L', factorToBase: 1 },
    { label: 'mL', factorToBase: 0.001 },
    { label: 'm³', factorToBase: 1000 },
  ],
  resistance: [
    { label: 'Ω', factorToBase: 1 },
    { label: 'kΩ', factorToBase: 1000 },
    { label: 'mΩ', factorToBase: 0.001 },
  ],
  capacitance: [
    { label: 'F', factorToBase: 1 },
    { label: 'mF', factorToBase: 1e-3 },
    { label: 'µF', factorToBase: 1e-6 },
    { label: 'nF', factorToBase: 1e-9 },
  ],
  current: [
    { label: 'A', factorToBase: 1 },
    { label: 'mA', factorToBase: 0.001 },
  ],
  voltage: [
    { label: 'V', factorToBase: 1 },
    { label: 'mV', factorToBase: 0.001 },
    { label: 'kV', factorToBase: 1000 },
  ],
};

export interface EquationVar {
  id: string;
  symbol: string;
  label: string;
  unit: string;
  unitKind?: UnitKind;
  defaultVal: number;
}

export interface Sti2dEquationDef {
  id: string;
  domain:
    | 'Mathématiques'
    | 'Physique-Chimie'
    | 'RDM'
    | 'Méca'
    | 'Énergie'
    | 'Info / Ondes'
    | 'Thermique';
  name: string;
  formulaDisplay: string;
  unitsLegend: string;
  vars: EquationVar[];
  solve: (unknownId: string, values: Record<string, number>) => {
    valid: boolean;
    value: number;
    rearrangedFormula: string;
    substitution: string;
    error?: string;
  };
}

export const STI2D_EQUATIONS: Sti2dEquationDef[] = [
  {
    id: 'rdm_traction',
    domain: 'RDM',
    name: 'Contrainte normale Traction / Compression',
    formulaDisplay: 'σ = N / S',
    unitsLegend: 'σ en MPa (= N/mm²) · N en N · S en mm²',
    vars: [
      { id: 'sigma', symbol: 'σ', label: 'Contrainte σ', unit: 'MPa', unitKind: 'stress', defaultVal: 150 },
      { id: 'N', symbol: 'N', label: 'Effort normal N', unit: 'N', unitKind: 'force', defaultVal: 15000 },
      { id: 'S', symbol: 'S', label: 'Section S', unit: 'mm²', unitKind: 'area', defaultVal: 100 },
    ],
    solve: (u, v) => {
      if (u === 'sigma') {
        if (v.S === 0) return { valid: false, value: 0, rearrangedFormula: 'σ = N / S', substitution: '', error: 'S ≠ 0 requis.' };
        return { valid: true, value: v.N / v.S, rearrangedFormula: 'σ = N / S', substitution: `${v.N} / ${v.S}` };
      }
      if (u === 'N') {
        return { valid: true, value: v.sigma * v.S, rearrangedFormula: 'N = σ · S', substitution: `${v.sigma} × ${v.S}` };
      }
      if (v.sigma === 0) return { valid: false, value: 0, rearrangedFormula: 'S = N / σ', substitution: '', error: 'σ ≠ 0 requis.' };
      return { valid: true, value: v.N / v.sigma, rearrangedFormula: 'S = N / σ', substitution: `${v.N} / ${v.sigma}` };
    },
  },
  {
    id: 'rdm_hooke',
    domain: 'RDM',
    name: 'Loi de Hooke (Élasticité)',
    formulaDisplay: 'σ = E · ε',
    unitsLegend: 'σ en MPa · E en MPa (1 GPa = 1000 MPa) · ε sans unité',
    vars: [
      { id: 'sigma', symbol: 'σ', label: 'Contrainte σ', unit: 'MPa', unitKind: 'stress', defaultVal: 150 },
      { id: 'E', symbol: 'E', label: 'Module d’Young E', unit: 'MPa', unitKind: 'stress', defaultVal: 210000 },
      { id: 'eps', symbol: 'ε', label: 'Déformation ε', unit: '-', defaultVal: 0.000714 },
    ],
    solve: (u, v) => {
      if (u === 'sigma') return { valid: true, value: v.E * v.eps, rearrangedFormula: 'σ = E · ε', substitution: `${v.E} × ${v.eps}` };
      if (u === 'E') {
        if (v.eps === 0) return { valid: false, value: 0, rearrangedFormula: 'E = σ / ε', substitution: '', error: 'ε ≠ 0 requis.' };
        return { valid: true, value: v.sigma / v.eps, rearrangedFormula: 'E = σ / ε', substitution: `${v.sigma} / ${v.eps}` };
      }
      if (v.E === 0) return { valid: false, value: 0, rearrangedFormula: 'ε = σ / E', substitution: '', error: 'E ≠ 0 requis.' };
      return { valid: true, value: v.sigma / v.E, rearrangedFormula: 'ε = σ / E', substitution: `${v.sigma} / ${v.E}` };
    },
  },
  {
    id: 'rdm_allongement',
    domain: 'RDM',
    name: 'Allongement relatif en Traction',
    formulaDisplay: 'Δl = ε · l₀',
    unitsLegend: 'Δl en mm · ε sans unité · l₀ en mm',
    vars: [
      { id: 'dl', symbol: 'Δl', label: 'Allongement Δl', unit: 'mm', unitKind: 'length_mm', defaultVal: 0.714 },
      { id: 'eps', symbol: 'ε', label: 'Déformation ε', unit: '-', defaultVal: 0.000714 },
      { id: 'l0', symbol: 'l₀', label: 'Longueur initiale l₀', unit: 'mm', unitKind: 'length_mm', defaultVal: 1000 },
    ],
    solve: (u, v) => {
      if (u === 'dl') return { valid: true, value: v.eps * v.l0, rearrangedFormula: 'Δl = ε · l₀', substitution: `${v.eps} × ${v.l0}` };
      if (u === 'eps') {
        if (v.l0 === 0) return { valid: false, value: 0, rearrangedFormula: 'ε = Δl / l₀', substitution: '', error: 'l₀ ≠ 0 requis.' };
        return { valid: true, value: v.dl / v.l0, rearrangedFormula: 'ε = Δl / l₀', substitution: `${v.dl} / ${v.l0}` };
      }
      if (v.eps === 0) return { valid: false, value: 0, rearrangedFormula: 'l₀ = Δl / ε', substitution: '', error: 'ε ≠ 0 requis.' };
      return { valid: true, value: v.dl / v.eps, rearrangedFormula: 'l₀ = Δl / ε', substitution: `${v.dl} / ${v.eps}` };
    },
  },
  {
    id: 'rdm_flexion',
    domain: 'RDM',
    name: 'Contrainte de Flexion simple',
    formulaDisplay: 'σ = (Mfz · y) / IGz',
    unitsLegend: 'σ en MPa · Mfz en N·mm · y en mm · IGz en mm⁴',
    vars: [
      { id: 'sigma', symbol: 'σ', label: 'Contrainte σ', unit: 'MPa', defaultVal: 15.5 },
      { id: 'Mfz', symbol: 'Mfz', label: 'Moment fléchissant Mfz', unit: 'N·mm', defaultVal: 1860000 },
      { id: 'y', symbol: 'y', label: 'Distance fibre y', unit: 'mm', defaultVal: 60 },
      { id: 'IGz', symbol: 'IGz', label: 'Moment quadratique IGz', unit: 'mm⁴', defaultVal: 7200000 },
    ],
    solve: (u, v) => {
      if (u === 'sigma') {
        if (v.IGz === 0) return { valid: false, value: 0, rearrangedFormula: 'σ = (Mfz · y) / IGz', substitution: '', error: 'IGz ≠ 0 requis.' };
        return { valid: true, value: (v.Mfz * v.y) / v.IGz, rearrangedFormula: 'σ = (Mfz · y) / IGz', substitution: `(${v.Mfz} × ${v.y}) / ${v.IGz}` };
      }
      if (u === 'Mfz') {
        if (v.y === 0) return { valid: false, value: 0, rearrangedFormula: 'Mfz = (σ · IGz) / y', substitution: '', error: 'y ≠ 0 requis.' };
        return { valid: true, value: (v.sigma * v.IGz) / v.y, rearrangedFormula: 'Mfz = (σ · IGz) / y', substitution: `(${v.sigma} × ${v.IGz}) / ${v.y}` };
      }
      if (u === 'y') {
        if (v.Mfz === 0) return { valid: false, value: 0, rearrangedFormula: 'y = (σ · IGz) / Mfz', substitution: '', error: 'Mfz ≠ 0 requis.' };
        return { valid: true, value: (v.sigma * v.IGz) / v.Mfz, rearrangedFormula: 'y = (σ · IGz) / Mfz', substitution: `(${v.sigma} × ${v.IGz}) / ${v.Mfz}` };
      }
      if (v.sigma === 0) return { valid: false, value: 0, rearrangedFormula: 'IGz = (Mfz · y) / σ', substitution: '', error: 'σ ≠ 0 requis.' };
      return { valid: true, value: (v.Mfz * v.y) / v.sigma, rearrangedFormula: 'IGz = (Mfz · y) / σ', substitution: `(${v.Mfz} × ${v.y}) / ${v.sigma}` };
    },
  },
  {
    id: 'meca_poids',
    domain: 'Méca',
    name: 'Poids d’un solide',
    formulaDisplay: 'P = m · g',
    unitsLegend: 'P en N · m en kg · g = 9,81 m/s²',
    vars: [
      { id: 'P', symbol: 'P', label: 'Poids P', unit: 'N', defaultVal: 7848 },
      { id: 'm', symbol: 'm', label: 'Masse m', unit: 'kg', defaultVal: 800 },
      { id: 'g', symbol: 'g', label: 'Pesanteur g', unit: 'm/s²', defaultVal: 9.81 },
    ],
    solve: (u, v) => {
      if (u === 'P') return { valid: true, value: v.m * v.g, rearrangedFormula: 'P = m · g', substitution: `${v.m} × ${v.g}` };
      if (u === 'm') {
        if (v.g === 0) return { valid: false, value: 0, rearrangedFormula: 'm = P / g', substitution: '', error: 'g ≠ 0 requis.' };
        return { valid: true, value: v.P / v.g, rearrangedFormula: 'm = P / g', substitution: `${v.P} / ${v.g}` };
      }
      if (v.m === 0) return { valid: false, value: 0, rearrangedFormula: 'g = P / m', substitution: '', error: 'm ≠ 0 requis.' };
      return { valid: true, value: v.P / v.m, rearrangedFormula: 'g = P / m', substitution: `${v.P} / ${v.m}` };
    },
  },
  {
    id: 'meca_verin',
    domain: 'Méca',
    name: 'Force d’un Vérin (F = p · S)',
    formulaDisplay: 'F = p · S',
    unitsLegend: 'F en N · p en MPa (1 bar = 0,1 MPa) · S en mm²',
    vars: [
      { id: 'F', symbol: 'F', label: 'Force tige F', unit: 'N', defaultVal: 3015.9 },
      { id: 'p', symbol: 'p', label: 'Pression p', unit: 'MPa', defaultVal: 0.6 },
      { id: 'S', symbol: 'S', label: 'Surface piston S', unit: 'mm²', defaultVal: 5026.5 },
    ],
    solve: (u, v) => {
      if (u === 'F') return { valid: true, value: v.p * v.S, rearrangedFormula: 'F = p · S', substitution: `${v.p} × ${v.S}` };
      if (u === 'p') {
        if (v.S === 0) return { valid: false, value: 0, rearrangedFormula: 'p = F / S', substitution: '', error: 'S ≠ 0 requis.' };
        return { valid: true, value: v.F / v.S, rearrangedFormula: 'p = F / S', substitution: `${v.F} / ${v.S}` };
      }
      if (v.p === 0) return { valid: false, value: 0, rearrangedFormula: 'S = F / p', substitution: '', error: 'p ≠ 0 requis.' };
      return { valid: true, value: v.F / v.p, rearrangedFormula: 'S = F / p', substitution: `${v.F} / ${v.p}` };
    },
  },
  {
    id: 'meca_puissance',
    domain: 'Méca',
    name: 'Puissance mécanique en rotation',
    formulaDisplay: 'P = C · ω',
    unitsLegend: 'P en W · C en N·m · ω en rad/s (ω = 2πN/60)',
    vars: [
      { id: 'P', symbol: 'P', label: 'Puissance P', unit: 'W', defaultVal: 42.73 },
      { id: 'C', symbol: 'C', label: 'Couple C', unit: 'N·m', defaultVal: 0.17 },
      { id: 'w', symbol: 'ω', label: 'Vitesse angulaire ω', unit: 'rad/s', defaultVal: 251.33 },
    ],
    solve: (u, v) => {
      if (u === 'P') return { valid: true, value: v.C * v.w, rearrangedFormula: 'P = C · ω', substitution: `${v.C} × ${v.w}` };
      if (u === 'C') {
        if (v.w === 0) return { valid: false, value: 0, rearrangedFormula: 'C = P / ω', substitution: '', error: 'ω ≠ 0 requis.' };
        return { valid: true, value: v.P / v.w, rearrangedFormula: 'C = P / ω', substitution: `${v.P} / ${v.w}` };
      }
      if (v.C === 0) return { valid: false, value: 0, rearrangedFormula: 'ω = P / C', substitution: '', error: 'C ≠ 0 requis.' };
      return { valid: true, value: v.P / v.C, rearrangedFormula: 'ω = P / C', substitution: `${v.P} / ${v.C}` };
    },
  },
  {
    id: 'meca_cinematique',
    domain: 'Méca',
    name: 'Cinématique Roue / Poulie',
    formulaDisplay: 'v = ω · R',
    unitsLegend: 'v en m/s · ω en rad/s · R en m',
    vars: [
      { id: 'v', symbol: 'v', label: 'Vitesse linéaire v', unit: 'm/s', defaultVal: 2.78 },
      { id: 'w', symbol: 'ω', label: 'Vitesse angulaire ω', unit: 'rad/s', defaultVal: 10 },
      { id: 'R', symbol: 'R', label: 'Rayon R', unit: 'm', defaultVal: 0.278 },
    ],
    solve: (u, v) => {
      if (u === 'v') return { valid: true, value: v.w * v.R, rearrangedFormula: 'v = ω · R', substitution: `${v.w} × ${v.R}` };
      if (u === 'w') {
        if (v.R === 0) return { valid: false, value: 0, rearrangedFormula: 'ω = v / R', substitution: '', error: 'R ≠ 0 requis.' };
        return { valid: true, value: v.v / v.R, rearrangedFormula: 'ω = v / R', substitution: `${v.v} / ${v.R}` };
      }
      if (v.w === 0) return { valid: false, value: 0, rearrangedFormula: 'R = v / ω', substitution: '', error: 'ω ≠ 0 requis.' };
      return { valid: true, value: v.v / v.w, rearrangedFormula: 'R = v / ω', substitution: `${v.v} / ${v.w}` };
    },
  },
  {
    id: 'elec_puissance',
    domain: 'Énergie',
    name: 'Puissance électrique DC',
    formulaDisplay: 'P = U · I',
    unitsLegend: 'P en W · U en V · I en A',
    vars: [
      { id: 'P', symbol: 'P', label: 'Puissance P', unit: 'W', defaultVal: 720 },
      { id: 'U', symbol: 'U', label: 'Tension U', unit: 'V', defaultVal: 24 },
      { id: 'I', symbol: 'I', label: 'Courant I', unit: 'A', defaultVal: 30 },
    ],
    solve: (u, v) => {
      if (u === 'P') return { valid: true, value: v.U * v.I, rearrangedFormula: 'P = U · I', substitution: `${v.U} × ${v.I}` };
      if (u === 'U') {
        if (v.I === 0) return { valid: false, value: 0, rearrangedFormula: 'U = P / I', substitution: '', error: 'I ≠ 0 requis.' };
        return { valid: true, value: v.P / v.I, rearrangedFormula: 'U = P / I', substitution: `${v.P} / ${v.I}` };
      }
      if (v.U === 0) return { valid: false, value: 0, rearrangedFormula: 'I = P / U', substitution: '', error: 'U ≠ 0 requis.' };
      return { valid: true, value: v.P / v.U, rearrangedFormula: 'I = P / U', substitution: `${v.P} / ${v.U}` };
    },
  },
  {
    id: 'elec_mcc',
    domain: 'Énergie',
    name: 'Équation électrique Moteur CC',
    formulaDisplay: 'U = E + R · i',
    unitsLegend: 'U en V · E en V · R en Ω · i en A',
    vars: [
      { id: 'U', symbol: 'U', label: 'Tension alim. U', unit: 'V', defaultVal: 16.47 },
      { id: 'E', symbol: 'E', label: 'f.é.m. E', unit: 'V', defaultVal: 10.18 },
      { id: 'R', symbol: 'R', label: 'Résistance R', unit: 'Ω', defaultVal: 1.5 },
      { id: 'i', symbol: 'i', label: 'Courant i', unit: 'A', defaultVal: 4.19 },
    ],
    solve: (u, v) => {
      if (u === 'U') return { valid: true, value: v.E + v.R * v.i, rearrangedFormula: 'U = E + R · i', substitution: `${v.E} + ${v.R} × ${v.i}` };
      if (u === 'E') return { valid: true, value: v.U - v.R * v.i, rearrangedFormula: 'E = U − R · i', substitution: `${v.U} − ${v.R} × ${v.i}` };
      if (u === 'R') {
        if (v.i === 0) return { valid: false, value: 0, rearrangedFormula: 'R = (U − E) / i', substitution: '', error: 'i ≠ 0 requis.' };
        return { valid: true, value: (v.U - v.E) / v.i, rearrangedFormula: 'R = (U − E) / i', substitution: `(${v.U} − ${v.E}) / ${v.i}` };
      }
      if (v.R === 0) return { valid: false, value: 0, rearrangedFormula: 'i = (U − E) / R', substitution: '', error: 'R ≠ 0 requis.' };
      return { valid: true, value: (v.U - v.E) / v.R, rearrangedFormula: 'i = (U − E) / R', substitution: `(${v.U} − ${v.E}) / ${v.R}` };
    },
  },
  {
    id: 'elec_batterie',
    domain: 'Énergie',
    name: 'Capacité & Énergie Batterie',
    formulaDisplay: 'E = U · Q',
    unitsLegend: 'E en Wh · U en V · Q en Ah',
    vars: [
      { id: 'E', symbol: 'E', label: 'Énergie E', unit: 'Wh', defaultVal: 14400 },
      { id: 'U', symbol: 'U', label: 'Tension U', unit: 'V', defaultVal: 72 },
      { id: 'Q', symbol: 'Q', label: 'Capacité Q', unit: 'Ah', defaultVal: 200 },
    ],
    solve: (u, v) => {
      if (u === 'E') return { valid: true, value: v.U * v.Q, rearrangedFormula: 'E = U · Q', substitution: `${v.U} × ${v.Q}` };
      if (u === 'U') {
        if (v.Q === 0) return { valid: false, value: 0, rearrangedFormula: 'U = E / Q', substitution: '', error: 'Q ≠ 0 requis.' };
        return { valid: true, value: v.E / v.Q, rearrangedFormula: 'U = E / Q', substitution: `${v.E} / ${v.Q}` };
      }
      if (v.U === 0) return { valid: false, value: 0, rearrangedFormula: 'Q = E / U', substitution: '', error: 'U ≠ 0 requis.' };
      return { valid: true, value: v.E / v.U, rearrangedFormula: 'Q = E / U', substitution: `${v.E} / ${v.U}` };
    },
  },
  {
    id: 'onde_lambda',
    domain: 'Info / Ondes',
    name: 'Longueur d’onde & Fréquence',
    formulaDisplay: 'c = λ · f',
    unitsLegend: 'c = 3×10⁸ m/s · λ en m · f en Hz',
    vars: [
      { id: 'c', symbol: 'c', label: 'Célérité c', unit: 'm/s', defaultVal: 300000000 },
      { id: 'lam', symbol: 'λ', label: 'Longueur d’onde λ', unit: 'm', defaultVal: 3.0 },
      { id: 'f', symbol: 'f', label: 'Fréquence f', unit: 'Hz', defaultVal: 100000000 },
    ],
    solve: (u, v) => {
      if (u === 'c') return { valid: true, value: v.lam * v.f, rearrangedFormula: 'c = λ · f', substitution: `${v.lam} × ${v.f}` };
      if (u === 'lam') {
        if (v.f === 0) return { valid: false, value: 0, rearrangedFormula: 'λ = c / f', substitution: '', error: 'f ≠ 0 requis.' };
        return { valid: true, value: v.c / v.f, rearrangedFormula: 'λ = c / f', substitution: `${v.c} / ${v.f}` };
      }
      if (v.lam === 0) return { valid: false, value: 0, rearrangedFormula: 'f = c / λ', substitution: '', error: 'λ ≠ 0 requis.' };
      return { valid: true, value: v.c / v.lam, rearrangedFormula: 'f = c / λ', substitution: `${v.c} / ${v.lam}` };
    },
  },
  {
    id: 'therm_flux',
    domain: 'Thermique',
    name: 'Flux thermique à travers une paroi',
    formulaDisplay: 'Φ = U · S · ΔT',
    unitsLegend: 'Φ en W · U en W/(m²·K) · S en m² · ΔT en K (ou °C)',
    vars: [
      { id: 'Phi', symbol: 'Φ', label: 'Flux thermique Φ', unit: 'W', defaultVal: 40.8 },
      { id: 'U', symbol: 'U', label: 'Coeff. U', unit: 'W/(m²·K)', defaultVal: 0.17 },
      { id: 'S', symbol: 'S', label: 'Surface S', unit: 'm²', defaultVal: 12 },
      { id: 'dT', symbol: 'ΔT', label: 'Écart ΔT', unit: 'K', defaultVal: 20 },
    ],
    solve: (u, v) => {
      if (u === 'Phi') return { valid: true, value: v.U * v.S * v.dT, rearrangedFormula: 'Φ = U · S · ΔT', substitution: `${v.U} × ${v.S} × ${v.dT}` };
      if (u === 'U') {
        if (v.S * v.dT === 0) return { valid: false, value: 0, rearrangedFormula: 'U = Φ / (S · ΔT)', substitution: '', error: 'S·ΔT ≠ 0 requis.' };
        return { valid: true, value: v.Phi / (v.S * v.dT), rearrangedFormula: 'U = Φ / (S · ΔT)', substitution: `${v.Phi} / (${v.S} × ${v.dT})` };
      }
      if (u === 'S') {
        if (v.U * v.dT === 0) return { valid: false, value: 0, rearrangedFormula: 'S = Φ / (U · ΔT)', substitution: '', error: 'U·ΔT ≠ 0 requis.' };
        return { valid: true, value: v.Phi / (v.U * v.dT), rearrangedFormula: 'S = Φ / (U · ΔT)', substitution: `${v.Phi} / (${v.U} × ${v.dT})` };
      }
      if (v.U * v.S === 0) return { valid: false, value: 0, rearrangedFormula: 'ΔT = Φ / (U · S)', substitution: '', error: 'U·S ≠ 0 requis.' };
      return { valid: true, value: v.Phi / (v.U * v.S), rearrangedFormula: 'ΔT = Φ / (U · S)', substitution: `${v.Phi} / (${v.U} × ${v.S})` };
    },
  },
  {
    id: 'therm_chaleur',
    domain: 'Thermique',
    name: 'Énergie thermique sensible',
    formulaDisplay: 'Q = m · c · ΔT',
    unitsLegend: 'Q en J · m en kg · c en J/(kg·K) (eau=4185) · ΔT en K',
    vars: [
      { id: 'Q', symbol: 'Q', label: 'Énergie Q', unit: 'J', defaultVal: 21971250 },
      { id: 'm', symbol: 'm', label: 'Masse m', unit: 'kg', defaultVal: 150 },
      { id: 'c', symbol: 'c', label: 'Capacité c', unit: 'J/(kg·K)', defaultVal: 4185 },
      { id: 'dT', symbol: 'ΔT', label: 'Écart ΔT', unit: 'K', defaultVal: 35 },
    ],
    solve: (u, v) => {
      if (u === 'Q') return { valid: true, value: v.m * v.c * v.dT, rearrangedFormula: 'Q = m · c · ΔT', substitution: `${v.m} × ${v.c} × ${v.dT}` };
      if (u === 'm') {
        if (v.c * v.dT === 0) return { valid: false, value: 0, rearrangedFormula: 'm = Q / (c · ΔT)', substitution: '', error: 'c·ΔT ≠ 0 requis.' };
        return { valid: true, value: v.Q / (v.c * v.dT), rearrangedFormula: 'm = Q / (c · ΔT)', substitution: `${v.Q} / (${v.c} × ${v.dT})` };
      }
      if (u === 'c') {
        if (v.m * v.dT === 0) return { valid: false, value: 0, rearrangedFormula: 'c = Q / (m · ΔT)', substitution: '', error: 'm·ΔT ≠ 0 requis.' };
        return { valid: true, value: v.Q / (v.m * v.dT), rearrangedFormula: 'c = Q / (m · ΔT)', substitution: `${v.Q} / (${v.m} × ${v.dT})` };
      }
      if (v.m * v.c === 0) return { valid: false, value: 0, rearrangedFormula: 'ΔT = Q / (m · c)', substitution: '', error: 'm·c ≠ 0 requis.' };
      return { valid: true, value: v.Q / (v.m * v.c), rearrangedFormula: 'ΔT = Q / (m · c)', substitution: `${v.Q} / (${v.m} × ${v.c})` };
    },
  },
  {
    id: 'phys_ec',
    domain: 'Physique-Chimie',
    name: 'Énergie cinétique (Translation)',
    formulaDisplay: 'Ec = ½ · m · v²',
    unitsLegend: 'Ec en J · m en kg · v en m/s',
    vars: [
      { id: 'Ec', symbol: 'Ec', label: 'Énergie cinétique Ec', unit: 'J', unitKind: 'energy_j', defaultVal: 33600 },
      { id: 'm', symbol: 'm', label: 'Masse m', unit: 'kg', unitKind: 'mass', defaultVal: 870 },
      { id: 'v', symbol: 'v', label: 'Vitesse v', unit: 'm/s', unitKind: 'speed', defaultVal: 8.79 },
    ],
    solve: (u, v) => {
      if (u === 'Ec') return { valid: true, value: 0.5 * v.m * v.v * v.v, rearrangedFormula: 'Ec = ½ · m · v²', substitution: `0,5 × ${v.m} × ${v.v}²` };
      if (u === 'm') {
        if (v.v === 0) return { valid: false, value: 0, rearrangedFormula: 'm = 2·Ec / v²', substitution: '', error: 'v ≠ 0 requis.' };
        return { valid: true, value: (2 * v.Ec) / (v.v * v.v), rearrangedFormula: 'm = 2·Ec / v²', substitution: `2 × ${v.Ec} / ${v.v}²` };
      }
      if (v.m <= 0 || v.Ec < 0) return { valid: false, value: 0, rearrangedFormula: 'v = √(2·Ec / m)', substitution: '', error: 'm > 0 et Ec ≥ 0 requis.' };
      return { valid: true, value: Math.sqrt((2 * v.Ec) / v.m), rearrangedFormula: 'v = √(2·Ec / m)', substitution: `√(2 × ${v.Ec} / ${v.m})` };
    },
  },
  {
    id: 'phys_ep',
    domain: 'Physique-Chimie',
    name: 'Énergie potentielle de pesanteur',
    formulaDisplay: 'Ep = m · g · h',
    unitsLegend: 'Ep en J · m en kg · g = 9,81 m/s² · h en m',
    vars: [
      { id: 'Ep', symbol: 'Ep', label: 'Énergie Ep', unit: 'J', unitKind: 'energy_j', defaultVal: 9810 },
      { id: 'm', symbol: 'm', label: 'Masse m', unit: 'kg', unitKind: 'mass', defaultVal: 100 },
      { id: 'h', symbol: 'h', label: 'Hauteur h', unit: 'm', unitKind: 'length_m', defaultVal: 10 },
    ],
    solve: (u, v) => {
      const g = 9.81;
      if (u === 'Ep') return { valid: true, value: v.m * g * v.h, rearrangedFormula: 'Ep = m · g · h', substitution: `${v.m} × 9,81 × ${v.h}` };
      if (u === 'm') {
        if (v.h === 0) return { valid: false, value: 0, rearrangedFormula: 'm = Ep / (g · h)', substitution: '', error: 'h ≠ 0 requis.' };
        return { valid: true, value: v.Ep / (g * v.h), rearrangedFormula: 'm = Ep / (g · h)', substitution: `${v.Ep} / (9,81 × ${v.h})` };
      }
      if (v.m === 0) return { valid: false, value: 0, rearrangedFormula: 'h = Ep / (m · g)', substitution: '', error: 'm ≠ 0 requis.' };
      return { valid: true, value: v.Ep / (v.m * g), rearrangedFormula: 'h = Ep / (m · g)', substitution: `${v.Ep} / (${v.m} × 9,81)` };
    },
  },
  {
    id: 'phys_ohm',
    domain: 'Physique-Chimie',
    name: 'Loi d’Ohm (Résistor)',
    formulaDisplay: 'U = R · I',
    unitsLegend: 'U en V · R en Ω · I en A',
    vars: [
      { id: 'U', symbol: 'U', label: 'Tension U', unit: 'V', unitKind: 'voltage', defaultVal: 12 },
      { id: 'R', symbol: 'R', label: 'Résistance R', unit: 'Ω', unitKind: 'resistance', defaultVal: 470 },
      { id: 'I', symbol: 'I', label: 'Courant I', unit: 'A', unitKind: 'current', defaultVal: 0.0255 },
    ],
    solve: (u, v) => {
      if (u === 'U') return { valid: true, value: v.R * v.I, rearrangedFormula: 'U = R · I', substitution: `${v.R} × ${v.I}` };
      if (u === 'R') {
        if (v.I === 0) return { valid: false, value: 0, rearrangedFormula: 'R = U / I', substitution: '', error: 'I ≠ 0 requis.' };
        return { valid: true, value: v.U / v.I, rearrangedFormula: 'R = U / I', substitution: `${v.U} / ${v.I}` };
      }
      if (v.R === 0) return { valid: false, value: 0, rearrangedFormula: 'I = U / R', substitution: '', error: 'R ≠ 0 requis.' };
      return { valid: true, value: v.U / v.R, rearrangedFormula: 'I = U / R', substitution: `${v.U} / ${v.R}` };
    },
  },
  {
    id: 'phys_ac_mono',
    domain: 'Physique-Chimie',
    name: 'Puissance active AC Monophasé',
    formulaDisplay: 'P = U · I · cos(φ)',
    unitsLegend: 'P en W · U en V · I en A · cos(φ) sans unité (0..1)',
    vars: [
      { id: 'P', symbol: 'P', label: 'Puissance active P', unit: 'W', unitKind: 'power', defaultVal: 1840 },
      { id: 'U', symbol: 'U', label: 'Tension efficace U', unit: 'V', unitKind: 'voltage', defaultVal: 230 },
      { id: 'I', symbol: 'I', label: 'Courant efficace I', unit: 'A', unitKind: 'current', defaultVal: 10 },
      { id: 'cosphi', symbol: 'cos(φ)', label: 'Facteur de puissance cos(φ)', unit: '-', defaultVal: 0.8 },
    ],
    solve: (u, v) => {
      if (u === 'P') return { valid: true, value: v.U * v.I * v.cosphi, rearrangedFormula: 'P = U · I · cos(φ)', substitution: `${v.U} × ${v.I} × ${v.cosphi}` };
      if (u === 'U') {
        if (v.I * v.cosphi === 0) return { valid: false, value: 0, rearrangedFormula: 'U = P / (I · cosφ)', substitution: '', error: 'I·cos(φ) ≠ 0 requis.' };
        return { valid: true, value: v.P / (v.I * v.cosphi), rearrangedFormula: 'U = P / (I · cosφ)', substitution: `${v.P} / (${v.I} × ${v.cosphi})` };
      }
      if (u === 'I') {
        if (v.U * v.cosphi === 0) return { valid: false, value: 0, rearrangedFormula: 'I = P / (U · cosφ)', substitution: '', error: 'U·cos(φ) ≠ 0 requis.' };
        return { valid: true, value: v.P / (v.U * v.cosphi), rearrangedFormula: 'I = P / (U · cosφ)', substitution: `${v.P} / (${v.U} × ${v.cosphi})` };
      }
      if (v.U * v.I === 0) return { valid: false, value: 0, rearrangedFormula: 'cos(φ) = P / (U · I)', substitution: '', error: 'U·I ≠ 0 requis.' };
      return { valid: true, value: v.P / (v.U * v.I), rearrangedFormula: 'cos(φ) = P / (U · I)', substitution: `${v.P} / (${v.U} × ${v.I})` };
    },
  },
  {
    id: 'phys_rc',
    domain: 'Physique-Chimie',
    name: 'Constante de temps dipôle RC',
    formulaDisplay: 'τ = R · C',
    unitsLegend: 'τ en s · R en Ω · C en F (charge 63% à t=τ, 99% à 5τ)',
    vars: [
      { id: 'tau', symbol: 'τ', label: 'Constante τ', unit: 's', defaultVal: 0.47 },
      { id: 'R', symbol: 'R', label: 'Résistance R', unit: 'Ω', unitKind: 'resistance', defaultVal: 10000 },
      { id: 'C', symbol: 'C', label: 'Capacité C', unit: 'F', unitKind: 'capacitance', defaultVal: 0.000047 },
    ],
    solve: (u, v) => {
      if (u === 'tau') return { valid: true, value: v.R * v.C, rearrangedFormula: 'τ = R · C', substitution: `${v.R} × ${v.C}` };
      if (u === 'R') {
        if (v.C === 0) return { valid: false, value: 0, rearrangedFormula: 'R = τ / C', substitution: '', error: 'C ≠ 0 requis.' };
        return { valid: true, value: v.tau / v.C, rearrangedFormula: 'R = τ / C', substitution: `${v.tau} / ${v.C}` };
      }
      if (v.R === 0) return { valid: false, value: 0, rearrangedFormula: 'C = τ / R', substitution: '', error: 'R ≠ 0 requis.' };
      return { valid: true, value: v.tau / v.R, rearrangedFormula: 'C = τ / R', substitution: `${v.tau} / ${v.R}` };
    },
  },
  {
    id: 'phys_quantite_matiere',
    domain: 'Physique-Chimie',
    name: 'Quantité de matière (Chimie)',
    formulaDisplay: 'n = m / M',
    unitsLegend: 'n en mol · m en g · M en g/mol',
    vars: [
      { id: 'n', symbol: 'n', label: 'Quantité de matière n', unit: 'mol', defaultVal: 0.5 },
      { id: 'm', symbol: 'm', label: 'Masse m', unit: 'g', defaultVal: 22 },
      { id: 'M', symbol: 'M', label: 'Masse molaire M', unit: 'g/mol', defaultVal: 44 },
    ],
    solve: (u, v) => {
      if (u === 'n') {
        if (v.M === 0) return { valid: false, value: 0, rearrangedFormula: 'n = m / M', substitution: '', error: 'M ≠ 0 requis.' };
        return { valid: true, value: v.m / v.M, rearrangedFormula: 'n = m / M', substitution: `${v.m} / ${v.M}` };
      }
      if (u === 'm') return { valid: true, value: v.n * v.M, rearrangedFormula: 'm = n · M', substitution: `${v.n} × ${v.M}` };
      if (v.n === 0) return { valid: false, value: 0, rearrangedFormula: 'M = m / n', substitution: '', error: 'n ≠ 0 requis.' };
      return { valid: true, value: v.m / v.n, rearrangedFormula: 'M = m / n', substitution: `${v.m} / ${v.n}` };
    },
  },
  {
    id: 'phys_concentration',
    domain: 'Physique-Chimie',
    name: 'Concentration molaire en solution',
    formulaDisplay: 'C = n / V',
    unitsLegend: 'C en mol/L · n en mol · V en L',
    vars: [
      { id: 'C', symbol: 'C', label: 'Concentration C', unit: 'mol/L', defaultVal: 0.2 },
      { id: 'n', symbol: 'n', label: 'Quantité n', unit: 'mol', defaultVal: 0.05 },
      { id: 'V', symbol: 'V', label: 'Volume solution V', unit: 'L', unitKind: 'volume_l', defaultVal: 0.25 },
    ],
    solve: (u, v) => {
      if (u === 'C') {
        if (v.V === 0) return { valid: false, value: 0, rearrangedFormula: 'C = n / V', substitution: '', error: 'V ≠ 0 requis.' };
        return { valid: true, value: v.n / v.V, rearrangedFormula: 'C = n / V', substitution: `${v.n} / ${v.V}` };
      }
      if (u === 'n') return { valid: true, value: v.C * v.V, rearrangedFormula: 'n = C · V', substitution: `${v.C} × ${v.V}` };
      if (v.C === 0) return { valid: false, value: 0, rearrangedFormula: 'V = n / C', substitution: '', error: 'C ≠ 0 requis.' };
      return { valid: true, value: v.n / v.C, rearrangedFormula: 'V = n / C', substitution: `${v.n} / ${v.C}` };
    },
  },
  {
    id: 'phys_eclairement',
    domain: 'Physique-Chimie',
    name: 'Éclairement lumineux (Lux)',
    formulaDisplay: 'E = Φ_lum / S',
    unitsLegend: 'E en lux (lm/m²) · Φ_lum en lm · S en m²',
    vars: [
      { id: 'E', symbol: 'E', label: 'Éclairement E', unit: 'lux', defaultVal: 500 },
      { id: 'Phi', symbol: 'Φ', label: 'Flux lumineux Φ', unit: 'lm', defaultVal: 6000 },
      { id: 'S', symbol: 'S', label: 'Surface S', unit: 'm²', defaultVal: 12 },
    ],
    solve: (u, v) => {
      if (u === 'E') {
        if (v.S === 0) return { valid: false, value: 0, rearrangedFormula: 'E = Φ / S', substitution: '', error: 'S ≠ 0 requis.' };
        return { valid: true, value: v.Phi / v.S, rearrangedFormula: 'E = Φ / S', substitution: `${v.Phi} / ${v.S}` };
      }
      if (u === 'Phi') return { valid: true, value: v.E * v.S, rearrangedFormula: 'Φ = E · S', substitution: `${v.E} × ${v.S}` };
      if (v.E === 0) return { valid: false, value: 0, rearrangedFormula: 'S = Φ / E', substitution: '', error: 'E ≠ 0 requis.' };
      return { valid: true, value: v.Phi / v.E, rearrangedFormula: 'S = Φ / E', substitution: `${v.Phi} / ${v.E}` };
    },
  },
  {
    id: 'phys_debit',
    domain: 'Physique-Chimie',
    name: 'Débit volumique fluide',
    formulaDisplay: 'Qv = S · v',
    unitsLegend: 'Qv en m³/s · S en m² · v en m/s',
    vars: [
      { id: 'Qv', symbol: 'Qv', label: 'Débit volumique Qv', unit: 'm³/s', defaultVal: 0.015 },
      { id: 'S', symbol: 'S', label: 'Section S', unit: 'm²', defaultVal: 0.01 },
      { id: 'v', symbol: 'v', label: 'Vitesse fluide v', unit: 'm/s', unitKind: 'speed', defaultVal: 1.5 },
    ],
    solve: (u, v) => {
      if (u === 'Qv') return { valid: true, value: v.S * v.v, rearrangedFormula: 'Qv = S · v', substitution: `${v.S} × ${v.v}` };
      if (u === 'S') {
        if (v.v === 0) return { valid: false, value: 0, rearrangedFormula: 'S = Qv / v', substitution: '', error: 'v ≠ 0 requis.' };
        return { valid: true, value: v.Qv / v.v, rearrangedFormula: 'S = Qv / v', substitution: `${v.Qv} / ${v.v}` };
      }
      if (v.S === 0) return { valid: false, value: 0, rearrangedFormula: 'v = Qv / S', substitution: '', error: 'S ≠ 0 requis.' };
      return { valid: true, value: v.Qv / v.S, rearrangedFormula: 'v = Qv / S', substitution: `${v.Qv} / ${v.S}` };
    },
  },
  {
    id: 'math_pythagore',
    domain: 'Mathématiques',
    name: 'Norme d’un vecteur / Module complexe',
    formulaDisplay: 'R² = x² + y²',
    unitsLegend: 'R = |z| = √(x² + y²) · x, y composantes réelles',
    vars: [
      { id: 'R', symbol: 'R', label: 'Norme / Module R', unit: '-', defaultVal: 5 },
      { id: 'x', symbol: 'x', label: 'Composante x (Re)', unit: '-', defaultVal: 3 },
      { id: 'y', symbol: 'y', label: 'Composante y (Im)', unit: '-', defaultVal: 4 },
    ],
    solve: (u, v) => {
      if (u === 'R') return { valid: true, value: Math.hypot(v.x, v.y), rearrangedFormula: 'R = √(x² + y²)', substitution: `√(${v.x}² + ${v.y}²)` };
      if (u === 'x') {
        const d = v.R * v.R - v.y * v.y;
        if (d < 0) return { valid: false, value: 0, rearrangedFormula: 'x = √(R² − y²)', substitution: '', error: '|R| ≥ |y| requis.' };
        return { valid: true, value: Math.sqrt(d), rearrangedFormula: 'x = √(R² − y²)', substitution: `√(${v.R}² − ${v.y}²)` };
      }
      const d = v.R * v.R - v.x * v.x;
      if (d < 0) return { valid: false, value: 0, rearrangedFormula: 'y = √(R² − x²)', substitution: '', error: '|R| ≥ |x| requis.' };
      return { valid: true, value: Math.sqrt(d), rearrangedFormula: 'y = √(R² − x²)', substitution: `√(${v.R}² − ${v.x}²)` };
    },
  },
  {
    id: 'math_taux_var',
    domain: 'Mathématiques',
    name: 'Coefficient directeur (Taux de variation)',
    formulaDisplay: 'm = (y₂ − y₁) / Δx',
    unitsLegend: 'm = pente tangente/sécante · Δx = x₂ − x₁',
    vars: [
      { id: 'm', symbol: 'm', label: 'Pente / Coefficient m', unit: '-', defaultVal: 2.5 },
      { id: 'dy', symbol: 'Δy', label: 'Écart ordonnées y₂−y₁', unit: '-', defaultVal: 10 },
      { id: 'dx', symbol: 'Δx', label: 'Écart abscisses x₂−x₁', unit: '-', defaultVal: 4 },
    ],
    solve: (u, v) => {
      if (u === 'm') {
        if (v.dx === 0) return { valid: false, value: 0, rearrangedFormula: 'm = Δy / Δx', substitution: '', error: 'Δx ≠ 0 requis.' };
        return { valid: true, value: v.dy / v.dx, rearrangedFormula: 'm = Δy / Δx', substitution: `${v.dy} / ${v.dx}` };
      }
      if (u === 'dy') return { valid: true, value: v.m * v.dx, rearrangedFormula: 'Δy = m · Δx', substitution: `${v.m} × ${v.dx}` };
      if (v.m === 0) return { valid: false, value: 0, rearrangedFormula: 'Δx = Δy / m', substitution: '', error: 'm ≠ 0 requis.' };
      return { valid: true, value: v.dy / v.m, rearrangedFormula: 'Δx = Δy / m', substitution: `${v.dy} / ${v.m}` };
    },
  },
];

// ============================================================================
// Improvements 1-10 Calculation Engines
// ============================================================================

// 1. Beam Shear T(x) & Bending Moment Mf(x) Diagrams
export interface BeamDiagramPoint {
  x_m: number;
  T_N: number;
  M_Nm: number;
}

export interface BeamDiagramsResult {
  RA: number;
  RB: number;
  Tmax_N: number;
  Mmax_Nm: number;
  xMmax_m: number;
  points: BeamDiagramPoint[];
}

export function computeBeamDiagrams(
  L_m: number,
  a_m: number,
  P_N: number,
  q_Nm: number,
  mode: 'concentree' | 'repartie'
): BeamDiagramsResult {
  const L = Math.max(L_m, 0.01);
  const a = Math.min(Math.max(a_m, 0), L);
  const b = L - a;
  const N = 80;
  const points: BeamDiagramPoint[] = [];

  let RA = 0;
  let RB = 0;
  let Mmax_Nm = 0;
  let xMmax_m = L / 2;

  if (mode === 'concentree') {
    RA = (P_N * b) / L;
    RB = (P_N * a) / L;
    Mmax_Nm = (P_N * a * b) / L;
    xMmax_m = a;
    for (let i = 0; i <= N; i++) {
      const x = (L * i) / N;
      const T = x < a - 1e-6 ? RA : x > a + 1e-6 ? RA - P_N : RA;
      const M = x <= a ? RA * x : RA * x - P_N * (x - a);
      points.push({ x_m: x, T_N: T, M_Nm: M });
    }
  } else {
    RA = (q_Nm * L) / 2;
    RB = RA;
    Mmax_Nm = (q_Nm * L * L) / 8;
    xMmax_m = L / 2;
    for (let i = 0; i <= N; i++) {
      const x = (L * i) / N;
      const T = RA - q_Nm * x;
      const M = RA * x - 0.5 * q_Nm * x * x;
      points.push({ x_m: x, T_N: T, M_Nm: M });
    }
  }

  const Tmax_N = Math.max(Math.abs(RA), Math.abs(RB));
  return { RA, RB, Tmax_N, Mmax_Nm, xMmax_m, points };
}

// 4. Multi-section RDM & Safety Factor
export type RdmSectionType = 'rect' | 'tube_plein' | 'tube_creux' | 'ipe' | 'upn';

export interface RdmMaterialPreset {
  id: string;
  name: string;
  E_GPa: number;
  Re_MPa: number;
}

export const RDM_MATERIAL_PRESETS: RdmMaterialPreset[] = [
  { id: 's235', name: 'Acier S235', E_GPa: 210, Re_MPa: 235 },
  { id: 's355', name: 'Acier S355', E_GPa: 210, Re_MPa: 355 },
  { id: 'alu6061', name: 'Aluminium 6061-T6', E_GPa: 69, Re_MPa: 240 },
  { id: 'bambou', name: 'Bambou lamellé', E_GPa: 20, Re_MPa: 75 },
  { id: 'chene', name: 'Chêne (bois)', E_GPa: 12, Re_MPa: 40 },
  { id: 'pa6', name: 'Polyamide PA6 (Nylon)', E_GPa: 3, Re_MPa: 55 },
];

export interface RdmSectionOutput {
  area_mm2: number;
  IGz_m4: number;
  vMax_mm: number;
  sectionLabel: string;
}

export function computeRdmSectionProps(
  type: RdmSectionType,
  b_mm: number,
  h_mm: number,
  dExt_mm: number,
  dInt_mm: number,
  wingThick_mm: number
): RdmSectionOutput {
  const b = Math.max(b_mm, 1);
  const h = Math.max(h_mm, 1);
  const D = Math.max(dExt_mm, 2);
  const d = Math.min(Math.max(dInt_mm, 0), D - 1);
  const tw = Math.min(Math.max(wingThick_mm, 1), Math.min(b, h) * 0.4);

  if (type === 'rect') {
    const IGz_mm4 = (b * Math.pow(h, 3)) / 12;
    return {
      area_mm2: b * h,
      IGz_m4: IGz_mm4 * 1e-12,
      vMax_mm: h / 2,
      sectionLabel: `Rectangulaire ${b}×${h} mm`,
    };
  }
  if (type === 'tube_plein') {
    const IGz_mm4 = (Math.PI * Math.pow(D, 4)) / 64;
    return {
      area_mm2: (Math.PI * D * D) / 4,
      IGz_m4: IGz_mm4 * 1e-12,
      vMax_mm: D / 2,
      sectionLabel: `Arbre plein Ø${D} mm`,
    };
  }
  if (type === 'tube_creux') {
    const IGz_mm4 = (Math.PI * (Math.pow(D, 4) - Math.pow(d, 4))) / 64;
    return {
      area_mm2: (Math.PI * (D * D - d * d)) / 4,
      IGz_m4: IGz_mm4 * 1e-12,
      vMax_mm: D / 2,
      sectionLabel: `Tube creux Ø${D}/Ø${d} mm`,
    };
  }
  if (type === 'ipe') {
    // Symmetrical I-beam: outer b x h, flange/web thickness tw
    const hInner = Math.max(h - 2 * tw, 1);
    const bRemoved = Math.max(b - tw, 0);
    const IGz_mm4 = (b * Math.pow(h, 3) - bRemoved * Math.pow(hInner, 3)) / 12;
    const area_mm2 = b * h - bRemoved * hInner;
    return {
      area_mm2,
      IGz_m4: IGz_mm4 * 1e-12,
      vMax_mm: h / 2,
      sectionLabel: `Profilé IPE ${h}×${b} (ép. ${tw} mm)`,
    };
  }
  // UPN channel bent around major z axis
  const hInner = Math.max(h - 2 * tw, 1);
  const bRemoved = Math.max(b - tw, 0);
  const IGz_mm4 = (b * Math.pow(h, 3) - bRemoved * Math.pow(hInner, 3)) / 12;
  const area_mm2 = b * h - bRemoved * hInner;
  return {
    area_mm2,
    IGz_m4: IGz_mm4 * 1e-12,
    vMax_mm: h / 2,
    sectionLabel: `Profilé UPN ${h}×${b} (ép. ${tw} mm)`,
  };
}

export interface RdmAdvancedResult extends RdmFlexionResult {
  area_mm2: number;
  vMax_mm: number;
  Rpe_MPa: number;
  actualSafetyFactor: number;
  passesSafety: boolean;
  flecheRatioLimit: number; // L / 300 in mm
  passesDeflection: boolean;
}

export function solveRdmFlexionAdvanced(params: {
  L: number;
  a: number;
  P: number;
  q: number;
  mode: 'concentree' | 'repartie';
  sectionType: RdmSectionType;
  bSec: number;
  hSec: number;
  dExt: number;
  dInt: number;
  tw: number;
  E_GPa: number;
  Re_MPa: number;
  safetyFactor: number;
  y_mm: number;
}): RdmAdvancedResult {
  const L = Math.max(params.L, 1e-4);
  const a = Math.min(Math.max(params.a, 0), L);
  const bPos = L - a;
  const E_Pa = Math.max(params.E_GPa, 1e-3) * 1e9;
  const sec = computeRdmSectionProps(
    params.sectionType,
    params.bSec,
    params.hSec,
    params.dExt,
    params.dInt,
    params.tw
  );
  const IGz = Math.max(sec.IGz_m4, 1e-15);

  let RA = 0;
  let RB = 0;
  let Mmax = 0;
  let flechePoint_m = 0;
  let flecheMax_m = 0;

  if (params.mode === 'concentree') {
    RA = (params.P * bPos) / L;
    RB = (params.P * a) / L;
    Mmax = (params.P * a * bPos) / L;
    flechePoint_m = (-params.P * a * a * bPos * bPos) / (3 * E_Pa * IGz * L);
    const small = Math.min(a, bPos);
    flecheMax_m =
      Math.max(a, bPos) === 0
        ? 0
        : (-params.P * small * Math.pow(L * L - small * small, 1.5)) /
          (9 * Math.sqrt(3) * E_Pa * IGz * L);
  } else {
    RA = (params.q * L) / 2;
    RB = RA;
    Mmax = (params.q * L * L) / 8;
    flecheMax_m = (-5 * params.q * Math.pow(L, 4)) / (384 * E_Pa * IGz);
    flechePoint_m = flecheMax_m;
  }

  const sigmaY_MPa = ((-Mmax / IGz) * (params.y_mm / 1000)) / 1e6;
  const sigmaMax_MPa = ((Mmax / IGz) * (sec.vMax_mm / 1000)) / 1e6;
  const sReq = Math.max(params.safetyFactor, 0.5);
  const Rpe_MPa = params.Re_MPa / sReq;
  const actualSafetyFactor = sigmaMax_MPa > 1e-6 ? params.Re_MPa / sigmaMax_MPa : 999;
  const flecheMax_mm = flecheMax_m * 1000;
  const flecheRatioLimit = (L * 1000) / 300;

  return {
    RA,
    RB,
    Mmax,
    IGz_m4: IGz,
    flechePoint_mm: flechePoint_m * 1000,
    flecheMax_mm,
    sigmaY_MPa,
    sigmaMax_MPa,
    area_mm2: sec.area_mm2,
    vMax_mm: sec.vMax_mm,
    Rpe_MPa,
    actualSafetyFactor,
    passesSafety: sigmaMax_MPa <= Rpe_MPa + 1e-9,
    flecheRatioLimit,
    passesDeflection: Math.abs(flecheMax_mm) <= flecheRatioLimit + 1e-9,
  };
}

// 5. Kinematic Chain Mobility & Hyperstatism
export interface KinematicChainAnalysis {
  numSolids: number;
  numJoints: number;
  isClosedLoop: boolean;
  totalDdl: number;
  totalStaticUnknowns: number;
  pfsEquations: number;
  estimatedMobility: number;
  hyperstatism: number;
  statusLabel: string;
}

export function analyzeKinematicChain(
  numSolids: number,
  isClosedLoop: boolean,
  jointDdls: number[],
  imposedMobility?: number
): KinematicChainAnalysis {
  const n = Math.max(2, Math.min(4, numSolids));
  const expectedJoints = isClosedLoop ? n : n - 1;
  const used = jointDdls.slice(0, expectedJoints);
  const totalDdl = used.reduce((acc, d) => acc + d, 0);
  const totalStaticUnknowns = used.reduce((acc, d) => acc + (6 - d), 0);
  const pfsEquations = 6 * (n - 1);

  let estimatedMobility = 0;
  let hyperstatism = 0;

  if (!isClosedLoop) {
    // Open serial chain: zero closed loops => h = 0, mobility m = sum(DDL)
    estimatedMobility = totalDdl;
    hyperstatism = 0;
  } else {
    // Single closed loop: m - h = sum(DDL) - 6 => h = m + 6 - sum(DDL)
    const diff = totalDdl - 6;
    if (typeof imposedMobility === 'number') {
      estimatedMobility = Math.max(0, imposedMobility);
      hyperstatism = estimatedMobility + 6 - totalDdl;
    } else {
      estimatedMobility = Math.max(0, diff);
      hyperstatism = estimatedMobility - diff;
    }
  }

  let statusLabel = 'Isostatique (h = 0)';
  if (hyperstatism > 0) {
    statusLabel = `Hyperstatique d'ordre ${hyperstatism}`;
  } else if (hyperstatism < 0) {
    statusLabel = `Hypostatique (degré ${Math.abs(hyperstatism)})`;
  }

  return {
    numSolids: n,
    numJoints: expectedJoints,
    isClosedLoop,
    totalDdl,
    totalStaticUnknowns,
    pfsEquations,
    estimatedMobility,
    hyperstatism,
    statusLabel,
  };
}

// 7. IPv4 & CIDR Subnet Calculator (SIN)
export interface Ipv4SubnetResult {
  valid: boolean;
  error?: string;
  ipDotted: string;
  ipBinary: string;
  cidr: number;
  maskDotted: string;
  maskBinary: string;
  networkDotted: string;
  broadcastDotted: string;
  firstHostDotted: string;
  lastHostDotted: string;
  totalAddresses: number;
  usableHosts: number;
  ipClass: string;
  isPrivate: boolean;
}

function intToIp(n: number): string {
  return [
    (n >>> 24) & 255,
    (n >>> 16) & 255,
    (n >>> 8) & 255,
    n & 255,
  ].join('.');
}

function intToBin(n: number): string {
  return [
    ((n >>> 24) & 255).toString(2).padStart(8, '0'),
    ((n >>> 16) & 255).toString(2).padStart(8, '0'),
    ((n >>> 8) & 255).toString(2).padStart(8, '0'),
    (n & 255).toString(2).padStart(8, '0'),
  ].join('.');
}

export function solveIpv4Subnet(ipStr: string, cidrRaw: number): Ipv4SubnetResult {
  const parts = ipStr.trim().split('.');
  if (parts.length !== 4) {
    return {
      valid: false,
      error: 'Format IPv4 invalide (ex : 192.168.10.42).',
      ipDotted: ipStr,
      ipBinary: '',
      cidr: cidrRaw,
      maskDotted: '',
      maskBinary: '',
      networkDotted: '',
      broadcastDotted: '',
      firstHostDotted: '',
      lastHostDotted: '',
      totalAddresses: 0,
      usableHosts: 0,
      ipClass: '-',
      isPrivate: false,
    };
  }
  const octets = parts.map((p) => (/^\d+$/.test(p) ? Number(p) : -1));
  if (octets.some((o) => o < 0 || o > 255)) {
    return {
      valid: false,
      error: 'Chaque octet doit être compris entre 0 et 255.',
      ipDotted: ipStr,
      ipBinary: '',
      cidr: cidrRaw,
      maskDotted: '',
      maskBinary: '',
      networkDotted: '',
      broadcastDotted: '',
      firstHostDotted: '',
      lastHostDotted: '',
      totalAddresses: 0,
      usableHosts: 0,
      ipClass: '-',
      isPrivate: false,
    };
  }

  const cidr = Math.max(0, Math.min(32, Math.round(cidrRaw)));
  const ipInt =
    (((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0);
  const maskInt = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
  const invMask = (~maskInt) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | invMask) >>> 0;
  const totalAddresses = Math.pow(2, 32 - cidr);
  const usableHosts = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.max(0, totalAddresses - 2);
  const firstHostInt = cidr >= 31 ? netInt : (netInt + 1) >>> 0;
  const lastHostInt = cidr >= 31 ? bcastInt : (bcastInt - 1) >>> 0;

  const o0 = octets[0];
  const o1 = octets[1];
  const ipClass =
    o0 < 128 ? 'Classe A' : o0 < 192 ? 'Classe B' : o0 < 224 ? 'Classe C' : o0 < 240 ? 'Classe D' : 'Classe E';
  const isPrivate =
    o0 === 10 || (o0 === 172 && o1 >= 16 && o1 <= 31) || (o0 === 192 && o1 === 168);

  return {
    valid: true,
    ipDotted: octets.join('.'),
    ipBinary: intToBin(ipInt),
    cidr,
    maskDotted: intToIp(maskInt),
    maskBinary: intToBin(maskInt),
    networkDotted: intToIp(netInt),
    broadcastDotted: intToIp(bcastInt),
    firstHostDotted: intToIp(firstHostInt),
    lastHostDotted: intToIp(lastHostInt),
    totalAddresses,
    usableHosts,
    ipClass,
    isPrivate,
  };
}

// 8. Multi-Layer Thermal Wall (AC)
export interface WallMaterialPreset {
  id: string;
  name: string;
  lambda_WmK: number;
  color: string;
}

export const WALL_MATERIAL_PRESETS: WallMaterialPreset[] = [
  { id: 'ba13', name: 'Plaque de plâtre BA13', lambda_WmK: 0.25, color: '#E2E8F0' },
  { id: 'ldv', name: 'Laine de verre', lambda_WmK: 0.035, color: '#FDE68A' },
  { id: 'pse', name: 'Polystyrène expansé (PSE)', lambda_WmK: 0.032, color: '#BAE6FD' },
  { id: 'beton', name: 'Béton armé', lambda_WmK: 1.75, color: '#94A3B8' },
  { id: 'parpaing', name: 'Parpaing creux', lambda_WmK: 0.90, color: '#CBD5E1' },
  { id: 'brique', name: 'Brique isolante (monomur)', lambda_WmK: 0.14, color: '#FDBA74' },
  { id: 'bois', name: 'Bois massif (résineux)', lambda_WmK: 0.13, color: '#D97706' },
  { id: 'enduit', name: 'Enduit ciment extérieur', lambda_WmK: 1.15, color: '#64748B' },
];

export interface WallLayerInput {
  name: string;
  thickness_cm: number;
  lambda_WmK: number;
  color: string;
}

export interface WallLayerResult extends WallLayerInput {
  Rth: number;
  tempLeft_C: number;
  tempRight_C: number;
}

export interface MultiLayerWallResult {
  Rsi: number;
  Rse: number;
  Rtot: number;
  U_Wm2K: number;
  flux_W: number;
  fluxDensity_Wm2: number;
  tempAfterRsi_C: number;
  layers: WallLayerResult[];
}

export function solveMultiLayerWall(
  layers: WallLayerInput[],
  surface_m2: number,
  tInt_C: number,
  tExt_C: number,
  rsi = 0.13,
  rse = 0.04
): MultiLayerWallResult {
  const layerRths = layers.map((l) => Math.max(l.thickness_cm, 0) / 100 / Math.max(l.lambda_WmK, 1e-4));
  const sumRlayers = layerRths.reduce((acc, r) => acc + r, 0);
  const Rtot = Math.max(rsi + sumRlayers + rse, 1e-5);
  const U_Wm2K = 1 / Rtot;
  const deltaT = tInt_C - tExt_C;
  const fluxDensity_Wm2 = U_Wm2K * deltaT;
  const flux_W = fluxDensity_Wm2 * Math.max(surface_m2, 0);

  let currentT = tInt_C - fluxDensity_Wm2 * rsi;
  const tempAfterRsi_C = currentT;

  const solvedLayers: WallLayerResult[] = layers.map((l, idx) => {
    const r = layerRths[idx];
    const tLeft = currentT;
    const tRight = tLeft - fluxDensity_Wm2 * r;
    currentT = tRight;
    return {
      ...l,
      Rth: r,
      tempLeft_C: tLeft,
      tempRight_C: tRight,
    };
  });

  return {
    Rsi: rsi,
    Rse: rse,
    Rtot,
    U_Wm2K,
    flux_W,
    fluxDensity_Wm2,
    tempAfterRsi_C,
    layers: solvedLayers,
  };
}

// 9. Energy Chain Cascade (EE)
export interface EnergyCascadeStage {
  name: string;
  eta_pct: number;
  pIn_W: number;
  pOut_W: number;
  loss_W: number;
}

export interface EnergyCascadeResult {
  uBatt_V: number;
  iBatt_A: number;
  pAbs_W: number;
  pUseful_W: number;
  totalLoss_W: number;
  etaGlobal_pct: number;
  stages: EnergyCascadeStage[];
}

export function solveEnergyCascade(params: {
  uBatt_V: number;
  iBatt_A: number;
  etaBatt_pct: number;
  etaConv_pct: number;
  etaMot_pct: number;
  etaRed_pct: number;
}): EnergyCascadeResult {
  const clampEta = (v: number) => Math.min(Math.max(v, 1), 100);
  const pAbs_W = Math.max(params.uBatt_V, 0) * Math.max(params.iBatt_A, 0);
  const rawStages = [
    { name: 'Batterie (Alimenter)', eta: clampEta(params.etaBatt_pct) },
    { name: 'Hacheur / Variateur (Distribuer)', eta: clampEta(params.etaConv_pct) },
    { name: 'Moteur CC (Convertir)', eta: clampEta(params.etaMot_pct) },
    { name: 'Réducteur (Transmettre)', eta: clampEta(params.etaRed_pct) },
  ];

  let curP = pAbs_W;
  const stages: EnergyCascadeStage[] = rawStages.map((s) => {
    const pOut = curP * (s.eta / 100);
    const loss = curP - pOut;
    const res: EnergyCascadeStage = {
      name: s.name,
      eta_pct: s.eta,
      pIn_W: curP,
      pOut_W: pOut,
      loss_W: loss,
    };
    curP = pOut;
    return res;
  });

  const pUseful_W = curP;
  const totalLoss_W = pAbs_W - pUseful_W;
  const etaGlobal_pct = pAbs_W > 1e-6 ? (100 * pUseful_W) / pAbs_W : 0;

  return {
    uBatt_V: params.uBatt_V,
    iBatt_A: params.iBatt_A,
    pAbs_W,
    pUseful_W,
    totalLoss_W,
    etaGlobal_pct,
    stages,
  };
}

// 10. Interactive ACV Material Comparator
export interface AcvMaterialProfile {
  id: string;
  name: string;
  density_kgm3: number;
  co2PerKg: {
    extraction: number;
    fabrication: number;
    transportPer1000km: number;
    finDeVie: number; // negative = recycling credit
  };
  energyMJPerKg: number;
}

export const ACV_MATERIAL_PROFILES: AcvMaterialProfile[] = [
  {
    id: 'acier_vierge',
    name: 'Acier vierge (haut-fourneau)',
    density_kgm3: 7850,
    co2PerKg: { extraction: 1.85, fabrication: 0.55, transportPer1000km: 0.09, finDeVie: -0.45 },
    energyMJPerKg: 28,
  },
  {
    id: 'acier_recycle',
    name: 'Acier recyclé (filière électrique)',
    density_kgm3: 7850,
    co2PerKg: { extraction: 0.45, fabrication: 0.42, transportPer1000km: 0.09, finDeVie: -0.35 },
    energyMJPerKg: 11,
  },
  {
    id: 'alu_primaire',
    name: 'Aluminium primaire',
    density_kgm3: 2700,
    co2PerKg: { extraction: 8.6, fabrication: 1.4, transportPer1000km: 0.09, finDeVie: -2.5 },
    energyMJPerKg: 155,
  },
  {
    id: 'alu_recycle',
    name: 'Aluminium recyclé',
    density_kgm3: 2700,
    co2PerKg: { extraction: 0.75, fabrication: 0.95, transportPer1000km: 0.09, finDeVie: -0.6 },
    energyMJPerKg: 18,
  },
  {
    id: 'pla',
    name: 'PLA biosourcé (impression 3D)',
    density_kgm3: 1240,
    co2PerKg: { extraction: 1.5, fabrication: 1.1, transportPer1000km: 0.09, finDeVie: 0.35 },
    energyMJPerKg: 48,
  },
  {
    id: 'abs',
    name: 'ABS (polymère pétrosourcé)',
    density_kgm3: 1050,
    co2PerKg: { extraction: 3.1, fabrication: 1.3, transportPer1000km: 0.09, finDeVie: 0.85 },
    energyMJPerKg: 95,
  },
  {
    id: 'bois_lamelle',
    name: 'Bois lamellé-collé (certifié PEFC)',
    density_kgm3: 500,
    co2PerKg: { extraction: 0.22, fabrication: 0.28, transportPer1000km: 0.09, finDeVie: -0.15 },
    energyMJPerKg: 9,
  },
  {
    id: 'composite_verre',
    name: 'Composite fibre de verre / époxy',
    density_kgm3: 1850,
    co2PerKg: { extraction: 4.9, fabrication: 2.2, transportPer1000km: 0.09, finDeVie: 1.1 },
    energyMJPerKg: 110,
  },
];

export interface AcvComparisonResult {
  matA: AcvMaterialProfile;
  matB: AcvMaterialProfile;
  stages: {
    label: string;
    a_kgCO2: number;
    b_kgCO2: number;
  }[];
  totalA_kgCO2: number;
  totalB_kgCO2: number;
  totalA_MJ: number;
  totalB_MJ: number;
  co2DiffPct: number;
}

export function compareAcvMaterials(
  matAId: string,
  matBId: string,
  massA_kg: number,
  massB_kg: number,
  transportKm: number,
  usageCO2_A_kg: number,
  usageCO2_B_kg: number
): AcvComparisonResult {
  const matA = ACV_MATERIAL_PROFILES.find((m) => m.id === matAId) ?? ACV_MATERIAL_PROFILES[0];
  const matB = ACV_MATERIAL_PROFILES.find((m) => m.id === matBId) ?? ACV_MATERIAL_PROFILES[3];
  const tFactor = Math.max(transportKm, 0) / 1000;

  const stages = [
    {
      label: 'Extraction',
      a_kgCO2: massA_kg * matA.co2PerKg.extraction,
      b_kgCO2: massB_kg * matB.co2PerKg.extraction,
    },
    {
      label: 'Fabrication',
      a_kgCO2: massA_kg * matA.co2PerKg.fabrication,
      b_kgCO2: massB_kg * matB.co2PerKg.fabrication,
    },
    {
      label: 'Transport',
      a_kgCO2: massA_kg * matA.co2PerKg.transportPer1000km * tFactor,
      b_kgCO2: massB_kg * matB.co2PerKg.transportPer1000km * tFactor,
    },
    {
      label: 'Usage',
      a_kgCO2: Math.max(usageCO2_A_kg, 0),
      b_kgCO2: Math.max(usageCO2_B_kg, 0),
    },
    {
      label: 'Fin de vie',
      a_kgCO2: massA_kg * matA.co2PerKg.finDeVie,
      b_kgCO2: massB_kg * matB.co2PerKg.finDeVie,
    },
  ];

  const totalA_kgCO2 = stages.reduce((acc, s) => acc + s.a_kgCO2, 0);
  const totalB_kgCO2 = stages.reduce((acc, s) => acc + s.b_kgCO2, 0);
  const totalA_MJ = massA_kg * matA.energyMJPerKg;
  const totalB_MJ = massB_kg * matB.energyMJPerKg;
  const co2DiffPct =
    Math.abs(totalA_kgCO2) > 1e-6 ? ((totalB_kgCO2 - totalA_kgCO2) / Math.abs(totalA_kgCO2)) * 100 : 0;

  return {
    matA,
    matB,
    stages,
    totalA_kgCO2,
    totalB_kgCO2,
    totalA_MJ,
    totalB_MJ,
    co2DiffPct,
  };
}

// ============================================================================
// Mathématiques & Physique-Chimie Interactive Solvers
// ============================================================================

export interface QuadraticResult {
  valid: boolean;
  error?: string;
  delta: number;
  nature: 'two_real' | 'double_real' | 'complex_conjugate';
  x1?: number;
  x2?: number;
  rePart?: number;
  imPart?: number;
  alpha: number;
  beta: number;
  factorized: string;
}

export function solveQuadraticEquation(a: number, b: number, c: number): QuadraticResult {
  if (Math.abs(a) < 1e-9) {
    return {
      valid: false,
      error: 'a ≠ 0 requis pour une équation du 2nd degré.',
      delta: 0,
      nature: 'two_real',
      alpha: 0,
      beta: c,
      factorized: Math.abs(b) > 1e-9 ? `${b}x + ${c} = 0 ⇒ x = ${(-c / b).toFixed(4)}` : 'Constante',
    };
  }
  const delta = b * b - 4 * a * c;
  const alpha = -b / (2 * a);
  const beta = a * alpha * alpha + b * alpha + c;
  if (delta > 1e-9) {
    const sq = Math.sqrt(delta);
    const x1 = (-b - sq) / (2 * a);
    const x2 = (-b + sq) / (2 * a);
    return {
      valid: true,
      delta,
      nature: 'two_real',
      x1,
      x2,
      alpha,
      beta,
      factorized: `${a}(x − ${x1.toFixed(3)})(x − ${x2.toFixed(3)})`,
    };
  }
  if (Math.abs(delta) <= 1e-9) {
    const x1 = -b / (2 * a);
    return {
      valid: true,
      delta: 0,
      nature: 'double_real',
      x1,
      x2: x1,
      alpha,
      beta,
      factorized: `${a}(x − ${x1.toFixed(3)})²`,
    };
  }
  const rePart = -b / (2 * a);
  const imPart = Math.sqrt(-delta) / Math.abs(2 * a);
  return {
    valid: true,
    delta,
    nature: 'complex_conjugate',
    rePart,
    imPart,
    alpha,
    beta,
    factorized: `Racines dans ℂ : ${rePart.toFixed(3)} ± i·${imPart.toFixed(3)}`,
  };
}

export interface ComplexNumberResult {
  re: number;
  im: number;
  modulus: number;
  argRad: number;
  argDeg: number;
  conjRe: number;
  conjIm: number;
}

export function solveComplexNumber(re: number, im: number): ComplexNumberResult {
  const modulus = Math.hypot(re, im);
  const argRad = Math.atan2(im, re);
  const argDeg = (argRad * 180) / Math.PI;
  return {
    re,
    im,
    modulus,
    argRad,
    argDeg,
    conjRe: re,
    conjIm: -im,
  };
}

export interface VoltageDividerResult {
  us_V: number;
  i_mA: number;
  ratio: number;
  uR1_V: number;
}

export function solveVoltageDivider(ue_V: number, r1_ohm: number, r2_ohm: number): VoltageDividerResult {
  const rTot = Math.max(r1_ohm + r2_ohm, 1e-6);
  const ratio = Math.max(r2_ohm, 0) / rTot;
  const us_V = ue_V * ratio;
  const i_mA = (ue_V / rTot) * 1000;
  return {
    us_V,
    i_mA,
    ratio,
    uR1_V: ue_V - us_V,
  };
}

export interface SoundLevelResult {
  levelDb: number;
  levelDoubleDistDb: number;
  isDanger: boolean;
}

export function solveSoundLevel(intensity_Wm2: number): SoundLevelResult {
  const I0 = 1e-12;
  const safeI = Math.max(intensity_Wm2, I0);
  const levelDb = 10 * Math.log10(safeI / I0);
  return {
    levelDb,
    levelDoubleDistDb: Math.max(0, levelDb - 6),
    isDanger: levelDb >= 85,
  };
}

export interface PhResult {
  pH: number;
  pOH: number;
  concOH: number;
  nature: 'Acide' | 'Neutre' | 'Basique';
}

export function solvePhAndConcentration(concH3O_molL: number): PhResult {
  const c = Math.max(Math.min(concH3O_molL, 10), 1e-14);
  const pH = -Math.log10(c);
  const pOH = 14 - pH;
  const concOH = Math.pow(10, -pOH);
  const nature = pH < 6.8 ? 'Acide' : pH > 7.2 ? 'Basique' : 'Neutre';
  return { pH, pOH, concOH, nature };
}

// ============================================================================
// TP Énergie (TP09 à TP14 bis) Interactive Solvers
// ============================================================================

export function solveTp09Pac(
  qv_val: number,
  qv_unit: 'm3/min' | 'm3/h',
  dT_C: number,
  u_V: number,
  i_A: number,
  cosphi: number,
  qm_kgs: number,
  h1_kjkg: number,
  h2_kjkg: number,
  h3_kjkg: number
) {
  const qv_m3h = qv_unit === 'm3/min' ? qv_val * 60 : qv_val;
  const pu_W = 0.34 * qv_m3h * Math.abs(dT_C);
  const pa_W = Math.max(u_V * i_A * Math.min(Math.max(cosphi, 0), 1), 1e-6);
  const copReel = pu_W / pa_W;

  const dhEvap = h1_kjkg - h3_kjkg; // H4 = H3 (isenthalpique)
  const dhComp = Math.max(h2_kjkg - h1_kjkg, 1e-6);
  const dhCond = h2_kjkg - h3_kjkg;
  const phi0_kW = qm_kgs * dhEvap;
  const phiCp_kW = qm_kgs * dhComp;
  const copTheo = dhEvap / dhComp;

  return {
    qv_m3h,
    pu_W,
    pa_W,
    copReel,
    dhEvap,
    dhComp,
    dhCond,
    phi0_kW,
    phiCp_kW,
    copTheo,
  };
}

export function solveTp10Dialux(
  E_lux: number,
  a_m: number,
  b_m: number,
  d_dep: number,
  lor_pct: number,
  F_lm: number,
  u_util: number,
  pLum_W: number
) {
  const eta = Math.max(lor_pct / 100, 1e-4);
  const denom = Math.max(eta * F_lm * u_util, 1e-6);
  const nExact = (E_lux * a_m * b_m * d_dep) / denom;
  const nCeil = Math.ceil(nExact);
  const pTot_W = nCeil * pLum_W;
  const surface_m2 = a_m * b_m;
  return { nExact, nCeil, pTot_W, surface_m2 };
}

export function solveTp11Pompage(p_bar: number, q_Lh: number, pElec_W: number) {
  const p_Pa = p_bar * 1e5;
  const q_m3s = q_Lh / 3_600_000;
  const pHyd_W = p_Pa * q_m3s;
  const eta_pct = pElec_W > 1e-6 ? (pHyd_W / pElec_W) * 100 : 0;
  const h_mCE = p_bar * 10;
  return { p_Pa, q_m3s, pHyd_W, eta_pct, h_mCE };
}

export function solveTp12Volet(d_cm: number, t_s: number, R_mm: number, omega_rads: number) {
  const vDist_ms = t_s > 1e-6 ? (d_cm / 100) / t_s : 0;
  const vRot_ms = (R_mm / 1000) * omega_rads;
  const okDist = vDist_ms >= 0.03;
  const okRot = vRot_ms >= 0.03;
  return { vDist_ms, vRot_ms, okDist, okRot };
}

export function solveTp13EolienneMas(
  n_rpm: number,
  ns_rpm: number,
  U_V: number,
  I_A: number,
  cosphi: number,
  C_Nm: number,
  v_kmh: number,
  r_m: number,
  etaGlobal: number
) {
  const omega = (2 * Math.PI * n_rpm) / 60;
  const g_pct = ns_rpm > 1e-6 ? ((ns_rpm - n_rpm) / ns_rpm) * 100 : 0;
  const mode = n_rpm > ns_rpm ? 'Génératrice (hypersynchrone, g < 0)' : 'Moteur (hyposynchrone, g > 0)';
  const sinPhi = Math.sqrt(Math.max(0, 1 - cosphi * cosphi));
  const P_W = Math.sqrt(3) * U_V * I_A * cosphi;
  const Q_var = Math.sqrt(3) * U_V * I_A * sinPhi;
  const P_tr_W = C_Nm * omega;
  const etaMas_pct = n_rpm <= ns_rpm
    ? (P_W > 1e-6 ? (P_tr_W / P_W) * 100 : 0)
    : (P_tr_W > 1e-6 ? (P_W / P_tr_W) * 100 : 0);

  const v_ms = v_kmh / 3.6;
  const S_m2 = Math.PI * r_m * r_m;
  const rho = 1.225;
  const P_vent_W = 0.5 * rho * S_m2 * Math.pow(v_ms, 3);
  const P_betz_W = (16 / 27) * P_vent_W;
  const P_elec_W = Math.max(0, Math.min(etaGlobal, 1)) * P_betz_W;

  return {
    omega,
    g_pct,
    mode,
    P_W,
    Q_var,
    P_tr_W,
    etaMas_pct,
    v_ms,
    S_m2,
    P_vent_W,
    P_betz_W,
    P_elec_W,
  };
}

export function solveTp14PidStep(
  valPic: number,
  valFinale: number,
  consigne: number,
  force_N: number,
  diam_mm: number
) {
  const a1_pct = Math.abs(valFinale) > 1e-6 ? ((valPic - valFinale) / valFinale) * 100 : 0;
  const eps_s = consigne - valFinale;
  const area_m2 = (Math.PI * Math.pow(diam_mm / 1000, 2)) / 4;
  const p_Pa = area_m2 > 1e-9 ? force_N / area_m2 : 0;
  const p_bar = p_Pa / 1e5;
  return { a1_pct, eps_s, area_m2, p_Pa, p_bar };
}




