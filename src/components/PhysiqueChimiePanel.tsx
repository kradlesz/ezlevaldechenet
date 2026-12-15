import React, { useMemo, useState } from 'react';
import { ArrowRight, Atom, BookOpen, FlaskConical, Volume2, Zap } from 'lucide-react';
import {
  PHYSICS_CONSTANTS_TABLE,
  PHYSIQUE_CHAPTERS,
  type PhysiqueChapter,
} from '../data/mathsPhysiqueData';
import {
  solvePhAndConcentration,
  solveSoundLevel,
  solveVoltageDivider,
} from '../utils/solvers';

interface PhysiqueChimiePanelProps {
  initialChapterId?: PhysiqueChapter['id'];
  onOpenEquation: (eqId: string) => void;
}

type PhysToolTab = 'cours' | 'elec_rc' | 'son_ph' | 'constantes';

export const PhysiqueChimiePanel: React.FC<PhysiqueChimiePanelProps> = ({
  initialChapterId,
  onOpenEquation,
}) => {
  const [chapterId, setChapterId] = useState<PhysiqueChapter['id']>(
    initialChapterId ?? 'meca_energie'
  );
  const [toolTab, setToolTab] = useState<PhysToolTab>('cours');

  // Electricité & RC state
  const [ueV, setUeV] = useState(12);
  const [r1Ohm, setR1Ohm] = useState(1000);
  const [r2Ohm, setR2Ohm] = useState(2200);
  const [rcCapuF, setRcCapuF] = useState(470);

  // Sound & pH state
  const [soundExp, setSoundExp] = useState(-4); // 10^soundExp W/m²
  const [phExp, setPhExp] = useState(3.2); // [H3O+] = 10^-phExp mol/L

  React.useEffect(() => {
    if (initialChapterId) {
      setChapterId(initialChapterId);
      setToolTab('cours');
    }
  }, [initialChapterId]);

  const activeChapter =
    PHYSIQUE_CHAPTERS.find((c) => c.id === chapterId) ?? PHYSIQUE_CHAPTERS[0];

  const divRes = useMemo(
    () => solveVoltageDivider(ueV, r1Ohm, r2Ohm),
    [ueV, r1Ohm, r2Ohm]
  );

  const tauSec = (Math.max(r1Ohm, 1) * Math.max(rcCapuF, 0.1)) / 1e6;

  const soundIntensity = Math.pow(10, soundExp);
  const soundRes = useMemo(() => solveSoundLevel(soundIntensity), [soundIntensity]);

  const concH3O = Math.pow(10, -phExp);
  const phRes = useMemo(() => solvePhAndConcentration(concH3O), [concH3O]);

  // RC Curve SVG points (0 to 5*tau)
  const rcPoints = useMemo(() => {
    const pts: string[] = [];
    const w = 440;
    const h = 150;
    for (let i = 0; i <= 50; i++) {
      const k = (5 * i) / 50; // t / tau in [0..5]
      const x = 36 + (k / 5) * (w - 56);
      const yRatio = 1 - Math.exp(-k);
      const y = h - 20 - yRatio * (h - 40);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  return (
    <div className="space-y-6">
      {/* Top Interactive Mode Switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wide text-teal-700">
            Pôle Physique-Chimie · 1ère &amp; Terminale STI2D
          </div>
          <h2 className="text-lg font-display font-bold text-slate-900 mt-0.5">
            Mécanique, Thermodynamique, Électricité, Ondes &amp; Chimie
          </h2>
        </div>

        <div className="flex overflow-x-auto gap-1.5 bg-slate-100 p-1 rounded-xl md:flex-wrap">
          {(
            [
              ['cours', 'Cours & Formules', BookOpen],
              ['elec_rc', 'Élec & Charge RC', Zap],
              ['son_ph', 'Acoustique dB & pH', Volume2],
              ['constantes', 'Constantes SI', Atom],
            ] as [PhysToolTab, string, React.ElementType][]
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setToolTab(id)}
              className={`flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                toolTab === id
                  ? 'bg-white text-teal-950 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mode 1: Two-Zone Chapter Rail + Clickable Formulas */}
      {toolTab === 'cours' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 space-y-2 lg:sticky lg:top-20">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 px-1 pb-2 border-b border-slate-100">
              Thèmes Physique-Chimie ({PHYSIQUE_CHAPTERS.length})
            </div>
            <div className="flex overflow-x-auto gap-2 pb-1 lg:flex-col lg:overflow-visible lg:pb-0 pt-1">
              {PHYSIQUE_CHAPTERS.map((chap, idx) => {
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
                    <div className={`flex items-center justify-between text-[11px] font-mono ${isSel ? 'text-[#F6CF4E]' : 'text-teal-800'}`}>
                      <span>Thème {idx + 1}</span>
                      <span>{chap.level}</span>
                    </div>
                    <div className="text-xs font-semibold leading-snug">{chap.shortTitle}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="text-xs font-mono font-semibold text-teal-700">
                    Physique-Chimie · {activeChapter.level}
                  </div>
                  <h3 className="text-lg sm:text-xl font-display font-bold text-slate-900 mt-0.5">
                    {activeChapter.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">{activeChapter.summary}</p>
                </div>

                {activeChapter.id === 'elec_ac_rc' && (
                  <button
                    type="button"
                    onClick={() => setToolTab('elec_rc')}
                    className="px-3 py-2 text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Simulateur Diviseur &amp; RC
                  </button>
                )}
                {(activeChapter.id === 'ondes_acoustique' || activeChapter.id === 'chimie_materiaux') && (
                  <button
                    type="button"
                    onClick={() => setToolTab('son_ph')}
                    className="px-3 py-2 text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Simulateur dB &amp; pH
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Lois &amp; Principes fondamentaux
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
                      <th className="py-2.5 px-3 font-medium">Loi / Grandeur</th>
                      <th className="py-2.5 px-3 font-medium">Formule</th>
                      <th className="py-2.5 px-3 font-medium">Unités SI</th>
                      <th className="py-2.5 px-3 font-medium text-right">Calculer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {activeChapter.formulas.map((fm) => (
                      <tr key={fm.label} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-3 font-medium text-slate-900">{fm.label}</td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-teal-900">
                          {fm.expr}
                        </td>
                        <td className="py-2.5 px-3 text-xs text-slate-500">{fm.unit}</td>
                        <td className="py-2.5 px-3 text-right">
                          {fm.eqId ? (
                            <button
                              type="button"
                              onClick={() => onOpenEquation(fm.eqId!)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 rounded-md cursor-pointer"
                            >
                              <span>Résoudre</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setToolTab('son_ph')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md cursor-pointer"
                            >
                              <span>Simuler</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-teal-50/70 border border-teal-200 rounded-lg space-y-1.5 text-xs text-slate-800">
                <div className="font-semibold text-teal-950">Réflexes DS — Physique-Chimie STI2D</div>
                {activeChapter.dsTips.map((tip, i) => (
                  <div key={i}>→ {tip}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Interactive Electrical Voltage Divider + RC Charging Curve */}
      {toolTab === 'elec_rc' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div>
              <h3 className="text-base font-display font-bold text-slate-900">
                Pont Diviseur &amp; Dipôle RC (τ = R₁·C)
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Ajustez Ue, R1, R2 et C pour observer la tension de sortie Us et la réponse indicielle du condensateur.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <PhysInput label="Tension entrée Ue" unit="V" value={ueV} onChange={setUeV} step={0.5} />
              <PhysInput label="Résistance R1" unit="Ω" value={r1Ohm} onChange={setR1Ohm} step={100} />
              <PhysInput label="Résistance R2" unit="Ω" value={r2Ohm} onChange={setR2Ohm} step={100} />
              <PhysInput label="Condensateur C" unit="µF" value={rcCapuF} onChange={setRcCapuF} step={10} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-lg">
                <div className="text-xs text-teal-800">Tension Us (sur R2)</div>
                <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                  {divRes.us_V.toFixed(2)} V
                </div>
                <div className="text-[11px] font-mono text-slate-600">
                  I = {divRes.i_mA.toFixed(2)} mA
                </div>
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="text-xs text-amber-800">Constante τ = R₁·C</div>
                <div className="text-lg font-mono font-bold text-slate-900 tabular-nums">
                  {tauSec < 1 ? `${(tauSec * 1000).toFixed(1)} ms` : `${tauSec.toFixed(3)} s`}
                </div>
                <div className="text-[11px] font-mono text-slate-600">
                  5τ = {(5 * tauSec).toFixed(3)} s
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenEquation('phys_rc')}
              className="w-full py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer"
            >
              Isoler une inconnue dans τ = R · C →
            </button>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-display font-bold text-slate-900">
              Courbe de charge du condensateur u_c(t) = E·(1 − e^(−t/τ))
            </h3>
            <div className="border border-slate-200 rounded-lg bg-slate-50 p-3">
              <svg viewBox="0 0 440 155" className="w-full h-auto" role="img" aria-label="Courbe de charge exponentielle RC">
                <line x1={36} y1={130} x2={425} y2={130} stroke="#64748B" strokeWidth={1.5} />
                <line x1={36} y1={16} x2={36} y2={130} stroke="#64748B" strokeWidth={1.5} />
                {/* Asymptote E */}
                <line x1={36} y1={20} x2={420} y2={20} stroke="#0F766E" strokeDasharray="5 4" strokeWidth={1.2} />
                <text x={8} y={24} fontSize="10" fontFamily="monospace" fill="#0F766E">{ueV}V</text>

                {/* 63% marker at t = tau */}
                <line x1={36 + 76.8} y1={130} x2={36 + 76.8} y2={60.5} stroke="#D97706" strokeDasharray="3 3" />
                <line x1={36} y1={60.5} x2={36 + 76.8} y2={60.5} stroke="#D97706" strokeDasharray="3 3" />
                <circle cx={36 + 76.8} cy={60.5} r={4} fill="#D97706" />
                <text x={36 + 82} y={64} fontSize="10" fontFamily="monospace" fill="#B45309">
                  t=τ → 63% ({(0.632 * ueV).toFixed(1)}V)
                </text>

                {/* Curve */}
                <polyline fill="none" stroke="#0F766E" strokeWidth={2.5} points={rcPoints} />

                <text x={36 + 72} y={145} fontSize="10" fontFamily="monospace" fill="#475569">τ</text>
                <text x={410} y={145} fontSize="10" fontFamily="monospace" fill="#475569">5τ</text>
              </svg>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-700">
              Diviseur à vide : Us = Ue × R₂/(R₁ + R₂) = {ueV} × {r2Ohm}/({r1Ohm + r2Ohm}) ={' '}
              <strong>{divRes.us_V.toFixed(2)} V</strong>
            </div>
          </div>
        </div>
      )}

      {/* Mode 3: Sound dB Simulator & pH Scale */}
      {toolTab === 'son_ph' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Acoustique */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-bold text-slate-900">
                Niveau d&apos;intensité sonore L = 10·log₁₀(I / I₀)
              </h3>
              <span className="text-xs font-mono font-semibold text-teal-800">
                {soundRes.isDanger ? '▲ SEUIL RISQUE ≥ 85 dB' : '● CONFORT AUDITIF'}
              </span>
            </div>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Exposant intensité I = 10^k W/m² (I₀ = 10⁻¹²)</span>
                <span className="font-mono font-semibold text-slate-900">
                  I = 10^{soundExp} W/m²
                </span>
              </div>
              <input
                type="range"
                min={-12}
                max={1}
                step={0.5}
                value={soundExp}
                onChange={(e) => setSoundExp(parseFloat(e.target.value))}
                className="w-full accent-teal-700 cursor-pointer"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-slate-900 text-white rounded-lg">
                <div className="text-xs text-slate-400">Niveau L</div>
                <div className="text-2xl font-mono font-bold text-amber-300 tabular-nums">
                  {soundRes.levelDb.toFixed(1)} dB
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs text-slate-500">À distance ×2 (−6 dB)</div>
                <div className="text-xl font-mono font-bold text-slate-900 tabular-nums">
                  {soundRes.levelDoubleDistDb.toFixed(1)} dB
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3">
              Astuce DS : Deux sources identiques ajoutent <strong>+3 dB</strong> (L_tot = L₁ + 3).
            </div>
          </div>

          {/* pH & Chimie */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-display font-bold text-slate-900 flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-teal-700" />
                <span>Échelle pH = −log₁₀([H₃O⁺])</span>
              </h3>
              <span className="text-xs font-mono font-semibold text-slate-800">
                Milieu : {phRes.nature}
              </span>
            </div>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Concentration [H₃O⁺] = 10^(−pH) mol/L</span>
                <span className="font-mono font-semibold text-slate-900">
                  pH = {phRes.pH.toFixed(1)}
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={13.5}
                step={0.1}
                value={phExp}
                onChange={(e) => setPhExp(parseFloat(e.target.value))}
                className="w-full accent-teal-700 cursor-pointer"
              />
            </label>

            {/* Clean pH Scale Visual */}
            <div className="space-y-1.5">
              <div className="h-4 rounded-md overflow-hidden flex border border-slate-200">
                <div className="flex-1 bg-rose-500/80" title="Acide 0-4" />
                <div className="flex-1 bg-amber-400/80" title="Faiblement acide 4-6.8" />
                <div className="w-8 bg-emerald-500/80" title="Neutre 7" />
                <div className="flex-1 bg-sky-400/80" title="Faiblement basique" />
                <div className="flex-1 bg-indigo-600/80" title="Basique" />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-slate-500">
                <span>0 (Acide fort)</span>
                <span>7 (Neutre)</span>
                <span>14 (Base forte)</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-slate-500 font-sans">[H₃O⁺]</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {concH3O.toExponential(2)} mol/L
                </div>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-slate-500 font-sans">pOH (= 14 − pH)</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {phRes.pOH.toFixed(1)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 4: Constants Table */}
      {toolTab === 'constantes' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-display font-bold text-slate-900">
            Constantes Physiques &amp; Chimiques indispensables
          </h3>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 px-3 font-medium">Symbole</th>
                  <th className="py-2.5 px-3 font-medium">Grandeur / Constante</th>
                  <th className="py-2.5 px-3 font-medium">Valeur &amp; Unité SI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {PHYSICS_CONSTANTS_TABLE.map((c) => (
                  <tr key={c.symbol} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-mono font-bold text-teal-800">{c.symbol}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-900">{c.name}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-700">{c.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const PhysInput: React.FC<{
  label: string;
  unit: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
}> = ({ label, unit, value, onChange, step = 1 }) => (
  <label className="block space-y-1">
    <span className="flex items-center justify-between text-xs text-slate-600">
      <span>{label}</span>
      <span className="font-mono text-[11px] text-slate-400">{unit}</span>
    </span>
    <input
      type="number"
      step={step}
      value={Number.isFinite(value) ? value : 0}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      className="w-full px-2.5 py-1.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-teal-500"
    />
  </label>
);
