import React, { useState } from 'react';
import {
  solveRdmFlexionAdvanced,
  solveRdmTraction,
  solveMcc,
  solvePfs3Forces,
  solveFrictionIncline,
  solveFmWave,
  solveFCityClimb,
  solveBameBeamUnknowns,
  solveLeverUnknown,
  solveCanShannon,
  solveThermalWall,
  solveBatteryAutonomy,
  solveThermalEnergy,
  solveCylinderUnknown,
  solveCraneArmBame,
  solveTp09Pac,
  solveTp10Dialux,
  solveTp11Pompage,
  solveTp12Volet,
  solveTp13EolienneMas,
  solveTp14PidStep,
  computeBeamDiagrams,
  RDM_MATERIAL_PRESETS,
  STI2D_EQUATIONS,
  UNIT_OPTIONS_BY_KIND,
  type BameBeamUnknown,
  type LeverUnknown,
  type CylinderUnknown,
  type CraneUnknown,
  type RdmSectionType,
  type Sti2dEquationDef,
} from '../utils/solvers';
import {
  BameBeamPhoto7Svg,
  BameCylinderSvg,
  BameCraneArmSvg,
  BameInclineSvg,
} from './EngineeringDiagrams';
import {
  Tp08MotorWiringSvg,
  Tp09CycleR410aSvg,
  Tp10AlgorigrammeSvg,
  Tp14PidResponseSvg,
} from './TpEnergyDiagrams';
import { BeamTxMfxSvg, Pfs3TriangleSvg } from './AdvancedDiagrams';
import {
  AcvComparatorModule,
  EnergyCascadeModule,
  KinematicBuilderModule,
  SinAdvancedModule,
  ThermalMultiLayerModule,
} from './SpecialitesAdvancedPanel';
import { Frac, Vec } from './MathFormula';

export type SolverTab =
  | 'bame_inconnues'
  | 'equations'
  | 'rdm'
  | 'pfs'
  | 'kinematics'
  | 'sin_can_ip'
  | 'ac_therm_wall'
  | 'ee_cascade'
  | 'tp_energie'
  | 'acv_compare'
  | 'fcity'
  | 'mcc'
  | 'frottement'
  | 'fm'
  | 'spe_1ere_tle'
  | 'convert';

type BameSystemMode = 'pont' | 'verin' | 'potence' | 'incline';

interface InteractiveSolversPanelProps {
  initialTab?: SolverTab;
  initialEqId?: string;
}

