import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Compass, FunctionSquare, Table2 } from 'lucide-react';
import {
  DERIVATIVES_PRIMITIVES_TABLE,
  MATHS_CHAPTERS,
  TRIGO_VALUES_TABLE,
  type MathsChapter,
} from '../data/mathsPhysiqueData';
import { solveComplexNumber, solveQuadraticEquation } from '../utils/solvers';

interface MathsModulePanelProps {
  initialChapterId?: MathsChapter['id'];
  onOpenEquation: (eqId: string) => void;
}

type MathsToolTab = 'cours' | 'parabole' | 'complexe' | 'tables';

export const MathsModulePanel: React.FC<MathsModulePanelProps> = ({
  initialChapterId,
  onOpenEquation,
}) => {
  const [chapterId, setChapterId] = useState<MathsChapter['id']>(
    initialChapterId ?? 'degre2'
  );
  const [toolTab, setToolTab] = useState<MathsToolTab>('cours');

  // Interactive Quadratic & Tangent state
  const [quadA, setQuadA] = useState(1);
  const [quadB, setQuadB] = useState(-3);
  const [quadC, setQuadC] = useState(-4);
  const [tanX0, setTanX0] = useState(2);

  // Interactive Complex & Unit Circle state
  const [compRe, setCompRe] = useState(3);
  const [compIm, setCompIm] = useState(4);

  React.useEffect(() => {
    if (initialChapterId) {
      setChapterId(initialChapterId);
      setToolTab('cours');
    }
  }, [initialChapterId]);

  const activeChapter =
    MATHS_CHAPTERS.find((c) => c.id === chapterId) ?? MATHS_CHAPTERS[0];

  const quadRes = useMemo(
    () => solveQuadraticEquation(quadA, quadB, quadC),
    [quadA, quadB, quadC]
  );

  const compRes = useMemo(
    () => solveComplexNumber(compRe, compIm),
    [compRe, compIm]
  );

  // SVG coordinates for Parabola f(x) = a*x^2 + b*x + c on x in [-6, 6], y in [-10, 10]
  const svgW = 520;
  const svgH = 260;
  const xMin = -6;
  const xMax = 6;
  const yMin = -10;
  const yMax = 10;
  const toSvgX = (x: number) => ((x - xMin) / (xMax - xMin)) * svgW;
  const toSvgY = (y: number) => svgH - ((y - yMin) / (yMax - yMin)) * svgH;

  const parabolaPoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 96; i++) {
      const x = xMin + ((xMax - xMin) * i) / 96;
      const y = quadA * x * x + quadB * x + quadC;
      const sy = Math.max(-20, Math.min(svgH + 20, toSvgY(y)));
      pts.push(`${toSvgX(x).toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [quadA, quadB, quadC]);

  const fAtX0 = quadA * tanX0 * tanX0 + quadB * tanX0 + quadC;
  const slopeAtX0 = 2 * quadA * tanX0 + quadB;
  const tanY1 = slopeAtX0 * (xMin - tanX0) + fAtX0;
  const tanY2 = slopeAtX0 * (xMax - tanX0) + fAtX0;

  // SVG Complex Plane (-6..6)
  const cSize = 260;
  const cMid = cSize / 2;
  const cMaxAbs = Math.max(5, Math.ceil(Math.max(Math.abs(compRe), Math.abs(compIm)) + 1));
  const cScale = (cSize * 0.42) / cMaxAbs;
  const cPx = cMid + compRe * cScale;
  const cPy = cMid - compIm * cScale;
  const conjPy = cMid + compIm * cScale;

  return (
    <div className="space-y-6">
      {/* Top Interactive Mode Switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wide text-indigo-700">
            Pôle Mathématiques · 1ère &amp; Terminale STI2D
          </div>
          <h2 className="text-lg font-display font-bold text-slate-900 mt-0.5">
            Analyse, Algèbre, Complexes &amp; Outils Graphiques
          </h2>
        </div>

        <div className="flex overflow-x-auto gap-1.5 bg-slate-100 p-1 rounded-xl md:flex-wrap">
          {(
            [
              ['cours', 'Cours & Formules', FunctionSquare],
              ['parabole', '2nd Degré & Tangente', Calculator],
              ['complexe', 'Complexe & Trigo', Compass],
              ['tables', 'Tables Dérivées & Trigo', Table2],
            ] as [MathsToolTab, string, React.ElementType][]
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setToolTab(id)}
              className={`flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                toolTab === id
                  ? 'bg-white text-indigo-950 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mode 1: Two-Zone Chapter Rail + Content */}
      {toolTab === 'cours' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left Sticky Navigation Rail (Horizontal Swipe Cards on Mobile) */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 space-y-2 lg:sticky lg:top-20">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 px-1 pb-2 border-b border-slate-100">
              Chapitres Mathématiques ({MATHS_CHAPTERS.length})
            </div>
            <div className="flex overflow-x-auto gap-2 pb-1 lg:flex-col lg:overflow-visible lg:pb-0 pt-1">
              {MATHS_CHAPTERS.map((chap, idx) => {
                const isSel = chap.id === activeChapter.id;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => setChapterId(chap.id)}
                    className={`min-w-[170px] lg:min-w-0 lg:w-full shrink-0 text-left p-3 min-h-[54px] rounded-xl border transition-colors cursor-pointer space-y-0.5 ${
                      isSel
                        ? 'bg-[#223632] border-[#F6CF4E] text-white'
                        : 'bg-slate-50/80 border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <div className={`flex items-center justify-between text-[11px] font-mono ${isSel ? 'text-[#F6CF4E]' : 'text-indigo-700'}`}>
                      <span>Chap. {idx + 1}</span>
                      <span>{chap.level}</span>
                    </div>
                    <div className="text-xs font-semibold leading-snug">{chap.shortTitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Interactive Stage */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="text-xs font-mono font-semibold text-indigo-700">
                    Mathématiques · {activeChapter.level}
                  </div>
                  <h3 className="text-lg sm:text-xl font-display font-bold text-slate-900 mt-0.5">
                    {activeChapter.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">{activeChapter.summary}</p>
                </div>

                {activeChapter.id === 'degre2' && (
                  <button
                    type="button"
                    onClick={() => setToolTab('parabole')}
                    className="px-3 py-2 text-xs font-semibold bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Ouvrir Traceur Δ &amp; Parabole
                  </button>
                )}
                {activeChapter.id === 'complexes_trigo' && (
                  <button
                    type="button"
                    onClick={() => setToolTab('complexe')}
                    className="px-3 py-2 text-xs font-semibold bg-indigo-700 hover:bg-indigo-800 text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Ouvrir Plan Complexe
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Notions essentielles du cours
                </div>
                <ul className="space-y-2 text-sm text-slate-700">
                  {activeChapter.keyPoints.map((kp, i) => (
                    <li
                      key={i}
                      className="p-3 bg-slate-50 border border-slate-200/80 rounded-lg leading-relaxed"
                    >
                      {kp}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 px-3 font-medium">Outil / Théorème</th>
                      <th className="py-2.5 px-3 font-medium">Expression</th>
                      <th className="py-2.5 px-3 font-medium">Domaine / Remarque</th>
                      <th className="py-2.5 px-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {activeChapter.formulas.map((fm) => (
                      <tr key={fm.label} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-medium text-slate-900">{fm.label}</td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-indigo-900">
                          {fm.expr}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-slate-500">{fm.unit}</td>
                        <td className="py-2.5 px-3 text-right">
                          {fm.eqId ? (
                            <button
                              type="button"
                              onClick={() => onOpenEquation(fm.eqId!)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-md cursor-pointer"
                            >
                              <span>Résoudre</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setToolTab(
                                  activeChapter.id === 'degre2' || activeChapter.id === 'derivation'
                                    ? 'parabole'
                                    : activeChapter.id === 'complexes_trigo'
                                      ? 'complexe'
                                      : 'tables'
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md cursor-pointer"
                            >
                              <span>Outil</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-lg space-y-1.5 text-xs text-slate-800">
                <div className="font-semibold text-indigo-950">Réflexes DS — Mathématiques STI2D</div>
                {activeChapter.dsTips.map((tip, i) => (
                  <div key={i}>→ {tip}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Interactive Parabola & Tangent Plotter */}
      {toolTab === 'parabole' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-base font-display font-bold text-slate-900">
                Solveur 2nd Degré &amp; Tangente en x₀
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                f(x) = a·x² + b·x + c · Calcule Δ, les racines (réelles ou complexes), le sommet S(α, β) et la tangente en x₀.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <MathInput label="Coefficient a" value={quadA} onChange={setQuadA} step={0.5} />
              <MathInput label="Coefficient b" value={quadB} onChange={setQuadB} step={0.5} />
              <MathInput label="Constante c" value={quadC} onChange={setQuadC} step={0.5} />
              <MathInput label="Point tangente x₀" value={tanX0} onChange={setTanX0} step={0.5} />
            </div>

            <div className="bg-slate-900 text-white rounded-xl p-4 space-y-2 text-xs font-mono">
              <div className="text-slate-400 font-sans">Résultats analytiques</div>
              <div className="text-amber-300 text-sm font-semibold">
                Δ = {quadRes.delta.toFixed(3)}
              </div>
              {quadRes.valid ? (
                <>
                  {quadRes.nature === 'two_real' && (
                    <div>
                      x₁ = {quadRes.x1?.toFixed(4)} · x₂ = {quadRes.x2?.toFixed(4)}
                    </div>
                  )}
                  {quadRes.nature === 'double_real' && (
                    <div>Racine double : x₀ = {quadRes.x1?.toFixed(4)}</div>
                  )}
                  {quadRes.nature === 'complex_conjugate' && (
                    <div>
                      z₁,₂ = {quadRes.rePart?.toFixed(3)} ± i·{quadRes.imPart?.toFixed(3)}
                    </div>
                  )}
                  <div className="text-slate-300">
                    Sommet S(α ; β) = ({quadRes.alpha.toFixed(2)} ; {quadRes.beta.toFixed(2)})
                  </div>
                  <div className="text-indigo-300">
                    Tangente en x₀={tanX0} : y = {slopeAtX0.toFixed(2)}·x{' '}
                    {fAtX0 - slopeAtX0 * tanX0 >= 0 ? '+' : '−'}{' '}
                    {Math.abs(fAtX0 - slopeAtX0 * tanX0).toFixed(2)}
                  </div>
                </>
              ) : (
                <div className="text-rose-300">{quadRes.error}</div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-bold text-slate-900">
                Courbe représentative &amp; Tangente (bleu)
              </h3>
              <span className="text-xs font-mono text-slate-500">
                f({tanX0}) = {fAtX0.toFixed(2)} · f′({tanX0}) = {slopeAtX0.toFixed(2)}
              </span>
            </div>

            <div className="border border-slate-200 rounded-lg bg-slate-50 p-3">
              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto" role="img" aria-label="Graphe fonction du second degré et tangente">
                {/* Grid */}
                {[-4, -2, 0, 2, 4].map((gx) => (
                  <line
                    key={`gx-${gx}`}
                    x1={toSvgX(gx)}
                    y1={0}
                    x2={toSvgX(gx)}
                    y2={svgH}
                    stroke={gx === 0 ? '#64748B' : '#CBD5E1'}
                    strokeWidth={gx === 0 ? 1.5 : 0.7}
                  />
                ))}
                {[-8, -4, 0, 4, 8].map((gy) => (
                  <line
                    key={`gy-${gy}`}
                    x1={0}
                    y1={toSvgY(gy)}
                    x2={svgW}
                    y2={toSvgY(gy)}
                    stroke={gy === 0 ? '#64748B' : '#CBD5E1'}
                    strokeWidth={gy === 0 ? 1.5 : 0.7}
                  />
                ))}

                {/* Tangent Line */}
                <line
                  x1={toSvgX(xMin)}
                  y1={toSvgY(tanY1)}
                  x2={toSvgX(xMax)}
                  y2={toSvgY(tanY2)}
                  stroke="#0284C7"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />

                {/* Parabola Curve */}
                <polyline
                  fill="none"
                  stroke="#4338CA"
                  strokeWidth={2.5}
                  points={parabolaPoints}
                />

                {/* Real Roots */}
                {quadRes.valid && quadRes.x1 !== undefined && quadRes.x1 >= xMin && quadRes.x1 <= xMax && (
                  <circle cx={toSvgX(quadRes.x1)} cy={toSvgY(0)} r={5} fill="#DC2626" />
                )}
                {quadRes.valid &&
                  quadRes.x2 !== undefined &&
                  quadRes.nature === 'two_real' &&
                  quadRes.x2 >= xMin &&
                  quadRes.x2 <= xMax && (
                    <circle cx={toSvgX(quadRes.x2)} cy={toSvgY(0)} r={5} fill="#DC2626" />
                  )}

                {/* Tangent point */}
                {tanX0 >= xMin && tanX0 <= xMax && (
                  <circle cx={toSvgX(tanX0)} cy={toSvgY(fAtX0)} r={5} fill="#0284C7" stroke="#FFF" strokeWidth={1.5} />
                )}

                <text x={toSvgX(0) + 6} y={14} fontSize="11" fill="#334155" fontFamily="monospace">y</text>
                <text x={svgW - 14} y={toSvgY(0) - 6} fontSize="11" fill="#334155" fontFamily="monospace">x</text>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: Interactive Complex Plane & Trigonometric Circle */}
      {toolTab === 'complexe' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-base font-display font-bold text-slate-900">
                Calculateur Nombres Complexes z = a + ib
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Conversion instantanée vers forme trigonométrique et exponentielle r·e^(iθ).
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <MathInput label="Partie réelle Re(z) = a" value={compRe} onChange={setCompRe} step={0.5} />
              <MathInput label="Partie imag. Im(z) = b" value={compIm} onChange={setCompIm} step={0.5} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                <div className="text-xs text-indigo-800">Module |z| = r</div>
                <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                  {compRes.modulus.toFixed(4)}
                </div>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="text-xs text-amber-800">Argument θ</div>
                <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                  {compRes.argDeg.toFixed(1)}°
                </div>
                <div className="text-[11px] font-mono text-slate-600">
                  ({compRes.argRad.toFixed(3)} rad)
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-900 text-white rounded-xl text-xs font-mono space-y-1.5">
              <div className="text-amber-300">
                z = {compRes.modulus.toFixed(3)} · e^(i · {compRes.argRad.toFixed(3)})
              </div>
              <div>
                Conjugué : z̄ = {compRes.conjRe} {compRes.conjIm >= 0 ? '+' : '−'}{' '}
                {Math.abs(compRes.conjIm)}i
              </div>
              <div className="text-slate-300">
                cos(θ) = {compRes.modulus > 0 ? (compRe / compRes.modulus).toFixed(3) : '1'} · sin(θ) ={' '}
                {compRes.modulus > 0 ? (compIm / compRes.modulus).toFixed(3) : '0'}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col items-center space-y-3">
            <h3 className="text-base font-display font-bold text-slate-900 self-start">
              Représentation géométrique (Vecteur OM &amp; Conjugué)
            </h3>
            <svg width={cSize} height={cSize} viewBox={`0 0 ${cSize} ${cSize}`} className="border border-slate-200 rounded-lg bg-slate-50" role="img" aria-label="Plan complexe d'Argand">
              <line x1={0} y1={cMid} x2={cSize} y2={cMid} stroke="#94A3B8" strokeWidth={1.2} />
              <line x1={cMid} y1={0} x2={cMid} y2={cSize} stroke="#94A3B8" strokeWidth={1.2} />
              <circle
                cx={cMid}
                cy={cMid}
                r={compRes.modulus * cScale}
                fill="none"
                stroke="#CBD5E1"
                strokeDasharray="4 4"
              />
              {/* Conjugate dashed */}
              <line
                x1={cMid}
                y1={cMid}
                x2={cPx}
                y2={conjPy}
                stroke="#94A3B8"
                strokeWidth={1.5}
                strokeDasharray="4 3"
              />
              <circle cx={cPx} cy={conjPy} r={4} fill="#64748B" />
              <text x={cPx + 6} y={conjPy + 4} fontSize="11" fill="#475569" fontFamily="monospace">z̄</text>

              {/* Projections */}
              <line x1={cPx} y1={cMid} x2={cPx} y2={cPy} stroke="#6366F1" strokeDasharray="3 3" />
              <line x1={cMid} y1={cPy} x2={cPx} y2={cPy} stroke="#6366F1" strokeDasharray="3 3" />

              {/* Vector OM */}
              <line x1={cMid} y1={cMid} x2={cPx} y2={cPy} stroke="#4338CA" strokeWidth={2.5} />
              <circle cx={cPx} cy={cPy} r={5} fill="#4338CA" />
              <text x={cPx + 7} y={cPy - 5} fontSize="12" fontWeight="bold" fill="#312E81" fontFamily="monospace">M(z)</text>
              <text x={cSize - 26} y={cMid - 6} fontSize="11" fill="#475569" fontFamily="monospace">Re</text>
              <text x={cMid + 6} y={14} fontSize="11" fill="#475569" fontFamily="monospace">Im</text>
            </svg>
          </div>
        </div>
      )}

      {/* Mode 4: Reference Tables (Derivatives, Primitives, Trigo) */}
      {toolTab === 'tables' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-display font-bold text-slate-900">
              Tableau des Dérivées &amp; Primitives usuelles
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 px-3 font-medium">Fonction f(x)</th>
                    <th className="py-2.5 px-3 font-medium">Dérivée f′(x)</th>
                    <th className="py-2.5 px-3 font-medium">Primitive F(x)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono">
                  {DERIVATIVES_PRIMITIVES_TABLE.map((row) => (
                    <tr key={row.fn} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{row.fn}</td>
                      <td className="py-2.5 px-3 text-indigo-800">{row.deriv}</td>
                      <td className="py-2.5 px-3 text-emerald-800">{row.prim}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-display font-bold text-slate-900">
              Valeurs remarquables Trigonométriques
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 px-3 font-medium">Degré</th>
                    <th className="py-2.5 px-3 font-medium">Radian</th>
                    <th className="py-2.5 px-3 font-medium">cos(θ)</th>
                    <th className="py-2.5 px-3 font-medium">sin(θ)</th>
                    <th className="py-2.5 px-3 font-medium">tan(θ)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono">
                  {TRIGO_VALUES_TABLE.map((row) => (
                    <tr key={row.deg} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{row.deg}</td>
                      <td className="py-2.5 px-3 text-indigo-800">{row.rad}</td>
                      <td className="py-2.5 px-3 text-slate-800">{row.cos}</td>
                      <td className="py-2.5 px-3 text-slate-800">{row.sin}</td>
                      <td className="py-2.5 px-3 text-slate-600">{row.tan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MathInput: React.FC<{
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
}> = ({ label, value, onChange, step = 1 }) => (
  <label className="block space-y-1">
    <span className="block text-xs text-slate-600">{label}</span>
    <input
      type="number"
      step={step}
      value={Number.isFinite(value) ? value : 0}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      className="w-full px-2.5 py-1.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
    />
  </label>
);
