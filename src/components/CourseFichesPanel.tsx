import React, { useState } from 'react';
import { Search } from 'lucide-react';
import {
  BAME_STEPS,
  LIAISONS_DATA,
  YOUNG_MODULI,
  ACV_IMPACTS,
  FICHES_LIST,
  DEFINITIONS_DATA,
  MACPHERSON_METHOD_STEPS,
  MACPHERSON_JOINTS,
  SPECIALITES_DATA,
  STI2D_CURRICULUM_TREE,
} from '../data/fichesData';
import { FormulaRenderer, TorseurMatrix, Frac, Vec } from './MathFormula';
import {
  LiaisonDiagramSvg,
  DofMatrixVisual,
  BameExampleDiagram,
  FicheVisualDiagram,
  EnergyInfoChainsDiagram,
  MacPhersonDiagramSvg,
} from './EngineeringDiagrams';
import {
  Tp08MotorWiringSvg,
  Tp09CycleR410aSvg,
  Tp10AlgorigrammeSvg,
  Tp14PidResponseSvg,
} from './TpEnergyDiagrams';

import type { SolverTab } from './InteractiveSolversPanel';

export type CourseSubView =
  | 'specialites'
  | 'bame'
  | 'liaisons'
  | 'chaines'
  | 'fiches'
  | 'definitions'
  | 'acv'
  | 'materiaux';

export type CurriculumCatId =
  | 'itec'
  | 'informatique'
  | 'architecture'
  | 'energie'
  | 'energie_tp'
  | 'tronc_commun';

type BameExId = 'pont' | 'verin' | 'potence' | 'pfs3' | 'bras_fcity' | 'montee_fcity';

interface BameRow {
  action: string;
  nature: string;
  point: string;
  direction: string;
  sens: string;
  norme: string;
}

const BAME_EXAMPLES: Record<
  BameExId,
  {
    title: string;
    isolation: string;
    rows: BameRow[];
    pfsProof: React.ReactNode;
    conclusion: string;
  }
