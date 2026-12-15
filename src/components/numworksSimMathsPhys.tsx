import React from 'react';
import { solveQuadraticEquation, solveComplexNumber } from '../utils/solvers';
import type { CalcField, SubModuleId } from './numworksSimTypes';

const DERIV_ROWS = [
  "f(x) = k        → f'(x) = 0",
  "f(x) = ax + b   → f'(x) = a",
  "f(x) = xⁿ       → f'(x) = n·xⁿ⁻¹",
  "f(x) = 1/x      → f'(x) = −1/x²",
  "f(x) = √x       → f'(x) = 1/(2√x)",
  "f(x) = e^(ax)   → f'(x) = a·e^(ax)",
  "f(x) = ln(x)    → f'(x) = 1/x (x>0)",
  "f(x) = cos(ax)  → f'(x) = −a·sin(ax)",
];

const PRIM_ROWS = [
  'f(x) = k        → F(x) = k·x',
  'f(x) = xⁿ       → F(x) = xⁿ⁺¹/(n+1)',
  'f(x) = 1/x      → F(x) = ln(x) (x>0)',
  'f(x) = e^(ax)   → F(x) = e^(ax)/a',
  "f(x) = u'·e^u   → F(x) = e^u",
  "f(x) = u'/u     → F(x) = ln|u|",
  '∫[a,b] f(t)dt   = F(b) − F(a)',
];

const EXPLN_ROWS = [
  'e^(a+b)=e^a·e^b · e^(−a)=1/e^a',
  'ln(ab)=lna+lnb · ln(aⁿ)=n·lna',
  'y=e^x ⇔ x=lny · ln(1)=0 · ln(e)=1',
  'Taux τ=(y2−y1)/y1 · CM=1+τ',
  'Demi-vie e^(−kt)=0,5 ⇒ t=ln2/k',
  "Tangente : y = f'(a)(x−a) + f(a)",
];

interface RenderMPProps {
  module: SubModuleId;
  tabIndex: number;
  scrollIndex: number;
  renderEditableList: (fields: CalcField[], maxVisible?: number) => React.ReactNode;
  num: (fields: CalcField[], key: string) => number;
  quadFields: CalcField[];
  cpxFields: CalcField[];
  suiFields: CalcField[];
  mecaFields: CalcField[];
  elecFields: CalcField[];
  pcFields: CalcField[];
}

