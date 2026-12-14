import React from 'react';
import type {
  AcvComparisonResult,
  BeamDiagramsResult,
  EnergyCascadeResult,
  MultiLayerWallResult,
} from '../utils/solvers';
import { LiaisonDiagramSvg } from './EngineeringDiagrams';

// #1: Diagrammes T(x) et Mf(x) en direct
export const BeamTxMfxSvg: React.FC<{
  data: BeamDiagramsResult;
  L_m: number;
}> = ({ data, L_m }) => {
  const W = 540;
  const H = 250;
  const x0 = 56;
  const x1 = 508;
  const plotW = x1 - x0;

  const tAxisY = 72;
  const tHalfH = 44;
  const mAxisY = 218;
  const mMaxH = 68;

  const maxAbsT = Math.max(data.Tmax_N, 1);
  const maxM = Math.max(data.Mmax_Nm, 1);

  const mapX = (xm: number) => x0 + (xm / Math.max(L_m, 1e-4)) * plotW;
  const mapTY = (t: number) => tAxisY - (t / maxAbsT) * tHalfH;
  const mapMY = (m: number) => mAxisY - (Math.max(m, 0) / maxM) * mMaxH;

  const tPath = data.points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${mapX(pt.x_m).toFixed(1)},${mapTY(pt.T_N).toFixed(1)}`)
    .join(' ');
  const tFill = `${tPath} L${x1},${tAxisY} L${x0},${tAxisY} Z`;

  const mPath = data.points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${mapX(pt.x_m).toFixed(1)},${mapMY(pt.M_Nm).toFixed(1)}`)
    .join(' ');
  const mFill = `${mPath} L${x1},${mAxisY} L${x0},${mAxisY} Z`;

  const peakX = mapX(data.xMmax_m);
  const peakY = mapMY(data.Mmax_Nm);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full max-w-[560px] mx-auto border border-slate-200 rounded-lg bg-white"
      role="img"
      aria-label="Diagrammes des efforts tranchants T(x) et moments fléchissants Mf(x)"
    >
      {/* T(x) */}
      <text x="14" y="20" fontSize="11" fontWeight="700" fill="#0F172A">
        Effort tranchant T(x) [N]
      </text>
      <text x="508" y="20" fontSize="10" fontFamily="monospace" textAnchor="end" fill="#475569">
        RA = {data.RA.toFixed(0)} N · RB = {data.RB.toFixed(0)} N
      </text>
      <line x1={x0} y1={tAxisY} x2={x1} y2={tAxisY} stroke="#94A3B8" strokeWidth="1.2" />
      <line x1={x0} y1={28} x2={x0} y2={118} stroke="#CBD5E1" strokeWidth="1" />
      <path d={tFill} fill="#DBEAFE" fillOpacity="0.7" />
      <path d={tPath} fill="none" stroke="#1D4ED8" strokeWidth="2.2" />
      <text x={x0 - 6} y={tAxisY - tHalfH + 4} fontSize="9" fontFamily="monospace" textAnchor="end" fill="#1D4ED8">
        +{data.RA.toFixed(0)}
      </text>
      <text x={x0 - 6} y={tAxisY + tHalfH + 3} fontSize="9" fontFamily="monospace" textAnchor="end" fill="#DC2626">
        -{data.RB.toFixed(0)}
      </text>

      {/* Separator */}
      <line x1="16" y1="130" x2={W - 16} y2="130" stroke="#E2E8F0" strokeDasharray="4 4" />

      {/* Mf(x) */}
      <text x="14" y="148" fontSize="11" fontWeight="700" fill="#0F172A">
        Moment fléchissant Mf(x) [N·m]
      </text>
      <text x="508" y="148" fontSize="10" fontFamily="monospace" textAnchor="end" fill="#B45309">
        Mmax = {data.Mmax_Nm.toFixed(1)} N·m en x = {data.xMmax_m.toFixed(2)} m
      </text>
      <line x1={x0} y1={mAxisY} x2={x1} y2={mAxisY} stroke="#94A3B8" strokeWidth="1.2" />
      <line x1={x0} y1={152} x2={x0} y2={mAxisY} stroke="#CBD5E1" strokeWidth="1" />
      <path d={mFill} fill="#FEF3C7" fillOpacity="0.8" />
      <path d={mPath} fill="none" stroke="#D97706" strokeWidth="2.3" />
      <line x1={peakX} y1={peakY} x2={peakX} y2={mAxisY} stroke="#D97706" strokeDasharray="3 3" strokeWidth="1.2" />
      <circle cx={peakX} cy={peakY} r="4" fill="#D97706" />
      <text x={x0} y="236" fontSize="9.5" fontFamily="monospace" fill="#64748B">
        x = 0 (A)
      </text>
      <text x={peakX} y="236" fontSize="9.5" fontFamily="monospace" textAnchor="middle" fill="#B45309">
        x = {data.xMmax_m.toFixed(2)} m
      </text>
      <text x={x1} y="236" fontSize="9.5" fontFamily="monospace" textAnchor="end" fill="#64748B">
        L = {L_m.toFixed(2)} m (B)
      </text>
    </svg>
  );
};