> = {
  pont: {
    title: 'Exemple 1 (Photo 7) : Solide 2 sur appuis 0 (A) et 1 (B) — BAME & Normes',
    isolation:
      'Système isolé (2) : poutre/pont de portée L = 10 m entre les appuis 0 (en A) et 1 (en B), soumis à son poids G(Terre → 2) = 15 000 N appliqué en G à a = 3 m de A (et b = 7 m de B).',
    rows: [
      {
        action: 'Poids G(Terre → 2)',
        nature: 'Action à distance',
        point: 'G (x = a = 3 m)',
        direction: 'Verticale (y)',
        sens: 'Vers le bas (↓)',
        norme: '‖G(Terre→2)‖ = 15 000 N (connue)',
      },
      {
        action: 'Action A(0 → 2)',
        nature: 'Contact (appui 0)',
        point: 'A (x = 0)',
        direction: 'Verticale (y)',
        sens: 'Vers le haut (↑)',
        norme: '‖A(0→2)‖ = 10 500 N (calculée)',
      },
      {
        action: 'Action B(1 → 2)',
        nature: 'Contact (appui 1)',
        point: 'B (x = L = 10 m)',
        direction: 'Verticale (y)',
        sens: 'Vers le haut (↑)',
        norme: '‖B(1→2)‖ = 4 500 N (calculée)',
      },
    ],
    pfsProof: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono text-slate-900">
        <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-1.5">
          <div className="text-[11px] font-sans font-semibold text-slate-600">
            1. Théorème de la Résultante (∑ <Vec>F</Vec> = <Vec>0</Vec>)
          </div>
          <div>∑ Fₓ = 0 N</div>
          <div>∑ F<sub>y</sub> = A<sub>0→2</sub> + B<sub>1→2</sub> − P = 0 ⇒ A<sub>0→2</sub> + B<sub>1→2</sub> = 15 000 N</div>
        </div>
        <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-1.5">
          <div className="text-[11px] font-sans font-semibold text-slate-600">
            2. Théorème des Moments en A (∑ <Vec>M</Vec><sub>A</sub> = <Vec>0</Vec>)
          </div>
          <div>
            B<sub>1→2</sub>·L − P·a = 0 ⇒ B<sub>1→2</sub> = <Frac num="P · a" den="L" /> ={' '}
            <Frac num="15 000 × 3" den="10" /> = <strong>4 500 N</strong>
          </div>
          <div>
            A<sub>0→2</sub> = <Frac num="P · b" den="L" /> ={' '}
            <Frac num="15 000 × 7" den="10" /> = <strong>10 500 N</strong> (car A + B = P)
          </div>
        </div>
      </div>
    ),
    conclusion:
      'Les deux appuis portent ensemble 15 000 N : l’appui 0 (A, plus proche de G à 3 m) reprend 10 500 N (70 %) et l’appui 1 (B) reprend 4 500 N (30 %).',
  },
  verin: {
    title: 'Exemple 2 : Vérin hydraulique / pneumatique — BAME Piston+Tige (2)',
    isolation:
      'Système isolé (2) = Piston + Tige de diamètre piston D = 80 mm (S = 5 026,5 mm²) et tige d = 25 mm, soumis à la pression p = 6 bar (0,6 MPa).',
    rows: [
      {
        action: 'Poussée Fluide(huile/air → 2)',
        nature: 'Action de pression répartie',
        point: 'Centre du piston',
        direction: 'Axe du vérin (x)',
        sens: 'Vers la droite (→)',
        norme: 'F = p · S = 0,6 × 5 026,5 = 3 015,9 N',
      },
      {
        action: 'Charge extérieure (ext → 2)',
        nature: 'Contact en bout de tige',
        point: 'Extrémité tige',
        direction: 'Axe du vérin (x)',
        sens: 'Opposé (←)',
        norme: '‖F_charge‖ = 3 015,9 N (à l’équilibre)',
      },
      {
        action: 'Guidage Corps(1 → 2)',
        nature: 'Contact pivot glissant',
        point: 'Palier guidage',
        direction: 'Perpendiculaire (y)',
        sens: 'Vers le haut (↑)',
        norme: '‖R(1→2)‖ = Poids tige (≈ 0 si horizontal)',
      },
    ],
    pfsProof: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono text-slate-900">
        <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-1">
          <div className="font-sans font-semibold text-slate-600">1. Sortie de tige (poussée F⁺)</div>
          <div>S_piston = <Frac num="π · D²" den="4" /> = 5 026,5 mm²</div>
          <div>F⁺ = p(MPa) · S = 0,6 × 5 026,5 = <strong>3 015,9 N</strong></div>
        </div>
        <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-1">
          <div className="font-sans font-semibold text-slate-600">2. Rentrée de tige (traction F⁻)</div>
          <div>S_ann = <Frac num="π · (D² − d²)" den="4" /> = 4 535,7 mm²</div>
          <div>F⁻ = p(MPa) · S_ann = 0,6 × 4 535,7 = <strong>2 721,4 N</strong></div>
        </div>
      </div>
    ),
    conclusion:
      'Toujours convertir la pression en MPa (1 bar = 0,1 MPa = 0,1 N/mm²) lorsque D et d sont en mm : F sort directement en Newton !',
  },
  potence: {
    title: 'Exemple 3 : Potence / Bras articulé avec vérin (3 forces concourantes en I)',
    isolation:
      '1. Isolement : On isole uniquement le bras horizontal (2) en coupant les liaisons en A (avec le mât 0) et en B (avec le vérin 3). Portée L_AC = 2,4 m, attache vérin d_AB = 1,2 m, inclinaison α = 30°, charge P = 1 000 N en C.',
    rows: [
      { action: 'Charge P (ext → 2)', nature: 'Distance / Contact en C', point: 'C (x = 2,4 m)', direction: 'Verticale (y)', sens: 'Vers le bas (↓)', norme: '‖P‖ = 1 000 N (connue)' },
      { action: 'Vérin F_v(3 → 2)', nature: 'Contact (solide à 2 forces)', point: 'B (x = 1,2 m)', direction: 'Axe du vérin (DB) à α = 30°', sens: 'Tire vers haut-gauche (↖)', norme: '‖F_v‖ = 4 000 N (calculée)' },
      { action: 'Pivot A(0 → 2)', nature: 'Contact pivot sans frottement', point: 'A (x = 0, origine)', direction: 'Droite (AI) où I = (DB) ∩ (P)', sens: 'Vers bas-droite (↘)', norme: '‖A(0→2)‖ = 3 605,6 N (calculée)' },
    ],
    pfsProof: (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono text-slate-900">
        <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-1">
          <div className="font-sans font-semibold text-slate-700">1. PFS Graphique (3 forces non parallèles)</div>
          <div>• Le vérin (3) n’est soumis qu’à 2 forces (en D et B) ⇒ support connu = droite <strong>(DB)</strong>.</div>
          <div>• Point de concours <strong>I</strong> = (DB) ∩ verticale passant par C.</div>
          <div>• La 3ᵉ force <Vec>A</Vec>(0→2) passe donc obligatoirement par <strong>I</strong> ⇒ droite <strong>(AI)</strong>, puis triangle fermé <Vec>P</Vec> + <Vec>F</Vec><sub>v</sub> + <Vec>A</Vec> = <Vec>0</Vec>.</div>
        </div>
        <div className="p-3 bg-white border border-slate-200 rounded-lg space-y-1">
          <div className="font-sans font-semibold text-slate-700">2. PFS Analytique (Moments en A &amp; Projections)</div>
          <div>• Bras de levier du vérin : h = d<sub>AB</sub>·sin(α) = 1,2 × sin(30°) = <strong>0,60 m</strong>.</div>
          <div>• ∑ M<sub>A</sub> = F<sub>v</sub>·h − P·L<sub>AC</sub> = 0 ⇒ F<sub>v</sub> = <Frac num="1 000 × 2,4" den="0,60" /> = <strong>4 000 N</strong>.</div>
          <div>• ∑ F<sub>x</sub> = A<sub>x</sub> − F<sub>v</sub>·cos(30°) = 0 ⇒ A<sub>x</sub> = +3 464,1 N · ∑ F<sub>y</sub> = A<sub>y</sub> + F<sub>v</sub>·sin(30°) − P = 0 ⇒ A<sub>y</sub> = −1 000 N (↘) ⇒ ‖A‖ = <strong>3 605,6 N</strong>.</div>
        </div>
      </div>
    ),
    conclusion:
      'Méthode à retenir : 1) Le vérin est un solide à 2 forces (direction DB connue) ; 2) Les 3 forces concourent en I ; 3) ΣM_A = 0 avec le bras de levier h = d_AB·sin(α) donne F_v = 4 000 N (4× la charge).',
  },
  pfs3: {
    title: 'Exemple 2 : Solide soumis à 3 forces concourantes en I (Fiche 15)',
    isolation:
      'Système isolé (S) en équilibre statique sous l’action de P (connu = 500 N à −90°), FA (direction AI à 30°) et FB (en B, à 150°).',
    rows: [
      { action: 'Poids P (Terre → S)', nature: 'Action à distance', point: 'Centre de gravité G', direction: 'Verticale (−90°)', sens: 'Vers le bas (↓)', norme: '‖P‖ = 500 N (connue)' },
      { action: 'Action FA (1 → S)', nature: 'Contact (2 forces / AI)', point: 'Articulation A', direction: 'Droite (AI) à 30°', sens: 'Vers I (↗)', norme: '‖FA‖ = 433 N (dynamique)' },
      { action: 'Action FB (2 → S)', nature: 'Contact (pivot en B)', point: 'Articulation B', direction: 'Passe par I (150°)', sens: 'Ferme le triangle (↖)', norme: '‖FB‖ = 250 N (dynamique)' },
    ],
    pfsProof: (
      <div className="p-3 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900 space-y-1">
        <div>• Deux droites d’action connues (P en G et FA suivant AI) se coupent au point de concours <strong>I</strong>.</div>
        <div>• D’après le PFS (3 forces), la 3ᵉ force <Vec>F</Vec><sub>B</sub> passe obligatoirement par <strong>I</strong> → droite (BI).</div>
        <div>• Le dynamique fermé (<Vec>P</Vec> + <Vec>F</Vec><sub>A</sub> + <Vec>F</Vec><sub>B</sub> = <Vec>0</Vec>) donne ‖F<sub>A</sub>‖ = 433 N et ‖F<sub>B</sub>‖ = 250 N.</div>
      </div>
    ),
    conclusion:
      'Méthode graphique et analytique concordantes : ‖P‖ = 500 N, ‖FA‖ = 433 N et ‖FB‖ = 250 N. Par le PAM, F(S→1) = −F(1→S).',
  },
  bras_fcity: {
    title: 'Exemple 3 : Bras arrière de suspension F-City (TD Q3.2 – Q3.4)',
    isolation: 'Système isolé : Bras arrière (liaisons pivots sans frottement en A, B, D).',
    rows: [
      { action: 'Action Roue → Bras (A)', nature: 'Contact (pivot A)', point: 'Point A', direction: 'Droite (AE) (roue 2F)', sens: 'Vers le haut (↑)', norme: 'Connue via DT3 (Cas 1 ou 2)' },
      { action: 'Action Amortisseur → Bras (B)', nature: 'Contact (pivot B)', point: 'Point B', direction: 'Droite (BC) (amort. 2F)', sens: 'Compression (↘)', norme: 'Inconnue (mesurée au dynamique)' },
      { action: 'Action Châssis → Bras (D)', nature: 'Contact (pivot D)', point: 'Point D', direction: 'Passe par I = (AE)∩(BC) → (ID)', sens: 'Ferme le triangle', norme: 'Inconnue (mesure cm × 750 N/cm)' },
    ],
    pfsProof: (
      <div className="p-3 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900 space-y-1">
        <div>1. Roue isolée (2 forces en A et E) ⇒ même droite (AE). Par PAM, F(roue→bras) = −F(bras→roue).</div>
        <div>2. Amortisseur isolé (2 forces en B et C) ⇒ direction connue (BC).</div>
        <div>3. Bras isolé (3 forces en A, B, D) ⇒ concourantes en I = (AE) ∩ (BC), d’où la direction (ID).</div>
      </div>
    ),
    conclusion:
      'Sur DT4 (échelle 1 cm = 750 N), le dynamique fermé des 3 forces concourantes en I donne directement les normes en B et D.',
  },
  montee_fcity: {
    title: 'Exemple 4 : Véhicule F-City en montée 10% (TD Q2.1)',
    isolation: 'Véhicule (1) de masse m = 870 kg roulant à vitesse constante V = 10 km/h sur pente α = 5,71°.',
    rows: [
      { action: 'Poids P (Terre → 1)', nature: 'Action à distance', point: 'Centre de gravité G', direction: 'Verticale', sens: 'Vers le bas (↓)', norme: 'P = m·g = 8 534,7 N' },
      { action: 'Route → Roues arr. A(0→1)', nature: 'Contact + roulage λ', point: 'Contact A (décalé λ)', direction: 'Inclinée', sens: 'Vers le haut (↑)', norme: 'Inconnue' },
      { action: 'Route → Roues av. B(0→1)', nature: 'Contact + roulage λ', point: 'Contact B (décalé λ)', direction: 'Inclinée', sens: 'Vers le haut (↑)', norme: 'Inconnue' },
      { action: 'Traînée aérodynamique Faéro', nature: 'Contact fluide (air)', point: 'Centre poussée (avant)', direction: 'Parallèle pente (x)', sens: 'Opposé mouvement (←)', norme: '‖Faéro‖ = 3,60 N' },
    ],
    pfsProof: (
      <div className="p-3 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900">
        T<sub>roues</sub> = λ·m·g·cos(α) + R·m·a + R·m·g·sin(α) + R·F<sub>aéro</sub> = <strong>325,4 N·m</strong> ⇒{' '}
        T<sub>mot</sub> = <Frac num={<>T<sub>roues</sub>·k</>} den={<>η<sub>T</sub></>} /> = <strong>34,4 N·m</strong>.
      </div>
    ),
    conclusion:
      'Avec k = (17×13)/(50×44) ≈ 0,10045 et ηT = 0,95, la puissance moteur requise vaut Pmot = 3,41 kW (< 8 kW nominal).',
  },
};

