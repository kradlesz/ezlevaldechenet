import React from 'react';
import {
  BAME_STEPS,
  LIAISONS_DATA,
  YOUNG_MODULI,
  ACV_IMPACTS,
  DEFINITIONS_DATA,
  MACPHERSON_JOINTS,
} from '../data/fichesData';
import {
  solveRdmFlexion,
  solveMcc,
  solvePfs3Forces,
  solveFrictionIncline,
  solveFmWave,
  solveFCityClimb,
  solveBameBeamUnknowns,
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
  STI2D_EQUATIONS,
  UNIT_OPTIONS_BY_KIND,
  type BameBeamUnknown,
  type CylinderUnknown,
  type CraneUnknown,
} from '../utils/solvers';
import { LiaisonDiagramSvg, DofMatrixVisual } from './EngineeringDiagrams';
import { TorseurMatrix, Frac } from './MathFormula';
import { toBin8, toHex2, type CalcField, type SubModuleId } from './numworksSimTypes';

interface RenderSpecsProps {
  module: SubModuleId;
  tabIndex: number;
  scrollIndex: number;
  renderEditableList: (fields: CalcField[], maxVisible?: number) => React.ReactNode;
  num: (fields: CalcField[], key: string) => number;
  bameFields: CalcField[];
  pfsFields: CalcField[];
  verinFields: CalcField[];
  potFields: CalcField[];
  rdmFields: CalcField[];
  frotFields: CalcField[];
  fmFields: CalcField[];
  canFields: CalcField[];
  ipFields: CalcField[];
  binFields: CalcField[];
  thermFields: CalcField[];
  mccFields: CalcField[];
  battFields: CalcField[];
  qFields: CalcField[];
  fcityFields: CalcField[];
  convFields: CalcField[];
  tpEeFields: CalcField[];
  eqIndex: number;
  eqUnkIdx: number;
  eqFieldVals: Record<string, string>;
  eqUnitIdx: Record<string, number>;
  onSelectEqFromCatalog: (idx: number) => void;
  onJumpToEquation: (eqId: string) => void;
  onCycleEqUnk: () => void;
  onCycleEqUnit: (varId: string) => void;
  onEditEqField: (rowIdx: number, varId: string) => void;
}