// #2: Triangle des forces interactif (Point concourant I + Dynamique fermé)
export const Pfs3TriangleSvg: React.FC<{
  F1: number;
  a1Deg: number;
  F2: number;
  a2Deg: number;
  F3: number;
  a3Deg: number;
}> = ({ F1, a1Deg, F2, a2Deg, F3, a3Deg }) => {
  const W = 540;
  const H = 230;

  const r1 = (a1Deg * Math.PI) / 180;
  const r2 = (a2Deg * Math.PI) / 180;
  const r3 = (a3Deg * Math.PI) / 180;

  // Actual oriented vector components (math y-up, SVG y-down)
  const v1 = { x: F1 * Math.cos(r1), y: F1 * Math.sin(r1), lbl: 'F1', col: '#0F172A' };
  const v2 = { x: F2 * Math.cos(r2), y: F2 * Math.sin(r2), lbl: 'F2', col: '#1D4ED8' };
  const v3 = { x: F3 * Math.cos(r3), y: F3 * Math.sin(r3), lbl: 'F3', col: '#DC2626' };

  const maxMag = Math.max(Math.abs(F1), Math.abs(F2), Math.abs(F3), 1);

  // Left panel: Concurrent rays at I = (130, 118)
  const ix = 130;
  const iy = 122;
  const rayScale = 76 / maxMag;

  // Right panel: Closed polygon vertices in math coords
  const p0 = { x: 0, y: 0 };
  const p1 = { x: v1.x, y: v1.y };
  const p2 = { x: p1.x + v2.x, y: p1.y + v2.y };
  const p3 = { x: p2.x + v3.x, y: p2.y + v3.y };
  const pts = [p0, p1, p2, p3];
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const span = Math.max(maxX - minX, maxY - minY, 1);
  const polyScale = 135 / span;
  const polyCx = 398 - ((minX + maxX) / 2) * polyScale;
  const polyCy = 122 + ((minY + maxY) / 2) * polyScale;

  const toPoly = (p: { x: number; y: number }) => ({
    x: polyCx + p.x * polyScale,
    y: polyCy - p.y * polyScale,
  });

  const sp0 = toPoly(p0);
  const sp1 = toPoly(p1);
  const sp2 = toPoly(p2);
  const sp3 = toPoly(p3);

  const renderArrow = (
    xA: number,
    yA: number,
    xB: number,
    yB: number,
    color: string,
    label: string
  ) => {
    const dx = xB - xA;
    const dy = yB - yA;
    const len = Math.hypot(dx, dy);
    if (len < 3) return null;
    const ux = dx / len;
    const uy = dy / len;
    const ax = xB - ux * 8 - uy * 4;
    const ay = yB - uy * 8 + ux * 4;
    const bx = xB - ux * 8 + uy * 4;
    const by = yB - uy * 8 - ux * 4;
    const mx = (xA + xB) / 2 + uy * 12;
    const my = (yA + yB) / 2 - ux * 12;
    return (
      <g>
        <line x1={xA} y1={yA} x2={xB} y2={yB} stroke={color} strokeWidth="2.4" strokeLinecap="round" />
        <polygon points={`${xB},${yB} ${ax},${ay} ${bx},${by}`} fill={color} />
        <text x={mx} y={my} fontSize="10" fontWeight="700" fontFamily="monospace" textAnchor="middle" fill={color}>
          {label}
        </text>
      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full max-w-[560px] mx-auto border border-slate-200 rounded-lg bg-white"
      role="img"
      aria-label="Polygone et triangle des 3 forces concourantes"
    >
      <text x="130" y="20" fontSize="11" fontWeight="700" textAnchor="middle" fill="#0F172A">
        1. Forces concourantes en I
      </text>
      <text x="398" y="20" fontSize="11" fontWeight="700" textAnchor="middle" fill="#0F172A">
        2. Dynamique fermé (ΣF = 0)
      </text>
      <line x1="265" y1="14" x2="265" y2={H - 14} stroke="#E2E8F0" strokeDasharray="4 4" />

      {/* Left concurrent rays */}
      <circle cx={ix} cy={iy} r="4" fill="#D97706" />
      <text x={ix + 8} y={iy - 6} fontSize="10" fontWeight="700" fill="#B45309">
        I
      </text>
      {renderArrow(ix, iy, ix + v1.x * rayScale, iy - v1.y * rayScale, v1.col, `F1 (${Math.abs(F1).toFixed(0)}N)`)}
      {renderArrow(ix, iy, ix + v2.x * rayScale, iy - v2.y * rayScale, v2.col, `F2 (${Math.abs(F2).toFixed(0)}N)`)}
      {renderArrow(ix, iy, ix + v3.x * rayScale, iy - v3.y * rayScale, v3.col, `F3 (${Math.abs(F3).toFixed(0)}N)`)}

      {/* Right closed polygon */}
      <polygon
        points={`${sp0.x},${sp0.y} ${sp1.x},${sp1.y} ${sp2.x},${sp2.y}`}
        fill="#FEF3C7"
        fillOpacity="0.4"
      />
      {renderArrow(sp0.x, sp0.y, sp1.x, sp1.y, v1.col, 'F1')}
      {renderArrow(sp1.x, sp1.y, sp2.x, sp2.y, v2.col, 'F2')}
      {renderArrow(sp2.x, sp2.y, sp3.x, sp3.y, v3.col, 'F3')}
      <circle cx={sp0.x} cy={sp0.y} r="3.5" fill="#10B981" />
    </svg>
  );
};

// #5: Constructeur de schéma cinématique simplifié
export const KinematicChainBuilderSvg: React.FC<{
  numSolids: number;
  isClosedLoop: boolean;
  jointIds: string[];
}> = ({ numSolids, isClosedLoop, jointIds }) => {
  const jointCount = isClosedLoop ? numSolids : numSolids - 1;

  return (
    <div className="border border-slate-200 rounded-lg bg-slate-50/70 p-4 space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-600">
        <span className="font-semibold text-slate-800">
          Schéma cinématique assemblé ({numSolids} solides · {isClosedLoop ? 'Chaîne fermée (1 boucle)' : 'Chaîne ouverte'})
        </span>
        <span className="font-mono">0 = Bâti fixe</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 py-2">
        {Array.from({ length: numSolids }).map((_, sIdx) => {
          const jId = jointIds[sIdx] ?? 'pivot';
          return (
            <React.Fragment key={sIdx}>
              <div
                className={`px-3 py-2 rounded-lg border text-xs font-mono font-bold shadow-xs ${
                  sIdx === 0
                    ? 'bg-blue-50 border-blue-400 text-blue-900'
                    : 'bg-white border-slate-300 text-slate-900'
                }`}
              >
                {sIdx === 0 ? 'Solide 0 (Bâti)' : `Solide ${sIdx}`}
              </div>

              {(sIdx < numSolids - 1 || isClosedLoop) && sIdx < jointCount && (
                <div className="flex flex-col items-center">
                  <div className="border border-slate-200 rounded bg-white p-0.5 shadow-2xs">
                    <div className="w-[82px] h-[48px] overflow-hidden flex items-center justify-center">
                      <div className="scale-[0.7]">
                        <LiaisonDiagramSvg id={jId} mode="2d" />
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 mt-0.5">
                    L{sIdx + 1} ({jId})
                  </span>
                </div>
              )}
            </React.Fragment>
          );
        })}

        {isClosedLoop && (
          <div className="px-2.5 py-1.5 rounded border border-dashed border-blue-400 bg-blue-50/50 text-[11px] font-mono text-blue-800">
            ↩ Retour Solide 0
          </div>
        )}
      </div>
    </div>
  );
};

// #6: Simulateur visuel CAN & Shannon
export const CanShannonSvg: React.FC<{
  uMax_V: number;
  bits: number;
  fMax_Hz: number;
  fe_Hz: number;
}> = ({ uMax_V, bits, fMax_Hz, fe_Hz }) => {
  const W = 540;
  const H = 210;
  const x0 = 44;
  const x1 = 516;
  const yTop = 28;
  const yBot = 178;
  const plotW = x1 - x0;
  const plotH = yBot - yTop;

  const levels = Math.pow(2, Math.min(Math.max(Math.round(bits), 1), 8)); // visual steps capped cleanly at 256
  const cycles = 2;
  const Ttotal = cycles / Math.max(fMax_Hz, 1);

  const analogVal = (t: number) =>
    0.5 * uMax_V * (1 + Math.sin(2 * Math.PI * fMax_Hz * t));

  const quantize = (u: number) => {
    const q = uMax_V / levels;
    const code = Math.min(levels - 1, Math.max(0, Math.round(u / q)));
    return code * q;
  };

  const mapX = (t: number) => x0 + (t / Ttotal) * plotW;
  const mapY = (u: number) => yBot - (u / Math.max(uMax_V, 1e-4)) * plotH;

  // Analog curve
  const analogPts: string[] = [];
  const quantPts: string[] = [];
  const N = 160;
  for (let i = 0; i <= N; i++) {
    const t = (Ttotal * i) / N;
    const u = analogVal(t);
    const uq = quantize(u);
    const px = mapX(t).toFixed(1);
    analogPts.push(`${i === 0 ? 'M' : 'L'}${px},${mapY(u).toFixed(1)}`);
    if (i === 0) {
      quantPts.push(`M${px},${mapY(uq).toFixed(1)}`);
    } else {
      const prevUq = quantize(analogVal((Ttotal * (i - 1)) / N));
      quantPts.push(`L${px},${mapY(prevUq).toFixed(1)} L${px},${mapY(uq).toFixed(1)}`);
    }
  }

  // Sample points at fe_Hz
  const sampleCount = Math.min(48, Math.max(2, Math.floor(Ttotal * Math.max(fe_Hz, 1))));
  const samples: { x: number; y: number }[] = [];
  for (let k = 0; k <= sampleCount; k++) {
    const t = k / Math.max(fe_Hz, 1);
    if (t <= Ttotal + 1e-9) {
      const uq = quantize(analogVal(t));
      samples.push({ x: mapX(t), y: mapY(uq) });
    }
  }

  const aliasing = fe_Hz < 2 * fMax_Hz;
  const reconstructedPath = samples
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'}${s.x.toFixed(1)},${s.y.toFixed(1)}`)
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full border border-slate-200 rounded-lg bg-white"
      role="img"
      aria-label="Simulation visuelle CAN et échantillonnage de Shannon"
    >
      <line x1={x0} y1={yBot} x2={x1} y2={yBot} stroke="#94A3B8" strokeWidth="1.2" />
      <line x1={x0} y1={yTop} x2={x0} y2={yBot} stroke="#94A3B8" strokeWidth="1.2" />
      <text x={x0 - 6} y={yTop + 4} fontSize="9.5" fontFamily="monospace" textAnchor="end" fill="#475569">
        {uMax_V}V
      </text>
      <text x={x0 - 6} y={yBot + 3} fontSize="9.5" fontFamily="monospace" textAnchor="end" fill="#475569">
        0V
      </text>

      {/* Analog signal */}
      <path d={analogPts.join(' ')} fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 3" />
      {/* Quantized staircase */}
      <path d={quantPts.join(' ')} fill="none" stroke="#1D4ED8" strokeWidth="1.8" />
      {/* Sampled linear reconstruction (shows aliasing if fe < 2*fmax) */}
      <path
        d={reconstructedPath}
        fill="none"
        stroke={aliasing ? '#DC2626' : '#059669'}
        strokeWidth="1.8"
        strokeDasharray={aliasing ? '5 3' : undefined}
      />

      {samples.map((s, i) => (
        <g key={i}>
          <line x1={s.x} y1={s.y} x2={s.x} y2={yBot} stroke="#CBD5E1" strokeWidth="0.8" />
          <circle cx={s.x} cy={s.y} r="3" fill={aliasing ? '#DC2626' : '#059669'} />
        </g>
      ))}

      <text x={x0 + 6} y="16" fontSize="10" fontWeight="700" fill="#0F172A">
        Gris = analogique · Bleu = quantifié ({Math.pow(2, bits)} niv.) ·{' '}
        <tspan fill={aliasing ? '#DC2626' : '#059669'}>
          {aliasing ? 'ALERTE REPLIEMENT (fe < 2·fmax)' : 'Shannon OK (fe ≥ 2·fmax)'}
        </tspan>
      </text>
      <text x={x1} y="198" fontSize="9.5" fontFamily="monospace" textAnchor="end" fill="#64748B">
        Temps (2 périodes de fmax = {fMax_Hz} Hz)
      </text>
    </svg>
  );
};

