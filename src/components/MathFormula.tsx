import React from 'react';

interface FracProps {
  num: React.ReactNode;
  den: React.ReactNode;
  className?: string;
}

export const Frac: React.FC<FracProps> = ({ num, den, className = '' }) => (
  <span className={`inline-flex flex-col items-center align-middle mx-1 leading-none ${className}`}>
    <span className="px-1 pb-[2px] border-b border-slate-800 text-[0.92em]">{num}</span>
    <span className="px-1 pt-[2px] text-[0.92em]">{den}</span>
  </span>
);

export const Vec: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="inline-flex flex-col items-center leading-none align-baseline">
    <span className="text-[0.65em] -mb-[3px] select-none">→</span>
    <span>{children}</span>
  </span>
);

interface TorseurMatrixProps {
  r: [string, string, string];
  m: [string, string, string];
  point?: string;
  compact?: boolean;
}

export const TorseurMatrix: React.FC<TorseurMatrixProps> = ({ r, m, point = 'A', compact = false }) => {
  const cellCls = compact ? 'px-1.5 py-[1px] text-[10px]' : 'px-2 py-0.5 text-xs';
  return (
    <div className="inline-flex items-center font-mono text-slate-900">
      <span className="text-lg font-light text-slate-400 mr-0.5">{'{'}</span>
      <div className="grid grid-cols-2 gap-x-2 text-center">
        {r.map((rv, idx) => (
          <React.Fragment key={idx}>
            <span className={`${cellCls} ${rv !== '0' ? 'text-blue-700 font-semibold' : 'text-slate-400'}`}>
              {rv}
            </span>
            <span className={`${cellCls} ${m[idx] !== '0' ? 'text-rose-700 font-semibold' : 'text-slate-400'}`}>
              {m[idx]}
            </span>
          </React.Fragment>
        ))}
      </div>
      <span className="text-lg font-light text-slate-400 ml-0.5">{'}'}</span>
      <sub className="text-[10px] text-slate-500 ml-0.5">{point}</sub>
    </div>
  );
};