interface CourseFichesPanelProps {
  initialView?: CourseSubView;
  initialCatId?: CurriculumCatId;
  onOpenEquation?: (eqId: string) => void;
  onOpenSolverTab?: (tab: SolverTab) => void;
}

const SUBMODULE_EQ_MAP: Record<string, { eqId?: string; solverTab?: SolverTab; label: string }> = {
  itec_bame: { solverTab: 'bame_inconnues', label: 'Solveur BAME / PFS' },
  itec_liaisons: { solverTab: 'kinematics', label: 'Constructeur Cinématique' },
  itec_rdm: { eqId: 'rdm_traction', solverTab: 'rdm', label: 'Solveur RDM Multi-Sections' },
  itec_meca_trans: { solverTab: 'frottement', label: 'Solveur Coulomb' },
  itec_acv: { solverTab: 'acv_compare', label: 'Comparateur ACV' },
  sin_chaine_fm: { eqId: 'onde_lambda', solverTab: 'fm', label: 'Simulateur FM' },
  sin_codage_can: { solverTab: 'sin_can_ip', label: 'Calc. Binaire, CAN & IP' },
  sin_logique_ip: { solverTab: 'sin_can_ip', label: 'Calc. Binaire & IPv4/ET' },
  ac_structures: { solverTab: 'rdm', label: 'Poutre & Flexion' },
  ac_thermique: { eqId: 'therm_flux', solverTab: 'ac_therm_wall', label: 'Mur Thermique' },
  ac_acoustique_lum: { eqId: 'phys_eclairement', label: 'Calculer Éclairement' },
  ee_chaine_mcc: { eqId: 'elec_mcc', solverTab: 'mcc', label: 'Solveur Moteur CC' },
  ee_batt_pv: { eqId: 'elec_batterie', solverTab: 'spe_1ere_tle', label: 'Autonomie Batterie' },
  ee_thermo_fluides: { eqId: 'therm_chaleur', label: 'Solveur Q = m·c·ΔT' },
  tp08: { solverTab: 'tp_energie', label: 'Solveurs TP Énergie' },
  tp09: { solverTab: 'tp_energie', label: 'Calc. PAC & COP' },
  tp10: { solverTab: 'tp_energie', label: 'Calc. DIALux N' },
  tp11: { solverTab: 'tp_energie', label: 'Calc. Pompage' },
  tp12: { solverTab: 'tp_energie', label: 'Calc. Volet V' },
  tp13: { solverTab: 'tp_energie', label: 'Calc. Éolienne & MAS' },
  tp14: { solverTab: 'tp_energie', label: 'Calc. PID & Pneum.' },
  tc_fcity: { solverTab: 'fcity', label: 'Simulateur F-City' },
  tc_defs: { solverTab: 'convert', label: 'Convertisseur SI' },
};