// #8: Paroi thermique multicouche et courbe T(x)
export const ThermalWallProfileSvg: React.FC<{
  data: MultiLayerWallResult;
  tInt_C: number;
  tExt_C: number;
}> = ({ data, tInt_C, tExt_C }) => {
  const W = 540;
  const H = 220;
  const xStart = 76;
  const xEnd = 464;
  const wallW = xEnd - xStart;
  const yTop = 40;
  const yBot = 175;

  const totalThick = Math.max(
    data.layers.reduce((acc, l) => acc + l.thickness_cm, 0),
    1
  );

  const minT = Math.min(tInt_C, tExt_C) - 2;
  const maxT = Math.max(tInt_C, tExt_C) + 2;
  const mapTY = (temp: number) =>
    yBot - ((temp - minT) / Math.max(maxT - minT, 1)) * (yBot - yTop);

  let curX = xStart;
  const layerRects = data.layers.map((l) => {
    const w = (l.thickness_cm / totalThick) * wallW;
    const rect = { ...l, x: curX, w };
    curX += w;
    return rect;
  });

  const tPoints: { x: number; y: number; label: string }[] = [
    { x: 24, y: mapTY(tInt_C), label: `${tInt_C.toFixed(1)}°` },
    { x: xStart, y: mapTY(data.tempAfterRsi_C), label: `${data.tempAfterRsi_C.toFixed(1)}°` },
  ];
  layerRects.forEach((lr) => {
    tPoints.push({
      x: lr.x + lr.w,
      y: mapTY(lr.tempRight_C),
      label: `${lr.tempRight_C.toFixed(1)}°`,
    });
  });
  tPoints.push({ x: W - 24, y: mapTY(tExt_C), label: `${tExt_C.toFixed(1)}°` });

  const curvePath = tPoints
    .map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full border border-slate-200 rounded-lg bg-white"
      role="img"
      aria-label="Profil thermique et coupe de paroi multicouche"
    >
      <text x="16" y="20" fontSize="11" fontWeight="700" fill="#DC2626">
        Intérieur ({tInt_C}°C)
      </text>
      <text x={W - 16} y="20" fontSize="11" fontWeight="700" textAnchor="end" fill="#1D4ED8">
        Extérieur ({tExt_C}°C)
      </text>
      <text x={W / 2} y="20" fontSize="10" fontFamily="monospace" textAnchor="middle" fill="#475569">
        Rtot = {data.Rtot.toFixed(2)} m²·K/W · U = {data.U_Wm2K.toFixed(3)} W/m²·K
      </text>

      {layerRects.map((lr, idx) => (
        <g key={idx}>
          <rect
            x={lr.x}
            y={yTop}
            width={Math.max(lr.w, 2)}
            height={yBot - yTop}
            fill={lr.color}
            fillOpacity="0.6"
            stroke="#475569"
            strokeWidth="1"
          />
          {lr.w > 34 && (
            <text
              x={lr.x + lr.w / 2}
              y={yBot + 16}
              fontSize="9"
              textAnchor="middle"
              fill="#0F172A"
            >
              {lr.thickness_cm}cm
            </text>
          )}
          {lr.w > 46 && (
            <text
              x={lr.x + lr.w / 2}
              y={yBot + 28}
              fontSize="8.5"
              fontFamily="monospace"
              textAnchor="middle"
              fill="#64748B"
            >
              R={lr.Rth.toFixed(2)}
            </text>
          )}
        </g>
      ))}

      <path d={curvePath} fill="none" stroke="#DC2626" strokeWidth="2.6" />
      {tPoints.map((pt, i) => (
        <g key={i}>
          <circle cx={pt.x} cy={pt.y} r="3.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1" />
          <text
            x={pt.x}
            y={pt.y - 8}
            fontSize="9.5"
            fontFamily="monospace"
            fontWeight="700"
            textAnchor="middle"
            fill="#991B1B"
          >
            {pt.label}
          </text>
        </g>
      ))}
    </svg>
  );
};

