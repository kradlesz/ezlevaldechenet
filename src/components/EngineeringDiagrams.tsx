import React from 'react';

const BLUE = '#1D4ED8';
const RED = '#DC2626';
const SLATE = '#0F172A';
const MUTED = '#64748B';
const TEAL = '#0F766E';
const PURPLE = '#6D28D9';
const GOLD = '#D97706';

interface LiaisonSvgProps {
  id: string;
  mode?: '2d' | '3d';
}

export const LiaisonDiagramSvg: React.FC<LiaisonSvgProps> = ({ id, mode = '2d' }) => {
  return (
    <svg
      viewBox="0 0 116 68"
      className="w-[116px] h-[68px] mx-auto block"
      role="img"
      aria-label={`Schéma normalisé ${id} ${mode}`}
    >
      <rect x="0" y="0" width="116" height="68" rx="4" fill="#FFFFFF" />

      {mode === '2d' && id === 'encastrement' && (
        <g strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="16" y1="54" x2="64" y2="54" stroke={BLUE} />
          <path d="M22,54 L27,60 M31,54 L36,60 M40,54 L45,60 M49,54 L54,60 M58,54 L63,60" stroke={BLUE} strokeWidth="1.4" />
          <polygon points="36,54 44,32 52,54" fill={BLUE} stroke={BLUE} strokeWidth="1.5" />
          <line x1="44" y1="32" x2="96" y2="14" stroke={RED} strokeWidth="2.6" />
        </g>
      )}

      {mode === '3d' && id === 'encastrement' && (
        <g strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16,54 L54,54 L70,44 L32,44 Z" fill="#EFF6FF" stroke={BLUE} />
          <polygon points="34,50 45,30 56,50" fill={BLUE} stroke={BLUE} strokeWidth="1.5" />
          <line x1="45" y1="30" x2="96" y2="14" stroke={RED} strokeWidth="2.6" />
        </g>
      )}

      {mode === '2d' && id === 'pivot' && (
        <g strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="34" x2="104" y2="34" stroke={RED} />
          <line x1="28" y1="16" x2="28" y2="52" stroke={RED} />
          <line x1="88" y1="16" x2="88" y2="52" stroke={RED} />
          <rect x="35" y="21" width="46" height="26" fill="#FFFFFF" stroke={BLUE} />
          <path d="M58,21 L72,9" stroke={BLUE} />
        </g>
      )}

      {mode === '3d' && id === 'pivot' && (
        <g strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Isometric axis -28.3 deg: cos=0.8805, sin=-0.4741 */}
          <line x1="16" y1="53" x2="36" y2="42" stroke={RED} strokeWidth="2.2" />
          <line x1="80" y1="18" x2="100" y2="8" stroke={RED} strokeWidth="2.2" />
          {/* Rear collar */}
          <ellipse cx="32" cy="44" rx="5.5" ry="12" transform="rotate(-28.3 32 44)" fill="#FFFFFF" stroke={RED} />
          {/* Outer cylinder sleeve (opaque white painter occlusion) */}
          <path d="M36,29 L70,11 A6,13 -28.3 0,1 81,31 L47,49 Z" fill="#FFFFFF" stroke={BLUE} />
          <ellipse cx="42" cy="39" rx="6" ry="13" transform="rotate(-28.3 42 39)" fill="#FFFFFF" stroke={BLUE} />
          <line x1="56" y1="18" x2="56" y2="6" stroke={BLUE} />
          {/* Front collar */}
          <ellipse cx="84" cy="16" rx="5.5" ry="12" transform="rotate(-28.3 84 16)" fill="none" stroke={RED} />
        </g>
      )}

      {mode === '2d' && id === 'glissiere' && (
        <g strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="10" y1="34" x2="68" y2="34" stroke={RED} />
          <rect x="20" y="21" width="38" height="26" fill="#FFFFFF" stroke={BLUE} />
          <path d="M39,21 L50,10" stroke={BLUE} />
          <rect x="78" y="20" width="26" height="26" fill="#FFFFFF" stroke={BLUE} />
          <line x1="82" y1="24" x2="100" y2="42" stroke={RED} />
          <line x1="100" y1="24" x2="82" y2="42" stroke={RED} />
        </g>
      )}

      {mode === '3d' && id === 'glissiere' && (
        <g strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Rear prism rod */}
          <line x1="10" y1="53" x2="36" y2="40" stroke={RED} strokeWidth="2.4" />
          {/* Opaque rectangular sleeve */}
          <polygon points="28,28 72,8 88,16 44,36" fill="#FFFFFF" stroke={BLUE} />
          <polygon points="44,36 88,16 88,36 44,56" fill="#FFFFFF" stroke={BLUE} />
          <polygon points="28,28 44,36 44,56 28,48" fill="#EFF6FF" stroke={BLUE} />
          {/* Front prism rod */}
          <line x1="72" y1="22" x2="106" y2="5" stroke={RED} strokeWidth="2.4" />
          <line x1="58" y1="16" x2="58" y2="5" stroke={BLUE} />
        </g>
      )}

      {mode === '2d' && id === 'helicoidale' && (
        <g strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="34" x2="104" y2="34" stroke={RED} strokeWidth="2.2" />
          <line x1="28" y1="20" x2="88" y2="20" stroke={BLUE} strokeWidth="2.2" />
          <line x1="28" y1="48" x2="88" y2="48" stroke={BLUE} strokeWidth="2.2" />
          {/* Bounded helical wave strictly inside [21..47] */}
          <path
            d="M32,34 C36,21 41,21 45,34 C49,47 54,47 58,34 C62,21 67,21 71,34 C75,47 80,47 84,34"
            stroke={BLUE}
            strokeWidth="2"
          />
          <line x1="58" y1="20" x2="70" y2="9" stroke={BLUE} strokeWidth="2.2" />
        </g>
      )}

      {mode === '3d' && id === 'helicoidale' && (
        <g strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="14" y1="53" x2="36" y2="42" stroke={RED} strokeWidth="2.2" />
          <path d="M36,29 L70,11 A6,13 -28.3 0,1 81,31 L47,49 Z" fill="#FFFFFF" stroke={BLUE} />
          <ellipse cx="42" cy="39" rx="6" ry="13" transform="rotate(-28.3 42 39)" fill="#FFFFFF" stroke={BLUE} />
          {/* Thread ribs parallel to cylinder faces */}
          <path d="M49,23 A5,12 -28.3 0,1 59,42" stroke={BLUE} strokeWidth="1.5" />
          <path d="M59,17 A5,12 -28.3 0,1 69,36" stroke={BLUE} strokeWidth="1.5" />
          <line x1="80" y1="18" x2="102" y2="7" stroke={RED} strokeWidth="2.2" />
          <line x1="58" y1="18" x2="58" y2="6" stroke={BLUE} />
        </g>
      )}

      {mode === '2d' && id === 'pivot_glissant' && (
        <g strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="10" y1="34" x2="106" y2="34" stroke={RED} />
          <rect x="33" y="21" width="50" height="26" fill="#FFFFFF" stroke={BLUE} />
          <path d="M58,21 L70,9" stroke={BLUE} />
        </g>
      )}

      {mode === '3d' && id === 'pivot_glissant' && (
        <g strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="14" y1="53" x2="36" y2="42" stroke={RED} strokeWidth="2.2" />
          <path d="M36,29 L70,11 A6,13 -28.3 0,1 81,31 L47,49 Z" fill="#FFFFFF" stroke={BLUE} />
          <ellipse cx="42" cy="39" rx="6" ry="13" transform="rotate(-28.3 42 39)" fill="#FFFFFF" stroke={BLUE} />
          <line x1="80" y1="18" x2="102" y2="7" stroke={RED} strokeWidth="2.2" />
          <line x1="58" y1="18" x2="58" y2="6" stroke={BLUE} />
        </g>
      )}

      {mode === '2d' && id === 'spherique_doigt' && (
        <g strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M44,20 A16,16 0 1,0 44,48" stroke={BLUE} />
          <line x1="14" y1="34" x2="36" y2="34" stroke={BLUE} />
          <circle cx="52" cy="34" r="10" fill="#FFFFFF" stroke={RED} />
          <line x1="62" y1="34" x2="96" y2="34" stroke={RED} />
          <line x1="52" y1="12" x2="52" y2="24" stroke={RED} strokeWidth="2.6" />
          <circle cx="52" cy="18" r="2.2" fill={RED} stroke="none" />
        </g>
      )}

      {mode === '3d' && id === 'spherique_doigt' && (
        <g strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M42,19 A17,17 0 1,0 42,49" stroke={BLUE} />
          <line x1="16" y1="34" x2="34" y2="34" stroke={BLUE} />
          <circle cx="51" cy="34" r="10" fill="#FFFFFF" stroke={RED} />
          <ellipse cx="51" cy="34" rx="10" ry="4" stroke={RED} strokeWidth="1.1" />
          <line x1="61" y1="34" x2="98" y2="34" stroke={RED} />
          <line x1="51" y1="10" x2="51" y2="24" stroke={RED} strokeWidth="2.5" />
        </g>
      )}

      {mode === '2d' && id === 'appui_plan' && (
        <g strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="20" y1="30" x2="96" y2="30" stroke={RED} />
          <line x1="58" y1="30" x2="72" y2="12" stroke={RED} />
          <line x1="20" y1="38" x2="96" y2="38" stroke={BLUE} />
          <line x1="58" y1="38" x2="44" y2="56" stroke={BLUE} />
        </g>
      )}

      {mode === '3d' && id === 'appui_plan' && (
        <g strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Lower support plane (Blue) cleanly below */}
          <polygon points="16,52 72,52 96,38 40,38" fill="#EFF6FF" stroke={BLUE} />
          <line x1="54" y1="52" x2="54" y2="63" stroke={BLUE} />
          {/* Upper sliding plane (Red) cleanly above without crossing */}
          <polygon points="22,34 78,34 100,20 44,20" fill="#FEF2F2" stroke={RED} />
          <line x1="62" y1="27" x2="62" y2="10" stroke={RED} />
        </g>
      )}

      {mode === '2d' && id === 'spherique' && (
        <g strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M44,18 A16,16 0 1,0 44,50" stroke={BLUE} />
          <line x1="14" y1="34" x2="36" y2="34" stroke={BLUE} />
          <circle cx="52" cy="34" r="10" fill="#FFFFFF" stroke={RED} />
          <line x1="62" y1="34" x2="98" y2="34" stroke={RED} />
        </g>
      )}

      {mode === '3d' && id === 'spherique' && (
        <g strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M42,18 A17,17 0 1,0 42,50" stroke={BLUE} />
          <line x1="16" y1="34" x2="34" y2="34" stroke={BLUE} />
          <circle cx="51" cy="34" r="10" fill="#FFFFFF" stroke={RED} />
          <ellipse cx="51" cy="34" rx="10" ry="4" stroke={RED} strokeWidth="1.1" />
          <line x1="61" y1="34" x2="98" y2="34" stroke={RED} />
        </g>
      )}

      {mode === '2d' && id === 'lineaire_rectiligne' && (
        <g strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="32,18 84,18 68,42 48,42" fill="#FFFFFF" stroke={RED} />
          <line x1="58" y1="8" x2="58" y2="18" stroke={RED} />
          <line x1="20" y1="45" x2="96" y2="45" stroke={BLUE} strokeWidth="2.4" />
          <line x1="58" y1="45" x2="58" y2="60" stroke={BLUE} />
        </g>
      )}

      {mode === '3d' && id === 'lineaire_rectiligne' && (
        <g strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="16,54 74,54 98,40 40,40" fill="#EFF6FF" stroke={BLUE} />
          <line x1="56" y1="54" x2="56" y2="64" stroke={BLUE} />
          {/* Wedge prism touching along a contact line on top of blue plane */}
          <polygon points="38,24 68,24 56,47 38,47" fill="#FFFFFF" stroke={RED} />
          <polygon points="68,24 84,15 72,38 56,47" fill="#FEF2F2" stroke={RED} />
          <line x1="58" y1="20" x2="58" y2="8" stroke={RED} />
        </g>
      )}

      {mode === '2d' && id === 'lineaire_annulaire' && (
        <g strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40,28 A18,18 0 0,0 76,28" stroke={BLUE} />
          <line x1="58" y1="46" x2="58" y2="61" stroke={BLUE} />
          <circle cx="58" cy="28" r="10" fill="#FFFFFF" stroke={RED} />
          <line x1="58" y1="7" x2="58" y2="18" stroke={RED} />
        </g>
      )}

      {mode === '3d' && id === 'lineaire_annulaire' && (
        <g strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Open semi-cylindrical trough strictly below sphere */}
          <path d="M36,42 A22,12 0 0,0 80,42" stroke={BLUE} />
          <path d="M26,48 A22,12 0 0,0 70,48" stroke={BLUE} />
          <line x1="26" y1="48" x2="36" y2="42" stroke={BLUE} />
          <line x1="70" y1="48" x2="80" y2="42" stroke={BLUE} />
          <line x1="53" y1="56" x2="53" y2="64" stroke={BLUE} />
          {/* Opaque foreground sphere */}
          <circle cx="53" cy="31" r="11" fill="#FFFFFF" stroke={RED} />
          <ellipse cx="53" cy="31" rx="11" ry="4" stroke={RED} strokeWidth="1.1" />
          <line x1="53" y1="7" x2="53" y2="20" stroke={RED} />
        </g>
      )}

      {mode === '2d' && id === 'ponctuelle' && (
        <g strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <line x1="22" y1="46" x2="94" y2="46" stroke={BLUE} strokeWidth="2.4" />
          <line x1="58" y1="46" x2="58" y2="60" stroke={BLUE} />
          <circle cx="58" cy="35" r="10" fill="#FFFFFF" stroke={RED} />
          <line x1="65" y1="28" x2="86" y2="11" stroke={RED} />
        </g>
      )}

      {mode === '3d' && id === 'ponctuelle' && (
        <g strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="18,54 74,54 98,40 42,40" fill="#EFF6FF" stroke={BLUE} />
          <line x1="58" y1="54" x2="58" y2="64" stroke={BLUE} />
          {/* Sphere tangent on top of plane at (58,46) */}
          <circle cx="58" cy="35" r="11" fill="#FFFFFF" stroke={RED} />
          <ellipse cx="58" cy="35" rx="11" ry="4" stroke={RED} strokeWidth="1.1" />
          <circle cx="58" cy="46" r="1.8" fill={SLATE} stroke="none" />
          <line x1="66" y1="27" x2="88" y2="11" stroke={RED} />
        </g>
      )}
    </svg>
  );
};