export const renderMathsPhysLcd = ({
  module,
  tabIndex,
  scrollIndex,
  renderEditableList,
  num,
  quadFields,
  cpxFields,
  suiFields,
  mecaFields,
  elecFields,
  pcFields,
}: RenderMPProps): React.ReactNode | null => {
  if (module === 'degre2') {
    const a = num(quadFields, 'a');
    const b = num(quadFields, 'b');
    const c = num(quadFields, 'c');
    const x0 = num(quadFields, 'x0');
    const res = solveQuadraticEquation(a, b, c);
    const alpha = Math.abs(a) > 1e-9 ? -b / (2 * a) : 0;
    const beta = a * alpha * alpha + b * alpha + c;
    const fx0 = a * x0 * x0 + b * x0 + c;
    const fpx0 = 2 * a * x0 + b;

    const realRoots: number[] =
      !res.valid && Math.abs(b) > 1e-9
        ? [-c / b]
        : res.valid && res.nature === 'two_real' && res.x1 !== undefined && res.x2 !== undefined
        ? [res.x1, res.x2]
        : res.valid && res.nature === 'double_real' && res.x1 !== undefined
        ? [res.x1]
        : [];

    if (tabIndex === 0) {
      return (
        <div className="h-full flex flex-col justify-between text-[9px]">
          <div className="space-y-1">
            <div className="bg-[#FFB734]/25 px-1.5 py-0.5 font-semibold text-indigo-900">
              {a}x² + ({b})x + ({c}) = 0
            </div>
            <div className="bg-slate-50 px-1.5 py-0.5">
              1) Δ = b² − 4ac = <span className="font-semibold">{res.delta.toFixed(3)}</span>
            </div>
            <div className="px-1.5 py-0.5 text-slate-800">
              2){' '}
              {!res.valid
                ? res.factorized
                : res.nature === 'two_real'
                ? `Δ > 0 ⇒ x₁ = ${res.x1?.toFixed(3)} · x₂ = ${res.x2?.toFixed(3)}`
                : res.nature === 'double_real'
                ? `Δ = 0 ⇒ Racine double x₀ = ${res.x1?.toFixed(3)}`
                : `Δ < 0 ⇒ z₁,₂ = ${res.rePart?.toFixed(2)} ± i·${res.imPart?.toFixed(2)}`}
            </div>
          </div>
          <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[8.8px] tabular-nums space-y-0.5">
            <div className="text-[#FFB734]">
              4) Sommet S({alpha.toFixed(2)} ; {beta.toFixed(2)})
            </div>
            <div>
              Tang. x₀={x0}: y = {fpx0.toFixed(2)}(x−{x0}) + ({fx0.toFixed(2)})
            </div>
          </div>
        </div>
      );
    }

    if (tabIndex === 1) {
      const xmin = alpha - 4;
      const xmax = alpha + 4;
      const pts: { x: number; y: number }[] = [];
      let ymin = 0;
      let ymax = 0;
      for (let i = 0; i <= 60; i++) {
        const x = xmin + ((xmax - xmin) * i) / 60;
        const y = a * x * x + b * x + c;
        pts.push({ x, y });
        if (y < ymin) ymin = y;
        if (y > ymax) ymax = y;
      }
      const span = Math.max(2, ymax - ymin);
      ymin -= span * 0.12;
      ymax += span * 0.12;
      const mapX = (x: number) => 6 + ((x - xmin) / (xmax - xmin)) * 288;
      const mapY = (y: number) => 112 - ((y - ymin) / (ymax - ymin)) * 106;
      const polyPts = pts.map((p) => `${mapX(p.x).toFixed(1)},${mapY(p.y).toFixed(1)}`).join(' ');
      const oy = mapY(0);
      const ox = mapX(0);

      return (
        <div className="h-full flex flex-col justify-between text-[8.8px]">
          <svg viewBox="0 0 300 118" className="w-full h-[126px] bg-slate-50 border border-slate-200">
            {oy >= 2 && oy <= 116 && <line x1="4" y1={oy} x2="296" y2={oy} stroke="#94A3B8" strokeWidth="1" />}
            {ox >= 4 && ox <= 296 && <line x1={ox} y1="2" x2={ox} y2="116" stroke="#94A3B8" strokeWidth="1" />}
            <polyline fill="none" stroke="#4338CA" strokeWidth="2" points={polyPts} />
            <line
              x1={mapX(x0 - 1.5)}
              y1={mapY(fpx0 * -1.5 + fx0)}
              x2={mapX(x0 + 1.5)}
              y2={mapY(fpx0 * 1.5 + fx0)}
              stroke="#059669"
              strokeWidth="1.3"
            />
            <circle cx={mapX(alpha)} cy={mapY(beta)} r="3.2" fill="#1D4ED8" />
            {realRoots.map((rx, i) => (
              <circle key={i} cx={mapX(rx)} cy={oy} r="3.2" fill="#DC2626" />
            ))}
          </svg>
          <div className="p-1.5 bg-slate-900 text-white rounded-[2px] tabular-nums flex justify-between">
            <span className="text-[#FFB734]">Δ = {res.delta.toFixed(2)}</span>
            <span>
              {realRoots.length > 0
                ? realRoots.map((r, i) => `x${i + 1}=${r.toFixed(2)}`).join(' · ')
                : 'Racines complexes'}
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(quadFields, 4)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734]">Δ = {res.delta.toFixed(3)}</div>
          <div>Voir ← Étapes ou Graphe</div>
        </div>
      </div>
    );
  }

  if (module === 'complexes') {
    const re = num(cpxFields, 'a');
    const im = num(cpxFields, 'b');
    const cpx = solveComplexNumber(re, im);

    if (tabIndex === 0) {
      return (
        <div className="h-full flex flex-col justify-between text-[9px]">
          <div className="space-y-1">
            <div className="bg-[#FFB734]/25 px-1.5 py-0.5 font-semibold text-indigo-900">
              z = {re} + i·({im})
            </div>
            <div className="bg-slate-50 px-1.5 py-0.5">
              1) |z| = √(a² + b²) = <span className="font-semibold">{cpx.modulus.toFixed(3)}</span>
            </div>
            <div className="px-1.5 py-0.5 text-blue-800">
              2) cosθ = {cpx.modulus > 1e-9 ? (re / cpx.modulus).toFixed(3) : '0'} · sinθ ={' '}
              {cpx.modulus > 1e-9 ? (im / cpx.modulus).toFixed(3) : '0'}
            </div>
            <div className="px-1.5 py-0.5 text-rose-700">
              3) arg(z) = {cpx.argRad.toFixed(3)} rad ({cpx.argDeg.toFixed(1)}°)
            </div>
          </div>
          <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[8.8px] tabular-nums">
            <div className="text-[#FFB734]">
              4) z = {cpx.modulus.toFixed(2)} · e^(i·{cpx.argRad.toFixed(2)})
            </div>
            <div>cos²θ + sin²θ = 1 · e^(iπ) = −1</div>
          </div>
        </div>
      );
    }

    if (tabIndex === 1) {
      const rPx = 42;
      const cx = 70;
      const cy = 62;
      const vx = cpx.modulus > 1e-9 ? cx + (re / cpx.modulus) * rPx : cx;
      const vy = cpx.modulus > 1e-9 ? cy - (im / cpx.modulus) * rPx : cy;
      return (
        <div className="h-full flex flex-col justify-between text-[8.5px]">
          <div className="grid grid-cols-[144px_1fr] gap-2 items-center">
            <svg viewBox="0 0 140 124" className="w-full h-[124px] bg-slate-50 border border-slate-200">
              <line x1="8" y1={cy} x2="132" y2={cy} stroke="#94A3B8" strokeWidth="1" />
              <line x1={cx} y1="6" x2={cx} y2="118" stroke="#94A3B8" strokeWidth="1" />
              <circle cx={cx} cy={cy} r={rPx} fill="none" stroke="#CBD5E1" strokeWidth="1" />
              <line x1={vx} y1={cy} x2={vx} y2={vy} stroke="#1D4ED8" strokeDasharray="2 2" strokeWidth="1" />
              <line x1={cx} y1={vy} x2={vx} y2={vy} stroke="#1D4ED8" strokeDasharray="2 2" strokeWidth="1" />
              <line x1={cx} y1={cy} x2={vx} y2={vy} stroke="#DC2626" strokeWidth="2" />
              <circle cx={vx} cy={vy} r="3" fill="#DC2626" />
              <text x="120" y={cy - 4} fontSize="8" fill="#64748B">Re</text>
              <text x={cx + 4} y="14" fontSize="8" fill="#64748B">Im</text>
            </svg>
            <div className="space-y-1 font-mono text-[8.5px]">
              <div className="font-semibold text-indigo-800">Valeurs Trigo :</div>
              <div>0   : 1 · 0</div>
              <div>π/6 : √3/2 · 1/2</div>
              <div>π/4 : √2/2 · √2/2</div>
              <div>π/3 : 1/2 · √3/2</div>
              <div>π/2 : 0 · 1</div>
            </div>
          </div>
          <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums flex justify-between">
            <span className="text-[#FFB734]">|z| = {cpx.modulus.toFixed(3)}</span>
            <span>θ = {cpx.argDeg.toFixed(1)}°</span>
          </div>
        </div>
      );
    }

    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(cpxFields)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734]">
            |z|={cpx.modulus.toFixed(3)} · arg={cpx.argRad.toFixed(3)} rad
          </div>
        </div>
      </div>
    );
  }

  if (module === 'derivees') {
    const rows = tabIndex === 0 ? DERIV_ROWS : tabIndex === 1 ? PRIM_ROWS : EXPLN_ROWS;
    const sel = scrollIndex % rows.length;
    const start = Math.max(0, sel - 5);
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">
          {rows.slice(start, start + 6).map((row, idx) => {
            const realIdx = start + idx;
            return (
              <div
                key={row}
                className={`px-1.5 py-[3px] text-[9px] rounded-[2px] ${
                  realIdx === sel ? 'bg-[#FFB734]/25 font-semibold' : 'bg-slate-50'
                }`}
              >
                {row}
              </div>
            );
          })}
        </div>
        <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
          ↑↓ Défiler · ←→ Dérivées / Primit. / Exp-Ln
        </div>
      </div>
    );
  }

  if (module === 'suites') {
    const isGeo = Math.round(num(suiFields, 'type')) % 2 !== 0;
    const u0 = num(suiFields, 'u0');
    const rq = num(suiFields, 'rq');
    const n = Math.max(0, Math.floor(num(suiFields, 'n')));
    const un = isGeo ? u0 * Math.pow(rq, n) : u0 + n * rq;
    const sn = isGeo
      ? Math.abs(1 - rq) > 1e-9
        ? (u0 * (1 - Math.pow(rq, n + 1))) / (1 - rq)
        : u0 * (n + 1)
      : ((n + 1) * (u0 + un)) / 2;

    if (tabIndex === 0) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50 text-blue-800">Arithmétique : uₙ₊₁ = uₙ + r · uₙ = u₀ + n·r</div>
          <div className="p-1 bg-slate-50">Somme Arith. : S = (nb termes)·(u₀ + uₙ)/2</div>
          <div className="p-1 bg-slate-50 text-rose-700">Géométrique : uₙ₊₁ = q·uₙ · uₙ = u₀·qⁿ</div>
          <div className="p-1 bg-[#FFB734]/20">Somme Géom. : S = u₀·(1 − qⁿ⁺¹)/(1 − q)</div>
        </div>
      );
    }
    if (tabIndex === 1) {
      return (
        <div className="h-full flex flex-col justify-between">
          <div className="space-y-0.5">{renderEditableList(suiFields, 4)}</div>
          <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
            <div className="text-[#FFB734]">
              {isGeo ? 'Géom.' : 'Arith.'} u({n}) = {un.toFixed(3)}
            </div>
            <div>Somme S = {sn.toFixed(3)}</div>
          </div>
        </div>
      );
    }
    return (
      <div className="space-y-1.5 text-[9px]">
        <div className="font-semibold text-indigo-800">
          {isGeo ? 'Suite Géométrique pas-à-pas :' : 'Suite Arithmétique pas-à-pas :'}
        </div>
        <div className="p-1 bg-slate-50">
          1) {isGeo ? `u(${n}) = ${u0}×${rq}^${n}` : `u(${n}) = ${u0} + ${n}×${rq}`} = {un.toFixed(3)}
        </div>
        <div className="p-1 bg-slate-50">2) Nombre de termes (0 à {n}) = {n + 1}</div>
        <div className="p-1 bg-[#FFB734]/20 font-semibold">3) Somme totale S = {sn.toFixed(3)}</div>
      </div>
    );
  }

  if (module === 'meca_pc') {
    if (tabIndex === 0) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50 text-blue-800">Ec = ½·m·v² (J) · g = 9,81 m/s²</div>
          <div className="p-1 bg-slate-50">Ep = m·g·h (J) · Em = Ec + Ep</div>
          <div className="p-1 bg-slate-50 text-rose-700">Chute libre : v = √(2·g·h) (m/s)</div>
          <div className="p-1 bg-slate-50">Pression : p = F/S (Pa) · Archimède Fa = ρVg</div>
        </div>
      );
    }
    if (tabIndex === 1) {
      const m = num(mecaFields, 'm');
      const v = num(mecaFields, 'v');
      const h = num(mecaFields, 'h');
      const ec = 0.5 * m * v * v;
      const ep = m * 9.81 * h;
      const vc = h >= 0 ? Math.sqrt(2 * 9.81 * h) : 0;
      return (
        <div className="h-full flex flex-col justify-between">
          <div className="space-y-0.5">{renderEditableList(mecaFields)}</div>
          <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
            <div className="text-[#FFB734]">
              Ec={ec.toFixed(1)} J · Ep={ep.toFixed(1)} J
            </div>
            <div>
              Em={(ec + ep).toFixed(1)} J · v_chute={vc.toFixed(2)} m/s
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="space-y-1 text-[9px]">
        <div className="p-1 bg-slate-50 text-blue-800">Débit volumique : Qv = S · v (m³/s)</div>
        <div className="p-1 bg-slate-50">Continuité : S₁·v₁ = S₂·v₂</div>
        <div className="p-1 bg-slate-50 text-rose-700">Hydrostatique : pB − pA = ρ·g·h</div>
        <div className="p-1 bg-[#FFB734]/20">1 bar = 10⁵ Pa · Eau ρ = 1000 kg/m³</div>
      </div>
    );
  }

  if (module === 'elec_rc') {
    const Ue = num(elecFields, 'Ue');
    const R1 = num(elecFields, 'R1') * 1000;
    const R2 = num(elecFields, 'R2') * 1000;
    const C = num(elecFields, 'C') * 1e-6;
    const Us = R1 + R2 > 0 ? (Ue * R2) / (R1 + R2) : 0;
    const tauMs = R1 * C * 1000;

    if (tabIndex === 0) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50 text-blue-800">Loi d&apos;Ohm : U = R·I · Puissance P = U·I</div>
          <div className="p-1 bg-slate-50 text-rose-700">Pont Diviseur : Us = Ue · R₂ / (R₁ + R₂)</div>
          <div className="p-1 bg-slate-50 text-teal-800">Dipôle RC : τ = R·C (en secondes)</div>
          <div className="p-1 bg-[#FFB734]/20">63% à t = τ · 99% à t = 5τ · fc = 1/(2πRC)</div>
        </div>
      );
    }
    if (tabIndex === 1) {
      const pts = Array.from({ length: 50 }, (_, i) => {
        const ratio = (5 * i) / 49;
        const x = 22 + (264 * i) / 49;
        const y = 96 - (1 - Math.exp(-ratio)) * 82;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
      return (
        <div className="h-full flex flex-col justify-between text-[8.8px]">
          <svg viewBox="0 0 300 108" className="w-full h-[116px] bg-slate-50 border border-slate-200">
            <line x1="22" y1="96" x2="290" y2="96" stroke="#0F172A" strokeWidth="1" />
            <line x1="22" y1="8" x2="22" y2="96" stroke="#0F172A" strokeWidth="1" />
            <line x1="22" y1="44" x2="75" y2="44" stroke="#DC2626" strokeDasharray="3 2" strokeWidth="1" />
            <line x1="75" y1="44" x2="75" y2="96" stroke="#DC2626" strokeDasharray="3 2" strokeWidth="1" />
            <polyline fill="none" stroke="#1D4ED8" strokeWidth="2" points={pts} />
            <text x="26" y="40" fontSize="8" fill="#DC2626">0.63·E</text>
            <text x="26" y="18" fontSize="8" fill="#1D4ED8">E={Ue}V</text>
            <text x="68" y="106" fontSize="8" fill="#DC2626">τ</text>
            <text x="260" y="106" fontSize="8" fill="#0F172A">5τ</text>
          </svg>
          <div className="p-1.5 bg-slate-900 text-white rounded-[2px] tabular-nums">
            <span className="text-[#FFB734]">
              τ = R₁·C = {tauMs.toFixed(1)} ms · 5τ = {(5 * tauMs).toFixed(1)} ms
            </span>
          </div>
        </div>
      );
    }
    const fc = tauMs > 1e-9 ? 1000 / (2 * Math.PI * tauMs) : 0;
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(elecFields, 4)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734]">
            Us_div = {Us.toFixed(2)} V · I = {(R1 + R2 > 0 ? (1000 * Ue) / (R1 + R2) : 0).toFixed(2)} mA
          </div>
          <div>
            τ = {tauMs.toFixed(1)} ms · fc = {fc.toFixed(2)} Hz
          </div>
        </div>
      </div>
    );
  }

  if (module === 'son_chimie') {
    if (tabIndex === 0) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50 text-blue-800">Son : L = 10·log₁₀(I / 10⁻¹²) (dB)</div>
          <div className="p-1 bg-slate-50">2 sources = +3 dB · Distance ×2 = −6 dB</div>
          <div className="p-1 bg-slate-50 text-rose-700">Snell-Descartes : n₁·sin(i₁) = n₂·sin(i₂)</div>
          <div className="p-1 bg-[#FFB734]/20">Photon : E = h·f = h·c/λ · Doppler Δf/f₀ = v/c</div>
        </div>
      );
    }
    if (tabIndex === 1) {
      return (
        <div className="space-y-1 text-[9px]">
          <div className="p-1 bg-slate-50 text-teal-800">Quantité de matière : n = m / M (mol)</div>
          <div className="p-1 bg-slate-50">Concentration : C = n / V (mol/L)</div>
          <div className="p-1 bg-slate-50 text-rose-700">pH = −log₁₀[H₃O⁺] · [H₃O⁺] = 10⁻ᵖᴴ</div>
          <div className="p-1 bg-[#FFB734]/20">Dilution C₁V₁ = C₂V₂ · Redox Q = I·t = n(e⁻)·F</div>
        </div>
      );
    }
    const m = num(pcFields, 'm');
    const M = num(pcFields, 'M');
    const V = num(pcFields, 'V');
    const pH = num(pcFields, 'pH');
    const nMol = M > 0 ? m / M : 0;
    const conc = V > 0 ? nMol / V : 0;
    const h3oMmol = Math.pow(10, -pH) * 1000;
    return (
      <div className="h-full flex flex-col justify-between">
        <div className="space-y-0.5">{renderEditableList(pcFields, 4)}</div>
        <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
          <div className="text-[#FFB734]">
            n = {nMol.toFixed(4)} mol · C = {conc.toFixed(3)} mol/L
          </div>
          <div>
            [H₃O⁺] = 10⁻^{pH} = {h3oMmol.toFixed(3)} mmol/L
          </div>
        </div>
      </div>
    );
  }

  return null;
};