export const InteractiveSolversPanel: React.FC<InteractiveSolversPanelProps> = ({
  initialTab,
  initialEqId,
}) => {
  const [tab, setTab] = useState<SolverTab>(initialTab ?? 'equations');
  const [bameSys, setBameSys] = useState<BameSystemMode>('pont');

  // BAME Beam Universal Unknowns (Photo 7)
  const [bameUnknown, setBameUnknown] = useState<BameBeamUnknown>('AB');
  const [bameInputWeightMode, setBameInputWeightMode] = useState<'P' | 'm'>('P');
  const [bameL, setBameL] = useState(10);
  const [bameA, setBameA] = useState(3);
  const [bameP, setBameP] = useState(15000);
  const [bameMass, setBameMass] = useState(1529.05);
  const [bameRA, setBameRA] = useState(10500);

  // BAME Cylinder (Vérin) state
  const [cylUnk, setCylUnk] = useState<CylinderUnknown>('F');
  const [cylPbar, setCylPbar] = useState(6);
  const [cylD, setCylD] = useState(80);
  const [cyld, setCyld] = useState(25);
  const [cylFtarget, setCylFtarget] = useState(3015.9);

  // BAME Crane Arm (Potence + Vérin) state
  const [craneUnk, setCraneUnk] = useState<CraneUnknown>('Fverin');
  const [craneL, setCraneL] = useState(2.4);
  const [craneDab, setCraneDab] = useState(1.2);
  const [craneAlpha, setCraneAlpha] = useState(30);
  const [craneP, setCraneP] = useState(1000);
  const [craneFv, setCraneFv] = useState(4000);

  // BAME Incline state
  const [incM, setIncM] = useState(50);
  const [incTheta, setIncTheta] = useState(16);
  const [incMu, setIncMu] = useState(0.35);

  // Universal Equation Solver state
  const startEq =
    (initialEqId && STI2D_EQUATIONS.find((e) => e.id === initialEqId)) || STI2D_EQUATIONS[0];
  const [eqDomainFilter, setEqDomainFilter] = useState<'all' | Sti2dEquationDef['domain']>('all');
  const [eqId, setEqId] = useState<string>(startEq.id);
  const [eqUnk, setEqUnk] = useState<string>(startEq.vars[0].id);
  const [eqValues, setEqValues] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const v of startEq.vars) init[v.id] = v.defaultVal;
    return init;
  });
  const [eqUnitMap, setEqUnitMap] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const v of startEq.vars) init[v.id] = v.unit;
    return init;
  });

  // Lever F1 * d1 = F2 * d2
  const [levUnk, setLevUnk] = useState<LeverUnknown>('F2');
  const [levF1, setLevF1] = useState(200);
  const [levD1, setLevD1] = useState(0.6);
  const [levF2, setLevF2] = useState(600);
  const [levD2, setLevD2] = useState(0.2);

  // RDM state (multi-section + safety factor)
  const [rdmMode, setRdmMode] = useState<'concentree' | 'repartie'>('concentree');
  const [rdmSection, setRdmSection] = useState<RdmSectionType>('rect');
  const [rdmL, setRdmL] = useState(8);
  const [rdmA, setRdmA] = useState(2.1);
  const [rdmP, setRdmP] = useState(1200);
  const [rdmQ, setRdmQ] = useState(500);
  const [rdmB, setRdmB] = useState(50);
  const [rdmH, setRdmH] = useState(120);
  const [rdmDext, setRdmDext] = useState(60);
  const [rdmDint, setRdmDint] = useState(44);
  const [rdmTw, setRdmTw] = useState(6);
  const [rdmE, setRdmE] = useState(210);
  const [rdmRe, setRdmRe] = useState(235);
  const [rdmSafety, setRdmSafety] = useState(2);
  const [rdmY, setRdmY] = useState(30);
  const [tracN, setTracN] = useState(15000);
  const [tracS, setTracS] = useState(100);
  const [tracRe, setTracRe] = useState(235);
  const [tracSec, setTracSec] = useState(2);
  const [copiedProof, setCopiedProof] = useState(false);

  // PFS 3 forces
  const [pfsF1, setPfsF1] = useState(500);
  const [pfsA1, setPfsA1] = useState(-90);
  const [pfsA2, setPfsA2] = useState(30);
  const [pfsA3, setPfsA3] = useState(150);

  // MCC state
  const [mccN, setMccN] = useState(2400);
  const [mccC, setMccC] = useState(0.17);
  const [mccR, setMccR] = useState(1.5);
  const [mccK, setMccK] = useState(40.52);
  const [mccRed, setMccRed] = useState(19 / 60);
  const [mccD, setMccD] = useState(85);

  // Frottement
  const [frotM, setFrotM] = useState(50);
  const [frotTheta, setFrotTheta] = useState(19);
  const [frotMu, setFrotMu] = useState(0.35);

  // FM Wave
  const [fmF1, setFmF1] = useState(5000);
  const [fmF2, setFmF2] = useState(3000);
  const [fmFm, setFmFm] = useState(500);

  // TD F-City
  const [fcM, setFcM] = useState(870);
  const [fcSlope, setFcSlope] = useState(10);
  const [fcV, setFcV] = useState(10);
  const [fcR, setFcR] = useState(0.278);
  const [fcEta, setFcEta] = useState(0.95);
  const [fcZ1, setFcZ1] = useState(17);
  const [fcZ2, setFcZ2] = useState(50);
  const [fcZ3, setFcZ3] = useState(13);
  const [fcZ4, setFcZ4] = useState(44);

  // 1ère / Tle Spécialités Calculators
  const [canUmax, setCanUmax] = useState(5);
  const [canBits, setCanBits] = useState(10);
  const [canUmeas, setCanUmeas] = useState(3.2);
  const [canFmax, setCanFmax] = useState(1000);

  const [thThickCm, setThThickCm] = useState(20);
  const [thLambda, setThLambda] = useState(0.035);
  const [thSurf, setThSurf] = useState(12);
  const [thDeltaT, setThDeltaT] = useState(20);

  const [batV, setBatV] = useState(72);
  const [batAh, setBatAh] = useState(200);
  const [batDod, setBatDod] = useState(80);
  const [batLoadW, setBatLoadW] = useState(3410);

  const [qMass, setQMass] = useState(150);
  const [qC, setQC] = useState(4185);
  const [qDt, setQDt] = useState(35);
  const [qTimeS, setQTimeS] = useState(3600);

  // TP Énergie (TP09–TP14 bis) states
  const [tpPacQv, setTpPacQv] = useState(17);
  const [tpPacQvUnit, setTpPacQvUnit] = useState<'m3/min' | 'm3/h'>('m3/min');
  const [tpPacDt, setTpPacDt] = useState(10);
  const [tpPacU, setTpPacU] = useState(230);
  const [tpPacI, setTpPacI] = useState(6.2);
  const [tpPacCos, setTpPacCos] = useState(0.92);
  const [tpPacQm, setTpPacQm] = useState(0.025);
  const [tpPacH1, setTpPacH1] = useState(422);
  const [tpPacH2, setTpPacH2] = useState(458);
  const [tpPacH3, setTpPacH3] = useState(268);

  const [tpDiaE, setTpDiaE] = useState(500);
  const [tpDiaA, setTpDiaA] = useState(8);
  const [tpDiaB, setTpDiaB] = useState(6);
  const [tpDiaD, setTpDiaD] = useState(1.4);
  const [tpDiaLor, setTpDiaLor] = useState(80);
  const [tpDiaF, setTpDiaF] = useState(3600);
  const [tpDiaU, setTpDiaU] = useState(0.98);
  const [tpDiaPw, setTpDiaPw] = useState(36);

  const [tpPumpPbar, setTpPumpPbar] = useState(2.5);
  const [tpPumpQLh, setTpPumpQLh] = useState(3600);
  const [tpPumpPelec, setTpPumpPelec] = useState(650);

  const [tpVolDcm, setTpVolDcm] = useState(150);
  const [tpVolTs, setTpVolTs] = useState(35);
  const [tpVolRmm, setTpVolRmm] = useState(30);
  const [tpVolOmega, setTpVolOmega] = useState(1.6);

  const [tpMasN, setTpMasN] = useState(1450);
  const [tpMasNs, setTpMasNs] = useState(1500);
  const [tpMasU, setTpMasU] = useState(400);
  const [tpMasI, setTpMasI] = useState(4.5);
  const [tpMasCos, setTpMasCos] = useState(0.85);
  const [tpMasC, setTpMasC] = useState(15);
  const [tpWindVkmh, setTpWindVkmh] = useState(36);
  const [tpWindRm, setTpWindRm] = useState(2);
  const [tpWindEta, setTpWindEta] = useState(0.6);

  const [tpPidPic, setTpPidPic] = useState(64);
  const [tpPidFin, setTpPidFin] = useState(50);
  const [tpPidCons, setTpPidCons] = useState(50);
  const [tpPneuF, setTpPneuF] = useState(1200);
  const [tpPneuDmm, setTpPneuDmm] = useState(50);

  // Unit converter
  const [convKmh, setConvKmh] = useState(10);
  const [convRpm, setConvRpm] = useState(2400);
  const [convGPa, setConvGPa] = useState(210);
  const [convPct, setConvPct] = useState(10);

  const effectiveP = bameInputWeightMode === 'm' ? bameMass * 9.81 : bameP;
  const bameRes = solveBameBeamUnknowns({
    unknown: bameUnknown,
    L: bameL,
    a: bameA,
    P: effectiveP,
    RA: bameRA,
    RB: 0,
  });
  const levRes = solveLeverUnknown(levUnk, levF1, levD1, levF2, levD2);

  const rdmRes = solveRdmFlexionAdvanced({
    L: rdmL,
    a: rdmA,
    P: rdmP,
    q: rdmQ,
    mode: rdmMode,
    sectionType: rdmSection,
    bSec: rdmB,
    hSec: rdmH,
    dExt: rdmDext,
    dInt: rdmDint,
    tw: rdmTw,
    E_GPa: rdmE,
    Re_MPa: rdmRe,
    safetyFactor: rdmSafety,
    y_mm: rdmY,
  });
  const rdmDiagrams = computeBeamDiagrams(rdmL, rdmA, rdmP, rdmQ, rdmMode);
  const bameBeamDiagrams = computeBeamDiagrams(
    bameRes.valid ? bameRes.L : bameL,
    bameRes.valid ? bameRes.a : bameA,
    bameRes.valid ? bameRes.P : effectiveP,
    0,
    'concentree'
  );
  const tracRes = solveRdmTraction(tracN, tracS, tracRe, tracSec, rdmE, rdmL * 1000);
  const pfsRes = solvePfs3Forces(pfsF1, pfsA1, pfsA2, pfsA3);
  const mccRes = solveMcc(mccN, mccC, mccR, mccK, mccRed, mccD);
  const frotRes = solveFrictionIncline(frotM, frotTheta, frotMu);
  const fmRes = solveFmWave(fmF1, fmF2, fmFm);
  const fcRes = solveFCityClimb({
    mass_kg: fcM,
    slope_pct: fcSlope,
    speed_kmh: fcV,
    accel_ms2: 0,
    wheelRadius_m: fcR,
    lambda_m: 0.0104,
    cx: 0.37,
    area_m2: 2.1,
    rhoAir: 1.2,
    etaT: fcEta,
    Z1: fcZ1,
    Z2: fcZ2,
    Z3: fcZ3,
    Z4: fcZ4,
    pNom_W: 8000,
  });

  const canRes = solveCanShannon(canUmax, canBits, canUmeas, canFmax);
  const thRes = solveThermalWall(thThickCm, thLambda, 0.13, 0.04, thSurf, thDeltaT);
  const batRes = solveBatteryAutonomy(batV, batAh, batDod, batLoadW);
  const qRes = solveThermalEnergy(qMass, qC, qDt, qTimeS);

  const cylRes = solveCylinderUnknown(cylUnk, cylPbar, cylD, cyld, cylFtarget);
  const craneRes = solveCraneArmBame(craneUnk, craneL, craneDab, craneAlpha, craneP, craneFv);
  const incRes = solveFrictionIncline(incM, incTheta, incMu);

  const tpPacRes = solveTp09Pac(
    tpPacQv,
    tpPacQvUnit,
    tpPacDt,
    tpPacU,
    tpPacI,
    tpPacCos,
    tpPacQm,
    tpPacH1,
    tpPacH2,
    tpPacH3
  );
  const tpDiaRes = solveTp10Dialux(tpDiaE, tpDiaA, tpDiaB, tpDiaD, tpDiaLor, tpDiaF, tpDiaU, tpDiaPw);
  const tpPumpRes = solveTp11Pompage(tpPumpPbar, tpPumpQLh, tpPumpPelec);
  const tpVolRes = solveTp12Volet(tpVolDcm, tpVolTs, tpVolRmm, tpVolOmega);
  const tpMasRes = solveTp13EolienneMas(
    tpMasN,
    tpMasNs,
    tpMasU,
    tpMasI,
    tpMasCos,
    tpMasC,
    tpWindVkmh,
    tpWindRm,
    tpWindEta
  );
  const tpPidRes = solveTp14PidStep(tpPidPic, tpPidFin, tpPidCons, tpPneuF, tpPneuDmm);

  const activeEq = STI2D_EQUATIONS.find((e) => e.id === eqId) ?? STI2D_EQUATIONS[0];
  const activeEqUnknownVar = activeEq.vars.find((v) => v.id === eqUnk) ?? activeEq.vars[0];

  const getVarFactorToBase = (varDef: Sti2dEquationDef['vars'][number]): number => {
    if (!varDef.unitKind) return 1;
    const chosenLabel = eqUnitMap[varDef.id] ?? varDef.unit;
    const opts = UNIT_OPTIONS_BY_KIND[varDef.unitKind];
    return opts.find((o) => o.label === chosenLabel)?.factorToBase ?? 1;
  };

  const baseValuesForSolve: Record<string, number> = {};
  for (const v of activeEq.vars) {
    const raw = eqValues[v.id] ?? v.defaultVal;
    baseValuesForSolve[v.id] = raw * getVarFactorToBase(v);
  }
  const eqSolvedRaw = activeEq.solve(activeEqUnknownVar.id, baseValuesForSolve);
  const unkFactor = getVarFactorToBase(activeEqUnknownVar);
  const unkUnitLabel = eqUnitMap[activeEqUnknownVar.id] ?? activeEqUnknownVar.unit;
  const eqSolved = {
    ...eqSolvedRaw,
    value: eqSolvedRaw.valid ? eqSolvedRaw.value / unkFactor : eqSolvedRaw.value,
  };

  const selectEquation = (nextId: string) => {
    const found = STI2D_EQUATIONS.find((e) => e.id === nextId) ?? STI2D_EQUATIONS[0];
    setEqId(found.id);
    setEqUnk(found.vars[0].id);
    const nextVals: Record<string, number> = {};
    const nextUnits: Record<string, string> = {};
    for (const v of found.vars) {
      nextVals[v.id] = v.defaultVal;
      nextUnits[v.id] = v.unit;
    }
    setEqValues(nextVals);
    setEqUnitMap(nextUnits);
  };

  React.useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);

  React.useEffect(() => {
    if (initialEqId) {
      setTab('equations');
      selectEquation(initialEqId);
      setEqDomainFilter('all');
    }
  }, [initialEqId]);

  const filteredEquations =
    eqDomainFilter === 'all'
      ? STI2D_EQUATIONS
      : STI2D_EQUATIONS.filter((e) => e.domain === eqDomainFilter);

  const bameUnkLabel: Record<BameBeamUnknown, string> = {
    AB: 'A(0→2) et B(1→2)',
    P: 'Poids G(Terre→2) & masse m',
    a: 'Position a = AG',
    L: 'Portée L = AB',
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-2.5 sm:p-3 flex overflow-x-auto gap-1.5 md:flex-wrap">
        {(
          [
            ['equations', 'Solveur Équations & Unités'],
            ['bame_inconnues', 'BAME & Poutre (T/Mf)'],
            ['rdm', 'RDM Multi-Sections'],
            ['pfs', 'PFS 3 Forces (Triangle)'],
            ['kinematics', 'Schéma Cinématique'],
            ['sin_can_ip', 'SIN : CAN & IPv4'],
            ['ac_therm_wall', 'AC : Paroi Multicouche'],
            ['ee_cascade', 'EE : Chaîne Cascade'],
            ['tp_energie', 'TP Énergie (08–14)'],
            ['acv_compare', 'ACV Comparateur'],
            ['fcity', 'TD F-City'],
            ['mcc', 'Moteur CC'],
            ['frottement', 'Frottement'],
            ['fm', 'Signal FM'],
            ['spe_1ere_tle', 'Batt & Q=mcΔT'],
            ['convert', 'Conversions'],
          ] as [SolverTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-2 min-h-[42px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === id
                ? 'bg-[#223632] text-[#F6CF4E] border border-[#F6CF4E] font-semibold'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-transparent'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* BAME UNIVERSALLY SOLVED FOR ANY UNKNOWN */}
      {tab === 'bame_inconnues' && (
        <div className="space-y-5 sm:space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-700 px-1 shrink-0">
              Système BAME à isoler :
            </div>
            <div className="flex overflow-x-auto gap-1.5 pb-1 sm:pb-0 sm:flex-wrap">
              {(
                [
                  ['pont', '1. Pont / Poutre 0(A) & 1(B)'],
                  ['verin', '2. Vérin (F = p·S)'],
                  ['potence', '3. Potence + Vérin (3F)'],
                  ['incline', '4. Plan incliné (θ, Rn, Rt)'],
                ] as [BameSystemMode, string][]
              ).map(([sid, slbl]) => (
                <button
                  key={sid}
                  type="button"
                  onClick={() => setBameSys(sid)}
                  className={`px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    bameSys === sid
                      ? 'bg-amber-50 border-amber-400 text-slate-900 font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {slbl}
                </button>
              ))}
            </div>
          </div>

          {bameSys === 'pont' && (
          <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Solveur BAME Solide (2) sur appuis 0(A) &amp; 1(B)
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Choisissez la grandeur inconnue : le tableau BAME et le schéma type photo 7 se mettent à jour automatiquement.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-medium text-slate-700">Grandeur inconnue à calculer :</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['AB', 'A(0→2) & B(1→2)'],
                      ['P', 'Poids P & masse m'],
                      ['a', 'Position a = AG'],
                      ['L', 'Portée L = AB'],
                    ] as [BameBeamUnknown, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setBameUnknown(id)}
                      className={`px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        bameUnknown === id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {bameUnknown !== 'P' && (
                <div className="flex items-center justify-between text-xs bg-slate-50 border border-slate-200 rounded-lg p-2">
                  <span className="text-slate-700">Saisie du poids :</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setBameInputWeightMode('P')}
                      className={`px-2 py-1 rounded cursor-pointer ${
                        bameInputWeightMode === 'P' ? 'bg-white font-semibold shadow-xs' : 'text-slate-500'
                      }`}
                    >
                      Poids P (N)
                    </button>
                    <button
                      type="button"
                      onClick={() => setBameInputWeightMode('m')}
                      className={`px-2 py-1 rounded cursor-pointer ${
                        bameInputWeightMode === 'm' ? 'bg-white font-semibold shadow-xs' : 'text-slate-500'
                      }`}
                    >
                      Masse m (kg)
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                {bameUnknown !== 'L' && (
                  <NumField label="Portée L = AB" unit="m" value={bameL} onChange={setBameL} step={0.1} />
                )}
                {bameUnknown !== 'a' && (
                  <NumField label="Distance a = AG" unit="m" value={bameA} onChange={setBameA} step={0.1} />
                )}
                {bameUnknown !== 'P' &&
                  (bameInputWeightMode === 'P' ? (
                    <NumField label="Poids G(Terre→2)" unit="N" value={bameP} onChange={setBameP} step={10} />
                  ) : (
                    <NumField label="Masse solide 2" unit="kg" value={bameMass} onChange={setBameMass} step={1} />
                  ))}
                {bameUnknown !== 'AB' && (
                  <NumField label="Action connue A(0→2)" unit="N" value={bameRA} onChange={setBameRA} step={10} />
                )}
              </div>

              {!bameRes.valid && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                  {bameRes.error}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              {bameRes.valid ? (
                <>
                  <BameBeamPhoto7Svg
                    L={bameRes.L}
                    a={bameRes.a}
                    P={bameRes.P}
                    RA={bameRes.RA}
                    RB={bameRes.RB}
                    unknownTag={bameUnkLabel[bameUnknown]}
                  />

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <ResultCard label="Action A(0→2)" value={bameRes.RA.toFixed(1)} unit="N (↑)" highlight={bameUnknown === 'AB'} />
                    <ResultCard label="Action B(1→2)" value={bameRes.RB.toFixed(1)} unit="N (↑)" highlight={bameUnknown === 'AB'} />
                    <ResultCard label="Poids G(Terre→2)" value={bameRes.P.toFixed(1)} unit={`N (${bameRes.mass_kg.toFixed(1)} kg)`} highlight={bameUnknown === 'P'} />
                    <ResultCard label="Position a = AG" value={bameRes.a.toFixed(3)} unit="m" highlight={bameUnknown === 'a'} />
                    <ResultCard label="Reste b = GB" value={bameRes.b.toFixed(3)} unit="m" />
                    <ResultCard label="Portée L = AB" value={bameRes.L.toFixed(3)} unit="m" highlight={bameUnknown === 'L'} />
                  </div>

                  {/* Tableau BAME auto-calculé */}
                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                          <th className="py-2 px-3 font-medium">Action extérieure</th>
                          <th className="py-2 px-3 font-medium">Point</th>
                          <th className="py-2 px-3 font-medium">Direction / Sens</th>
                          <th className="py-2 px-3 font-medium">Norme calculée</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        <tr>
                          <td className="py-2 px-3 font-medium text-slate-900">G(Terre → 2)</td>
                          <td className="py-2 px-3 font-mono">G (x={bameRes.a.toFixed(2)}m)</td>
                          <td className="py-2 px-3">Verticale · Vers le bas (↓)</td>
                          <td className="py-2 px-3 font-mono font-semibold text-slate-900">{bameRes.P.toFixed(1)} N</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 font-medium text-blue-800">A(0 → 2)</td>
                          <td className="py-2 px-3 font-mono">A (x=0)</td>
                          <td className="py-2 px-3">Verticale · Vers le haut (↑)</td>
                          <td className="py-2 px-3 font-mono font-semibold text-blue-700">{bameRes.RA.toFixed(1)} N</td>
                        </tr>
                        <tr>
                          <td className="py-2 px-3 font-medium text-rose-800">B(1 → 2)</td>
                          <td className="py-2 px-3 font-mono">B (x={bameRes.L.toFixed(2)}m)</td>
                          <td className="py-2 px-3">Verticale · Vers le haut (↑)</td>
                          <td className="py-2 px-3 font-mono font-semibold text-rose-700">{bameRes.RB.toFixed(1)} N</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Step-by-step PFS proof */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 space-y-1.5">
                    <div>
                      1) ∑ <Vec>F</Vec><sub>y</sub> = 0 ⇒ A<sub>0→2</sub> + B<sub>1→2</sub> − P = 0
                      &nbsp;(vérif : {bameRes.sumFy.toFixed(3)} N)
                    </div>
                    <div>
                      2) ∑ <Vec>M</Vec><sub>A</sub> = 0 ⇒ B<sub>1→2</sub>·L − P·a = 0 ⇒{' '}
                      B<sub>1→2</sub> = <Frac num="P · a" den="L" /> · A<sub>0→2</sub> = <Frac num="P · b" den="L" />
                      &nbsp;(vérif : {bameRes.sumMA.toFixed(3)} N·m)
                    </div>
                  </div>

                  {/* #1 Live T(x) and Mf(x) under BAME Beam */}
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-slate-800">
                      Diagrammes des efforts intérieurs T(x) et Mf(x) :
                    </div>
                    <BeamTxMfxSvg data={bameBeamDiagrams} L_m={bameRes.L} />
                  </div>

                  {/* #3 Automatic Bac / DS Copie Proof */}
                  <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-lg space-y-2 text-xs text-slate-800">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-amber-950">
                        Rédaction type copie de DS / Bac STI2D (prête à recopier)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const txt = [
                            `1. Système isolé : Solide (2) de portée L = ${bameRes.L.toFixed(2)} m.`,
                            `2. BAME :`,
                            ` - Poids G(Terre→2) en G (a = ${bameRes.a.toFixed(2)} m) : verticale, vers le bas, P = ${bameRes.P.toFixed(1)} N.`,
                            ` - Action appui A(0→2) en A : verticale, vers le haut, A = ${bameRes.RA.toFixed(1)} N.`,
                            ` - Action appui B(1→2) en B : verticale, vers le haut, B = ${bameRes.RB.toFixed(1)} N.`,
                            `3. P.F.S. en projection :`,
                            ` - ΣFy = 0  ⇒  A + B − P = 0`,
                            ` - ΣM_A = 0 ⇒  B·L − P·a = 0  ⇒  B = (${bameRes.P.toFixed(1)} × ${bameRes.a.toFixed(2)}) / ${bameRes.L.toFixed(2)} = ${bameRes.RB.toFixed(1)} N`,
                            ` - D'où A = P − B = ${bameRes.RA.toFixed(1)} N.`,
                          ].join('\n');
                          navigator.clipboard?.writeText(txt).then(() => {
                            setCopiedProof(true);
                            setTimeout(() => setCopiedProof(false), 1800);
                          });
                        }}
                        className="px-2.5 py-1 text-[11px] font-medium bg-white border border-amber-300 rounded hover:bg-amber-100 cursor-pointer"
                      >
                        {copiedProof ? 'Copié !' : 'Copier la rédaction'}
                      </button>
                    </div>
                    <div className="font-mono text-[11px] leading-relaxed whitespace-pre-line text-slate-700">
                      {`1. On isole le solide (2) (L = ${bameRes.L.toFixed(2)} m).\n2. Actions extérieures : G(Terre→2) = ${bameRes.P.toFixed(1)} N en a = ${bameRes.a.toFixed(2)} m ; A(0→2)↑ et B(1→2)↑.\n3. Équilibre des moments au point A : ΣM_A = 0 ⇒ B(1→2)·L − P·a = 0 ⇒ B = ${bameRes.RB.toFixed(1)} N.\n4. Résultante verticale : ΣFy = 0 ⇒ A(0→2) = P − B = ${bameRes.RA.toFixed(1)} N.`}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>

          {/* Second BAME Calculator: Principe du Levier / Moment F1*d1 = F2*d2 */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Solveur Équilibre des Moments / Levier (F₁·d₁ = F₂·d₂)
                </h3>
                <p className="text-xs text-slate-600">
                  Choisissez l&apos;inconnue (F₁, d₁, F₂ ou d₂) pour résoudre n&apos;importe quel exercice de levier ou balance.
                </p>
              </div>
              <div className="flex gap-1 p-1 bg-slate-100 rounded-lg">
                {(['F1', 'd1', 'F2', 'd2'] as LeverUnknown[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setLevUnk(u)}
                    className={`px-3 py-1 text-xs font-mono font-semibold rounded cursor-pointer ${
                      levUnk === u ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Inconnue {u}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
              <NumField label="Force F₁" unit="N" value={levUnk === 'F1' ? Number(levRes.value.toFixed(2)) : levF1} onChange={setLevF1} />
              <NumField label="Bras d₁" unit="m" value={levUnk === 'd1' ? Number(levRes.value.toFixed(3)) : levD1} onChange={setLevD1} step={0.05} />
              <NumField label="Force F₂" unit="N" value={levUnk === 'F2' ? Number(levRes.value.toFixed(2)) : levF2} onChange={setLevF2} />
              <NumField label="Bras d₂" unit="m" value={levUnk === 'd2' ? Number(levRes.value.toFixed(3)) : levD2} onChange={setLevD2} step={0.05} />
              <ResultCard
                label={`Résultat ${levUnk}`}
                value={levRes.valid ? levRes.value.toFixed(2) : 'Err'}
                unit={levUnk.startsWith('F') ? `N (M=${levRes.moment_Nm.toFixed(1)} Nm)` : `m (M=${levRes.moment_Nm.toFixed(1)} Nm)`}
                highlight
              />
            </div>
          </div>
          </>
          )}

          {bameSys === 'verin' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Solveur BAME Vérin Hydraulique / Pneumatique
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Calculez les efforts en poussée/rentrée, la pression ou le diamètre d&apos;alésage/tige avec les unités (bar, MPa, mm, mm², N).
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['F', 'Efforts F⁺ & F⁻ (N)'],
                      ['p_bar', 'Pression p (bar)'],
                      ['D_mm', 'Alésage D (mm)'],
                      ['d_mm', 'Diam. tige d (mm)'],
                    ] as [CylinderUnknown, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCylUnk(id)}
                      className={`px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        cylUnk === id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      Inconnue : {label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {cylUnk !== 'p_bar' && (
                    <NumField label="Pression p" unit="bar" value={cylPbar} onChange={setCylPbar} step={0.5} />
                  )}
                  {cylUnk !== 'D_mm' && (
                    <NumField label="Alésage D" unit="mm" value={cylD} onChange={setCylD} step={1} />
                  )}
                  {cylUnk !== 'd_mm' && (
                    <NumField label="Diamètre tige d" unit="mm" value={cyld} onChange={setCyld} step={1} />
                  )}
                  {cylUnk !== 'F' && (
                    <NumField
                      label={cylUnk === 'd_mm' ? 'Effort rentrée F⁻' : 'Effort poussée F⁺'}
                      unit="N"
                      value={cylFtarget}
                      onChange={setCylFtarget}
                      step={50}
                    />
                  )}
                </div>

                {!cylRes.valid && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                    {cylRes.error}
                  </div>
                )}

                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-700 font-mono">
                  Unités : 1 bar = 0,1 MPa = 0,1 N/mm² · D, d (mm) · S (mm²) · F (N)
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                {cylRes.valid && (
                  <>
                    <BameCylinderSvg
                      p_bar={cylRes.p_bar}
                      D_mm={cylRes.D_mm}
                      d_mm={cylRes.d_mm}
                      Fpush_N={cylRes.Fpush_N}
                      Fpull_N={cylRes.Fpull_N}
                      unknownTag={cylUnk}
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <ResultCard label="Poussée sortie F⁺" value={cylRes.Fpush_N.toFixed(1)} unit="N" highlight={cylUnk === 'F'} />
                      <ResultCard label="Rentrée tige F⁻" value={cylRes.Fpull_N.toFixed(1)} unit="N" highlight={cylUnk === 'F'} />
                      <ResultCard label="Pression p" value={cylRes.p_bar.toFixed(2)} unit={`bar (${cylRes.p_MPa.toFixed(3)} MPa)`} highlight={cylUnk === 'p_bar'} />
                      <ResultCard label="Alésage D" value={cylRes.D_mm.toFixed(1)} unit="mm" highlight={cylUnk === 'D_mm'} />
                      <ResultCard label="Tige d" value={cylRes.d_mm.toFixed(1)} unit="mm" highlight={cylUnk === 'd_mm'} />
                      <ResultCard label="Surface piston S" value={cylRes.Spiston_mm2.toFixed(0)} unit="mm²" />
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {bameSys === 'potence' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Solveur BAME Potence / Bras avec Vérin (3 Forces)
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Résout la force du vérin et la réaction au pivot A(0→2), ou calcule la charge maximale levable.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCraneUnk('Fverin')}
                    className={`px-2.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      craneUnk === 'Fverin' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    Inconnue : F_vérin &amp; A
                  </button>
                  <button
                    type="button"
                    onClick={() => setCraneUnk('Pmax')}
                    className={`px-2.5 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                      craneUnk === 'Pmax' ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    Inconnue : Charge P max
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <NumField label="Portée L_AC" unit="m" value={craneL} onChange={setCraneL} step={0.1} />
                  <NumField label="Attache vérin d_AB" unit="m" value={craneDab} onChange={setCraneDab} step={0.1} />
                  <NumField label="Angle vérin α" unit="°" value={craneAlpha} onChange={setCraneAlpha} step={1} />
                  {craneUnk === 'Fverin' ? (
                    <NumField label="Charge P en C" unit="N" value={craneP} onChange={setCraneP} step={50} />
                  ) : (
                    <NumField label="Effort vérin F_v" unit="N" value={craneFv} onChange={setCraneFv} step={100} />
                  )}
                </div>
                {!craneRes.valid && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                    {craneRes.error}
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                {craneRes.valid && (
                  <>
                    <BameCraneArmSvg
                      L_AC_m={craneL}
                      d_AB_m={craneDab}
                      alpha_deg={craneAlpha}
                      P_N={craneRes.P_N}
                      Fverin_N={craneRes.Fverin_N}
                      A_norm_N={craneRes.A_norm_N}
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <ResultCard label="Effort Vérin F_v" value={craneRes.Fverin_N.toFixed(1)} unit="N (↖)" highlight={craneUnk === 'Fverin'} />
                      <ResultCard label="Réaction Pivot ‖A‖" value={craneRes.A_norm_N.toFixed(1)} unit="N (⇒ I)" highlight />
                      <ResultCard label="Charge P en C" value={craneRes.P_N.toFixed(1)} unit={`N (${craneRes.mass_kg.toFixed(1)} kg)`} highlight={craneUnk === 'Pmax'} />
                      <ResultCard label="Composante Ax" value={craneRes.Ax_N.toFixed(1)} unit="N (→)" />
                      <ResultCard label="Composante Ay" value={craneRes.Ay_N.toFixed(1)} unit={craneRes.Ay_N < 0 ? 'N (↓)' : 'N (↑)'} />
                      <ResultCard
                        label="Bras de levier h"
                        value={(craneDab * Math.sin((craneAlpha * Math.PI) / 180)).toFixed(3)}
                        unit={`m (M = ${craneRes.moment_Nm.toFixed(1)} N·m)`}
                      />
                    </div>

                    <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs text-slate-800">
                      <div className="font-semibold text-slate-900">
                        Méthode BAME &amp; PFS pas à pas (Potence isolée 2) :
                      </div>
                      <div className="font-mono text-[11px] leading-relaxed space-y-1 text-slate-700">
                        <div>1) Isolement : Bras (2) soumis à 3 forces extérieures : P⃗ (en C), F⃗_v(3→2) (en B, vérin 2F ⇒ droite DB), A⃗(0→2) (en A).</div>
                        <div>2) PFS Graphique : (DB) et la verticale en C se coupent en I ⇒ A⃗(0→2) passe par I, triangle P⃗ + F⃗_v + A⃗ = 0⃗ fermé.</div>
                        <div>
                          3) Moment en A : h = d_AB·sin(α) = {(craneDab * Math.sin((craneAlpha * Math.PI) / 180)).toFixed(3)} m ⇒ F_v·h = P·L_AC ⇒{' '}
                          <strong>F_v = {craneRes.Fverin_N.toFixed(1)} N</strong>.
                        </div>
                        <div>
                          4) Résultante : Ax = F_v·cos({craneAlpha}°) = {craneRes.Ax_N.toFixed(1)} N ; Ay = P − F_v·sin({craneAlpha}°) = {craneRes.Ay_N.toFixed(1)} N ⇒{' '}
                          <strong>‖A‖ = {craneRes.A_norm_N.toFixed(1)} N</strong>.
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-lg space-y-2 text-xs text-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-amber-950">
                          Rédaction type copie de DS / Bac STI2D (Potence)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const hLev = (craneDab * Math.sin((craneAlpha * Math.PI) / 180)).toFixed(3);
                            const txt = [
                              `1. Isolement : Bras (2) (L_AC = ${craneL.toFixed(2)} m, d_AB = ${craneDab.toFixed(2)} m, α = ${craneAlpha}°).`,
                              `2. BAME : P(ext→2) = ${craneRes.P_N.toFixed(1)} N ↓ en C ; F_v(3→2) en B suivant (DB) ; A(0→2) en A passant par I = (DB)∩(P).`,
                              `3. Théorème des moments en A : ΣM_A = 0 ⇒ F_v · (d_AB·sin α) − P·L_AC = 0`,
                              `   Avec h = ${hLev} m ⇒ F_v = (${craneRes.P_N.toFixed(1)} × ${craneL.toFixed(2)}) / ${hLev} = ${craneRes.Fverin_N.toFixed(1)} N.`,
                              `4. Théorème de la résultante : Ax = F_v·cos(${craneAlpha}°) = ${craneRes.Ax_N.toFixed(1)} N ; Ay = P − F_v·sin(${craneAlpha}°) = ${craneRes.Ay_N.toFixed(1)} N ⇒ ||A|| = ${craneRes.A_norm_N.toFixed(1)} N.`,
                            ].join('\n');
                            navigator.clipboard?.writeText(txt).then(() => {
                              setCopiedProof(true);
                              setTimeout(() => setCopiedProof(false), 1800);
                            });
                          }}
                          className="px-2.5 py-1 text-[11px] font-medium bg-white border border-amber-300 rounded hover:bg-amber-100 cursor-pointer"
                        >
                          {copiedProof ? 'Copié !' : 'Copier la rédaction'}
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {bameSys === 'incline' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Solveur BAME Plan Incliné (P, Rn, Rt, Adhérence)
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Décompose le poids P = m·g et calcule les composantes normale Rn et tangentielle Rt.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <NumField label="Masse m" unit="kg" value={incM} onChange={setIncM} step={1} />
                  <NumField label="Angle θ" unit="°" value={incTheta} onChange={setIncTheta} step={1} />
                  <NumField label="Adhérence μ" unit="-" value={incMu} onChange={setIncMu} step={0.05} />
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-mono text-slate-700">
                  Rn = m·g·cos(θ) · Rt_req = m·g·sin(θ) · T_max = μ·Rn · φ₀ = arctan(μ)
                </div>
              </div>
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <BameInclineSvg
                  mass_kg={incM}
                  theta_deg={incTheta}
                  Rn_N={incRes.normal_N}
                  Rt_N={incRes.tangentialReq_N}
                  adheres={incRes.adheres}
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <ResultCard label="Normale Rn" value={incRes.normal_N.toFixed(1)} unit="N" />
                  <ResultCard label="Tangentielle Rt" value={incRes.tangentialReq_N.toFixed(1)} unit="N" />
                  <ResultCard label="Limite μ·Rn" value={incRes.tangentialMax_N.toFixed(1)} unit="N" />
                  <ResultCard label="Angle limite φ₀" value={incRes.phi0_deg.toFixed(1)} unit="°" highlight />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* UNIVERSAL EQUATIONS & UNITS SOLVER */}
      {tab === 'equations' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h2 className="text-base font-display font-bold text-slate-900">
                1. Choisir une formule ({STI2D_EQUATIONS.length} équations)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Filtrez par matière, choisissez votre inconnue et changez librement les unités.
              </p>
            </div>

            <div className="flex flex-wrap gap-1">
              {(
                [
                  'all',
                  'Mathématiques',
                  'Physique-Chimie',
                  'RDM',
                  'Méca',
                  'Énergie',
                  'Info / Ondes',
                  'Thermique',
                ] as ('all' | Sti2dEquationDef['domain'])[]
              ).map((dom) => (
                <button
                  key={dom}
                  type="button"
                  onClick={() => setEqDomainFilter(dom)}
                  className={`px-2 py-1 text-[11px] font-medium rounded border cursor-pointer transition-colors ${
                    eqDomainFilter === dom
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {dom === 'all' ? 'Toutes' : dom}
                </button>
              ))}
            </div>

            <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
              {filteredEquations.map((eq) => (
                <button
                  key={eq.id}
                  type="button"
                  onClick={() => selectEquation(eq.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    activeEq.id === eq.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{eq.name}</div>
                    <div className={`text-[11px] font-mono ${activeEq.id === eq.id ? 'text-amber-300' : 'text-slate-500'}`}>
                      {eq.formulaDisplay}
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono shrink-0 px-1.5 py-0.5 rounded ${
                    activeEq.id === eq.id ? 'bg-slate-800 text-amber-200' : 'bg-white border border-slate-200 text-slate-500'
                  }`}>
                    {eq.domain}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <div className="text-xs font-mono text-amber-700">{activeEq.domain}</div>
                <h3 className="text-lg font-display font-bold text-slate-900">{activeEq.name}</h3>
              </div>
              <div className="text-base font-mono font-bold bg-amber-50 border border-amber-300 text-slate-900 px-3 py-1.5 rounded-lg">
                {activeEq.formulaDisplay}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700">
                  2. Choisir l&apos;inconnue à calculer :
                </span>
                {activeEqUnknownVar.unitKind && (
                  <label className="flex items-center gap-1.5 text-xs text-slate-600">
                    <span>Unité résultat :</span>
                    <select
                      value={unkUnitLabel}
                      onChange={(e) =>
                        setEqUnitMap((prev) => ({
                          ...prev,
                          [activeEqUnknownVar.id]: e.target.value,
                        }))
                      }
                      className="px-2 py-1 text-xs font-mono bg-slate-50 border border-slate-300 rounded-md"
                    >
                      {UNIT_OPTIONS_BY_KIND[activeEqUnknownVar.unitKind].map((opt) => (
                        <option key={opt.label} value={opt.label}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {activeEq.vars.map((v) => {
                  const chosenU = eqUnitMap[v.id] ?? v.unit;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setEqUnk(v.id)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        activeEqUnknownVar.id === v.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {v.symbol} = ? ({chosenU})
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {activeEq.vars
                .filter((v) => v.id !== activeEqUnknownVar.id)
                .map((v) => {
                  const unitOptions = v.unitKind ? UNIT_OPTIONS_BY_KIND[v.unitKind] : null;
                  const currentUnit = eqUnitMap[v.id] ?? v.unit;
                  return (
                    <label key={v.id} className="block space-y-1">
                      <span className="flex items-center justify-between text-xs text-slate-600 gap-1">
                        <span className="truncate">{v.label}</span>
                        {unitOptions ? (
                          <select
                            value={currentUnit}
                            onChange={(e) =>
                              setEqUnitMap((prev) => ({ ...prev, [v.id]: e.target.value }))
                            }
                            className="font-mono text-[11px] bg-white border border-slate-300 rounded px-1 py-0.5 text-slate-700"
                          >
                            {unitOptions.map((opt) => (
                              <option key={opt.label} value={opt.label}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="font-mono text-[11px] text-slate-400">{currentUnit}</span>
                        )}
                      </span>
                      <input
                        type="number"
                        step="any"
                        value={
                          Number.isFinite(eqValues[v.id] ?? v.defaultVal)
                            ? (eqValues[v.id] ?? v.defaultVal)
                            : 0
                        }
                        onChange={(e) =>
                          setEqValues((prev) => ({
                            ...prev,
                            [v.id]: parseFloat(e.target.value) || 0,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500"
                      />
                    </label>
                  );
                })}
            </div>

            {eqSolved.valid ? (
              <div className="bg-slate-900 text-white rounded-xl p-5 space-y-2.5">
                <div className="text-xs text-slate-400">
                  Équation isolée &amp; application numérique (calculé en unités de base SI)
                </div>
                <div className="text-sm font-mono text-amber-300">
                  {eqSolved.rearrangedFormula} = {eqSolved.substitution}
                </div>
                <div className="text-2xl font-mono font-bold text-white tabular-nums">
                  {activeEqUnknownVar.symbol} = {Number(eqSolved.value.toPrecision(6)).toString()}{' '}
                  {unkUnitLabel}
                </div>
              </div>
            ) : (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                {eqSolved.error}
              </div>
            )}

            <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-slate-800">
              <strong className="text-amber-900">Unités de base :</strong>{' '}
              <span className="font-mono">{activeEq.unitsLegend}</span>
            </div>
          </div>
        </div>
      )}

      {/* TD F-CITY */}
      {tab === 'fcity' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Paramètres TD F-City</h2>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Masse m" unit="kg" value={fcM} onChange={setFcM} />
              <NumField label="Pente" unit="%" value={fcSlope} onChange={setFcSlope} />
              <NumField label="Vitesse V" unit="km/h" value={fcV} onChange={setFcV} />
              <NumField label="Rayon roue R" unit="m" value={fcR} onChange={setFcR} step={0.001} />
              <NumField label="Rendement ηT" unit="-" value={fcEta} onChange={setFcEta} step={0.01} />
              <NumField label="Pignon Z1" unit="dents" value={fcZ1} onChange={setFcZ1} />
              <NumField label="Roue Z2" unit="dents" value={fcZ2} onChange={setFcZ2} />
              <NumField label="Pignon Z3" unit="dents" value={fcZ3} onChange={setFcZ3} />
              <NumField label="Roue Z4" unit="dents" value={fcZ4} onChange={setFcZ4} />
            </div>
          </div>
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Résultats calculés (Montée &amp; Transmission)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <ResultCard label="Rapport réduction k" value={fcRes.k.toFixed(5)} unit="sans unité" />
              <ResultCard label="Angle pente α" value={fcRes.alpha_deg.toFixed(2)} unit="°" />
              <ResultCard label="Vitesse V" value={fcRes.speed_ms.toFixed(2)} unit="m/s" />
              <ResultCard label="Traînée Faéro" value={fcRes.Faero_N.toFixed(2)} unit="N" />
              <ResultCard label="Couple essieu T_roues" value={fcRes.Troues_Nm.toFixed(2)} unit="N·m" />
              <ResultCard label="Couple moteur T_mot" value={fcRes.Tmot_Nm.toFixed(2)} unit="N·m" highlight />
              <ResultCard label="Vitesse moteur ω_m" value={fcRes.omegaMot_rads.toFixed(2)} unit="rad/s" />
              <ResultCard label="Régime N_mot" value={fcRes.Nmot_trmin.toFixed(0)} unit="tr/min" />
              <ResultCard
                label="Puissance P_mot"
                value={(fcRes.Pmot_W / 1000).toFixed(2)}
                unit={fcRes.validVsNominal ? 'kW (≤ 8 kW OK)' : 'kW (> 8 kW !)'}
                highlight
              />
            </div>
          </div>
        </div>
      )}

      {/* RDM MULTI-SECTIONS (#1 + #4) */}
      {tab === 'rdm' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Paramètres RDM Multi-Sections</h2>
              <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setRdmMode('concentree')}
                  className={`px-2.5 py-1 text-xs rounded-md cursor-pointer ${
                    rdmMode === 'concentree' ? 'bg-white font-medium shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Cas 2 (P)
                </button>
                <button
                  type="button"
                  onClick={() => setRdmMode('repartie')}
                  className={`px-2.5 py-1 text-xs rounded-md cursor-pointer ${
                    rdmMode === 'repartie' ? 'bg-white font-medium shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Cas 1 (q)
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-700">Profil de section :</div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1">
                {(
                  [
                    ['rect', 'Rect b×h'],
                    ['tube_plein', 'Arbre Ø'],
                    ['tube_creux', 'Tube Ø/d'],
                    ['ipe', 'IPE'],
                    ['upn', 'UPN'],
                  ] as [RdmSectionType, string][]
                ).map(([sid, slbl]) => (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => setRdmSection(sid)}
                    className={`py-1.5 px-1 text-[11px] font-medium rounded border cursor-pointer ${
                      rdmSection === sid
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {slbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumField label="Longueur L" unit="m" value={rdmL} onChange={setRdmL} step={0.1} />
              {rdmMode === 'concentree' ? (
                <>
                  <NumField label="Position a" unit="m" value={rdmA} onChange={setRdmA} step={0.1} />
                  <NumField label="Charge P" unit="N" value={rdmP} onChange={setRdmP} />
                </>
              ) : (
                <NumField label="Charge répartie q" unit="N/m" value={rdmQ} onChange={setRdmQ} />
              )}

              {(rdmSection === 'rect' || rdmSection === 'ipe' || rdmSection === 'upn') && (
                <>
                  <NumField label="Largeur b" unit="mm" value={rdmB} onChange={setRdmB} />
                  <NumField label="Hauteur h" unit="mm" value={rdmH} onChange={setRdmH} />
                </>
              )}
              {(rdmSection === 'ipe' || rdmSection === 'upn') && (
                <NumField label="Épaisseur âme/aile" unit="mm" value={rdmTw} onChange={setRdmTw} />
              )}
              {(rdmSection === 'tube_plein' || rdmSection === 'tube_creux') && (
                <NumField label="Diamètre ext. Ø" unit="mm" value={rdmDext} onChange={setRdmDext} />
              )}
              {rdmSection === 'tube_creux' && (
                <NumField label="Diamètre int. d" unit="mm" value={rdmDint} onChange={setRdmDint} />
              )}

              <NumField label="Young E" unit="GPa" value={rdmE} onChange={setRdmE} />
              <NumField label="Limite élast. Re" unit="MPa" value={rdmRe} onChange={setRdmRe} />
              <NumField label="Coeff. sécurité s" unit="-" value={rdmSafety} onChange={setRdmSafety} step={0.1} />
              <NumField label="Ordonnée y" unit="mm" value={rdmY} onChange={setRdmY} />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {RDM_MATERIAL_PRESETS.map((mat) => (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => {
                    setRdmE(mat.E_GPa);
                    setRdmRe(mat.Re_MPa);
                  }}
                  className="px-2 py-1 text-[11px] border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                >
                  {mat.name} ({mat.E_GPa}GPa)
                </button>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-3 grid grid-cols-2 gap-3">
              <NumField label="Traction N" unit="N" value={tracN} onChange={setTracN} />
              <NumField label="Section S" unit="mm²" value={tracS} onChange={setTracS} />
              <NumField label="Re traction" unit="MPa" value={tracRe} onChange={setTracRe} />
              <NumField label="Sécurité s" unit="-" value={tracSec} onChange={setTracSec} step={0.1} />
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-semibold text-slate-900">
              Résultats Flexion, Diagrammes T(x)/Mf(x) &amp; Vérification Sécurité
            </h3>

            <BeamTxMfxSvg data={rdmDiagrams} L_m={rdmL} />

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <ResultCard label="Moment max M0" value={rdmRes.Mmax.toFixed(2)} unit="N·m" highlight />
              <ResultCard label="Moment quad. IGz" value={rdmRes.IGz_m4.toExponential(2)} unit={`m⁴ (S=${rdmRes.area_mm2.toFixed(0)} mm²)`} />
              <ResultCard label="Flèche max" value={rdmRes.flecheMax_mm.toFixed(2)} unit={rdmRes.passesDeflection ? `mm (≤ L/300 = ${rdmRes.flecheRatioLimit.toFixed(1)})` : `mm (> L/300 !)`} highlight />
              <ResultCard label="Contrainte σ max" value={rdmRes.sigmaMax_MPa.toFixed(2)} unit={`MPa (Rpe = ${rdmRes.Rpe_MPa.toFixed(1)})`} highlight />
              <ResultCard
                label="Validation Résistance"
                value={rdmRes.passesSafety ? 'CONFORME' : 'RUPTURE / PLAST.'}
                unit={`s réel = ${rdmRes.actualSafetyFactor.toFixed(2)} (req ≥ ${rdmSafety})`}
                highlight={!rdmRes.passesSafety}
              />
              <ResultCard
                label="Traction σ / Rpe"
                value={`${tracRes.sigma_MPa.toFixed(1)} / ${tracRes.Rpe_MPa.toFixed(1)}`}
                unit={tracRes.ok ? 'MPa (OK)' : 'MPa (NON)'}
              />
            </div>
          </div>
        </div>
      )}

      {/* PFS 3 FORCES + TRIANGLE VECTORIEL (#2) */}
      {tab === 'pfs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Triangle de 3 forces concourantes (Σ F = 0)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Norme connue F1" unit="N" value={pfsF1} onChange={setPfsF1} />
              <NumField label="Angle F1" unit="°" value={pfsA1} onChange={setPfsA1} />
              <NumField label="Direction F2" unit="°" value={pfsA2} onChange={setPfsA2} />
              <NumField label="Direction F3" unit="°" value={pfsA3} onChange={setPfsA3} />
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 leading-relaxed">
              <strong>Méthode graphique :</strong> Si un solide est soumis à 3 forces non parallèles, leurs droites d&apos;action concourent en un point I et le dynamique vectoriel est fermé.
            </div>
          </div>
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Résolution analytique &amp; Triangle des forces</h3>
            {pfsRes.valid ? (
              <>
                <Pfs3TriangleSvg
                  F1={pfsF1}
                  a1Deg={pfsA1}
                  F2={pfsRes.F2}
                  a2Deg={pfsA2}
                  F3={pfsRes.F3}
                  a3Deg={pfsA3}
                />
                <div className="grid grid-cols-2 gap-4">
                  <ResultCard
                    label="Norme F2"
                    value={Math.abs(pfsRes.F2).toFixed(2)}
                    unit={pfsRes.F2 >= 0 ? 'N (sens +)' : 'N (sens opposé)'}
                    highlight
                  />
                  <ResultCard
                    label="Norme F3"
                    value={Math.abs(pfsRes.F3).toFixed(2)}
                    unit={pfsRes.F3 >= 0 ? 'N (sens +)' : 'N (sens opposé)'}
                    highlight
                  />
                </div>
                <div className="p-3.5 bg-amber-50/60 border border-amber-200 rounded-lg text-xs font-mono text-slate-800 space-y-1">
                  <div className="font-sans font-semibold text-amber-950">
                    Rédaction P.F.S. par projection (copie de DS) :
                  </div>
                  <div>1) Système isolé soumis à 3 forces coplanaires non parallèles ⇒ concourantes en I.</div>
                  <div>
                    2) ΣFx = 0 ⇒ F₁·cos({pfsA1}°) + F₂·cos({pfsA2}°) + F₃·cos({pfsA3}°) = 0
                  </div>
                  <div>
                    3) ΣFy = 0 ⇒ F₁·sin({pfsA1}°) + F₂·sin({pfsA2}°) + F₃·sin({pfsA3}°) = 0
                  </div>
                  <div className="font-semibold text-slate-900">
                    ⇒ ||F₂|| = {Math.abs(pfsRes.F2).toFixed(2)} N · ||F₃|| = {Math.abs(pfsRes.F3).toFixed(2)} N
                  </div>
                </div>
              </>
            ) : (
              <div className="text-sm text-amber-800 font-medium">{pfsRes.error}</div>
            )}
          </div>
        </div>
      )}

      {/* #5 KINEMATIC BUILDER */}
      {tab === 'kinematics' && <KinematicBuilderModule />}

      {/* #6 & #7 SIN: VISUAL CAN/SHANNON & IPV4 */}
      {tab === 'sin_can_ip' && <SinAdvancedModule />}

      {/* #8 AC: MULTI-LAYER THERMAL WALL */}
      {tab === 'ac_therm_wall' && <ThermalMultiLayerModule />}

      {/* #9 EE: ENERGY CASCADE */}
      {tab === 'ee_cascade' && <EnergyCascadeModule />}

      {/* TP ÉNERGIE (TP08 à TP14 bis) */}
      {tab === 'tp_energie' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* TP09 PAC R410A */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-slate-900">
                  2. TP09 — PAC R410A (Pu, Φ₀, COP réel &amp; diagramme)
                </h3>
                <div className="flex gap-1 bg-slate-100 p-1 rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => setTpPacQvUnit('m3/min')}
                    className={`px-2 py-1 rounded cursor-pointer ${tpPacQvUnit === 'm3/min' ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'}`}
                  >
                    m³/min (×60)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTpPacQvUnit('m3/h')}
                    className={`px-2 py-1 rounded cursor-pointer ${tpPacQvUnit === 'm3/h' ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'}`}
                  >
                    m³/h
                  </button>
                </div>
              </div>
              <Tp09CycleR410aSvg />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <NumField label="Débit Qv" unit={tpPacQvUnit} value={tpPacQv} onChange={setTpPacQv} step={0.5} />
                <NumField label="Écart ΔT" unit="°C" value={tpPacDt} onChange={setTpPacDt} step={0.5} />
                <NumField label="Tension U" unit="V" value={tpPacU} onChange={setTpPacU} />
                <NumField label="Courant I" unit="A" value={tpPacI} onChange={setTpPacI} step={0.1} />
                <NumField label="cos φ" unit="-" value={tpPacCos} onChange={setTpPacCos} step={0.01} />
                <NumField label="Débit Qm" unit="kg/s" value={tpPacQm} onChange={setTpPacQm} step={0.005} />
                <NumField label="H1 (sortie évap)" unit="kJ/kg" value={tpPacH1} onChange={setTpPacH1} />
                <NumField label="H2 (sortie comp)" unit="kJ/kg" value={tpPacH2} onChange={setTpPacH2} />
                <NumField label="H3=H4 (sortie cond)" unit="kJ/kg" value={tpPacH3} onChange={setTpPacH3} />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <ResultCard label="Qv converti" value={tpPacRes.qv_m3h.toFixed(0)} unit="m³/h" />
                <ResultCard label="Pu air (0,34·Qv·ΔT)" value={tpPacRes.pu_W.toFixed(0)} unit="W" highlight />
                <ResultCard label="COP réel (Pu/Pa)" value={tpPacRes.copReel.toFixed(2)} unit={`Pa=${tpPacRes.pa_W.toFixed(0)} W`} highlight />
                <ResultCard label="COP diagramme" value={tpPacRes.copTheo.toFixed(2)} unit={`Φ₀=${tpPacRes.phi0_kW.toFixed(2)} kW`} highlight />
              </div>
            </div>

            {/* TP10 DIALux */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">
                3. TP10 — Éclairage (DIALux EN 12464) &amp; Algorigramme
              </h3>
              <Tp10AlgorigrammeSvg />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <NumField label="Éclairement E" unit="lux" value={tpDiaE} onChange={setTpDiaE} step={50} />
                <NumField label="Longueur a" unit="m" value={tpDiaA} onChange={setTpDiaA} step={0.5} />
                <NumField label="Largeur b" unit="m" value={tpDiaB} onChange={setTpDiaB} step={0.5} />
                <NumField label="Dépréciation d" unit="1,2..1,6" value={tpDiaD} onChange={setTpDiaD} step={0.1} />
                <NumField label="Rendement η (LOR)" unit="%" value={tpDiaLor} onChange={setTpDiaLor} />
                <NumField label="Flux lampes F" unit="lm" value={tpDiaF} onChange={setTpDiaF} step={100} />
                <NumField label="Utilance u" unit="-" value={tpDiaU} onChange={setTpDiaU} step={0.01} />
                <NumField label="Puiss. 1 lum." unit="W" value={tpDiaPw} onChange={setTpDiaPw} />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <ResultCard label="N exact" value={tpDiaRes.nExact.toFixed(2)} unit={`S = ${tpDiaRes.surface_m2.toFixed(1)} m²`} />
                <ResultCard label="N retenu (ceil)" value={String(tpDiaRes.nCeil)} unit="luminaires" highlight />
                <ResultCard label="Puissance tot. P_tot" value={tpDiaRes.pTot_W.toFixed(0)} unit="W" highlight />
              </div>
            </div>

            {/* TP11 Pompage & TP12 Volet */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">
                4. TP11 Pompage &amp; 5. TP12 Volet roulant
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                <NumField label="Pression P" unit="bar" value={tpPumpPbar} onChange={setTpPumpPbar} step={0.1} />
                <NumField label="Débit Q" unit="L/h" value={tpPumpQLh} onChange={setTpPumpQLh} step={100} />
                <NumField label="P élec abs." unit="W" value={tpPumpPelec} onChange={setTpPumpPelec} step={50} />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <ResultCard label="P_hyd = P·Q" value={tpPumpRes.pHyd_W.toFixed(1)} unit={`Q=${(tpPumpRes.q_m3s * 1000).toFixed(2)} L/s`} highlight />
                <ResultCard label="Rendement η" value={tpPumpRes.eta_pct.toFixed(1)} unit="%" highlight />
                <ResultCard label="Hauteur H" value={tpPumpRes.h_mCE.toFixed(1)} unit="mCE" />
              </div>

              <div className="border-t border-slate-200 pt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <NumField label="Course d" unit="cm" value={tpVolDcm} onChange={setTpVolDcm} />
                <NumField label="Temps t" unit="s" value={tpVolTs} onChange={setTpVolTs} />
                <NumField label="Rayon R" unit="mm" value={tpVolRmm} onChange={setTpVolRmm} />
                <NumField label="Vitesse ω" unit="rad/s" value={tpVolOmega} onChange={setTpVolOmega} step={0.1} />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <ResultCard label="V = d / t" value={tpVolRes.vDist_ms.toFixed(3)} unit={tpVolRes.okDist ? 'm/s (≥ 0,03 OK)' : 'm/s (< 0,03 !)'} highlight />
                <ResultCard label="V = R × ω" value={tpVolRes.vRot_ms.toFixed(3)} unit={tpVolRes.okRot ? 'm/s (≥ 0,03 OK)' : 'm/s (< 0,03 !)'} highlight />
              </div>
            </div>

            {/* TP13 Éolienne & MAS */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">
                6. TP13 — Éolienne &amp; Machine Asynchrone (MAS)
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                <NumField label="Vitesse n" unit="tr/min" value={tpMasN} onChange={setTpMasN} />
                <NumField label="Synchrone ns" unit="tr/min" value={tpMasNs} onChange={setTpMasNs} />
                <NumField label="Couple C" unit="N·m" value={tpMasC} onChange={setTpMasC} />
                <NumField label="Tension U" unit="V" value={tpMasU} onChange={setTpMasU} />
                <NumField label="Courant I" unit="A" value={tpMasI} onChange={setTpMasI} step={0.1} />
                <NumField label="cos φ" unit="-" value={tpMasCos} onChange={setTpMasCos} step={0.01} />
                <NumField label="Vent V" unit="km/h" value={tpWindVkmh} onChange={setTpWindVkmh} />
                <NumField label="Rayon pale r" unit="m" value={tpWindRm} onChange={setTpWindRm} step={0.1} />
                <NumField label="η_global éol." unit="-" value={tpWindEta} onChange={setTpWindEta} step={0.05} />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <ResultCard label="Glissement g" value={`${tpMasRes.g_pct.toFixed(2)}%`} unit={tpMasRes.mode} highlight />
                <ResultCard label="P / Q Tri" value={`${(tpMasRes.P_W / 1000).toFixed(2)} kW`} unit={`Q = ${(tpMasRes.Q_var / 1000).toFixed(2)} kvar`} />
                <ResultCard label="Rendement MAS" value={`${tpMasRes.etaMas_pct.toFixed(1)}%`} unit={`ω=${tpMasRes.omega.toFixed(1)} rd/s`} />
                <ResultCard label="P_vent (½ρSV³)" value={tpMasRes.P_vent_W.toFixed(0)} unit={`W (V=${tpMasRes.v_ms.toFixed(2)} m/s)`} />
                <ResultCard label="Limite Betz 16/27" value={tpMasRes.P_betz_W.toFixed(0)} unit="W max théo" highlight />
                <ResultCard label="P_élec estimée" value={tpMasRes.P_elec_W.toFixed(0)} unit="W" highlight />
              </div>
            </div>
          </div>

          {/* TP08 & TP14 / TP14 bis Schemas + Calc */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="text-base font-semibold text-slate-900">
                1. TP08 — Câblage 2 sens, bornes normalisées &amp; double verrouillage
              </h3>
              <Tp08MotorWiringSvg />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">
                7. TP14 &amp; TP14 bis — Réponse indicielle PID &amp; Pneumatique (P = F/S)
              </h3>
              <Tp14PidResponseSvg />
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                <NumField label="Pic A1" unit="val" value={tpPidPic} onChange={setTpPidPic} />
                <NumField label="Val. finale" unit="val" value={tpPidFin} onChange={setTpPidFin} />
                <NumField label="Consigne" unit="val" value={tpPidCons} onChange={setTpPidCons} />
                <NumField label="Force vérin F" unit="N" value={tpPneuF} onChange={setTpPneuF} />
                <NumField label="Alésage Ø" unit="mm" value={tpPneuDmm} onChange={setTpPneuDmm} />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <ResultCard label="Dépassement A1" value={`${tpPidRes.a1_pct.toFixed(1)}%`} unit="Stabilité" highlight />
                <ResultCard label="Erreur statique εs" value={tpPidRes.eps_s.toFixed(2)} unit="Précision" />
                <ResultCard label="Pression P = F/S" value={tpPidRes.p_bar.toFixed(2)} unit={`bar (${(tpPidRes.p_Pa / 1000).toFixed(0)} kPa)`} highlight />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* #10 ACV COMPARATOR */}
      {tab === 'acv_compare' && <AcvComparatorModule />}

      {/* MCC */}
      {tab === 'mcc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Modèle Moteur CC &amp; Roue</h2>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Régime N" unit="tr/min" value={mccN} onChange={setMccN} />
              <NumField label="Couple C" unit="N·m" value={mccC} onChange={setMccC} step={0.01} />
              <NumField label="Résistance R" unit="Ω" value={mccR} onChange={setMccR} step={0.1} />
              <NumField label="Constante K" unit="mNm/A" value={mccK} onChange={setMccK} step={0.1} />
              <NumField label="Réduction k" unit="-" value={mccRed} onChange={setMccRed} step={0.01} />
              <NumField label="Diamètre roue" unit="mm" value={mccD} onChange={setMccD} />
            </div>
          </div>
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Grandeurs calculées</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <ResultCard label="Vitesse ω" value={mccRes.omega_rads.toFixed(2)} unit="rad/s" />
              <ResultCard label="Courant i" value={mccRes.current_A.toFixed(2)} unit="A" highlight />
              <ResultCard label="F.é.m E" value={mccRes.fem_V.toFixed(2)} unit="V" />
              <ResultCard label="Tension U" value={mccRes.tension_V.toFixed(2)} unit="V" highlight />
              <ResultCard label="Puissance abs. Pa" value={mccRes.Pa_W.toFixed(1)} unit="W" />
              <ResultCard label="Puissance utile Pu" value={mccRes.Pu_W.toFixed(1)} unit="W" />
              <ResultCard label="Rendement η" value={mccRes.eta_pct.toFixed(1)} unit="%" />
              <ResultCard label="Vitesse linéaire" value={mccRes.vitesseLin_kmh.toFixed(2)} unit="km/h" />
            </div>
          </div>
        </div>
      )}

      {/* FROTTEMENT */}
      {tab === 'frottement' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Plan incliné &amp; Adhérence</h2>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Masse m" unit="kg" value={frotM} onChange={setFrotM} />
              <NumField label="Inclinaison θ" unit="°" value={frotTheta} onChange={setFrotTheta} />
              <NumField label="Facteur μ (ou f)" unit="-" value={frotMu} onChange={setFrotMu} step={0.01} />
            </div>
          </div>
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Diagnostic adhérence / glissement</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <ResultCard label="Angle limite φ0" value={frotRes.phi0_deg.toFixed(2)} unit="°" highlight />
              <ResultCard label="Normale N" value={frotRes.normal_N.toFixed(1)} unit="N" />
              <ResultCard label="Tangentielle req. T" value={frotRes.tangentialReq_N.toFixed(1)} unit="N" />
              <ResultCard label="Limite T_max = μN" value={frotRes.tangentialMax_N.toFixed(1)} unit="N" />
              <ResultCard
                label="État du contact"
                value={frotRes.adheres ? 'ADHÉRENCE' : 'GLISSEMENT'}
                unit={frotRes.adheres ? 'θ ≤ φ0' : 'θ > φ0'}
                highlight
              />
            </div>
          </div>
        </div>
      )}

      {/* ONDES FM */}
      {tab === 'fm' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Modulation de Fréquence (FM)</h2>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Fréq. max f1" unit="Hz" value={fmF1} onChange={setFmF1} />
              <NumField label="Fréq. min f2" unit="Hz" value={fmF2} onChange={setFmF2} />
              <NumField label="Modulant fm" unit="Hz" value={fmFm} onChange={setFmFm} />
            </div>
          </div>
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Paramètres du signal</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <ResultCard label="Porteuse fp" value={fmRes.fp_Hz.toFixed(1)} unit="Hz" highlight />
              <ResultCard label="Excursion Δf" value={fmRes.deltaF_Hz.toFixed(1)} unit="Hz" highlight />
              <ResultCard label="Indice m = Δf/fm" value={fmRes.indexM.toFixed(2)} unit="-" />
              <ResultCard label="Pulsation ωp" value={fmRes.omegaP_rads.toFixed(0)} unit="rad/s" />
              <ResultCard label="Longueur λ1" value={(fmRes.lambda1_m / 1000).toFixed(2)} unit="km" />
              <ResultCard label="Longueur λ2" value={(fmRes.lambda2_m / 1000).toFixed(2)} unit="km" />
            </div>
          </div>
        </div>
      )}

      {/* CALCULS 1ÈRE / TLE SPÉCIALITÉS */}
      {tab === 'spe_1ere_tle' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Informatique: CAN & Shannon */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Informatique (SIN) : CAN &amp; Théorème de Shannon
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Tension pleine éch." unit="V" value={canUmax} onChange={setCanUmax} step={0.1} />
              <NumField label="Résolution n" unit="bits" value={canBits} onChange={setCanBits} />
              <NumField label="Tension mesurée" unit="V" value={canUmeas} onChange={setCanUmeas} step={0.1} />
              <NumField label="Fréq. signal fmax" unit="Hz" value={canFmax} onChange={setCanFmax} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Quantum q" value={canRes.quantum_mV.toFixed(2)} unit={`mV (${canRes.levels} niv.)`} highlight />
              <ResultCard label="Code binaire N" value={String(canRes.digitalCode)} unit={`±${canRes.maxError_mV.toFixed(2)} mV`} />
              <ResultCard label="Shannon fe min" value={canRes.feMinShannon_Hz.toFixed(0)} unit="Hz (fe ≥ 2·fmax)" highlight />
            </div>
          </div>

          {/* Architecture: Thermique paroi */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Architecture (AC) : Thermique Paroi (Rth, U &amp; Flux Φ)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Épaisseur isolant e" unit="cm" value={thThickCm} onChange={setThThickCm} />
              <NumField label="Conductivité λ" unit="W/m·K" value={thLambda} onChange={setThLambda} step={0.005} />
              <NumField label="Surface S" unit="m²" value={thSurf} onChange={setThSurf} />
              <NumField label="Écart ΔT" unit="K ou °C" value={thDeltaT} onChange={setThDeltaT} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <ResultCard label="Rth isolant" value={thRes.Rth_layer.toFixed(2)} unit="m²·K/W" />
              <ResultCard label="Coeff. U" value={thRes.U_Wm2K.toFixed(3)} unit="W/m²·K" highlight />
              <ResultCard label="Flux Φ" value={thRes.flux_W.toFixed(1)} unit="Watts" highlight />
            </div>
          </div>

          {/* Énergie: Batterie & Autonomie */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Énergie (EE) : Batterie, DoD &amp; Autonomie
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Tension U" unit="V" value={batV} onChange={setBatV} />
              <NumField label="Capacité Q" unit="Ah" value={batAh} onChange={setBatAh} />
              <NumField label="DoD max" unit="%" value={batDod} onChange={setBatDod} />
              <NumField label="Puissance charge" unit="W" value={batLoadW} onChange={setBatLoadW} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <ResultCard label="Énergie nom." value={(batRes.eNom_Wh / 1000).toFixed(2)} unit="kWh" />
              <ResultCard label="Énergie utile" value={(batRes.eUsable_Wh / 1000).toFixed(2)} unit="kWh" highlight />
              <ResultCard label="Autonomie t" value={batRes.autonomy_h.toFixed(2)} unit={`h (I=${batRes.current_A.toFixed(1)}A)`} highlight />
            </div>
          </div>

          {/* Énergie: Thermodynamique Q = m*c*dT */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Énergie / Tronc Commun : Chaleur sensible Q = m·c·ΔT
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <NumField label="Masse m" unit="kg" value={qMass} onChange={setQMass} />
              <NumField label="Capacité c (eau=4185)" unit="J/kg·K" value={qC} onChange={setQC} />
              <NumField label="Écart ΔT" unit="K ou °C" value={qDt} onChange={setQDt} />
              <NumField label="Durée chauffe Δt" unit="s" value={qTimeS} onChange={setQTimeS} />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <ResultCard label="Énergie Q" value={qRes.Q_kJ.toFixed(0)} unit="kJ" />
              <ResultCard label="Énergie Q" value={(qRes.Q_Wh / 1000).toFixed(2)} unit="kWh" highlight />
              <ResultCard label="Puissance P" value={(qRes.power_W / 1000).toFixed(2)} unit="kW" highlight />
            </div>
          </div>
        </div>
      )}

      {/* CONVERTISSEUR */}
      {tab === 'convert' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <NumField label="Vitesse" unit="km/h" value={convKmh} onChange={setConvKmh} />
            <div className="text-xs font-mono text-slate-700 tabular-nums">
              = {(convKmh / 3.6).toFixed(3)} m/s
            </div>
          </div>
          <div className="space-y-2">
            <NumField label="Rotation N" unit="tr/min" value={convRpm} onChange={setConvRpm} />
            <div className="text-xs font-mono text-slate-700 tabular-nums">
              = {((2 * Math.PI * convRpm) / 60).toFixed(2)} rad/s
            </div>
          </div>
          <div className="space-y-2">
            <NumField label="Contrainte / Module" unit="GPa" value={convGPa} onChange={setConvGPa} />
            <div className="text-xs font-mono text-slate-700 tabular-nums">
              = {(convGPa * 1000).toLocaleString('fr-FR')} MPa (N/mm²)
            </div>
          </div>
          <div className="space-y-2">
            <NumField label="Pente" unit="%" value={convPct} onChange={setConvPct} />
            <div className="text-xs font-mono text-slate-700 tabular-nums">
              = {((Math.atan(convPct / 100) * 180) / Math.PI).toFixed(2)}°
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface NumFieldProps {
  label: string;
  unit: string;
  value: number;
  onChange: (val: number) => void;
  step?: number;
}

const NumField: React.FC<NumFieldProps> = ({ label, unit, value, onChange, step = 1 }) => (
  <label className="block space-y-1">
    <span className="flex items-center justify-between text-xs text-slate-600">
      <span className="truncate">{label}</span>
      <span className="font-mono text-[11px] text-slate-400">{unit}</span>
    </span>
    <input
      type="number"
      step={step}
      value={Number.isFinite(value) ? value : 0}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      className="w-full px-2.5 py-1.5 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500"
    />
  </label>
);

interface ResultCardProps {
  label: string;
  value: string;
  unit: string;
  highlight?: boolean;
}

const ResultCard: React.FC<ResultCardProps> = ({ label, value, unit, highlight }) => (
  <div
    className={`p-3.5 rounded-lg border ${
      highlight ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'
    }`}
  >
    <div className="text-xs text-slate-600 truncate">{label}</div>
    <div className="text-lg font-mono font-semibold text-slate-900 tabular-nums mt-0.5">
      {value}
    </div>
    <div className="text-[11px] font-mono text-slate-500 mt-0.5">{unit}</div>
  </div>
);
