import React, { useState } from 'react';
import {
  ACV_MATERIAL_PROFILES,
  WALL_MATERIAL_PRESETS,
  analyzeKinematicChain,
  compareAcvMaterials,
  solveCanShannon,
  solveEnergyCascade,
  solveIpv4Subnet,
  solveMultiLayerWall,
  type WallLayerInput,
} from '../utils/solvers';
import { LIAISONS_DATA } from '../data/fichesData';
import {
  AcvComparisonChartSvg,
  CanShannonSvg,
  EnergyCascadeSvg,
  KinematicChainBuilderSvg,
  ThermalWallProfileSvg,
} from './AdvancedDiagrams';

// #5: Constructeur de schéma cinématique simplifié (ITEC)
export const KinematicBuilderModule: React.FC = () => {
  const [numSolids, setNumSolids] = useState(3);
  const [isClosedLoop, setIsClosedLoop] = useState(true);
  const [jointIds, setJointIds] = useState<string[]>([
    'pivot',
    'glissiere',
    'spherique',
    'pivot_glissant',
  ]);
  const [imposedMobility, setImposedMobility] = useState(1);

  const jointCount = isClosedLoop ? numSolids : numSolids - 1;
  const jointDdls = jointIds.slice(0, jointCount).map((id) => {
    return LIAISONS_DATA.find((l) => l.id === id)?.ddl ?? 1;
  });

  const analysis = analyzeKinematicChain(
    numSolids,
    isClosedLoop,
    jointDdls,
    isClosedLoop ? imposedMobility : undefined
  );

  const updateJoint = (idx: number, nextId: string) => {
    setJointIds((prev) => {
      const copy = [...prev];
      copy[idx] = nextId;
      return copy;
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Constructeur de Schéma Cinématique &amp; Hyperstatisme
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Assemblez 2 à 4 solides avec les liaisons de la Fiche 6 pour vérifier le nombre d&apos;inconnues statiques, la mobilité et le degré d&apos;hyperstatisme.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <span className="text-xs text-slate-600">Nombre de solides</span>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
              {[2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNumSolids(n)}
                  className={`flex-1 py-1 text-xs font-mono rounded cursor-pointer ${
                    numSolids === n ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xs text-slate-600">Topologie chaîne</span>
            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setIsClosedLoop(false)}
                className={`flex-1 py-1 text-xs rounded cursor-pointer ${
                  !isClosedLoop ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                }`}
              >
                Ouverte
              </button>
              <button
                type="button"
                onClick={() => setIsClosedLoop(true)}
                className={`flex-1 py-1 text-xs rounded cursor-pointer ${
                  isClosedLoop ? 'bg-white font-semibold shadow-xs' : 'text-slate-600'
                }`}
              >
                Fermée
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {Array.from({ length: jointCount }).map((_, idx) => {
            const leftSolid = idx;
            const rightSolid = isClosedLoop && idx === jointCount - 1 ? 0 : idx + 1;
            const sel = jointIds[idx] ?? 'pivot';
            const ddl = LIAISONS_DATA.find((l) => l.id === sel)?.ddl ?? 1;
            return (
              <label key={idx} className="block bg-slate-50 border border-slate-200 rounded-lg p-2.5 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    Liaison L{idx + 1} ({leftSolid} ↔ {rightSolid})
                  </span>
                  <span className="font-mono text-amber-800">
                    {ddl} DDL · {6 - ddl} inc.
                  </span>
                </div>
                <select
                  value={sel}
                  onChange={(e) => updateJoint(idx, e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-amber-500"
                >
                  {LIAISONS_DATA.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.ddl} DDL / {6 - l.ddl} inc.)
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>

        {isClosedLoop && (
          <label className="block space-y-1">
            <span className="flex items-center justify-between text-xs text-slate-600">
              <span>Mobilité souhaitée (m)</span>
              <span className="font-mono text-[11px] text-slate-400">DDL utile</span>
            </span>
            <input
              type="number"
              min={0}
              max={6}
              value={imposedMobility}
              onChange={(e) => setImposedMobility(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-2.5 py-1.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500"
            />
          </label>
        )}
      </div>

      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <KinematicChainBuilderSvg
          numSolids={numSolids}
          isClosedLoop={isClosedLoop}
          jointIds={jointIds}
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatTile label="Σ DDL (mobilités)" value={String(analysis.totalDdl)} unit="f_k total" />
          <StatTile label="Inconnues statiques" value={String(analysis.totalStaticUnknowns)} unit="Ns = Σ(6−DDL)" />
          <StatTile label="Équations PFS" value={String(analysis.pfsEquations)} unit="Ec = 6(n−1)" />
          <StatTile
            label="Hyperstatisme h"
            value={String(analysis.hyperstatism)}
            unit={analysis.statusLabel}
            highlight
          />
        </div>

        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-800 space-y-1">
          <div>
            Formule (chaîne {isClosedLoop ? 'fermée γ=1' : 'ouverte γ=0'}) :{' '}
            {isClosedLoop
              ? `h = m + 6·γ − ΣDDL = ${analysis.estimatedMobility} + 6 − ${analysis.totalDdl} = ${analysis.hyperstatism}`
              : `h = 0 (chaîne ouverte, mobilité totale m = ${analysis.estimatedMobility})`}
          </div>
          <div className="text-slate-600 font-sans">
            {analysis.hyperstatism > 0
              ? `Système hyperstatique d'ordre ${analysis.hyperstatism} : des contraintes de montage apparaissent ; il faut libérer ${analysis.hyperstatism} degré(s) pour passer isostatique.`
              : analysis.hyperstatism === 0
              ? 'Système isostatique : toutes les actions mécaniques de liaison sont résolubles par le PFS sans déformation.'
              : 'Système hypostatique : trop de degrés de liberté, le mécanisme manque de guidage.'}
          </div>
        </div>
      </div>
    </div>
  );
};

// #6 & #7: Informatique SIN — CAN/Shannon visuel + IPv4 Subnetting
export const SinAdvancedModule: React.FC = () => {
  const [canUmax, setCanUmax] = useState(5);
  const [canBits, setCanBits] = useState(4);
  const [canUmeas, setCanUmeas] = useState(3.1);
  const [canFmax, setCanFmax] = useState(500);
  const [canFe, setCanFe] = useState(1400);

  const [ipStr, setIpStr] = useState('192.168.10.42');
  const [cidr, setCidr] = useState(24);

  const canRes = solveCanShannon(canUmax, canBits, canUmeas, canFmax);
  const ipRes = solveIpv4Subnet(ipStr, cidr);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* #6 CAN + Shannon visual */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Informatique (SIN) : Simulateur Visuel CAN &amp; Shannon
          </h3>
          <p className="text-xs text-slate-600">
            Observez la quantification en escalier (q = Umax / 2ⁿ) et l&apos;effet du repliement de spectre si f_e &lt; 2·f_max.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <FieldBox label="Umax (pleine éch.)" unit="V" value={canUmax} onChange={setCanUmax} step={0.5} />
          <FieldBox label="Résolution n" unit="bits" value={canBits} onChange={(v) => setCanBits(Math.min(16, Math.max(1, Math.round(v))))} />
          <FieldBox label="Tension mesurée" unit="V" value={canUmeas} onChange={setCanUmeas} step={0.1} />
          <FieldBox label="Fréq. signal fmax" unit="Hz" value={canFmax} onChange={setCanFmax} step={50} />
          <FieldBox label="Échantillonnage fe" unit="Hz" value={canFe} onChange={setCanFe} step={100} />
        </div>

        <CanShannonSvg uMax_V={canUmax} bits={canBits} fMax_Hz={canFmax} fe_Hz={canFe} />

        <div className="grid grid-cols-3 gap-3">
          <StatTile label="Quantum q" value={canRes.quantum_mV.toFixed(1)} unit={`mV (${canRes.levels} niv.)`} highlight />
          <StatTile label="Code N" value={String(canRes.digitalCode)} unit={`0b${canRes.digitalCode.toString(2).padStart(Math.min(canBits, 8), '0')}`} />
          <StatTile
            label="Critère Shannon"
            value={`${canFe >= canRes.feMinShannon_Hz ? 'OK' : 'ALIASING'}`}
            unit={`fe min = ${canRes.feMinShannon_Hz} Hz`}
            highlight={canFe < canRes.feMinShannon_Hz}
          />
        </div>
      </div>

      {/* #7 IPv4 & CIDR */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Informatique (SIN) : Calculateur Réseau IPv4 &amp; Masque CIDR
          </h3>
          <p className="text-xs text-slate-600">
            Calcule l&apos;adresse réseau, le broadcast, le masque binaire et le nombre d&apos;hôtes utiles.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <label className="col-span-2 block space-y-1">
            <span className="text-xs text-slate-600">Adresse IPv4</span>
            <input
              type="text"
              value={ipStr}
              onChange={(e) => setIpStr(e.target.value)}
              placeholder="192.168.10.42"
              className="w-full px-2.5 py-1.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500"
            />
          </label>
          <FieldBox
            label="Préfixe CIDR"
            unit="/n"
            value={cidr}
            onChange={(v) => setCidr(Math.min(32, Math.max(0, Math.round(v))))}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[8, 16, 24, 25, 26, 28, 30].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCidr(c)}
              className={`px-2.5 py-1 text-xs font-mono rounded border cursor-pointer ${
                cidr === c ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              /{c}
            </button>
          ))}
        </div>

        {ipRes.valid ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <StatTile label="Adresse Réseau" value={ipRes.networkDotted} unit={`${ipRes.ipClass} · ${ipRes.isPrivate ? 'Privée' : 'Publique'}`} highlight />
              <StatTile label="Masque sous-réseau" value={ipRes.maskDotted} unit={`/${ipRes.cidr}`} />
              <StatTile label="Adresse Broadcast" value={ipRes.broadcastDotted} unit="Dernière adresse" />
              <StatTile label="Hôtes utilisables" value={ipRes.usableHosts.toLocaleString('fr-FR')} unit={`${ipRes.firstHostDotted} → ${ipRes.lastHostDotted}`} highlight />
            </div>

            <div className="p-3 bg-slate-900 text-slate-100 rounded-lg font-mono text-[11px] space-y-1 overflow-x-auto">
              <div>
                <span className="text-slate-400">IP bin   : </span>
                <span>{ipRes.ipBinary}</span>
              </div>
              <div>
                <span className="text-slate-400">Mask bin : </span>
                <span className="text-amber-300">{ipRes.maskBinary}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
            {ipRes.error}
          </div>
        )}
      </div>
    </div>
  );
};

// #8: Architecture AC — Paroi thermique multicouche
export const ThermalMultiLayerModule: React.FC = () => {
  const [layers, setLayers] = useState<WallLayerInput[]>([
    { name: 'Plaque de plâtre BA13', thickness_cm: 1.3, lambda_WmK: 0.25, color: '#E2E8F0' },
    { name: 'Laine de verre', thickness_cm: 14, lambda_WmK: 0.035, color: '#FDE68A' },
    { name: 'Parpaing creux', thickness_cm: 20, lambda_WmK: 0.9, color: '#CBD5E1' },
    { name: 'Enduit ciment extérieur', thickness_cm: 2, lambda_WmK: 1.15, color: '#64748B' },
  ]);
  const [surface, setSurface] = useState(25);
  const [tInt, setTInt] = useState(20);
  const [tExt, setTExt] = useState(0);

  const wallRes = solveMultiLayerWall(layers, surface, tInt, tExt);

  const updateLayerPreset = (idx: number, presetId: string) => {
    const p = WALL_MATERIAL_PRESETS.find((m) => m.id === presetId);
    if (!p) return;
    setLayers((prev) =>
      prev.map((l, i) =>
        i === idx ? { ...l, name: p.name, lambda_WmK: p.lambda_WmK, color: p.color } : l
      )
    );
  };

  const updateLayerField = (idx: number, field: 'thickness_cm' | 'lambda_WmK', val: number) => {
    setLayers((prev) => prev.map((l, i) => (i === idx ? { ...l, [field]: val } : l)));
  };

  const addLayer = () => {
    if (layers.length >= 4) return;
    setLayers((prev) => [
      ...prev,
      { name: 'Polystyrène expansé (PSE)', thickness_cm: 10, lambda_WmK: 0.032, color: '#BAE6FD' },
    ]);
  };

  const removeLayer = (idx: number) => {
    if (layers.length <= 1) return;
    setLayers((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Paroi Thermique Multicouche (RE2020)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Rtot = Rsi (0,13) + Σ(eᵢ/λᵢ) + Rse (0,04) · Calcul du profil T(x) et des déperditions.
            </p>
          </div>
          {layers.length < 4 && (
            <button
              type="button"
              onClick={addLayer}
              className="px-2.5 py-1 text-xs font-medium bg-slate-900 text-white rounded-md cursor-pointer shrink-0"
            >
              + Couche
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <FieldBox label="Surface S" unit="m²" value={surface} onChange={setSurface} />
          <FieldBox label="T int" unit="°C" value={tInt} onChange={setTInt} />
          <FieldBox label="T ext" unit="°C" value={tExt} onChange={setTExt} />
        </div>

        <div className="space-y-2">
          {layers.map((layer, idx) => (
            <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="flex items-center justify-between gap-2">
                <select
                  value={WALL_MATERIAL_PRESETS.find((p) => p.name === layer.name)?.id ?? 'custom'}
                  onChange={(e) => updateLayerPreset(idx, e.target.value)}
                  className="flex-1 px-2 py-1 text-xs bg-white border border-slate-300 rounded"
                >
                  {WALL_MATERIAL_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (λ={p.lambda_WmK})
                    </option>
                  ))}
                  {!WALL_MATERIAL_PRESETS.some((p) => p.name === layer.name) && (
                    <option value="custom">{layer.name}</option>
                  )}
                </select>
                {layers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLayer(idx)}
                    className="px-2 py-1 text-xs text-rose-700 hover:bg-rose-50 rounded cursor-pointer"
                  >
                    Suppr.
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <FieldBox
                  label="Épaisseur e"
                  unit="cm"
                  value={layer.thickness_cm}
                  onChange={(v) => updateLayerField(idx, 'thickness_cm', v)}
                  step={0.5}
                />
                <FieldBox
                  label="Conductivité λ"
                  unit="W/m·K"
                  value={layer.lambda_WmK}
                  onChange={(v) => updateLayerField(idx, 'lambda_WmK', v)}
                  step={0.005}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <ThermalWallProfileSvg data={wallRes} tInt_C={tInt} tExt_C={tExt} />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatTile label="Résistance Rtot" value={wallRes.Rtot.toFixed(2)} unit="m²·K/W" highlight />
          <StatTile label="Coeff. U" value={wallRes.U_Wm2K.toFixed(3)} unit="W/(m²·K)" />
          <StatTile label="Flux Φ total" value={wallRes.flux_W.toFixed(1)} unit="Watts" highlight />
          <StatTile label="Densité φ" value={wallRes.fluxDensity_Wm2.toFixed(2)} unit="W/m²" />
        </div>
      </div>
    </div>
  );
};

// #9: Énergie EE — Chaîne d'énergie en cascade
export const EnergyCascadeModule: React.FC = () => {
  const [uBatt, setUBatt] = useState(72);
  const [iBatt, setIBatt] = useState(50);
  const [etaBatt, setEtaBatt] = useState(96);
  const [etaConv, setEtaConv] = useState(94);
  const [etaMot, setEtaMot] = useState(88);
  const [etaRed, setEtaRed] = useState(95);

  const res = solveEnergyCascade({
    uBatt_V: uBatt,
    iBatt_A: iBatt,
    etaBatt_pct: etaBatt,
    etaConv_pct: etaConv,
    etaMot_pct: etaMot,
    etaRed_pct: etaRed,
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Chaîne d&apos;Énergie en Cascade (EE)
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            η_global = η₁ × η₂ × η₃ × η₄ · Visualisez la puissance utile et les pertes thermiques à chaque bloc.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <FieldBox label="Tension Batterie" unit="V" value={uBatt} onChange={setUBatt} />
          <FieldBox label="Courant I" unit="A" value={iBatt} onChange={setIBatt} />
          <FieldBox label="η₁ Batterie" unit="%" value={etaBatt} onChange={setEtaBatt} />
          <FieldBox label="η₂ Hacheur" unit="%" value={etaConv} onChange={setEtaConv} />
          <FieldBox label="η₃ Moteur CC" unit="%" value={etaMot} onChange={setEtaMot} />
          <FieldBox label="η₄ Réducteur" unit="%" value={etaRed} onChange={setEtaRed} />
        </div>
      </div>

      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <EnergyCascadeSvg data={res} />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatTile label="Puissance absorbée Pa" value={res.pAbs_W.toFixed(0)} unit="W (U·I)" />
          <StatTile label="Puissance utile Pu" value={res.pUseful_W.toFixed(0)} unit="W à la charge" highlight />
          <StatTile label="Pertes totales" value={res.totalLoss_W.toFixed(0)} unit="W dissipés" />
          <StatTile label="Rendement global" value={`${res.etaGlobal_pct.toFixed(1)}%`} unit="η₁×η₂×η₃×η₄" highlight />
        </div>
      </div>
    </div>
  );
};

// #10: Comparateur ACV interactif
export const AcvComparatorModule: React.FC = () => {
  const [matA, setMatA] = useState('acier_vierge');
  const [matB, setMatB] = useState('alu_recycle');
  const [massA, setMassA] = useState(12);
  const [massB, setMassB] = useState(5.5);
  const [transportKm, setTransportKm] = useState(800);
  const [usageA, setUsageA] = useState(8);
  const [usageB, setUsageB] = useState(4);

  const comp = compareAcvMaterials(matA, matB, massA, massB, transportKm, usageA, usageB);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Comparateur ACV Multicritère (2 Solutions)
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Comparez 2 choix de matériaux sur les 5 phases du cycle de vie (kg CO₂ eq et énergie primaire MJ).
          </p>
        </div>

        <div className="p-3 bg-blue-50/50 border border-blue-200 rounded-lg space-y-2">
          <div className="text-xs font-semibold text-blue-900">Solution A (Référence)</div>
          <select
            value={matA}
            onChange={(e) => setMatA(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
          >
            {ACV_MATERIAL_PROFILES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.density_kgm3} kg/m³)
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <FieldBox label="Masse pièce A" unit="kg" value={massA} onChange={setMassA} step={0.5} />
            <FieldBox label="CO₂ phase Usage A" unit="kg eq" value={usageA} onChange={setUsageA} step={0.5} />
          </div>
        </div>

        <div className="p-3 bg-emerald-50/50 border border-emerald-200 rounded-lg space-y-2">
          <div className="text-xs font-semibold text-emerald-900">Solution B (Éco-conçue)</div>
          <select
            value={matB}
            onChange={(e) => setMatB(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
          >
            {ACV_MATERIAL_PROFILES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.density_kgm3} kg/m³)
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <FieldBox label="Masse pièce B" unit="kg" value={massB} onChange={setMassB} step={0.5} />
            <FieldBox label="CO₂ phase Usage B" unit="kg eq" value={usageB} onChange={setUsageB} step={0.5} />
          </div>
        </div>

        <FieldBox label="Distance transport" unit="km" value={transportKm} onChange={setTransportKm} step={100} />
      </div>

      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <AcvComparisonChartSvg data={comp} />

        <div className="grid grid-cols-3 gap-3">
          <StatTile label="Total CO₂ Solution A" value={comp.totalA_kgCO2.toFixed(2)} unit={`kg CO₂ eq · ${comp.totalA_MJ.toFixed(0)} MJ`} />
          <StatTile label="Total CO₂ Solution B" value={comp.totalB_kgCO2.toFixed(2)} unit={`kg CO₂ eq · ${comp.totalB_MJ.toFixed(0)} MJ`} highlight />
          <StatTile
            label="Écart B vs A"
            value={`${comp.co2DiffPct >= 0 ? '+' : ''}${comp.co2DiffPct.toFixed(1)}%`}
            unit={comp.co2DiffPct <= 0 ? 'Gain carbone !' : 'Surcoût carbone'}
            highlight={comp.co2DiffPct <= 0}
          />
        </div>
      </div>
    </div>
  );
};

const FieldBox: React.FC<{
  label: string;
  unit: string;
  value: number;
  onChange: (val: number) => void;
  step?: number;
}> = ({ label, unit, value, onChange, step = 1 }) => (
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

const StatTile: React.FC<{
  label: string;
  value: string;
  unit: string;
  highlight?: boolean;
}> = ({ label, value, unit, highlight }) => (
  <div
    className={`p-3 rounded-lg border ${
      highlight ? 'bg-amber-50/70 border-amber-300' : 'bg-slate-50 border-slate-200'
    }`}
  >
    <div className="text-xs text-slate-600 truncate">{label}</div>
    <div className="text-base font-mono font-semibold text-slate-900 tabular-nums mt-0.5 truncate">
      {value}
    </div>
    <div className="text-[11px] font-mono text-slate-500 mt-0.5 truncate">{unit}</div>
  </div>
);