export const FormulaRenderer: React.FC<{ formulaId: string; fallback: string }> = ({
  formulaId,
  fallback,
}) => {
  const base = 'font-mono text-sm text-slate-900 inline-flex flex-wrap items-center gap-1';

  switch (formulaId) {
    case 'pfs_eq':
      return (
        <span className={base}>
          ∑ <Vec>F</Vec><sub>ext</sub> = <Vec>0</Vec> &nbsp; et &nbsp; ∑ <Vec>M</Vec><sub>A</sub>(<Vec>F</Vec><sub>ext</sub>) = <Vec>0</Vec>
        </span>
      );
    case 'pam':
      return (
        <span className={base}>
          <Vec>F</Vec>(1 → 2) = − <Vec>F</Vec>(2 → 1)
        </span>
      );
    case 'poids':
      return (
        <span className={base}>
          P = m · g &nbsp;(g = 9,81 m/s²)
        </span>
      );
    case 'rdm_trac':
      return (
        <span className={base}>
          σ = <Frac num="N" den="S" /> ≤ R<sub>pe</sub> = <Frac num={<>R<sub>e</sub></>} den="s" />
        </span>
      );
    case 'rdm_hooke':
      return (
        <span className={base}>
          σ = E · ε &nbsp; avec &nbsp; ε = <Frac num="l − l₀" den="l₀" /> = <Frac num="Δl" den="l₀" />
        </span>
      );
    case 'rdm_flex':
      return (
        <span className={base}>
          σ = − <Frac num={<>M<sub>fz</sub></>} den={<>I<sub>Gz</sub></>} /> · y &nbsp; | &nbsp;
          I<sub>Gz</sub>(rect) = <Frac num="b · h³" den="12" /> &nbsp; | &nbsp;
          I<sub>Gz</sub>(rond) = <Frac num="π · d⁴" den="64" />
        </span>
      );
    case 'rdm_poutre':
      return (
        <div className="space-y-1.5 font-mono text-xs text-slate-900">
          <div>
            <strong>Cas 1 (q) :</strong> R<sub>A</sub> = <Frac num="q·L" den="2" /> · M₀ = <Frac num="q·L²" den="8" /> · f = <Frac num="−5·q·L⁴" den="384·E·I" />
          </div>
          <div>
            <strong>Cas 2 (P en a) :</strong> R<sub>A</sub> = <Frac num="P·b" den="L" /> · M₀ = <Frac num="P·a·b" den="L" /> · f<sub>a</sub> = <Frac num="−P·a²·b²" den="3·E·I·L" />
          </div>
        </div>
      );
    case 'mcc_p':
      return (
        <span className={base}>
          P<sub>a</sub> = U · I &nbsp;·&nbsp; P<sub>u</sub> = C · ω &nbsp;·&nbsp; η = <Frac num={<>P<sub>u</sub></>} den={<>P<sub>a</sub></>} />
        </span>
      );
    case 'mcc_eq':
      return (
        <span className={base}>
          U = E + R·i &nbsp;·&nbsp; E = K<sub>e</sub>·ω &nbsp;·&nbsp; C = K<sub>c</sub>·i
        </span>
      );
    case 'mcc_red':
      return (
        <span className={base}>
          ω = <Frac num="2·π·N" den="60" /> &nbsp;·&nbsp; k = <Frac num="ωₛ" den="ωₑ" /> = <Frac num="Z₁" den="Z₂" /> = <Frac num="R₁" den="R₂" /> &nbsp;·&nbsp; V = ω·R
        </span>
      );
    case 'frot_adh':
      return (
        <span className={base}>
          <Frac num="T" den="N" /> ≤ μ = tan(φ₀) &nbsp;·&nbsp; T<sub>a</sub> = μ·N
        </span>
      );
    case 'frot_glis':
      return (
        <span className={base}>
          f = <Frac num={<>T<sub>g</sub></>} den="N" /> = tan(φ)
        </span>
      );
    case 'fm_eq':
      return (
        <span className={base}>
          s(t) = A<sub>p</sub> · cos[ ω<sub>p</sub>·t + <Frac num="Δf" den={<>f<sub>m</sub></>} /> · sin(ω<sub>m</sub>·t) ]
        </span>
      );
    case 'fm_params':
      return (
        <span className={base}>
          f<sub>p</sub> = <Frac num="f₁ + f₂" den="2" /> &nbsp;·&nbsp; Δf = <Frac num="f₁ − f₂" den="2" /> &nbsp;·&nbsp; f = <Frac num="1" den="T" />
        </span>
      );
    case 'fm_lambda':
      return (
        <span className={base}>
          λ = <Frac num="c" den="f" /> &nbsp;(c = 3 × 10⁸ m/s)
        </span>
      );
    case 'fc_faero':
      return (
        <span className={base}>
          F<sub>aéro</sub> = <Frac num="1" den="2" /> · ρ<sub>air</sub> · V² · C<sub>x</sub> · S
        </span>
      );
    case 'fc_troues':
      return (
        <span className={base}>
          T<sub>roues</sub> = λ·m·g·cos(α) + R·m·a + R·m·g·sin(α) + R·F<sub>aéro</sub>
        </span>
      );
    case 'fc_tmot':
      return (
        <span className={base}>
          T<sub>mot</sub> = <Frac num={<>T<sub>roues</sub> · k</>} den={<>η<sub>T</sub></>} /> &nbsp;·&nbsp; ω<sub>m</sub> = <Frac num="V" den="R · k" /> &nbsp;·&nbsp; P<sub>mot</sub> = T<sub>mot</sub> · ω<sub>m</sub>
        </span>
      );
    case 'fc_auton':
      return (
        <span className={base}>
          Autonomie = 10,6 × <Frac num={<>DoD · E<sub>nom</sub></>} den={<>W<sub>bat</sub></>} />
        </span>
      );
    default:
      return <span className={base}>{fallback}</span>;
  }
};