export const renderSpecsLcd = ({
  module,
  tabIndex,
  scrollIndex,
  renderEditableList,
  num,
  bameFields,
  pfsFields,
  verinFields,
  potFields,
  rdmFields,
  frotFields,
  fmFields,
  canFields,
  ipFields,
  binFields,
  thermFields,
  mccFields,
  battFields,
  qFields,
  fcityFields,
  convFields,
  tpEeFields,
  eqIndex,
  eqUnkIdx,
  eqFieldVals,
  eqUnitIdx,
  onSelectEqFromCatalog,
  onJumpToEquation,
  onCycleEqUnk,
  onCycleEqUnit,
  onEditEqField,
}: RenderSpecsProps): React.ReactNode | null => {
  // ===== ITEC: BAME & PFS =====
  if (module === 'bame_pfs') {
    if (tabIndex === 0) {
      return (
        <div className="h-full flex flex-col justify-between">
          <div className="space-y-1">
            {BAME_STEPS.map((s, idx) => (
              <div
                key={s.step}
                className={`px-1.5 py-1 rounded-[2px] ${
                  scrollIndex % 5 === idx ? 'bg-[#FFB734]/20 border border-[#FFB734]' : 'bg-slate-50'
                }`}
              >
                <div className="font-semibold text-slate-900 truncate">
                  {s.step}. {s.title}
                </div>
                {scrollIndex % 5 === idx && (
                  <div className="text-[8.5px] text-slate-700 mt-0.5 leading-tight">{s.detail}</div>
                )}
              </div>
            ))}
          </div>
          <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
            ↑↓ Étapes · → Ex.BAME (Photo 7) / Calc.AB
          </div>
        </div>
      );
    }
    if (tabIndex === 1) {
      const ex = scrollIndex % 2;
      return (
        <div className="h-full flex flex-col justify-between text-[8.5px]">
          {ex === 0 ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between font-semibold text-teal-900">
                <span>Pont 2 sur appuis 0(A) &amp; 1(B)</span>
                <span className="text-amber-800">1/2</span>
              </div>
              <svg viewBox="0 0 300 66" className="w-full h-[64px] bg-slate-50 border border-slate-200">
                <rect x="20" y="29" width="256" height="14" fill="none" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
                <rect x="24" y="32" width="248" height="8" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.5" />
                <text x="278" y="39" fontSize="9" fontWeight="700" fill="#0F766E">2</text>
                <polygon points="44,40 36,51 52,51" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="1.2" />
                <line x1="34" y1="53" x2="54" y2="53" stroke="#6D28D9" strokeWidth="1.1" />
                <text x="26" y="51" fontSize="8" fontWeight="700" fill="#6D28D9">0</text>
                <polygon points="252,40 244,51 260,51" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="1.2" />
                <line x1="242" y1="53" x2="262" y2="53" stroke="#6D28D9" strokeWidth="1.1" />
                <text x="264" y="51" fontSize="8" fontWeight="700" fill="#6D28D9">1</text>
                <line x1="44" y1="32" x2="44" y2="10" stroke="#1D4ED8" strokeWidth="2.2" />
                <polygon points="44,4 39,13 49,13" fill="#1D4ED8" />
                <text x="51" y="14" fontSize="8" fontWeight="700" fill="#1D4ED8">A(0→2)=10500N</text>
                <line x1="252" y1="32" x2="252" y2="12" stroke="#DC2626" strokeWidth="2.2" />
                <polygon points="252,6 247,14 257,14" fill="#DC2626" />
                <text x="244" y="14" textAnchor="end" fontSize="8" fontWeight="700" fill="#DC2626">B(1→2)=4500N</text>
                <line x1="106" y1="40" x2="106" y2="57" stroke="#0F172A" strokeWidth="2.2" />
                <polygon points="106,63 101,55 111,55" fill="#0F172A" />
                <text x="114" y="57" fontSize="8" fontWeight="700" fill="#0F172A">G(Terre→2)=15000N</text>
              </svg>
              <div className="border border-slate-300 bg-white">
                <div className="grid grid-cols-4 bg-slate-100 font-semibold px-1 py-0.5">
                  <span>Force</span><span>Pt</span><span>Sens</span><span>Norme</span>
                </div>
                <div className="grid grid-cols-4 px-1 py-0.5 border-t border-slate-200">
                  <span>G(Terre→2)</span><span>G</span><span>Bas ↓</span><span>15000 N</span>
                </div>
                <div className="grid grid-cols-4 px-1 py-0.5 border-t border-slate-200 text-blue-700">
                  <span>A(0→2)</span><span>A</span><span>Haut ↑</span><span>10500 N</span>
                </div>
                <div className="grid grid-cols-4 px-1 py-0.5 border-t border-slate-200 text-rose-700">
                  <span>B(1→2)</span><span>B</span><span>Haut ↑</span><span>4500 N</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="flex items-center justify-between font-semibold text-slate-900">
                <span>Ex 2 : 3 Forces concourantes en I</span>
                <span className="text-amber-800">2/2</span>
              </div>
              <svg viewBox="0 0 300 66" className="w-full h-[64px] bg-slate-50 border border-slate-200">
                <rect x="64" y="38" width="142" height="15" rx="2" fill="none" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
                <polygon points="74,48 140,20 194,48" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.3" strokeDasharray="2 2" />
                <circle cx="140" cy="20" r="2.8" fill="#D97706" />
                <text x="145" y="18" fontSize="8" fontWeight="700" fill="#B45309">I</text>
                <line x1="140" y1="20" x2="140" y2="54" stroke="#0F172A" strokeWidth="2" />
                <polygon points="140,60 136,52 144,52" fill="#0F172A" />
                <text x="147" y="59" fontSize="7.5" fontWeight="700" fill="#0F172A">P=500N</text>
                <line x1="74" y1="48" x2="108" y2="34" stroke="#1D4ED8" strokeWidth="2" />
                <text x="12" y="24" fontSize="7.5" fontWeight="700" fill="#1D4ED8">FA=433N</text>
                <line x1="194" y1="48" x2="170" y2="35" stroke="#DC2626" strokeWidth="2" />
                <text x="202" y="24" fontSize="7.5" fontWeight="700" fill="#DC2626">FB=250N</text>
                <polygon points="248,54 248,26 286,44" fill="none" stroke="#0F172A" strokeWidth="1.2" />
                <text x="268" y="20" textAnchor="middle" fontSize="7" fontWeight="700" fill="#0F766E">Δ fermé</text>
              </svg>
              <div className="p-1 bg-[#FFB734]/20">PFS : 2F → droite AB · 3F → concourantes en I + Δ fermé</div>
            </div>
          )}
          <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
            ↑↓ Pont (1/2) · 3 Forces (2/2)
          </div>
        </div>
      );
    }
    if (tabIndex === 2) {
      const mIdx = Math.round(num(bameFields, 'mode')) % 4;
      const unkMap: BameBeamUnknown[] = ['AB', 'P', 'a', 'L'];
      const res = solveBameBeamUnknowns({
        unknown: unkMap[(mIdx + 4) % 4],
        P: num(bameFields, 'P'),
        RA: num(bameFields, 'A'),
        L: num(bameFields, 'L'),
        a: num(bameFields, 'a'),
        RB: 0,
      });
      return (
        <div className="h-full flex flex-col justify-between">
          <div className="space-y-0.5">{renderEditableList(bameFields, 5)}</div>
          <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
            {res.valid ? (
              <>
                <div className="flex justify-between text-[#FFB734]">
                  <span>A={res.RA.toFixed(1)}N · B={res.RB.toFixed(1)}N</span>
                  <span>P={res.P.toFixed(0)}N ({res.mass_kg.toFixed(1)}kg)</span>
                </div>
                <div className="flex justify-between">
                  <span>a={res.a.toFixed(2)}m · b={res.b.toFixed(2)}m</span>
                  <span>L={res.L.toFixed(2)}m</span>
                </div>
              </>
            ) : (
              <span className="text-amber-300">{res.error}</span>
            )}
          </div>
        </div>
      );
    }
    const res = solvePfs3Forces(num(pfsFields, 'F1'), num(pfsFields, 'a1'), num(pfsFields, 'a2'), num(pfsFields, 'a3'));
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(pfsFields, 4)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9.5px] tabular-nums">
          {res.valid ? (
            <div className="flex justify-between">
              <span>‖F2‖ = {Math.abs(res.F2).toFixed(1)} N</span>
              <span>‖F3‖ = {Math.abs(res.F3).toFixed(1)} N</span>
            </div>
          ) : (
            <span className="text-amber-300">Directions F2/F3 parallèles</span>
          )}
        </div>
      </div>
    );
  }

  // ===== ITEC: POTENCE + VERIN =====
  if (module === 'verin_potence') {
    if (tabIndex === 0) {
      return (
        <div className="h-full flex flex-col justify-between text-[8.5px]">
          {scrollIndex % 2 === 0 ? (
            <div className="space-y-1">
              <div className="font-semibold text-teal-900">Potence ABC + Vérin : BAME 3 Forces (1/2)</div>
              <svg viewBox="0 0 300 70" className="w-full h-[68px] bg-slate-50 border border-slate-200">
                <rect x="18" y="5" width="9" height="60" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="1.3" />
                <text x="7" y="14" fontSize="7.5" fontWeight="700" fill="#6D28D9">0</text>
                <rect x="25" y="26" width="184" height="14" rx="2" fill="none" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
                <rect x="27" y="29" width="176" height="6" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.4" />
                <text x="195" y="26" fontSize="7.5" fontWeight="700" fill="#0F766E">2</text>
                <line x1="27" y1="8" x2="115" y2="29" stroke="#DC2626" strokeWidth="2.4" />
                <circle cx="115" cy="29" r="2.2" fill="#DC2626" />
                <text x="78" y="13" fontSize="7.5" fontWeight="700" fill="#DC2626">Fv=4000N</text>
                <line x1="115" y1="29" x2="203" y2="50" stroke="#DC2626" strokeWidth="1" strokeDasharray="2 2" />
                <line x1="203" y1="20" x2="203" y2="62" stroke="#0F172A" strokeWidth="1" strokeDasharray="2 2" />
                <line x1="203" y1="35" x2="203" y2="55" stroke="#0F172A" strokeWidth="2.2" />
                <polygon points="203,60 200,53 206,53" fill="#0F172A" />
                <text x="208" y="45" fontSize="7.5" fontWeight="700" fill="#0F172A">P=1kN</text>
                <circle cx="203" cy="50" r="2.6" fill="#D97706" />
                <text x="208" y="56" fontSize="7.5" fontWeight="700" fill="#B45309">I</text>
                <line x1="27" y1="32" x2="203" y2="50" stroke="#1D4ED8" strokeWidth="1" strokeDasharray="2 2" />
                <line x1="27" y1="32" x2="68" y2="36" stroke="#1D4ED8" strokeWidth="2" />
                <text x="34" y="49" fontSize="7.5" fontWeight="700" fill="#1D4ED8">A(AI) 3606N</text>
                <polygon points="282,58 282,36 250,18" fill="none" stroke="#0F172A" strokeWidth="1.2" />
                <line x1="282" y1="36" x2="282" y2="58" stroke="#0F172A" strokeWidth="1.8" />
                <line x1="282" y1="58" x2="250" y2="18" stroke="#DC2626" strokeWidth="1.8" />
                <line x1="250" y1="18" x2="282" y2="36" stroke="#1D4ED8" strokeWidth="1.8" />
                <text x="266" y="13" textAnchor="middle" fontSize="7" fontWeight="700" fill="#0F766E">P+Fv+A=0</text>
              </svg>
              <div className="border border-slate-300 bg-white">
                <div className="grid grid-cols-4 bg-slate-100 font-semibold px-1 py-0.5">
                  <span>Force</span><span>Pt</span><span>Dir.</span><span>Norme</span>
                </div>
                <div className="grid grid-cols-4 px-1 py-0.5 border-t border-slate-200">
                  <span>P(Terre→2)</span><span>C</span><span>Bas ↓</span><span>1000 N</span>
                </div>
                <div className="grid grid-cols-4 px-1 py-0.5 border-t border-slate-200 text-rose-700">
                  <span>Fv(Vérin→2)</span><span>B</span><span>Axe (DB)</span><span>4000 N</span>
                </div>
                <div className="grid grid-cols-4 px-1 py-0.5 border-t border-slate-200 text-blue-700">
                  <span>A(Mât→2)</span><span>A</span><span>Droite (AI)</span><span>3606 N</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="font-semibold text-teal-900">Vérin (2) : Poussée F⁺ &amp; Rentrée F⁻ (2/2)</div>
              <svg viewBox="0 0 300 66" className="w-full h-[64px] bg-slate-50 border border-slate-200">
                <rect x="24" y="12" width="144" height="40" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
                <rect x="26" y="14" width="54" height="36" fill="#FEF3C7" />
                <rect x="80" y="14" width="14" height="36" fill="#FECACA" stroke="#DC2626" strokeWidth="1.5" />
                <rect x="94" y="26" width="130" height="12" fill="#FECACA" stroke="#DC2626" strokeWidth="1.5" />
                <line x1="114" y1="32" x2="196" y2="32" stroke="#0F766E" strokeWidth="2.2" />
                <text x="152" y="22" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0F766E">F = p · S →</text>
              </svg>
              <div className="p-1 bg-slate-50">F⁺ = p(MPa)·πD²/4 · F⁻ = p(MPa)·π(D²−d²)/4</div>
              <div className="p-1 bg-amber-50 border border-amber-300 text-[8px] text-amber-950 font-semibold">
                Unités : F(N) · p(MPa = 0,1×bar) · D,d(mm)
              </div>
            </div>
          )}
          <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
            ↑↓ Potence (1/2) / Vérin (2/2) · → Calc.Vér
          </div>
        </div>
      );
    }
    if (tabIndex === 1) {
      const mIdx = Math.round(num(verinFields, 'mode')) % 4;
      const unkMap: CylinderUnknown[] = ['F', 'p_bar', 'D_mm', 'd_mm'];
      const res = solveCylinderUnknown(
        unkMap[(mIdx + 4) % 4],
        num(verinFields, 'p'),
        num(verinFields, 'D'),
        num(verinFields, 'd'),
        num(verinFields, 'F')
      );
      return (
        <div className="h-full flex flex-col justify-between">
          <div className="space-y-0.5">{renderEditableList(verinFields, 5)}</div>
          <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
            {res.valid ? (
              <>
                <div className="flex justify-between text-[#FFB734]">
                  <span>F⁺={res.Fpush_N.toFixed(0)}N · F⁻={res.Fpull_N.toFixed(0)}N</span>
                  <span>p={res.p_bar.toFixed(1)}bar</span>
                </div>
                <div>D={res.D_mm.toFixed(1)}mm · d={res.d_mm.toFixed(1)}mm</div>
              </>
            ) : (
              <span className="text-amber-300">{res.error}</span>
            )}
          </div>
        </div>
      );
    }
    const leverH = Math.abs(num(potFields, 'dab') * Math.sin((num(potFields, 'alpha') * Math.PI) / 180));
    const unk: CraneUnknown = Math.round(num(potFields, 'mode')) % 2 === 0 ? 'Fverin' : 'Pmax';
    const res = solveCraneArmBame(unk, num(potFields, 'L'), num(potFields, 'dab'), num(potFields, 'alpha'), num(potFields, 'P'), num(potFields, 'P'));
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(potFields, 5)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          {res.valid ? (
            <>
              <div className="flex justify-between text-[#FFB734]">
                <span>Fv={res.Fverin_N.toFixed(0)}N (h={leverH.toFixed(2)}m)</span>
                <span>P={res.P_N.toFixed(0)}N ({res.mass_kg.toFixed(1)}kg)</span>
              </div>
              <div>Ax={res.Ax_N.toFixed(0)}N · Ay={res.Ay_N.toFixed(0)}N · ‖A‖={res.A_norm_N.toFixed(0)}N</div>
            </>
          ) : (
            <span className="text-amber-300">{res.error}</span>
          )}
        </div>
      </div>
    );
  }

  // ===== ITEC: 11 LIAISONS F6 & MACPHERSON =====
  if (module === 'liaisons') {
    if (tabIndex === 3) {
      const j = MACPHERSON_JOINTS[Math.min(scrollIndex % MACPHERSON_JOINTS.length, MACPHERSON_JOINTS.length - 1)];
      return (
        <div className="h-full flex flex-col justify-between text-[8.5px]">
          <div className="space-y-1">
            <div className="flex items-center justify-between bg-[#FFB734]/20 px-1.5 py-0.5">
              <span className="font-semibold text-slate-950">Pt {j.point} : {j.liaisonName} ({j.ddl} DDL)</span>
              <span className="text-[8px] text-slate-700">{j.axisOrNormal}</span>
            </div>
            <div className="text-[8px] text-blue-800 font-semibold px-1 truncate">{j.solids}</div>
            <div className="grid grid-cols-[1fr_auto] gap-1.5 items-center bg-slate-50 p-1 border border-slate-200">
              <div className="space-y-0.5 leading-tight text-slate-700">
                <div className="font-semibold text-slate-900">Indice visuel :</div>
                <div>{j.visualCue}</div>
              </div>
              <div className="bg-white border border-slate-200 p-1 scale-90 origin-right">
                <TorseurMatrix r={j.r} m={j.m} point={j.point} compact />
              </div>
            </div>
          </div>
          <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">↑↓ Pt A..G (MacPherson)</div>
        </div>
      );
    }
    const item = LIAISONS_DATA[scrollIndex % LIAISONS_DATA.length];
    return (
      <div className="h-full flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between bg-[#FFB734]/20 px-1.5 py-0.5 mb-1">
            <span className="font-semibold text-slate-950 truncate">{(scrollIndex % 11) + 1}/11 · {item.name}</span>
            <span className="text-[9px] text-slate-700 shrink-0">{item.ddl} DDL</span>
          </div>
          <div className="text-[8.5px] text-slate-600 mb-1 truncate">Repère : {item.axis}</div>
          {tabIndex === 0 && (
            <div className="grid grid-cols-[110px_1fr] gap-1.5 items-center bg-slate-50 p-1 border border-slate-200">
              <div className="bg-white border border-slate-200 rounded p-0.5">
                <LiaisonDiagramSvg id={item.id} mode="2d" />
              </div>
              <div className="scale-[0.84] origin-left w-[118%]">
                <DofMatrixVisual translations={item.translations} rotations={item.rotations} r={item.torseur3D.R} m={item.torseur3D.M} />
              </div>
            </div>
          )}
          {tabIndex === 1 && (
            <div className="grid grid-cols-2 gap-2 items-center bg-slate-50 p-1.5 border border-slate-200">
              <div className="bg-white border border-slate-200 rounded p-0.5">
                <LiaisonDiagramSvg id={item.id} mode="3d" />
              </div>
              <div className="flex justify-center">
                <TorseurMatrix r={item.torseur3D.R} m={item.torseur3D.M} />
              </div>
            </div>
          )}
          {tabIndex === 2 && (
            <div className="bg-slate-50 p-1.5 border border-slate-200 space-y-1">
              <div className="font-semibold">Simplification plan 2D (x,y) :</div>
              <div className="text-[9.5px] text-blue-800 font-semibold">{item.torseur2DPlanXY}</div>
              <div className="text-[8.5px] text-slate-600">Inconnues statiques : {6 - item.ddl} en 3D</div>
            </div>
          )}
        </div>
        <div className="text-[9px] text-slate-500 border-t border-slate-200 pt-0.5">↑↓ Changer liaison · → MacPherson</div>
      </div>
    );
  }

  // ===== ITEC: RDM =====
  if (module === 'rdm') {
    if (tabIndex === 0) {
      return (
        <div className="h-full flex flex-col justify-between text-[9px]">
          {scrollIndex % 2 === 0 ? (
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => onJumpToEquation('rdm_traction')}
                className="w-full px-1.5 py-0.5 bg-slate-50 hover:bg-[#FFB734]/20 flex items-center justify-between cursor-pointer text-left"
              >
                <span>Traction : σ = <Frac num="N" den="S" /> ≤ <Frac num="Rₑ" den="s" /></span>
                <span className="text-[8px] text-indigo-700 font-semibold">Solveur →</span>
              </button>
              <button
                type="button"
                onClick={() => onJumpToEquation('rdm_hooke')}
                className="w-full px-1.5 py-0.5 bg-slate-50 hover:bg-[#FFB734]/20 flex items-center justify-between cursor-pointer text-left"
              >
                <span>Hooke : σ = E · ε · ε = <Frac num="Δl" den="l₀" /></span>
                <span className="text-[8px] text-indigo-700 font-semibold">Solveur →</span>
              </button>
              <div className="px-1.5 py-0.5 bg-slate-50">Flexion : σ = − <Frac num="Mfz" den="IGz" /> · y</div>
              <div className="px-1.5 py-0.5 bg-slate-50 flex justify-between">
                <span>Rect : <Frac num="b·h³" den="12" /></span>
                <span>Rond : <Frac num="π·d⁴" den="64" /></span>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="p-1 bg-slate-50 border border-slate-200">
                <div className="font-semibold text-[8.5px]">Cas 1 (répartie q) : RA=qL/2 · M₀=qL²/8 · f=5qL⁴/384EI</div>
              </div>
              <div className="p-1 bg-slate-50 border border-slate-200">
                <div className="font-semibold text-[8.5px]">Cas 2 (P en a) : RA=Pb/L · M₀=Pab/L · fa=−Pa²b²/3EIL</div>
              </div>
            </div>
          )}
          <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
            Cliquez ou OK sur formule → Solveur Traction
          </div>
        </div>
      );
    }
    if (tabIndex === 1) {
      const sel = scrollIndex % YOUNG_MODULI.length;
      const start = Math.max(0, sel - 5);
      return (
        <div className="h-full flex flex-col justify-between">
          <div className="space-y-0.5">
            {YOUNG_MODULI.slice(start, start + 6).map((m) => (
              <div
                key={m.material}
                className={`flex justify-between px-1.5 py-[2.5px] ${
                  YOUNG_MODULI[sel]?.material === m.material ? 'bg-[#FFB734]/25 font-semibold' : 'bg-slate-50'
                }`}
              >
                <span className="truncate">{m.material}</span>
                <span className="tabular-nums shrink-0">{m.eGPa} GPa</span>
              </div>
            ))}
          </div>
          <div className="text-[9px] text-slate-500 border-t border-slate-200 pt-0.5">1 GPa = 1000 MPa · ↑↓ Défiler</div>
        </div>
      );
    }
    const flex = solveRdmFlexion({
      L: num(rdmFields, 'L'), a: num(rdmFields, 'a'), P: num(rdmFields, 'P'), q: 0,
      bSec: num(rdmFields, 'b'), hSec: num(rdmFields, 'h'), E_GPa: num(rdmFields, 'E'),
      y_mm: num(rdmFields, 'h') / 2, mode: 'concentree',
    });
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(rdmFields, 5)}</div>
        <div className="p-1 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="flex justify-between">
            <span>RA={flex.RA.toFixed(0)}N · M0={flex.Mmax.toFixed(1)}Nm</span>
            <span>fa={flex.flechePoint_mm.toFixed(2)}mm</span>
          </div>
          <div className="text-[#FFB734]">σ_max = {flex.sigmaMax_MPa.toFixed(2)} MPa</div>
        </div>
      </div>
    );
  }

  // ===== ITEC: FROTTEMENT & ACV =====
  if (module === 'frot_acv') {
    if (tabIndex === 0) {
      return (
        <div className="space-y-1 text-[8.8px]">
          <svg viewBox="0 0 300 54" className="w-full h-[54px] bg-slate-50 border border-slate-200">
            <line x1="28" y1="44" x2="268" y2="44" stroke="#334155" strokeWidth="2" />
            <line x1="28" y1="44" x2="220" y2="10" stroke="#334155" strokeWidth="2" />
            <rect x="120" y="16" width="28" height="15" fill="#0F766E" />
            <line x1="134" y1="24" x2="134" y2="48" stroke="#0F172A" strokeWidth="2" />
            <line x1="134" y1="24" x2="158" y2="18" stroke="#DC2626" strokeWidth="2" />
            <text x="164" y="14" fontSize="8" fill="#DC2626" fontWeight="700">T ≤ μ·N</text>
            <text x="14" y="14" fontSize="8" fill="#1D4ED8">φ₀ = atan(μ)</text>
          </svg>
          <div className="p-1 bg-slate-50">Adhérence : T/N ≤ μ = tan(φ₀) · Glissement : f = Tg/N</div>
          <div className="p-1 bg-slate-50">Indépendant de la masse et de la surface de contact</div>
        </div>
      );
    }
    if (tabIndex === 1) {
      const sel = scrollIndex % ACV_IMPACTS.length;
      const start = Math.max(0, sel - 5);
      return (
        <div className="h-full flex flex-col justify-between">
          <div className="space-y-0.5">
            {ACV_IMPACTS.slice(start, start + 6).map((imp) => (
              <div
                key={imp.impact}
                className={`flex justify-between px-1.5 py-[2.5px] text-[9px] ${
                  ACV_IMPACTS[sel]?.impact === imp.impact ? 'bg-[#FFB734]/25 font-semibold' : 'bg-slate-50'
                }`}
              >
                <span className="truncate pr-1">{imp.impact}</span>
                <span className="tabular-nums shrink-0">{imp.unit}</span>
              </div>
            ))}
          </div>
          <div className="text-[9px] text-slate-500 border-t border-slate-200 pt-0.5">↑↓ 10 unités ACV · UF / 3R / C2C</div>
        </div>
      );
    }
    const res = solveFrictionIncline(num(frotFields, 'm'), num(frotFields, 'theta'), num(frotFields, 'mu'));
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(frotFields)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="flex justify-between text-[#FFB734]">
            <span>φ0={res.phi0_deg.toFixed(1)}°</span>
            <span>{res.adheres ? 'ADHÉRENCE OK' : 'GLISSEMENT !'}</span>
          </div>
          <div>T_req={res.tangentialReq_N.toFixed(1)}N · T_max={res.tangentialMax_N.toFixed(1)}N</div>
        </div>
      </div>
    );
  }

  // ===== SIN: ONDES FM =====
  if (module === 'ondes_fm') {
    if (tabIndex === 0) {
      const ptsMod = Array.from({ length: 80 }, (_, i) => {
        const t = i / 79;
        return `${(76 + 216 * t).toFixed(1)},${(16 - 9 * Math.sin(2 * Math.PI * 2 * t)).toFixed(1)}`;
      }).join(' ');
      const ptsPor = Array.from({ length: 100 }, (_, i) => {
        const t = i / 99;
        return `${(76 + 216 * t).toFixed(1)},${(44 - 9 * Math.sin(2 * Math.PI * 10 * t)).toFixed(1)}`;
      }).join(' ');
      const ptsFm = Array.from({ length: 120 }, (_, i) => {
        const t = i / 119;
        return `${(76 + 216 * t).toFixed(1)},${(74 - 9 * Math.cos(2 * Math.PI * 10 * t + 3.2 * Math.sin(2 * Math.PI * 2 * t))).toFixed(1)}`;
      }).join(' ');
      return (
        <div className="space-y-1 text-[8.5px]">
          <svg viewBox="0 0 296 26" className="w-full h-6 bg-slate-50 border border-slate-200">
            <rect x="4" y="3" width="84" height="20" rx="2" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1" />
            <text x="46" y="16" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1D4ED8">ACQUÉRIR</text>
            <line x1="88" y1="13" x2="104" y2="13" stroke="#1D4ED8" strokeWidth="1.5" />
            <rect x="104" y="3" width="84" height="20" rx="2" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1" />
            <text x="146" y="16" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1D4ED8">TRAITER (µC)</text>
            <line x1="188" y1="13" x2="204" y2="13" stroke="#1D4ED8" strokeWidth="1.5" />
            <rect x="204" y="3" width="88" height="20" rx="2" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1" />
            <text x="248" y="16" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1D4ED8">COMMUNIQUER</text>
          </svg>
          <svg viewBox="0 0 300 92" className="w-full h-[94px] bg-slate-50 border border-slate-200">
            <text x="6" y="18" fontSize="8" fontWeight="700" fill="#1D4ED8">Modulant</text>
            <polyline fill="none" stroke="#1D4ED8" strokeWidth="1.4" points={ptsMod} />
            <text x="6" y="46" fontSize="8" fontWeight="700" fill="#334155">Porteur</text>
            <polyline fill="none" stroke="#334155" strokeWidth="1.2" points={ptsPor} />
            <text x="6" y="76" fontSize="8" fontWeight="700" fill="#DC2626">Modulé FM</text>
            <polyline fill="none" stroke="#DC2626" strokeWidth="1.4" points={ptsFm} />
          </svg>
        </div>
      );
    }
    if (tabIndex === 1) {
      return (
        <div className="space-y-1.5 text-[9px]">
          <div className="p-1 bg-slate-50">s(t) = Ap·cos[ωp·t + <Frac num="Δf" den="fm" />·sin(ωm·t)]</div>
          <div className="p-1 bg-slate-50 flex justify-between">
            <span>fp = <Frac num="f₁+f₂" den="2" /></span>
            <span>Δf = <Frac num="f₁−f₂" den="2" /></span>
            <span>λ = <Frac num="c" den="f" /></span>
          </div>
        </div>
      );
    }
    const res = solveFmWave(num(fmFields, 'f1'), num(fmFields, 'f2'), num(fmFields, 'fm'));
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(fmFields)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734]">fp={res.fp_Hz.toFixed(0)}Hz · Δf={res.deltaF_Hz.toFixed(0)}Hz · m={res.indexM.toFixed(2)}</div>
          <div>λ1={(res.lambda1_m / 1000).toFixed(1)}km · λ2={(res.lambda2_m / 1000).toFixed(1)}km</div>
        </div>
      </div>
    );
  }

  // ===== SIN: CAN & SHANNON =====
  if (module === 'can_shannon') {
    if (tabIndex === 0) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50 font-semibold text-blue-900">1ère STI2D · Numérisation CAN &amp; Codage</div>
          <div className="p-1 bg-slate-50">• 1 octet = 8 bits (0..255 ou 00..FF)</div>
          <div className="p-1 bg-slate-50">• Quantum : q = <Frac num="Umax" den="2ⁿ" /> · Erreur ±q/2</div>
          <div className="p-1 bg-[#FFB734]/15">• Shannon : fe ≥ 2·fmax · t = Taille / Débit</div>
        </div>
      );
    }
    if (tabIndex === 1) {
      const stairPts: string[] = [];
      const analogPts: string[] = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const val = 0.5 - 0.44 * Math.cos(Math.PI * 1.5 * t);
        const qLvl = Math.round(val * 8) / 8;
        const x1 = 16 + i * 22;
        const x2 = 16 + (i + 1) * 22;
        const yq = 94 - qLvl * 72;
        const ya = 94 - val * 72;
        analogPts.push(`${x1},${ya.toFixed(1)}`);
        if (i < 12) {
          stairPts.push(`${x1},${yq.toFixed(1)}`, `${x2},${yq.toFixed(1)}`);
        }
      }
      return (
        <div className="space-y-1 text-[8.5px]">
          <svg viewBox="0 0 300 104" className="w-full h-[104px] bg-slate-50 border border-slate-200">
            <line x1="16" y1="94" x2="288" y2="94" stroke="#0F172A" strokeWidth="1" />
            <line x1="16" y1="14" x2="16" y2="94" stroke="#0F172A" strokeWidth="1" />
            <polyline fill="none" stroke="#1D4ED8" strokeWidth="1.4" points={analogPts.join(' ')} />
            <polyline fill="none" stroke="#DC2626" strokeWidth="1.8" points={stairPts.join(' ')} />
            <text x="24" y="20" fontSize="8" fill="#DC2626" fontWeight="700">Signal CAN quantifié (q)</text>
          </svg>
          <div className="p-1 bg-slate-50">Erreur max ±q/2 · Code binaire = arrondi(Umes / q)</div>
        </div>
      );
    }
    const res = solveCanShannon(num(canFields, 'Umax'), num(canFields, 'bits'), num(canFields, 'Umes'), num(canFields, 'fmax'));
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(canFields)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734]">q={res.quantum_mV.toFixed(2)} mV ({res.levels} niv.)</div>
          <div>Code={res.digitalCode} (0x{toHex2(res.digitalCode)}) · fe≥{res.feMinShannon_Hz} Hz</div>
        </div>
      </div>
    );
  }

  // ===== SIN: IPv4 (ET), BINAIRE & BUS =====
  if (module === 'ip_bin') {
    if (tabIndex === 0) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50 font-semibold text-blue-900">Portes Logiques &amp; Bus Embarqués</div>
          <div className="p-1 bg-slate-50">ET (a·b) · OU (a+b) · NON (ā) · XOR (a⊕b)</div>
          <div className="p-1 bg-slate-50">De Morgan : !(a·b) = !a + !b</div>
          <div className="p-1 bg-slate-50">I2C (SDA/SCL) · SPI (4 fils) · UART (TX/RX)</div>
          <div className="p-1 bg-[#FFB734]/20">Onglet → IPv4 ET ou Bin/Hex pour calcul auto !</div>
        </div>
      );
    }
    if (tabIndex === 1) {
      const o1 = ((Math.round(num(ipFields, 'o1')) % 256) + 256) % 256;
      const o2 = ((Math.round(num(ipFields, 'o2')) % 256) + 256) % 256;
      const o3 = ((Math.round(num(ipFields, 'o3')) % 256) + 256) % 256;
      const o4 = ((Math.round(num(ipFields, 'o4')) % 256) + 256) % 256;
      const cidr = Math.max(1, Math.min(30, Math.round(num(ipFields, 'cidr'))));
      const ip = ((o1 << 24) | (o2 << 16) | (o3 << 8) | o4) >>> 0;
      const mask = (0xffffffff << (32 - cidr)) >>> 0;
      const net = (ip & mask) >>> 0;
      const hosts = Math.pow(2, 32 - cidr) - 2;
      const fmtIp = (x: number) => `${(x >>> 24) & 255}.${(x >>> 16) & 255}.${(x >>> 8) & 255}.${x & 255}`;
      const fmtBin = (x: number) =>
        `${toBin8((x >>> 24) & 255)}.${toBin8((x >>> 16) & 255)}.${toBin8((x >>> 8) & 255)}.${toBin8(x & 255)}`;
      return (
        <div className="h-full flex flex-col justify-between">
          <div className="space-y-0.5">{renderEditableList(ipFields, 5)}</div>
          <div className="p-1 bg-slate-900 text-white rounded-[2px] text-[7.8px] tabular-nums leading-tight space-y-0.5">
            <div className="text-[#FFB734]">Net: {fmtIp(net)}/{cidr} (Hôtes={hosts})</div>
            <div>IP : {fmtBin(ip)}</div>
            <div className="text-amber-200">ET : {fmtBin(net)}</div>
          </div>
        </div>
      );
    }
    const va = ((Math.round(num(binFields, 'a')) % 256) + 256) % 256;
    const vb = ((Math.round(num(binFields, 'b')) % 256) + 256) % 256;
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(binFields, 2)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[8.8px] tabular-nums space-y-0.5">
          <div>A  : {toBin8(va)} · 0x{toHex2(va)} ({va})</div>
          <div>B  : {toBin8(vb)} · 0x{toHex2(vb)} ({vb})</div>
          <div className="text-[#FFB734]">ET : {toBin8(va & vb)} ({va & vb})</div>
          <div className="text-amber-200">OU : {toBin8(va | vb)} · XOR: {toBin8(va ^ vb)}</div>
        </div>
      </div>
    );
  }

  // ===== AC & EE =====
  if (module === 'thermique') {
    if (tabIndex === 0) {
      return (
        <div className="space-y-1 text-[9px]">
          <svg viewBox="0 0 300 60" className="w-full h-[60px] bg-slate-50 border border-slate-200">
            <rect x="64" y="8" width="42" height="44" fill="#CBD5E1" />
            <rect x="106" y="8" width="84" height="44" fill="#FEF3C7" />
            <rect x="190" y="8" width="38" height="44" fill="#CBD5E1" />
            <polyline fill="none" stroke="#DC2626" strokeWidth="2" points="28,16 106,20 190,44 248,46" />
            <text x="12" y="20" fontSize="8" fill="#DC2626" fontWeight="700">Ti</text>
            <text x="128" y="42" fontSize="8" fill="#0F172A">Isolant</text>
            <text x="256" y="46" fontSize="8" fill="#1D4ED8" fontWeight="700">Te</text>
          </svg>
          <div className="p-1 bg-slate-50">Rth = e(m)/λ · Rtot = 0,13 + ΣRth + 0,04</div>
          <div className="p-1 bg-[#FFB734]/20">U = 1 / Rtot (W/m²K) · Flux Φ = U · S · ΔT (W)</div>
        </div>
      );
    }
    if (tabIndex === 1) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50 text-blue-800">Laine verre / roche : λ = 0,035 W/m·K</div>
          <div className="p-1 bg-slate-50">Polyuréthane PUR : λ = 0,025 W/m·K</div>
          <div className="p-1 bg-slate-50">Bois / Chêne : λ = 0,130 W/m·K</div>
          <div className="p-1 bg-slate-50 text-rose-700">Béton armé : λ = 1,750 W/m·K</div>
        </div>
      );
    }
    const res = solveThermalWall(num(thermFields, 'e'), num(thermFields, 'lam'), 0.13, 0.04, num(thermFields, 'S'), num(thermFields, 'dT'));
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(thermFields)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734]">Rth={res.Rth_layer.toFixed(2)} · Rtot={res.Rtot.toFixed(2)} m²K/W</div>
          <div>U={res.U_Wm2K.toFixed(3)} W/m²K · Φ={res.flux_W.toFixed(1)} W</div>
        </div>
      </div>
    );
  }

  if (module === 'poutres_re') {
    return (
      <div className="space-y-1 text-[9px]">
        {tabIndex === 0 && (
          <>
            <div className="p-1 bg-slate-50 font-semibold text-emerald-800">Descente de charges &amp; Poutres</div>
            <div className="p-1 bg-slate-50">G (permanentes) + Q (exploitation)</div>
            <div className="p-1 bg-slate-50">Cas 1 : RA=qL/2 · M₀=qL²/8 · f=5qL⁴/(384EI)</div>
            <div className="p-1 bg-slate-50">Acier 210 · Béton 50 · Chêne 12 GPa</div>
          </>
        )}
        {tabIndex === 1 && (
          <>
            <div className="p-1 bg-slate-50">Acoustique : L = 10·log₁₀(I/I₀) · +3 dB = ×2 puiss.</div>
            <div className="p-1 bg-slate-50">Éclairement : E (lux) = Flux(lm) / Surface(m²)</div>
          </>
        )}
        {tabIndex === 2 && (
          <>
            <div className="p-1 bg-slate-50 font-semibold text-emerald-800">RE2020 (Réglementation Env.)</div>
            <div className="p-1 bg-slate-50">Bbio (bioclim.) · Cep (énergie) · Ic (kgCO₂/m²)</div>
          </>
        )}
      </div>
    );
  }

  if (module === 'mcc_batt') {
    if (tabIndex === 0) {
      return (
        <div className="space-y-1 text-[8.5px]">
          <svg viewBox="0 0 300 48" className="w-full h-12 bg-slate-50 border border-slate-200">
            {[
              { x: 4, t: 'ALIM.' }, { x: 63, t: 'DIST.' }, { x: 122, t: 'CONV.' }, { x: 181, t: 'TRAN.' }, { x: 240, t: 'AGIR' },
            ].map((b, i) => (
              <g key={b.t}>
                <rect x={b.x} y="6" width="52" height="32" rx="2" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.2" />
                <text x={b.x + 26} y="25" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0F172A">{b.t}</text>
                {i < 4 && <line x1={b.x + 52} y1="22" x2={b.x + 59} y2="22" stroke="#D97706" strokeWidth="1.8" />}
              </g>
            ))}
          </svg>
          <div className="p-1 bg-slate-50">MCC : U = E + R·i · E = Ke·ω · C = Kc·i</div>
          <div className="p-1 bg-[#FFB734]/20">Ampèremètre SÉRIE · Voltmètre DÉRIVATION</div>
        </div>
      );
    }
    if (tabIndex === 1) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50">Batterie : E_nom = U·Q · E_utile = DoD·E_nom</div>
          <div className="p-1 bg-slate-50">PV : P = Irradiance(W/m²) × S × η_PV</div>
          <div className="p-1 bg-slate-50">AC Mono : U·I·cosφ · Tri : √3·U·I·cosφ</div>
        </div>
      );
    }
    if (tabIndex === 2) {
      const res = solveMcc(num(mccFields, 'N'), num(mccFields, 'C'), num(mccFields, 'R'), num(mccFields, 'K'), num(mccFields, 'k'), num(mccFields, 'D'));
      return (
        <div className="h-full flex flex-col justify-between">
          <div className="space-y-0.5">{renderEditableList(mccFields, 5)}</div>
          <div className="p-1 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
            <div className="text-[#FFB734]">i={res.current_A.toFixed(2)}A · E={res.fem_V.toFixed(2)}V · U={res.tension_V.toFixed(2)}V</div>
            <div>Pu={res.Pu_W.toFixed(1)}W · η={res.eta_pct.toFixed(1)}%</div>
          </div>
        </div>
      );
    }
    const res = solveBatteryAutonomy(num(battFields, 'U'), num(battFields, 'Q'), num(battFields, 'dod'), num(battFields, 'P'));
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(battFields)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734]">Enom={(res.eNom_Wh / 1000).toFixed(2)}kWh · Eut={(res.eUsable_Wh / 1000).toFixed(2)}kWh</div>
          <div>Autonomie={res.autonomy_h.toFixed(2)} h · I={res.current_A.toFixed(1)} A</div>
        </div>
      </div>
    );
  }

  if (module === 'thermo_q') {
    if (tabIndex < 2) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50">Chaleur sensible : Q = m · c · ΔT (Eau c=4185)</div>
          <div className="p-1 bg-slate-50">Puissance : P = Q / Δt (W) · 1 kWh = 3,6 MJ</div>
          <div className="p-1 bg-[#FFB734]/20">Carnot max : η = 1 − Tf/Tc (K) · T(K)=T(°C)+273,15</div>
        </div>
      );
    }
    const res = solveThermalEnergy(num(qFields, 'm'), num(qFields, 'c'), num(qFields, 'dT'), num(qFields, 'dt'));
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(qFields)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734]">Q={res.Q_kJ.toFixed(0)} kJ ({(res.Q_Wh / 1000).toFixed(2)} kWh)</div>
          <div>Puissance P={(res.power_W / 1000).toFixed(2)} kW</div>
        </div>
      </div>
    );
  }

  // ===== EE: TP ENERGIE 08..14 bis =====
  if (module === 'tp_energie') {
    if (tabIndex === 0) {
      const tps = [
        {
          id: '1. TP08 — Moteurs tri & Schémas',
          l1: 'Bobine A1-A2 | Puiss 1-2,3-4,5-6 | NO 13-14 | NF 21-22',
          l2: 'F1 95-96(NF)/97-98(NO) | BP Arrêt 1-2 / Marche 3-4 | X1-X2',
          l3: 'KM1 = Q2·/F1·/S0·(S1+KM1)·/KM2 (2 sens: inv. 2 phases + dbl verr.)',
        },
        {
          id: '2. TP09 — PAC réversible R410A',
          l1: 'Pu = 0,34×Qv(m³/h)×ΔT (Piège m³/min × 60!) | Φ0 = Qm×ΔH_évap',
          l2: 'COP = Pu/Pa = (H1−H4)/(H2−H1) (COP_théo > COP_réel, Pa=U·I·cosφ)',
          l3: '1→2 Comp | 2→3 Cond(HP) | 3→4 Dét(H3=H4) | 4→1 Évap(BP) · Vanne 4V',
        },
        {
          id: '3. TP10 — Éclairage & Algorigrammes',
          l1: 'N = (E×a×b×d)/(η×F×u) → ARRONDI ENTIER SUPÉRIEUR (ceil)',
          l2: 'EN12464: 500 lux | d∈{1,2;1,4;1,6} | Emin/Emoy≥0,4 | Ptot=N×Plum',
          l3: 'Ovale Début/Fin | Rect Action(inf.) | Losange ? 2 sorties OUI/NON',
        },
        {
          id: '4. TP11 — Pompage & Bilan énerg.',
          l1: 'Phyd = P(Pa)×Q(m³/s) | 1 bar = 10⁵ Pa ≈ 10 mCE',
          l2: 'Q(m³/s) = Q(L/h) / 3 600 000 | η = Phyd / Pélec_abs',
          l3: 'Crépine, Clapet AR, Vessie, Pressostat(2-2,5b), Électrovanne · η max',
        },
        {
          id: '5. TP12 — Volet & NF C 18-510',
          l1: 'KM1 = /F1·/haut·(soleil·auto + I6·/auto) (Crouzet Millénium)',
          l2: 'KM2 = /F1·/bas·(/soleil·auto + I7·/auto) | V = d/t = R·ω ≥ 3 cm/s',
          l3: 'NF C 18-510 B(≤1000V): B0(non él), B1, B2, B2V, BR | Élève non hab.',
        },
        {
          id: '6. TP13 — Éolienne & MAS Tri',
          l1: '230/400V→Étoile Y | ω=2πn/60 | g=(ns−n)/ns (<0 Gén / >0 Mot)',
          l2: 'P=√3·U·I·cosφ | Q=√3·U·I·sinφ | Ptr=C·ω | V(m/s)=V(km/h)/3,6',
          l3: 'Pvent=½ρSV³ (ρ=1,225, S=πr²) | Limite Betz 16/27≈59,3% | Pél=η·Pméca',
        },
        {
          id: '7. TP14 & 14b — PID & Pneumatique',
          l1: 'TOR vs PID: P(rapid.), I(précision εs=0), D(stabilité/amortit A1)',
          l2: 'A1(%)=(Pic−Fin)/Fin×100 | TM(90%) | TPR(100%) | PT100 4-20 mA',
          l3: 'DE→4/2 ou 5/2 bist. | SE→3/2 mono. | RDU sur échappement | P=F/S',
        },
      ];
      const idx = scrollIndex % tps.length;
      const item = tps[idx];
      return (
        <div className="h-full flex flex-col justify-between text-[8.5px]">
          <div className="space-y-1">
            <div className="flex items-center justify-between bg-[#FFB734]/25 px-1.5 py-0.5 font-semibold text-slate-950">
              <span className="truncate">{item.id}</span>
              <span className="shrink-0 ml-1 tabular-nums">{idx + 1}/7</span>
            </div>
            <div className="p-1 bg-slate-50 border border-slate-200 leading-snug text-slate-900">{item.l1}</div>
            <div className="p-1 bg-slate-50 border border-slate-200 leading-snug text-blue-900">{item.l2}</div>
            <div className="p-1 bg-amber-50 border border-amber-200 leading-snug text-slate-900 font-medium">{item.l3}</div>
          </div>
          <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
            ↑↓ TP08 → TP14 bis · → Normes / Schémas / Calc.TP
          </div>
        </div>
      );
    }
    if (tabIndex === 1) {
      const norms = [
        { t: 'TP08 Bornes & Protections', a: 'A1-A2 bobine · 1-2/3-4/5-6 puiss · 13-14 NO · 21-22 NF', b: 'F1 95-96(NF)/97-98(NO) · Q1/Q2 à vide · T1 230→24V AC' },
        { t: 'TP09 Inverter & Conversions PAC', a: '230V/50Hz → Pont diodes(AC→DC) → Onduleur(DC→AC f var.)', b: 'Qv(m³/min)×60=m³/h · Mode froid: Évap=Int / Cond=Ext' },
        { t: 'TP10 DIALux & Algorigrammes', a: 'LOR=flux sortant/lampes · Isolux=courbe même lux', b: 'Flèches H/V uniquement · 1 losange = 2 sorties OUI/NON' },
        { t: 'TP11 Hydr. & Pompage', a: '1 bar = 10⁵ Pa ≈ 10 mCE · Q(L/h)÷3 600 000 = Q(m³/s)', b: 'Pressostat Pmin 2b / Pmax 2,5b · Crépine / Clapet AR / Vessie' },
        { t: 'TP12 Habilitations NF C 18-510', a: 'B0: non-él. | B1: exécut. | B2: chargé trav. | B2V: voisinage', b: 'BR: intervention dépannage · Élève: jamais habilité seul' },
        { t: 'TP13 MAS Couplage & Betz', a: 'Réseau 230/400V → 400V donc ÉTOILE Y | cosφ≈1 limite Q', b: 'Betz max 16/27=59,3% · Note TD: variante P=ρSV³ sans ½' },
        { t: 'TP14 & 14b Régul. & Pannes', a: 'Régulation(consigne cste) vs Asservissement(suivi var.)', b: 'Panne capteur/câblage vs énergie/pré-actionneur/actionneur' },
      ];
      const idx = scrollIndex % norms.length;
      const it = norms[idx];
      return (
        <div className="h-full flex flex-col justify-between text-[8.5px]">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between bg-slate-900 text-[#FFB734] px-1.5 py-1 font-semibold">
              <span className="truncate">{it.t}</span>
              <span className="shrink-0 ml-1 tabular-nums">{idx + 1}/7</span>
            </div>
            <div className="p-1.5 bg-slate-50 border border-slate-200 leading-snug text-slate-900">{it.a}</div>
            <div className="p-1.5 bg-[#FFB734]/15 border border-amber-300 leading-snug text-slate-900">{it.b}</div>
          </div>
          <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
            ↑↓ Fiches Normes &amp; Pièges · → Schémas
          </div>
        </div>
      );
    }
    if (tabIndex === 2) {
      const sMode = scrollIndex % 3;
      return (
        <div className="h-full flex flex-col justify-between text-[8.5px]">
          {sMode === 0 ? (
            <div className="space-y-1">
              <div className="flex justify-between font-semibold text-teal-900">
                <span>TP09 Cycle R410A (P-h)</span><span className="text-amber-800">1/3</span>
              </div>
              <svg viewBox="0 0 300 96" className="w-full h-[94px] bg-slate-50 border border-slate-200">
                <path d="M 55 82 Q 150 18 245 82" fill="none" stroke="#94A3B8" strokeWidth="1.3" strokeDasharray="3 2" />
                <line x1="92" y1="30" x2="215" y2="30" stroke="#DC2626" strokeWidth="2.2" />
                <line x1="92" y1="30" x2="92" y2="70" stroke="#D97706" strokeWidth="2.2" />
                <line x1="92" y1="70" x2="232" y2="70" stroke="#2563EB" strokeWidth="2.2" />
                <line x1="232" y1="70" x2="215" y2="30" stroke="#0F172A" strokeWidth="2.2" />
                <text x="236" y="74" fontSize="8" fontWeight="700">1</text>
                <text x="219" y="29" fontSize="8" fontWeight="700" fill="#DC2626">2</text>
                <text x="82" y="29" fontSize="8" fontWeight="700" fill="#DC2626">3</text>
                <text x="82" y="75" fontSize="8" fontWeight="700" fill="#2563EB">4</text>
                <text x="152" y="24" textAnchor="middle" fontSize="7.5" fill="#DC2626">2→3 Cond. HP</text>
                <text x="162" y="82" textAnchor="middle" fontSize="7.5" fill="#2563EB">4→1 Évap. BP</text>
                <text x="46" y="53" fontSize="7.5" fill="#B45309">H3=H4</text>
                <text x="234" y="50" fontSize="7.5" fill="#0F172A">Comp.</text>
              </svg>
              <div className="p-1 bg-slate-100">COP = (H1−H4)/(H2−H1) · Détente isenthalpique H3=H4</div>
            </div>
          ) : sMode === 1 ? (
            <div className="space-y-1">
              <div className="flex justify-between font-semibold text-indigo-900">
                <span>TP14 Réponse Indicielle PID</span><span className="text-amber-800">2/3</span>
              </div>
              <svg viewBox="0 0 300 96" className="w-full h-[94px] bg-slate-50 border border-slate-200">
                <line x1="22" y1="84" x2="286" y2="84" stroke="#64748B" strokeWidth="1.2" />
                <line x1="22" y1="10" x2="22" y2="84" stroke="#64748B" strokeWidth="1.2" />
                <line x1="22" y1="36" x2="282" y2="36" stroke="#16A34A" strokeWidth="1.2" strokeDasharray="3 2" />
                <path d="M 22 84 C 48 82, 68 12, 92 16 C 115 20, 130 46, 155 34 C 178 29, 210 38, 280 36" fill="none" stroke="#1D4ED8" strokeWidth="2.2" />
                <line x1="88" y1="16" x2="88" y2="36" stroke="#DC2626" strokeWidth="1.4" />
                <text x="94" y="26" fontSize="7.5" fontWeight="700" fill="#DC2626">A1%</text>
                <text x="238" y="31" fontSize="7.5" fontWeight="700" fill="#16A34A">Consigne</text>
                <text x="58" y="76" fontSize="7.5" fill="#0F172A">TM(90%)</text>
                <text x="168" y="54" fontSize="7.5" fill="#0F172A">TPR ±5%</text>
              </svg>
              <div className="p-1 bg-slate-100">P: rapidité · I: εs=0 · D: amortit A1 &amp; stabilise</div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="flex justify-between font-semibold text-slate-900">
                <span>TP08/14b Commande 2 sens &amp; Pneum.</span><span className="text-amber-800">3/3</span>
              </div>
              <svg viewBox="0 0 300 96" className="w-full h-[94px] bg-slate-50 border border-slate-200">
                <rect x="8" y="8" width="136" height="80" fill="#FFFFFF" stroke="#CBD5E1" />
                <text x="14" y="21" fontSize="8" fontWeight="700" fill="#1D4ED8">95-96(F1)→1-2(S0)</text>
                <text x="14" y="37" fontSize="8" fill="#0F172A">(S1+13-14)→21-22(km2)</text>
                <text x="14" y="53" fontSize="8" fontWeight="700" fill="#DC2626">→ Bobine A1-A2 KM1</text>
                <text x="14" y="72" fontSize="7.5" fill="#B45309">2 sens: inv. 2 ph + ▽</text>
                <rect x="154" y="8" width="138" height="80" fill="#FFFFFF" stroke="#CBD5E1" />
                <text x="160" y="21" fontSize="8" fontWeight="700" fill="#0F766E">Vérin DE ↔ 4/2 ou 5/2</text>
                <text x="160" y="37" fontSize="8" fill="#0F172A">Vérin SE ↔ 3/2 mono</text>
                <text x="160" y="53" fontSize="8" fontWeight="700" fill="#DC2626">RDU sur ÉCHAPPEMENT</text>
                <text x="160" y="72" fontSize="7.5" fill="#1D4ED8">P = F / S · Capteur 4-20mA</text>
              </svg>
              <div className="p-1 bg-slate-100">Double verrouillage méca ▽ + élec 21-22 NF croisé</div>
            </div>
          )}
          <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
            ↑↓ Cycle R410A (1/3) · PID (2/3) · KM1/Pneum (3/3)
          </div>
        </div>
      );
    }

    const tpMode = ((Math.round(num(tpEeFields, 'tpMode')) % 5) + 5) % 5;
    const p1 = num(tpEeFields, 'p1');
    const p2 = num(tpEeFields, 'p2');
    const p3 = num(tpEeFields, 'p3');
    const p4 = num(tpEeFields, 'p4');

    let l1 = '';
    let l2 = '';
    if (tpMode === 0) {
      const r = solveTp09Pac(p1, 'm3/min', p2, p3, 1, 1, 0.025, 420, 460, 420 - p4);
      l1 = `TP09 Qv=${r.qv_m3h.toFixed(0)}m³/h · Pu=${r.pu_W.toFixed(0)}W`;
      l2 = `COP_froid=${r.copReel.toFixed(2)} · Φ0=${r.phi0_kW.toFixed(2)}kW`;
    } else if (tpMode === 1) {
      const r = solveTp10Dialux(p1, p2, 1, 1.4, p4 * 100, p3, 0.98, 36);
      l1 = `TP10 N_ex=${r.nExact.toFixed(2)} → N=${r.nCeil} lum.`;
      l2 = `Ptot=${r.pTot_W}W (ex 36W) · E≥500lx`;
    } else if (tpMode === 2) {
      const r = solveTp11Pompage(p1, p2, p3);
      l1 = `TP11 Q=${(r.q_m3s * 1000).toFixed(2)}L/s · Phyd=${r.pHyd_W.toFixed(1)}W`;
      l2 = `η=${r.eta_pct.toFixed(1)}% · Hmax=${r.h_mCE.toFixed(1)} mCE`;
    } else if (tpMode === 3) {
      const r = solveTp12Volet(p1 * 100, p2, p3 * 1000, p4);
      l1 = `TP12 V=${(r.vDist_ms * 100).toFixed(2)}cm/s (${r.okDist ? '≥3 OK' : '<3 NOK'})`;
      l2 = `V_rot=${(r.vRot_ms * 100).toFixed(1)}cm/s · ${r.okRot ? 'Rot OK' : 'Rot NOK'}`;
    } else {
      const r = solveTp13EolienneMas(p3, p4, 400, 12, 0.85, 45, p1, p2, 0.85);
      l1 = `TP13 Pvent=${r.P_vent_W.toFixed(0)}W · Betz=${r.P_betz_W.toFixed(0)}W`;
      l2 = `g=${r.g_pct.toFixed(1)}% (${r.mode.split(' ')[0]}) · ω=${r.omega.toFixed(0)}`;
    }

    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(tpEeFields, 5)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734] truncate">{l1}</div>
          <div className="truncate">{l2} <span className="text-slate-400">[Unit+:TP]</span></div>
        </div>
      </div>
    );
  }

  // ===== SOLVEUR UNIVERSEL + UNITÉS =====
  if (module === 'equations') {
    const eq = STI2D_EQUATIONS[eqIndex % STI2D_EQUATIONS.length];
    const unkVar = eq.vars[eqUnkIdx % eq.vars.length];
    const outOpts = unkVar.unitKind
      ? UNIT_OPTIONS_BY_KIND[unkVar.unitKind]
      : [{ label: unkVar.unit, factorToBase: 1 }];
    const outUnit = outOpts[(eqUnitIdx[unkVar.id] ?? 0) % outOpts.length];

    const knownSI: Record<string, number> = {};
    for (const v of eq.vars) {
      if (v.id === unkVar.id) continue;
      const opts = v.unitKind
        ? UNIT_OPTIONS_BY_KIND[v.unitKind]
        : [{ label: v.unit, factorToBase: 1 }];
      const u = opts[(eqUnitIdx[v.id] ?? 0) % opts.length];
      const raw = parseFloat(eqFieldVals[v.id] ?? String(v.defaultVal));
      knownSI[v.id] = Number.isFinite(raw) ? raw * u.factorToBase : v.defaultVal * u.factorToBase;
    }

    const res = eq.solve(unkVar.id, knownSI);
    const outVal = res.valid ? res.value / outUnit.factorToBase : 0;

    if (tabIndex === 0) {
      const knownVars = eq.vars.filter((v) => v.id !== unkVar.id);
      const nRows = knownVars.length + 2;
      const sel = scrollIndex % nRows;
      return (
        <div className="h-full flex flex-col justify-between text-[9px]">
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={onCycleEqUnk}
              className={`w-full flex items-center justify-between px-1.5 py-[2px] rounded-[2px] cursor-pointer text-left ${
                sel === 0 ? 'bg-[#FFB734]/25 font-semibold' : 'bg-slate-50'
              }`}
            >
              <span className="text-indigo-900 truncate">Inconnue : {unkVar.label} ({unkVar.symbol})</span>
              <span className="text-[8px] text-amber-800 shrink-0">OK=chg</span>
            </button>

            {knownVars.map((v, kIdx) => {
              const rowIdx = kIdx + 1;
              const opts = v.unitKind
                ? UNIT_OPTIONS_BY_KIND[v.unitKind]
                : [{ label: v.unit, factorToBase: 1 }];
              const u = opts[(eqUnitIdx[v.id] ?? 0) % opts.length];
              return (
                <div
                  key={v.id}
                  className={`flex items-center justify-between px-1.5 py-[2px] rounded-[2px] ${
                    sel === rowIdx ? 'bg-[#FFB734]/25 font-semibold' : 'bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onEditEqField(kIdx, v.id)}
                    className="truncate text-left flex-1 cursor-pointer"
                  >
                    {v.label} = <span className="tabular-nums">{eqFieldVals[v.id] ?? v.defaultVal}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onCycleEqUnit(v.id)}
                    className="px-1 py-0.2 bg-white border border-slate-300 rounded text-[8px] text-blue-800 font-semibold cursor-pointer shrink-0 ml-1"
                    title="Cliquer pour changer l'unité"
                  >
                    {u.label} ↻
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => onCycleEqUnit(unkVar.id)}
              className={`w-full flex items-center justify-between px-1.5 py-[2px] rounded-[2px] cursor-pointer text-left ${
                sel === knownVars.length + 1 ? 'bg-[#FFB734]/25 font-semibold' : 'bg-slate-50'
              }`}
            >
              <span className="text-blue-900">Unité résultat :</span>
              <span className="font-semibold text-blue-800">[{outUnit.label}] ↻</span>
            </button>
          </div>

          <div className="p-1.5 bg-slate-900 text-white rounded-[2px] tabular-nums space-y-0.5">
            <div className="text-[#FFB734] truncate">{res.valid ? res.rearrangedFormula : res.error}</div>
            <div className="flex items-center justify-between">
              <span className="font-semibold">
                {unkVar.symbol} = {res.valid ? outVal.toPrecision(5).replace(/\.?0+$/, '') : '—'} {outUnit.label}
              </span>
              <span className="text-[8px] text-slate-400">Unit / →Catalog.</span>
            </div>
          </div>
        </div>
      );
    }

    if (tabIndex === 1) {
      const sel = scrollIndex % STI2D_EQUATIONS.length;
      const start = Math.max(0, sel - 5);
      return (
        <div className="h-full flex flex-col justify-between">
          <div className="space-y-0.5">
            {STI2D_EQUATIONS.slice(start, start + 6).map((e, i) => {
              const realIdx = start + i;
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => onSelectEqFromCatalog(realIdx)}
                  className={`w-full flex items-center justify-between px-1.5 py-[3px] text-[8.8px] rounded-[2px] cursor-pointer text-left ${
                    realIdx === sel ? 'bg-[#FFB734]/25 font-semibold' : 'bg-slate-50'
                  }`}
                >
                  <span className="truncate">{e.name}</span>
                  <span className="text-[8px] text-blue-800 shrink-0 ml-1">{e.formulaDisplay}</span>
                </button>
              );
            })}
          </div>
          <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
            ↑↓ {STI2D_EQUATIONS.length} équations · OK ou Clic pour charger
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-1 text-[9px]">
        <div className="bg-[#FFB734]/25 px-1.5 py-0.5 font-semibold text-indigo-900">{eq.name}</div>
        <div className="p-1 bg-slate-50">1) Loi : {eq.formulaDisplay}</div>
        <div className="p-1 bg-slate-50 text-blue-800">2) Isolement : {res.rearrangedFormula}</div>
        <div className="p-1 bg-slate-50">3) Valeur SI = {res.value.toPrecision(5)} {outOpts[0].label}</div>
        <div className="p-1.5 bg-slate-900 text-[#FFB734] font-semibold">
          4) Résultat = {outVal.toPrecision(5)} {outUnit.label}
        </div>
      </div>
    );
  }

  // ===== TP: F-CITY & SYSML =====
  if (module === 'fcity_sysml') {
    if (tabIndex === 0) {
      return (
        <div className="space-y-1 text-[8.8px]">
          <div className="p-1 bg-slate-50">k = (Z₁·Z₃)/(Z₂·Z₄) = 0,1005 · Faéro = ½ρV²CxS</div>
          <div className="p-1 bg-slate-50">T_roues = λmgcosα + Rmg·sinα + RFaéro</div>
          <div className="p-1 bg-[#FFB734]/15">T_mot = (T_roues·k)/ηT · Ni-Mh 14,4 kWh</div>
        </div>
      );
    }
    if (tabIndex === 1) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50">• Bête à cornes : À qui ? Sur quoi ? Dans quel but ?</div>
          <div className="p-1 bg-slate-50">• Pieuvre : FP (2 milieux) · FC (1 milieu)</div>
          <div className="p-1 bg-[#FFB734]/15">• SysML : req · uc · bdd · ibd (M/E/I) · stm</div>
        </div>
      );
    }
    const res = solveFCityClimb({
      mass_kg: num(fcityFields, 'm'), slope_pct: num(fcityFields, 'pente'), speed_kmh: num(fcityFields, 'V'),
      accel_ms2: 0, wheelRadius_m: num(fcityFields, 'R'), lambda_m: 0.0104, cx: 0.37, area_m2: 2.1,
      rhoAir: 1.2, etaT: num(fcityFields, 'eta'), Z1: 17, Z2: 50, Z3: 13, Z4: 44, pNom_W: 8000,
    });
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(fcityFields)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734]">Tr={res.Troues_Nm.toFixed(1)}Nm · Tm={res.Tmot_Nm.toFixed(2)}Nm</div>
          <div>ωm={res.omegaMot_rads.toFixed(1)}rd/s · P={(res.Pmot_W / 1000).toFixed(2)}kW</div>
        </div>
      </div>
    );
  }

  // ===== DEFINITIONS =====
  if (module === 'definitions') {
    const themeFilter =
      tabIndex === 0 ? ['Ondes & Info'] : tabIndex === 1 ? ['Statique & BAME', 'RDM & Matériaux', 'Frottement'] : ['Énergie & MCC', 'ACV & DD'];
    const list = DEFINITIONS_DATA.filter((d) => themeFilter.includes(d.theme));
    const idx = scrollIndex % Math.max(1, list.length);
    const item = list[idx];
    return (
      <div className="h-full flex flex-col justify-between">
        {item && (
          <div className="space-y-1">
            <div className="flex items-center justify-between bg-[#FFB734]/20 px-1.5 py-1">
              <span className="font-semibold text-slate-950 truncate">{item.term}</span>
              <span className="text-[8.5px] shrink-0 ml-1">{idx + 1}/{list.length}</span>
            </div>
            <div className="text-[8.5px] text-amber-800 px-1">{item.fiche} · {item.theme}</div>
            <div className="p-1.5 bg-slate-50 border border-slate-200 text-[9px] leading-snug text-slate-800">{item.definition}</div>
          </div>
        )}
        <div className="text-[9px] text-slate-500 border-t border-slate-200 pt-0.5">↑↓ Défiler · ←→ Thème</div>
      </div>
    );
  }

  // ===== CONVERSIONS SI =====
  if (module === 'conversions') {
    if (tabIndex === 0) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50">1 m/s = 3,6 km/h · ω = 2πN / 60 (rad/s)</div>
          <div className="p-1 bg-slate-50">1 GPa = 1000 MPa = 1000 N/mm² = 10⁹ Pa</div>
          <div className="p-1 bg-slate-50">1 kWh = 3,6 MJ · 1 bar = 0,1 MPa = 10⁵ Pa</div>
          <div className="p-1 bg-[#FFB734]/15">Pente % : α = arctan(pente / 100)</div>
        </div>
      );
    }
    if (tabIndex === 1) {
      return (
        <div className="space-y-1 text-[8.8px]">
          <div className="p-1 bg-slate-50">g = 9,81 m/s² · c = 3,00×10⁸ m/s</div>
          <div className="p-1 bg-slate-50">NA = 6,022×10²³ mol⁻¹ · F = 96485 C/mol</div>
          <div className="p-1 bg-slate-50">h = 6,626×10⁻³⁴ J·s · R = 8,314 J/mol·K</div>
          <div className="p-1 bg-[#FFB734]/15">I₀ son = 10⁻¹² W/m² · Eau c = 4185 J/kg·K</div>
        </div>
      );
    }
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(convFields)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734]">
            {(num(convFields, 'kmh') / 3.6).toFixed(2)} m/s · {((2 * Math.PI * num(convFields, 'rpm')) / 60).toFixed(1)} rd/s
          </div>
          <div>
            {(num(convFields, 'gpa') * 1000).toFixed(0)} MPa · {((Math.atan(num(convFields, 'pct') / 100) * 180) / Math.PI).toFixed(2)}°
          </div>
        </div>
      </div>
    );
  }

  return null;
};