// #9: Chaîne d'énergie en cascade avec pertes
export const EnergyCascadeSvg: React.FC<{ data: EnergyCascadeResult }> = ({ data }) => {
  const W = 560;
  const H = 195;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full border border-slate-200 rounded-lg bg-white"
      role="img"
      aria-label="Cascade énergétique et pertes"
    >
      <text x="16" y="20" fontSize="11" fontWeight="700" fill="#0F172A">
        Cascade de puissance (Pa = {data.pAbs_W.toFixed(0)} W → Pu = {data.pUseful_W.toFixed(0)} W · η_glob = {data.etaGlobal_pct.toFixed(1)}%)
      </text>

      {data.stages.map((st, idx) => {
        const bx = 18 + idx * 134;
        const by = 44;
        const bw = 104;
        const bh = 68;
        const barH = Math.max(8, (st.pOut_W / Math.max(data.pAbs_W, 1)) * 28);
        return (
          <g key={st.name}>
            <rect x={bx} y={by} width={bw} height={bh} rx="6" fill="#F8FAFC" stroke="#334155" strokeWidth="1.4" />
            <text x={bx + bw / 2} y={by + 16} fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#0F172A">
              {st.name.split('(')[0].trim()}
            </text>
            <text x={bx + bw / 2} y={by + 30} fontSize="9.5" fontFamily="monospace" textAnchor="middle" fill="#0F766E">
              η = {st.eta_pct.toFixed(0)}%
            </text>
            <rect x={bx + 12} y={by + 38} width={bw - 24} height="10" rx="2" fill="#E2E8F0" />
            <rect x={bx + 12} y={by + 38} width={((bw - 24) * st.eta_pct) / 100} height="10" rx="2" fill="#0F766E" />
            <text x={bx + bw / 2} y={by + 61} fontSize="9.5" fontFamily="monospace" fontWeight="700" textAnchor="middle" fill="#0F172A">
              {st.pOut_W.toFixed(0)} W
            </text>

            {/* Connecting arrow to next stage */}
            {idx < 3 && (
              <g>
                <line
                  x1={bx + bw}
                  y1={by + bh / 2}
                  x2={bx + bw + 28}
                  y2={by + bh / 2}
                  stroke="#0F766E"
                  strokeWidth={Math.max(2, barH / 8)}
                />
                <polygon
                  points={`${bx + bw + 30},${by + bh / 2} ${bx + bw + 22},${by + bh / 2 - 4} ${bx + bw + 22},${by + bh / 2 + 4}`}
                  fill="#0F766E"
                />
              </g>
            )}

            {/* Downward thermal loss arrow */}
            <line x1={bx + bw / 2} y1={by + bh} x2={bx + bw / 2} y2={by + bh + 32} stroke="#DC2626" strokeWidth="1.6" strokeDasharray="3 2" />
            <polygon
              points={`${bx + bw / 2},${by + bh + 36} ${bx + bw / 2 - 4},${by + bh + 29} ${bx + bw / 2 + 4},${by + bh + 29}`}
              fill="#DC2626"
            />
            <text x={bx + bw / 2} y={by + bh + 50} fontSize="9" fontFamily="monospace" fontWeight="700" textAnchor="middle" fill="#DC2626">
              -{st.loss_W.toFixed(0)} W
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// #10: Comparateur ACV graphique
export const AcvComparisonChartSvg: React.FC<{ data: AcvComparisonResult }> = ({ data }) => {
  const W = 540;
  const H = 225;
  const x0 = 48;
  const x1 = 516;
  const zeroY = 148;
  const maxPos = Math.max(
    ...data.stages.flatMap((s) => [Math.abs(s.a_kgCO2), Math.abs(s.b_kgCO2)]),
    1
  );
  const scaleY = 104 / maxPos;
  const groupW = (x1 - x0) / data.stages.length;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full border border-slate-200 rounded-lg bg-white"
      role="img"
      aria-label="Comparaison ACV en kg CO2 eq sur 5 étapes"
    >
      <text x="14" y="18" fontSize="10.5" fontWeight="700" fill="#0F172A">
        Émissions par étape (kg CO₂ eq) ·{' '}
        <tspan fill="#1D4ED8">■ Matériau A ({data.totalA_kgCO2.toFixed(2)} kg)</tspan> ·{' '}
        <tspan fill="#059669">■ Matériau B ({data.totalB_kgCO2.toFixed(2)} kg)</tspan>
      </text>
      <line x1={x0} y1={zeroY} x2={x1} y2={zeroY} stroke="#64748B" strokeWidth="1.2" />

      {data.stages.map((st, idx) => {
        const cx = x0 + idx * groupW + groupW / 2;
        const barW = 24;
        const ha = Math.abs(st.a_kgCO2) * scaleY;
        const hb = Math.abs(st.b_kgCO2) * scaleY;
        const ya = st.a_kgCO2 >= 0 ? zeroY - ha : zeroY;
        const yb = st.b_kgCO2 >= 0 ? zeroY - hb : zeroY;

        return (
          <g key={st.label}>
            <rect x={cx - barW - 2} y={ya} width={barW} height={Math.max(ha, 2)} rx="2" fill="#1D4ED8" />
            <text
              x={cx - barW / 2 - 2}
              y={st.a_kgCO2 >= 0 ? ya - 4 : ya + ha + 10}
              fontSize="8.5"
              fontFamily="monospace"
              textAnchor="middle"
              fill="#1E3A8A"
            >
              {st.a_kgCO2.toFixed(1)}
            </text>

            <rect x={cx + 2} y={yb} width={barW} height={Math.max(hb, 2)} rx="2" fill="#059669" />
            <text
              x={cx + barW / 2 + 2}
              y={st.b_kgCO2 >= 0 ? yb - 4 : yb + hb + 10}
              fontSize="8.5"
              fontFamily="monospace"
              textAnchor="middle"
              fill="#065F46"
            >
              {st.b_kgCO2.toFixed(1)}
            </text>

            <text x={cx} y={H - 12} fontSize="9.5" fontWeight="600" textAnchor="middle" fill="#334155">
              {st.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