interface DofMatrixVisualProps {
  translations: [0 | 1, 0 | 1, 0 | 1];
  rotations: [0 | 1, 0 | 1, 0 | 1];
  r: [string, string, string];
  m: [string, string, string];
}

export const DofMatrixVisual: React.FC<DofMatrixVisualProps> = ({
  translations,
  rotations,
  r,
  m,
}) => {
  const axes = ['x', 'y', 'z'] as const;
  return (
    <div className="grid grid-cols-3 gap-1 text-[11px] font-mono tabular-nums">
      {axes.map((ax, i) => {
        const tFree = translations[i] === 1;
        const rFree = rotations[i] === 1;
        return (
          <div
            key={ax}
            className="border border-slate-200 rounded px-1.5 py-1 bg-slate-50/70 space-y-0.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-slate-500">T{ax}</span>
              <span className={tFree ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                {translations[i]}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">F{ax}</span>
              <span className={r[i] !== '0' ? 'text-blue-700 font-semibold' : 'text-slate-400'}>
                {r[i]}
              </span>
            </div>
            <div className="border-t border-slate-200 pt-0.5 flex items-center justify-between">
              <span className="text-slate-500">R{ax}</span>
              <span className={rFree ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}>
                {rotations[i]}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">{['L', 'M', 'N'][i]}</span>
              <span className={m[i] !== '0' ? 'text-rose-700 font-semibold' : 'text-slate-400'}>
                {m[i]}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface BameBeamPhoto7Props {
  L: number;
  a: number;
  P: number;
  RA: number;
  RB: number;
  unknownTag?: string;
}

export const BameBeamPhoto7Svg: React.FC<BameBeamPhoto7Props> = ({
  L,
  a,
  P,
  RA,
  RB,
  unknownTag,
}) => {
  const safeL = Math.max(L, 0.001);
  const clampedA = Math.min(Math.max(a, 0), safeL);
  const ratio = clampedA / safeL;
  const xA = 70;
  const xB = 340;
  const xG = xA + ratio * (xB - xA);
  const b = safeL - clampedA;

  return (
    <svg
      viewBox="0 0 430 198"
      className="w-full max-w-[540px] h-auto mx-auto block border border-slate-200 rounded-lg bg-white"
      role="img"
      aria-label="Schéma d'isolement Solide 2 sur deux appuis 0(A) et 1(B)"
    >
      {/* Top beam label */}
      <text x="15" y="20" fontSize="11" fontWeight="700" fill={TEAL}>
        Solide isolé (2) · Appuis 0 (en A) et 1 (en B)
      </text>
      {unknownTag && (
        <text x="415" y="20" textAnchor="end" fontSize="10" fontWeight="700" fill="#B45309">
          Inconnue : {unknownTag}
        </text>
      )}

      {/* Isolation dashed boundary around beam 2 */}
      <rect
        x="42"
        y="86"
        width="326"
        height="24"
        rx="6"
        fill="none"
        stroke="#0F766E"
        strokeWidth="1.2"
        strokeDasharray="5 3"
        opacity="0.7"
      />

      {/* Horizontal beam (2) in Teal */}
      <rect x="48" y="92" width="314" height="12" rx="2" fill="#CCFBF1" stroke={TEAL} strokeWidth="2" />
      <text x="373" y="102" fontSize="12" fontWeight="700" fill={TEAL}>
        2
      </text>

      {/* Support 0 at A (Purple triangle + ground hatches) */}
      <polygon points={`${xA},105 ${xA - 11},122 ${xA + 11},122`} fill="#EDE9FE" stroke={PURPLE} strokeWidth="1.8" />
      <line x1={xA - 16} y1="122" x2={xA + 16} y2="122" stroke={PURPLE} strokeWidth="1.8" />
      <text x={xA - 22} y="120" fontSize="11" fontWeight="700" fill={PURPLE}>
        0
      </text>

      {/* Support 1 at B (Purple triangle + rollers) */}
      <polygon points={`${xB},105 ${xB - 11},120 ${xB + 11},120`} fill="#EDE9FE" stroke={PURPLE} strokeWidth="1.8" />
      <circle cx={xB - 6} cy="124" r="2.2" fill="none" stroke={PURPLE} strokeWidth="1.4" />
      <circle cx={xB + 6} cy="124" r="2.2" fill="none" stroke={PURPLE} strokeWidth="1.4" />
      <line x1={xB - 16} y1="127" x2={xB + 16} y2="127" stroke={PURPLE} strokeWidth="1.8" />
      <text x={xB + 17} y="120" fontSize="11" fontWeight="700" fill={PURPLE}>
        1
      </text>

      {/* Upward Vector A(0->2) with crisp arrowhead */}
      <line x1={xA} y1="92" x2={xA} y2="41" stroke={BLUE} strokeWidth="2.6" />
      <polygon points={`${xA},30 ${xA - 6},44 ${xA + 6},44`} fill={BLUE} />
      <text x={xA + 9} y="46" fontSize="11" fontWeight="700" fill={BLUE}>
        A(0→2) = {RA.toFixed(1)} N ↑
      </text>

      {/* Upward Vector B(1->2) with crisp arrowhead */}
      <line x1={xB} y1="92" x2={xB} y2="41" stroke={RED} strokeWidth="2.6" />
      <polygon points={`${xB},30 ${xB - 6},44 ${xB + 6},44`} fill={RED} />
      <text x={xB - 9} y="46" textAnchor="end" fontSize="11" fontWeight="700" fill={RED}>
        B(1→2) = {RB.toFixed(1)} N ↑
      </text>

      {/* Downward Vector G(Terre->2) with crisp arrowhead */}
      <line x1={xG} y1="104" x2={xG} y2="145" stroke={SLATE} strokeWidth="2.6" />
      <polygon points={`${xG},156 ${xG - 6},142 ${xG + 6},142`} fill={SLATE} />
      <text x={xG + 9} y="149" fontSize="11" fontWeight="700" fill={SLATE}>
        G(Terre→2) = {P.toFixed(1)} N ↓
      </text>

      {/* Gold crosses at A, G, B */}
      {[
        { x: xA, lbl: 'A' },
        { x: xG, lbl: 'G' },
        { x: xB, lbl: 'B' },
      ].map((pt) => (
        <g key={pt.lbl}>
          <line x1={pt.x - 4} y1="94" x2={pt.x + 4} y2="102" stroke={GOLD} strokeWidth="2" />
          <line x1={pt.x + 4} y1="94" x2={pt.x - 4} y2="102" stroke={GOLD} strokeWidth="2" />
          <text x={pt.x - 10} y="84" fontSize="10" fontWeight="700" fill={GOLD}>
            {pt.lbl}
          </text>
        </g>
      ))}

      {/* Dimension lines a, b, L */}
      <line x1={xA} y1="168" x2={xG} y2="168" stroke={MUTED} strokeWidth="1.2" />
      <line x1={xG} y1="168" x2={xB} y2="168" stroke={MUTED} strokeWidth="1.2" strokeDasharray="3 2" />
      <text x={(xA + xG) / 2} y="164" textAnchor="middle" fontSize="10" fill={SLATE}>
        a = {clampedA.toFixed(2)} m
      </text>
      <text x={(xG + xB) / 2} y="164" textAnchor="middle" fontSize="10" fill={MUTED}>
        b = {b.toFixed(2)} m
      </text>
      <line x1={xA} y1="184" x2={xB} y2="184" stroke={SLATE} strokeWidth="1.3" />
      <line x1={xA} y1="179" x2={xA} y2="189" stroke={SLATE} strokeWidth="1.3" />
      <line x1={xB} y1="179" x2={xB} y2="189" stroke={SLATE} strokeWidth="1.3" />
      <text x={(xA + xB) / 2} y="181" textAnchor="middle" fontSize="10" fontWeight="600" fill={SLATE}>
        L = {safeL.toFixed(2)} m
      </text>
    </svg>
  );
};

export interface BameCylinderSvgProps {
  p_bar: number;
  D_mm: number;
  d_mm: number;
  Fpush_N: number;
  Fpull_N: number;
  unknownTag?: string;
}

export const BameCylinderSvg: React.FC<BameCylinderSvgProps> = ({
  p_bar,
  D_mm,
  d_mm,
  Fpush_N,
  Fpull_N,
  unknownTag,
}) => (
  <svg
    viewBox="0 0 430 198"
    className="w-full max-w-[540px] h-auto mx-auto block border border-slate-200 rounded-lg bg-white"
    role="img"
    aria-label="Schéma BAME d'un vérin hydraulique ou pneumatique"
  >
    <text x="14" y="20" fontSize="11" fontWeight="700" fill={TEAL}>
      BAME Vérin · Ensemble isolé (2) = Piston + Tige
    </text>
    {unknownTag && (
      <text x="416" y="20" textAnchor="end" fontSize="10" fontWeight="700" fill="#B45309">
        Inconnue : {unknownTag}
      </text>
    )}

    {/* Cylinder barrel (1) in Blue */}
    <rect x="65" y="54" width="205" height="84" rx="4" fill="#EFF6FF" stroke={BLUE} strokeWidth="2.2" />
    <text x="72" y="48" fontSize="10" fontWeight="700" fill={BLUE}>Corps (1)</text>

    {/* Fluid chamber under pressure p */}
    <rect x="67" y="56" width="84" height="80" fill="#FEF3C7" opacity="0.9" />
    <text x="109" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="#B45309">
      Fluide p
    </text>
    <text x="109" y="84" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#B45309">
      {p_bar.toFixed(1)} bar
    </text>

    {/* Pressure arrows pushing piston face */}
    {[96, 112, 126].map((py) => (
      <g key={py}>
        <line x1="84" y1={py} x2="140" y2={py} stroke="#D97706" strokeWidth="2" />
        <polygon points={`149,${py} 138,${py - 4} 138,${py + 4}`} fill="#D97706" />
      </g>
    ))}

    {/* Piston + Rod (2) in Red/Teal */}
    <rect x="151" y="56" width="24" height="80" fill="#FECACA" stroke={RED} strokeWidth="2" />
    <rect x="175" y="84" width="180" height="24" fill="#FECACA" stroke={RED} strokeWidth="2" />
    <rect x="145" y="50" width="216" height="92" rx="6" fill="none" stroke={TEAL} strokeWidth="1.2" strokeDasharray="4 3" />
    <text x="163" y="46" textAnchor="middle" fontSize="10" fontWeight="700" fill={RED}>Piston + Tige (2)</text>

    {/* Output Push Arrow (Fluide->2) */}
    <line x1="175" y1="96" x2="295" y2="96" stroke={TEAL} strokeWidth="2.6" />
    <polygon points="306,96 292,90 292,102" fill={TEAL} />
    <text x="236" y="79" textAnchor="middle" fontSize="10" fontWeight="700" fill={TEAL}>
      F(fluide→2) = {Fpush_N.toFixed(0)} N →
    </text>

    {/* External Load opposing arrow at rod end */}
    <line x1="406" y1="96" x2="365" y2="96" stroke={SLATE} strokeWidth="2.6" />
    <polygon points="355,96 368,90 368,102" fill={SLATE} />
    <text x="385" y="79" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={SLATE}>
      ← F_charge
    </text>

    {/* Guiding reaction R(1->2) */}
    <line x1="260" y1="156" x2="260" y2="117" stroke={PURPLE} strokeWidth="2" />
    <polygon points="260,109 255,119 265,119" fill={PURPLE} />
    <text x="272" y="156" fontSize="9.5" fontWeight="700" fill={PURPLE}>R_guidage(1→2)</text>

    {/* Dimension notes at bottom */}
    <text x="14" y="182" fontSize="10" fontWeight="600" fill={SLATE}>
      Alésage D = {D_mm.toFixed(1)} mm · Tige d = {d_mm.toFixed(1)} mm
    </text>
    <text x="416" y="182" textAnchor="end" fontSize="10" fontWeight="700" fill={BLUE}>
      Rentrée F⁻ = {Fpull_N.toFixed(0)} N
    </text>
  </svg>
);

export interface BameCraneArmSvgProps {
  L_AC_m: number;
  d_AB_m: number;
  alpha_deg: number;
  P_N: number;
  Fverin_N: number;
  A_norm_N: number;
}

export const BameCraneArmSvg: React.FC<BameCraneArmSvgProps> = ({
  L_AC_m,
  d_AB_m,
  alpha_deg,
  P_N,
  Fverin_N,
  A_norm_N,
}) => (
  <svg
    viewBox="0 0 430 198"
    className="w-full max-w-[540px] h-auto mx-auto block border border-slate-200 rounded-lg bg-white"
    role="img"
    aria-label="Schéma BAME Potence avec vérin (3 forces non parallèles)"
  >
    <text x="14" y="20" fontSize="11" fontWeight="700" fill={TEAL}>
      BAME Bras articulé (2) · Pivot A(0→2), Vérin B(3→2), Charge C
    </text>

    {/* Wall mast 0 */}
    <rect x="44" y="34" width="14" height="132" fill="#EDE9FE" stroke={PURPLE} strokeWidth="1.8" />
    <text x="32" y="102" fontSize="11" fontWeight="700" fill={PURPLE}>0</text>

    {/* Concurrency lines dashed to I */}
    <line x1="58" y1="120" x2="360" y2="54" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="4 3" />
    <line x1="360" y1="120" x2="360" y2="48" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="4 3" />
    <circle cx="360" cy="54" r="3.5" fill={GOLD} />
    <text x="368" y="56" fontSize="9.5" fontWeight="700" fill="#B45309">I (concours)</text>

    {/* Beam 2 */}
    <rect x="58" y="114" width="308" height="12" rx="2" fill="#CCFBF1" stroke={TEAL} strokeWidth="2" />
    <text x="215" y="138" fontSize="10" fontWeight="700" fill={TEAL}>Bras (2)</text>

    {/* Cylinder actuator 3 pulling from mast top D to B */}
    <line x1="58" y1="46" x2="210" y2="114" stroke={RED} strokeWidth="4" opacity="0.35" />
    <line x1="210" y1="114" x2="128" y2="77" stroke={RED} strokeWidth="2.6" />
    <polygon points="118,73 132,72 127,83" fill={RED} />
    <text x="150" y="64" fontSize="10" fontWeight="700" fill={RED}>
      F_vérin = {Fverin_N.toFixed(0)} N ↖ ({alpha_deg.toFixed(0)}°)
    </text>

    {/* Pivot A reaction arrow */}
    <circle cx="58" cy="120" r="5" fill={BLUE} />
    <line x1="58" y1="120" x2="108" y2="109" stroke={BLUE} strokeWidth="2.5" />
    <polygon points="118,107 104,104 107,115" fill={BLUE} />
    <text x="64" y="152" fontSize="10" fontWeight="700" fill={BLUE}>
      A(0→2) = {A_norm_N.toFixed(0)} N ↗
    </text>

    {/* Load P downward at C */}
    <circle cx="360" cy="120" r="4.5" fill={SLATE} />
    <line x1="360" y1="124" x2="360" y2="164" stroke={SLATE} strokeWidth="2.6" />
    <polygon points="360,175 354,161 366,161" fill={SLATE} />
    <text x="350" y="168" textAnchor="end" fontSize="10" fontWeight="700" fill={SLATE}>
      P = {P_N.toFixed(0)} N ↓
    </text>

    <text x="14" y="188" fontSize="9.5" fill={MUTED}>
      d(AB) = {d_AB_m.toFixed(2)} m · L(AC) = {L_AC_m.toFixed(2)} m · ΣM_A = 0
    </text>
  </svg>
);

export interface BameInclineSvgProps {
  mass_kg: number;
  theta_deg: number;
  Rn_N: number;
  Rt_N: number;
  adheres: boolean;
}

export const BameInclineSvg: React.FC<BameInclineSvgProps> = ({
  mass_kg,
  theta_deg,
  Rn_N,
  Rt_N,
  adheres,
}) => {
  const P = mass_kg * 9.81;
  return (
    <svg
      viewBox="0 0 430 180"
      className="w-full max-w-[540px] h-auto mx-auto block border border-slate-200 rounded-lg bg-white"
      role="img"
      aria-label="Schéma BAME sur plan incliné"
    >
      <text x="14" y="20" fontSize="11" fontWeight="700" fill={TEAL}>
        BAME Plan incliné (0) · Solide (2) · Pente θ = {theta_deg.toFixed(1)}°
      </text>
      <polygon points="48,150 375,150 375,55" fill="#F1F5F9" stroke={PURPLE} strokeWidth="2" />
      <text x="348" y="140" fontSize="10" fontWeight="700" fill={PURPLE}>θ={theta_deg.toFixed(0)}°</text>

      {/* Block 2 */}
      <g transform="translate(215,101) rotate(-16.2)">
        <rect x="-28" y="-26" width="56" height="26" rx="3" fill="#CCFBF1" stroke={TEAL} strokeWidth="2" />
        <text x="0" y="-9" textAnchor="middle" fontSize="10" fontWeight="700" fill={TEAL}>2</text>
        {/* Rn perpendicular arrow */}
        <line x1="0" y1="0" x2="0" y2="-56" stroke={BLUE} strokeWidth="2.4" />
        <polygon points="0,-66 -5,-53 5,-53" fill={BLUE} />
        {/* Rt parallel up slope arrow */}
        <line x1="0" y1="0" x2="54" y2="0" stroke={RED} strokeWidth="2.4" />
        <polygon points="64,0 51,-5 51,5" fill={RED} />
      </g>

      {/* Weight P vertical downward */}
      <line x1="212" y1="90" x2="212" y2="152" stroke={SLATE} strokeWidth="2.6" />
      <polygon points="212,163 206,149 218,149" fill={SLATE} />

      <text x="180" y="42" fontSize="10" fontWeight="700" fill={BLUE}>Rn(0→2) = {Rn_N.toFixed(0)} N ↖</text>
      <text x="275" y="70" fontSize="10" fontWeight="700" fill={RED}>Rt(0→2) = {Rt_N.toFixed(0)} N ↗</text>
      <text x="220" y="160" fontSize="10" fontWeight="700" fill={SLATE}>P = {P.toFixed(0)} N ↓</text>
      <text x="14" y="170" fontSize="10" fontWeight="700" fill={adheres ? '#047857' : RED}>
        {adheres ? 'ÉQUILIBRE : Adhérence OK (T ≤ μ·N)' : 'GLISSEMENT : T > μ·N !'}
      </text>
    </svg>
  );
};

export const BameExampleDiagram: React.FC<{ exampleId: string }> = ({ exampleId }) => {
  if (exampleId === 'pont') {
    return <BameBeamPhoto7Svg L={10} a={3} P={15000} RA={10500} RB={4500} />;
  }
  if (exampleId === 'verin') {
    return <BameCylinderSvg p_bar={6} D_mm={80} d_mm={25} Fpush_N={3015.9} Fpull_N={2721.4} />;
  }
  if (exampleId === 'potence') {
    return <BameCraneArmSvg L_AC_m={2.4} d_AB_m={1.2} alpha_deg={30} P_N={1000} Fverin_N={4000} A_norm_N={3605.6} />;
  }

  if (exampleId === 'pfs3') {
    return (
      <svg viewBox="0 0 430 165" className="w-full max-w-[540px] h-auto mx-auto block border border-slate-200 rounded-lg bg-white">
        <polygon points="100,120 220,60 280,115" fill="#F8FAFC" stroke={SLATE} strokeWidth="2" />
        <line x1="200" y1="88" x2="200" y2="28" stroke="#CBD5E1" strokeDasharray="4 3" />
        <line x1="100" y1="120" x2="200" y2="28" stroke="#CBD5E1" strokeDasharray="4 3" />
        <line x1="280" y1="115" x2="200" y2="28" stroke="#CBD5E1" strokeDasharray="4 3" />
        <circle cx="200" cy="28" r="4" fill={GOLD} />
        <text x="208" y="26" fontSize="11" fontWeight="700" fill={GOLD}>I (point concours)</text>
        {/* P downward with arrow */}
        <line x1="200" y1="88" x2="200" y2="140" stroke={SLATE} strokeWidth="2.5" />
        <polygon points="200,151 195,138 205,138" fill={SLATE} />
        <text x="208" y="146" fontSize="11" fontWeight="700" fill={SLATE}>P = 500 N ↓</text>
        {/* FA upward-right with arrow */}
        <line x1="100" y1="120" x2="136" y2="87" stroke={BLUE} strokeWidth="2.5" />
        <polygon points="145,79 131,84 139,92" fill={BLUE} />
        <text x="72" y="76" fontSize="11" fontWeight="700" fill={BLUE}>FA = 433 N ↗</text>
        {/* FB upward-left with arrow */}
        <line x1="280" y1="115" x2="251" y2="83" stroke={RED} strokeWidth="2.5" />
        <polygon points="243,74 248,88 256,80" fill={RED} />
        <text x="275" y="76" fontSize="11" fontWeight="700" fill={RED}>FB = 250 N ↖</text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 430 140" className="w-full max-w-[540px] h-auto mx-auto block border border-slate-200 rounded-lg bg-white">
      <rect x="60" y="64" width="260" height="18" rx="4" fill="#FEF3C7" stroke={GOLD} strokeWidth="2" />
      <circle cx="95" cy="73" r="6" fill={BLUE} />
      <text x="95" y="98" textAnchor="middle" fontSize="10" fontWeight="700" fill={BLUE}>A (Roue)</text>
      <circle cx="195" cy="73" r="6" fill={RED} />
      <text x="195" y="98" textAnchor="middle" fontSize="10" fontWeight="700" fill={RED}>B (Amort.)</text>
      <circle cx="290" cy="73" r="6" fill={SLATE} />
      <text x="290" y="98" textAnchor="middle" fontSize="10" fontWeight="700" fill={SLATE}>D (Châssis)</text>
      {/* Arrow A up */}
      <line x1="95" y1="64" x2="95" y2="28" stroke={BLUE} strokeWidth="2.4" />
      <polygon points="95,18 90,30 100,30" fill={BLUE} />
      {/* Arrow B down */}
      <line x1="195" y1="22" x2="195" y2="54" stroke={RED} strokeWidth="2.4" />
      <polygon points="195,64 190,52 200,52" fill={RED} />
      {/* Arrow D oblique */}
      <line x1="290" y1="64" x2="262" y2="33" stroke={SLATE} strokeWidth="2.4" />
      <polygon points="254,24 259,38 267,30" fill={SLATE} />
      <text x="215" y="124" textAnchor="middle" fontSize="10" fill={MUTED}>
        Système isolé (F-City) · Σ F = 0 et Σ M_A = 0
      </text>
    </svg>
  );
};

export const MacPhersonDiagramSvg: React.FC<{ highlightPoint: string }> = ({
  highlightPoint,
}) => {
  const pts = [
    { id: 'A', x: 105, y: 152, lbl: 'A (Ponctuelle)' },
    { id: 'B', x: 105, y: 112, lbl: 'B (Pivot)' },
    { id: 'C', x: 162, y: 80, lbl: 'C (Pivot gliss.)' },
    { id: 'D', x: 192, y: 40, lbl: 'D (Rotule)' },
    { id: 'G', x: 245, y: 130, lbl: 'G (Lin. annul.)' },
  ];
  return (
    <svg viewBox="0 0 340 185" className="w-full h-auto border border-slate-200 rounded-lg bg-white">
      <line x1="20" y1="158" x2="280" y2="158" stroke={MUTED} strokeWidth="2" />
      <ellipse cx="105" cy="112" rx="22" ry="44" fill="#F1F5F9" stroke={SLATE} strokeWidth="2" />
      <line x1="105" y1="112" x2="162" y2="80" stroke={BLUE} strokeWidth="3" />
      <line x1="162" y1="80" x2="192" y2="40" stroke={RED} strokeWidth="4" />
      <line x1="120" y1="130" x2="245" y2="130" stroke={TEAL} strokeWidth="3" />
      {pts.map((p) => {
        const active = highlightPoint === p.id;
        return (
          <g key={p.id}>
            <circle
              cx={p.x}
              cy={p.y}
              r={active ? 8 : 5}
              fill={active ? GOLD : BLUE}
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <text
              x={p.x + 10}
              y={p.y + 4}
              fontSize="10"
              fontWeight={active ? '700' : '500'}
              fill={active ? '#B45309' : SLATE}
            >
              {p.lbl}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const EnergyInfoChainsDiagram: React.FC = () => (
  <div className="space-y-4">
    <div className="p-4 border border-blue-200 bg-blue-50/50 rounded-xl space-y-2">
      <div className="text-xs font-semibold text-blue-900">
        Chaîne d&apos;Information (Traitement des données &amp; signaux)
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        {[
          ['ACQUÉRIR', 'Capteurs, codeurs, IHM boutons → Grandeur physique vers signal électrique/CAN'],
          ['TRAITER', 'Microcontrôleur, automate, programme → Logique combinatoire / calculs'],
          ['COMMUNIQUER', 'Bus I2C/SPI/UART, Ondes FM/EM, Voyants → Ordres vers Pré-actionneur'],
        ].map(([title, desc]) => (
          <div key={title} className="p-3 bg-white border border-blue-200 rounded-lg">
            <div className="font-semibold text-blue-800">{title}</div>
            <div className="text-slate-600 mt-1 leading-relaxed">{desc}</div>
          </div>
        ))}
      </div>
    </div>

    <div className="p-4 border border-amber-200 bg-amber-50/50 rounded-xl space-y-2">
      <div className="text-xs font-semibold text-amber-900">
        Chaîne d&apos;Énergie (Flux de puissance → Action mécanique)
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
        {[
          ['ALIMENTER', 'Batterie U·Q, Réseau'],
          ['DISTRIBUER', 'Hacheur PWM, Relais'],
          ['CONVERTIR', 'Moteur MCC (U=E+Ri)'],
          ['TRANSMETTRE', 'Réducteur k=Z₁/Z₂'],
          ['AGIR', 'Roue / Action mécanique'],
        ].map(([title, desc]) => (
          <div key={title} className="p-2.5 bg-white border border-amber-200 rounded-lg">
            <div className="font-semibold text-amber-800">{title}</div>
            <div className="text-slate-600 mt-1">{desc}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const FicheVisualDiagram: React.FC<{ ficheId: string }> = ({ ficheId }) => {
  if (ficheId === 'fiche17') {
    return (
      <svg viewBox="0 0 420 74" className="w-full max-w-[460px] h-auto border border-slate-200 rounded-lg bg-slate-50/70">
        <path d="M12,37 Q32,12 52,37 T92,37 T132,37" fill="none" stroke={BLUE} strokeWidth="2.2" />
        <text x="72" y="64" textAnchor="middle" fontSize="10" fill={BLUE}>Modulant BF</text>
        <text x="150" y="40" fontSize="13" fill={MUTED}>+</text>
        <path d="M168,37 Q173,14 178,37 T188,37 T198,37 T208,37 T218,37 T228,37 T238,37" fill="none" stroke={SLATE} strokeWidth="1.6" />
        <text x="203" y="64" textAnchor="middle" fontSize="10" fill={SLATE}>Porteur HF (fp, Ap csts)</text>
        <text x="255" y="40" fontSize="13" fill={MUTED}>→</text>
        <path d="M276,37 Q279,14 282,37 T288,37 Q296,14 304,37 T320,37 Q323,14 326,37 T332,37 T340,37" fill="none" stroke={RED} strokeWidth="2" />
        <text x="342" y="64" textAnchor="middle" fontSize="10" fill={RED}>Signal modulé FM (fp ± Δf)</text>
      </svg>
    );
  }
  if (ficheId === 'fiche10') {
    return (
      <svg viewBox="0 0 400 68" className="w-full max-w-[440px] h-auto border border-slate-200 rounded-lg bg-slate-50/70">
        <rect x="18" y="18" width="60" height="30" rx="4" fill="#FFFFFF" stroke={SLATE} strokeWidth="1.8" />
        <text x="48" y="37" textAnchor="middle" fontSize="10" fontWeight="700" fill={SLATE}>+ U −</text>
        <line x1="78" y1="33" x2="120" y2="33" stroke={SLATE} strokeWidth="2" />
        <rect x="120" y="21" width="54" height="24" rx="2" fill="#FEF3C7" stroke={GOLD} strokeWidth="1.8" />
        <text x="147" y="37" textAnchor="middle" fontSize="10" fontWeight="700" fill={GOLD}>R (Ω)</text>
        <line x1="174" y1="33" x2="220" y2="33" stroke={SLATE} strokeWidth="2" />
        <circle cx="242" cy="33" r="18" fill="#EFF6FF" stroke={BLUE} strokeWidth="2" />
        <text x="242" y="37" textAnchor="middle" fontSize="10" fontWeight="700" fill={BLUE}>E=Ke·ω</text>
        <text x="330" y="37" textAnchor="middle" fontSize="10" fill={SLATE}>U = E + R·i</text>
      </svg>
    );
  }
  return null;
};