export const CourseFichesPanel: React.FC<CourseFichesPanelProps> = ({
  initialView,
  initialCatId,
  onOpenEquation,
  onOpenSolverTab,
}) => {
  const [subView, setSubView] = useState<CourseSubView>(initialView ?? 'specialites');
  const [bameEx, setBameEx] = useState<BameExId>('pont');
  const [macPoint, setMacPoint] = useState<string>('A');
  const [selectedCatId, setSelectedCatId] = useState<CurriculumCatId>(initialCatId ?? 'itec');
  const [selectedSubId, setSelectedSubId] = useState<string>('itec_bame');
  const [query, setQuery] = useState('');
  const [selectedFiche, setSelectedFiche] = useState<string>('all');

  React.useEffect(() => {
    if (initialView) setSubView(initialView);
  }, [initialView]);

  React.useEffect(() => {
    if (initialCatId) {
      setSelectedCatId(initialCatId);
      const cat = STI2D_CURRICULUM_TREE.find((c) => c.id === initialCatId);
      if (cat && cat.submodules[0]) setSelectedSubId(cat.submodules[0].id);
      if (!initialView) setSubView('specialites');
    }
  }, [initialCatId, initialView]);

  const q = query.trim().toLowerCase();

  const filteredFiches = FICHES_LIST.filter((f) => {
    if (selectedFiche !== 'all' && f.id !== selectedFiche) return false;
    if (!q) return true;
    return (
      f.title.toLowerCase().includes(q) ||
      f.ficheNumber.toLowerCase().includes(q) ||
      f.summary.toLowerCase().includes(q) ||
      f.formulas.some(
        (fm) =>
          fm.title.toLowerCase().includes(q) ||
          fm.expression.toLowerCase().includes(q) ||
          fm.units.toLowerCase().includes(q)
      )
    );
  });

  const filteredLiaisons = LIAISONS_DATA.filter(
    (l) =>
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.axis.toLowerCase().includes(q) ||
      l.torseur2DPlanXY.toLowerCase().includes(q)
  );

  const filteredAcv = ACV_IMPACTS.filter(
    (a) =>
      !q ||
      a.impact.toLowerCase().includes(q) ||
      a.unit.toLowerCase().includes(q) ||
      a.substance.toLowerCase().includes(q)
  );

  const filteredDefs = DEFINITIONS_DATA.filter(
    (d) =>
      !q ||
      d.term.toLowerCase().includes(q) ||
      d.definition.toLowerCase().includes(q) ||
      d.theme.toLowerCase().includes(q) ||
      d.fiche.toLowerCase().includes(q)
  );

  const activeBame = BAME_EXAMPLES[bameEx];
  const activeCat =
    STI2D_CURRICULUM_TREE.find((c) => c.id === selectedCatId) ?? STI2D_CURRICULUM_TREE[0];
  const activeSub =
    activeCat.submodules.find((s) => s.id === selectedSubId) ?? activeCat.submodules[0];
  const activeSpecSummary = SPECIALITES_DATA.find((sp) => sp.id === selectedCatId);

  return (
    <div className="space-y-6">
      {/* Toolbar: Segmented Sub-views + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4">
        <div className="flex overflow-x-auto items-center gap-1 p-1 bg-slate-100 rounded-xl md:flex-wrap">
          {(
            [
              ['specialites', 'Filières 1ère & Tle'],
              ['bame', 'Méthode BAME'],
              ['liaisons', 'Liaisons & Schéma (F6)'],
              ['chaines', 'Chaînes Én. & Info'],
              ['fiches', 'Fiches & Formules'],
              ['definitions', 'Définitions'],
              ['materiaux', 'Modules E'],
              ['acv', 'Unités ACV'],
            ] as [CourseSubView, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubView(id)}
              className={`px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subView === id
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher formule, liaison, déf..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* View 1: BAME Visuel + Exemple Tableau P/D/S/N */}
      {subView === 'bame' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Exemple visuel complet : Isolement &amp; Tableau BAME
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Modèle de rédaction complet pour votre DS (schéma d’isolement type photo 7 + tableau Point / Direction / Sens / Norme).
                </p>
              </div>
              <div className="flex overflow-x-auto gap-1 p-1 bg-slate-100 rounded-xl md:flex-wrap">
                {(
                  [
                    ['pont', '1. Pont / Poutre 0/1'],
                    ['verin', '2. Vérin (F = p·S)'],
                    ['potence', '3. Potence + Vérin'],
                    ['pfs3', '4. 3 Forces (I)'],
                    ['bras_fcity', '5. Bras F-City'],
                    ['montee_fcity', '6. Montée F-City'],
                  ] as [BameExId, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setBameEx(id)}
                    className={`px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      bameEx === id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm font-semibold text-slate-900">{activeBame.title}</div>
              <div className="text-xs text-slate-600">{activeBame.isolation}</div>
            </div>

            <BameExampleDiagram exampleId={bameEx} />

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 px-3 font-medium">Action mécanique</th>
                    <th className="py-2.5 px-3 font-medium">Nature</th>
                    <th className="py-2.5 px-3 font-medium">Point d’application</th>
                    <th className="py-2.5 px-3 font-medium">Direction (support)</th>
                    <th className="py-2.5 px-3 font-medium">Sens</th>
                    <th className="py-2.5 px-3 font-medium">Norme (N)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {activeBame.rows.map((r) => (
                    <tr key={r.action}>
                      <td className="py-2.5 px-3 font-medium text-slate-900">{r.action}</td>
                      <td className="py-2.5 px-3 text-xs text-slate-500">{r.nature}</td>
                      <td className="py-2.5 px-3 font-mono text-xs text-slate-700">{r.point}</td>
                      <td className="py-2.5 px-3 text-xs text-slate-700">{r.direction}</td>
                      <td className="py-2.5 px-3 text-xs text-slate-700">{r.sens}</td>
                      <td className="py-2.5 px-3 font-mono text-xs font-semibold text-amber-800 tabular-nums">
                        {r.norme}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {activeBame.pfsProof}

            <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-lg text-xs text-slate-900 font-medium">
              Conclusion PFS : {activeBame.conclusion}
            </div>
          </div>

          {/* 5 Steps Method */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              Les 5 étapes de la méthode BAME &amp; PFS
            </h3>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {BAME_STEPS.map((item) => (
                <div key={item.step} className="p-4 flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="w-8 h-8 rounded-lg bg-slate-900 text-white font-mono text-sm font-semibold flex items-center justify-center shrink-0 tabular-nums">
                    {item.step}
                  </div>
                  <div className="space-y-1 flex-1">
                    <h4 className="text-sm font-semibold text-slate-900">{item.title}</h4>
                    <p className="text-sm text-slate-700 leading-relaxed">{item.detail}</p>
                    <p className="text-xs text-amber-800 font-medium pt-0.5">
                      Conseil DS : {item.tip}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* View 2: 11 Liaisons Visuelles Exactes (Fiche 6) + Méthode lecture schéma MacPherson */}
      {subView === 'liaisons' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Comment lire un schéma cinématique &amp; écrire les torseurs (Ex. Train MacPherson)
                </h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  Méthode pas à pas pour déterminer les torseurs associés aux points A, B, C, D et G à partir du schéma normalisé.
                </p>
              </div>
              <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
                {MACPHERSON_JOINTS.map((j) => (
                  <button
                    key={j.point}
                    type="button"
                    onClick={() => setMacPoint(j.point)}
                    className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors cursor-pointer ${
                      macPoint === j.point
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Point {j.point}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <div className="space-y-3">
                <MacPhersonDiagramSvg highlightPoint={macPoint} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {MACPHERSON_METHOD_STEPS.map((st) => (
                    <div key={st.step} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                      <div className="text-xs font-semibold text-slate-900">
                        {st.step}. {st.title}
                      </div>
                      <p className="text-[11px] text-slate-600 leading-relaxed">{st.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {MACPHERSON_JOINTS.map((j) => {
                  const active = macPoint === j.point;
                  return (
                    <div
                      key={j.point}
                      onClick={() => setMacPoint(j.point)}
                      className={`p-3.5 rounded-lg border transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        active
                          ? 'bg-amber-50/70 border-amber-400'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 text-white">
                            Point {j.point}
                          </span>
                          <span className="text-sm font-semibold text-slate-900">{j.liaisonName}</span>
                          <span className="text-xs text-slate-500">({j.ddl} DDL)</span>
                        </div>
                        <div className="text-xs font-medium text-blue-800">
                          {j.solids} · {j.axisOrNormal}
                        </div>
                        <div className="text-[11px] text-slate-600">
                          <strong>Indice visuel :</strong> {j.visualCue}
                        </div>
                        {active && (
                          <p className="text-xs text-slate-800 pt-1 leading-relaxed">
                            {j.explanation}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 bg-white px-2.5 py-2 rounded border border-slate-200">
                        <TorseurMatrix r={j.r} m={j.m} point={j.frame} compact />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Tableau visuel exact des 11 Liaisons Cinématiques (Fiche 6)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Schématisation plane (2D) et spatiale (3D) normalisées (Bleu = solide 1, Rouge = solide 2), mobilités (T / R) et composantes Fx, Fy, Fz, L, M, N du torseur.
              </p>
            </div>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-3 px-3 font-medium">Nature liaison &amp; repère</th>
                    <th className="py-3 px-3 font-medium text-center">Schéma plan (2D)</th>
                    <th className="py-3 px-3 font-medium text-center">Schéma spatial (3D)</th>
                    <th className="py-3 px-3 font-medium">Mobilités (T / R)</th>
                    <th className="py-3 px-3 font-medium">Torseur des actions transmissibles</th>
                    <th className="py-3 px-3 font-medium">Plan 2D</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredLiaisons.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900">{l.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{l.axis}</div>
                        <div className="text-[11px] font-mono text-amber-800 mt-0.5">
                          {l.ddl} DDL · {6 - l.ddl} inconnue(s)
                        </div>
                      </td>
                      <td className="py-2 px-2 text-center bg-white">
                        <LiaisonDiagramSvg id={l.id} mode="2d" />
                      </td>
                      <td className="py-2 px-2 text-center bg-white">
                        <LiaisonDiagramSvg id={l.id} mode="3d" />
                      </td>
                      <td className="py-3 px-3 min-w-[185px]">
                        <DofMatrixVisual
                          translations={l.translations}
                          rotations={l.rotations}
                          r={l.torseur3D.R}
                          m={l.torseur3D.M}
                        />
                      </td>
                      <td className="py-3 px-3">
                        <TorseurMatrix r={l.torseur3D.R} m={l.torseur3D.M} />
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-700">
                        {l.torseur2DPlanXY}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* View: Chaîne d'Énergie & Chaîne d'Information */}
      {subView === 'chaines' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Architecture Visuelle : Chaîne d&apos;Information &amp; Chaîne d&apos;Énergie (Fiches 10 &amp; 17)
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Vue d&apos;ensemble SysML / bloc fonctionnel : acquisition, traitement, communication des ordres et conversion de puissance jusqu&apos;à l&apos;action mécanique.
              </p>
            </div>
            <EnergyInfoChainsDiagram />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h3 className="text-base font-semibold text-slate-900">
                Détail Fiche 10 : Moteur à Courant Continu (MCC) &amp; Transmissions
              </h3>
              <FicheVisualDiagram ficheId="fiche10" />
              <div className="grid grid-cols-2 gap-3 text-xs font-mono text-slate-900 pt-1">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  P<sub>a</sub> = U · I  ·  P<sub>u</sub> = C · ω  ·  η = <Frac num={<>P<sub>u</sub></>} den={<>P<sub>a</sub></>} />
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  ω = <Frac num="2·π·N" den="60" />  ·  k = <Frac num="Z₁" den="Z₂" />
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h3 className="text-base font-semibold text-slate-900">
                Détail Fiche 17 : Modulation FM &amp; Chaîne Onde Électromagnétique
              </h3>
              <FicheVisualDiagram ficheId="fiche17" />
              <div className="grid grid-cols-2 gap-3 text-xs font-mono text-slate-900 pt-1">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  f<sub>p</sub> = <Frac num="f₁ + f₂" den="2" />  ·  Δf = <Frac num="f₁ − f₂" den="2" />
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  λ = <Frac num="c" den="f" /> (c = 3×10⁸ m/s)
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View: Programme Arborescent 1ère & Terminale STI2D + 4 Spécialités */}
      {subView === 'specialites' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5">
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                Spécialités 1ère &amp; Terminale STI2D
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Choisissez une filière (ITEC, SIN, AC, EE ou Tronc Commun) puis glissez entre les chapitres.
              </p>
            </div>

            {/* Level 1: Category Menu */}
            <div className="flex overflow-x-auto gap-1.5 p-1.5 bg-[#223632] rounded-xl md:flex-wrap">
              {STI2D_CURRICULUM_TREE.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCatId(cat.id);
                    setSelectedSubId(cat.submodules[0].id);
                  }}
                  className={`px-3.5 py-2 min-h-[42px] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    selectedCatId === cat.id
                      ? 'bg-[#152320] text-[#F6CF4E] border-[#F6CF4E]'
                      : 'bg-transparent text-slate-100 border-transparent hover:bg-white/10'
                  }`}
                >
                  {cat.name.split('·')[0].trim()}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Level 2: Sub-modules navigation */}
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 space-y-2 lg:sticky lg:top-20">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">
                {activeCat.name}
              </div>
              <div className="text-xs text-slate-500 px-1 pb-2 border-b border-slate-100 hidden lg:block">
                {activeCat.subtitle}
              </div>
              <div className="flex overflow-x-auto gap-2 pb-1 lg:flex-col lg:overflow-visible lg:pb-0 pt-1">
                {activeCat.submodules.map((sub, idx) => {
                  const isSel = sub.id === activeSub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedSubId(sub.id)}
                      className={`min-w-[180px] lg:min-w-0 lg:w-full shrink-0 text-left p-3 min-h-[54px] rounded-xl border transition-colors cursor-pointer space-y-0.5 ${
                        isSel
                          ? 'bg-[#223632] border-[#F6CF4E] text-white'
                          : 'bg-slate-50/80 border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className={`flex items-center justify-between text-[11px] font-mono ${isSel ? 'text-[#F6CF4E]' : 'text-amber-800'}`}>
                        <span>Chap. {idx + 1}</span>
                        <span>{sub.level}</span>
                      </div>
                      <div className="text-xs font-semibold leading-snug">{sub.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Sub-module Content + Spec Réflexes */}
            <div className="lg:col-span-8 space-y-5">
              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="text-xs font-mono font-semibold text-amber-800">
                      {activeSub.level} {activeSub.relatedFicheId ? `· ${activeSub.relatedFicheId.toUpperCase()}` : ''}
                    </div>
                    <h3 className="text-lg font-display font-bold text-slate-900 mt-0.5">
                      {activeSub.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">{activeSub.summary}</p>
                  </div>
                  {SUBMODULE_EQ_MAP[activeSub.id] && (onOpenSolverTab || onOpenEquation) && (
                    <div className="flex flex-wrap gap-2">
                      {SUBMODULE_EQ_MAP[activeSub.id].solverTab && onOpenSolverTab && (
                        <button
                          type="button"
                          onClick={() => onOpenSolverTab(SUBMODULE_EQ_MAP[activeSub.id].solverTab!)}
                          className="px-3 py-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg cursor-pointer whitespace-nowrap"
                        >
                          {SUBMODULE_EQ_MAP[activeSub.id].label} →
                        </button>
                      )}
                      {SUBMODULE_EQ_MAP[activeSub.id].eqId && onOpenEquation && (
                        <button
                          type="button"
                          onClick={() => onOpenEquation(SUBMODULE_EQ_MAP[activeSub.id].eqId!)}
                          className="px-3 py-1.5 text-xs font-semibold bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 rounded-lg cursor-pointer whitespace-nowrap"
                        >
                          Isoler l&apos;inconnue
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {activeSub.id === 'tp08' && <Tp08MotorWiringSvg />}
                {activeSub.id === 'tp09' && <Tp09CycleR410aSvg />}
                {activeSub.id === 'tp10' && <Tp10AlgorigrammeSvg />}
                {activeSub.id === 'tp14' && <Tp14PidResponseSvg />}

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-800">Points clés du cours :</div>
                  <ul className="space-y-1.5 text-sm text-slate-700 leading-relaxed">
                    {activeSub.keyPoints.map((kp, i) => (
                      <li key={i} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/70">
                        • {kp}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <th className="py-2 px-3 font-medium">Loi / Grandeur</th>
                        <th className="py-2 px-3 font-medium">Expression</th>
                        <th className="py-2 px-3 font-medium">Unités</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {activeSub.formulas.map((fm) => (
                        <tr key={fm.label}>
                          <td className="py-2.5 px-3 font-medium text-slate-900">{fm.label}</td>
                          <td className="py-2.5 px-3 font-mono font-semibold text-blue-900">{fm.expr}</td>
                          <td className="py-2.5 px-3 text-slate-500">{fm.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {activeSpecSummary && (
                <div className={`p-5 rounded-xl border space-y-2 text-xs text-slate-800 ${activeSpecSummary.bgTintClass}`}>
                  <div className="font-semibold text-sm text-slate-900">
                    Réflexes DS — Spécialité {activeSpecSummary.name} ({activeSpecSummary.sigle})
                  </div>
                  {activeSpecSummary.dsTips.map((tip, i) => (
                    <div key={i}>→ {tip}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* View 3: Fiches & Formules Visuelles */}
      {subView === 'fiches' && (
        <div className="space-y-4">
          <div className="flex overflow-x-auto gap-2 pb-1 sm:flex-wrap">
            <button
              type="button"
              onClick={() => setSelectedFiche('all')}
              className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedFiche === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              Toutes les fiches
            </button>
            {FICHES_LIST.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelectedFiche(f.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  selectedFiche === f.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {f.ficheNumber}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5">
            {filteredFiches.map((fiche) => (
              <div
                key={fiche.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div>
                  <div className="text-xs text-amber-800 font-medium">
                    {fiche.ficheNumber} · {fiche.subtitle}
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mt-0.5">
                    {fiche.title}
                  </h3>
                </div>
                <p className="text-sm text-slate-600">{fiche.summary}</p>

                <FicheVisualDiagram ficheId={fiche.id} />

                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                        <th className="py-2.5 px-3 font-medium">Grandeur / Loi</th>
                        <th className="py-2.5 px-3 font-medium">Formule mathématique</th>
                        <th className="py-2.5 px-3 font-medium">Unités</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {fiche.formulas.map((fm) => (
                        <tr key={fm.id}>
                          <td className="py-3 px-3 font-medium text-slate-900">{fm.title}</td>
                          <td className="py-3 px-3">
                            <FormulaRenderer formulaId={fm.id} fallback={fm.expression} />
                          </td>
                          <td className="py-3 px-3 text-xs text-slate-600">{fm.units}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <ul className="space-y-1 text-xs text-slate-600 pt-1">
                  {fiche.keyPoints.map((kp, idx) => (
                    <li key={idx}>• {kp}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View 4: Définitions */}
      {subView === 'definitions' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Définitions essentielles du cours (Ondes FM, Statique, RDM, MCC, Frottement, ACV)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Signal modulant, porteur, modulé, onde électromagnétique, BAME, P.A.M., loi de Hooke, adhérence et éco-conception.
            </p>
          </div>
          <FicheVisualDiagram ficheId="fiche17" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDefs.map((def) => (
              <div
                key={def.id}
                className="p-4 border border-slate-200 rounded-lg bg-slate-50/50 space-y-1.5"
              >
                <div className="text-xs text-amber-800 font-medium">
                  {def.fiche} · {def.theme}
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{def.term}</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{def.definition}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View 5: Modules d'Young */}
      {subView === 'materiaux' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Modules de Young E (Fiche 12)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Rappel : 1 GPa = 1 000 MPa = 1 000 N/mm² = 10⁹ Pa.
            </p>
          </div>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 px-3 font-medium">Matériau</th>
                  <th className="py-2.5 px-3 font-medium">Famille (Ashby)</th>
                  <th className="py-2.5 px-3 font-medium">Module E (GPa)</th>
                  <th className="py-2.5 px-3 font-medium">Module E (MPa)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {YOUNG_MODULI.map((m) => (
                  <tr key={m.material}>
                    <td className="py-2.5 px-3 font-medium text-slate-900">{m.material}</td>
                    <td className="py-2.5 px-3 text-xs text-slate-600">{m.category}</td>
                    <td className="py-2.5 px-3 font-mono text-xs font-semibold tabular-nums text-slate-900">
                      {m.eGPa} GPa
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs tabular-nums text-slate-600">
                      {m.eMPa.toLocaleString('fr-FR')} MPa
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View 6: ACV */}
      {subView === 'acv' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Impacts Environnementaux &amp; Unités de Référence ACV (Fiche 31)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              À connaître par cœur pour l’analyse de cycle de vie et la définition de l’Unité Fonctionnelle.
            </p>
          </div>
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 px-3 font-medium">Catégorie</th>
                  <th className="py-2.5 px-3 font-medium">Impact environnemental</th>
                  <th className="py-2.5 px-3 font-medium">Unité de référence</th>
                  <th className="py-2.5 px-3 font-medium">Substance réf.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredAcv.map((a) => (
                  <tr key={a.impact}>
                    <td className="py-2.5 px-3 text-xs text-slate-500">{a.category}</td>
                    <td className="py-2.5 px-3 font-medium text-slate-900">{a.impact}</td>
                    <td className="py-2.5 px-3 font-mono text-xs font-semibold text-amber-800 tabular-nums">
                      {a.unit}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-600">{a.substance}</td>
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
