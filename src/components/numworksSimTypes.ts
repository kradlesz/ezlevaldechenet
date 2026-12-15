export type HomePoleId = 'maths' | 'physique' | 'specialite' | 'solveur_tp';

export type CategoryId =
  | 'maths'
  | 'physique'
  | 'itec'
  | 'sin'
  | 'ac'
  | 'ee'
  | 'solveur_tp';

export type SubModuleId =
  | 'degre2'
  | 'complexes'
  | 'derivees'
  | 'suites'
  | 'meca_pc'
  | 'elec_rc'
  | 'son_chimie'
  | 'bame_pfs'
  | 'verin_potence'
  | 'liaisons'
  | 'rdm'
  | 'frot_acv'
  | 'ondes_fm'
  | 'can_shannon'
  | 'ip_bin'
  | 'thermique'
  | 'poutres_re'
  | 'mcc_batt'
  | 'thermo_q'
  | 'tp_energie'
  | 'equations'
  | 'fcity_sysml'
  | 'definitions'
  | 'conversions';

export type ViewLevel = 'home' | 'spec_menu' | 'submenu' | 'module';

export interface SubMenuItem {
  id: SubModuleId;
  label: string;
  iconLabel: string;
  tag: string;
}

export interface HomePoleItem {
  id: HomePoleId;
  label: string;
  iconLabel: string;
}

export interface CategoryItem {
  id: CategoryId;
  label: string;
  shortLabel: string;
  iconLabel: string;
  tag: string;
  isSpec?: boolean;
  submodules: SubMenuItem[];
}

export interface CalcField {
  key: string;
  label: string;
  unit: string;
  value: string;
}

export const HOME_TREE: HomePoleItem[] = [
  { id: 'maths', label: '1. Mathématiques (NumSolve)', iconLabel: 'Maths' },
  { id: 'physique', label: '2. Physique-Chimie (1ère / Tle)', iconLabel: 'Physique' },
  { id: 'specialite', label: '3. Spécialités STI2D (ITEC, SIN, AC, EE)', iconLabel: 'Spécialité' },
  { id: 'solveur_tp', label: '4. Solveur Univ., F-City & Unit.SI', iconLabel: 'Solveur' },
];

export const MENU_TREE: CategoryItem[] = [
  {
    id: 'maths',
    label: '1. Mathématiques (NumSolve)',
    shortLabel: 'Mathématiques',
    iconLabel: 'Maths',
    tag: 'MATH',
    submodules: [
      { id: 'degre2', label: '1.1 2nd Degré & Tang. (NumSolve)', iconLabel: '2nd Deg.', tag: 'Δ' },
      { id: 'complexes', label: '1.2 Complexes z=a+ib & Trigo', iconLabel: 'Complex.', tag: '|z|' },
      { id: 'derivees', label: '1.3 Dérivées, Primitives, Exp/Ln', iconLabel: 'Dériv/Pr', tag: "f'" },
      { id: 'suites', label: '1.4 Suites Arith./Géom. & Somme', iconLabel: 'Suites', tag: 'uₙ' },
    ],
  },
  {
    id: 'physique',
    label: '2. Physique-Chimie (1ère/Tle)',
    shortLabel: 'Physique-Chimie',
    iconLabel: 'Physique',
    tag: 'PHYS',
    submodules: [
      { id: 'meca_pc', label: '2.1 Méca, Énergie Ec/Ep & Débit', iconLabel: 'Méca Ec', tag: 'Ec/Ep' },
      { id: 'elec_rc', label: '2.2 Élec U=RI, Diviseur & RC', iconLabel: 'Élec RC', tag: 'τ=RC' },
      { id: 'son_chimie', label: '2.3 Son dB, Optique & Chimie', iconLabel: 'Son/Chim', tag: 'pH/dB' },
    ],
  },
  {
    id: 'itec',
    label: 'ITEC : BAME, Potence, Liaisons, RDM',
    shortLabel: 'ITEC',
    iconLabel: 'ITEC',
    tag: 'ITEC',
    isSpec: true,
    submodules: [
      { id: 'bame_pfs', label: '3.1 BAME & PFS (Pont / 3F)', iconLabel: 'BAME/PFS', tag: 'F15' },
      { id: 'verin_potence', label: '3.2 Potence + Vérin (F = p·S)', iconLabel: 'Potence', tag: 'BAME' },
      { id: 'liaisons', label: '3.3 11 Liaisons F6 & MacPherson', iconLabel: 'Liaisons', tag: 'F6' },
      { id: 'rdm', label: '3.4 RDM Flexion & Traction', iconLabel: 'RDM', tag: 'F12' },
      { id: 'frot_acv', label: '3.5 Frottement & ACV (10 Unités)', iconLabel: 'Frot/ACV', tag: 'F25/31' },
    ],
  },
  {
    id: 'sin',
    label: 'SIN : Ondes FM, CAN & IPv4 (ET)',
    shortLabel: 'SIN',
    iconLabel: 'SIN',
    tag: 'SIN',
    isSpec: true,
    submodules: [
      { id: 'ondes_fm', label: '4.1 Chaîne Info & Ondes FM', iconLabel: 'Ondes FM', tag: 'F17' },
      { id: 'can_shannon', label: '4.2 Codage, CAN & Shannon', iconLabel: 'CAN/Shan', tag: 'CAN' },
      { id: 'ip_bin', label: '4.3 IPv4 (ET), Binaire & Bus', iconLabel: 'IPv4 ET', tag: 'IP/Bin' },
    ],
  },
  {
    id: 'ac',
    label: 'AC : Thermique Rth, Poutres & RE2020',
    shortLabel: 'AC',
    iconLabel: 'AC',
    tag: 'AC',
    isSpec: true,
    submodules: [
      { id: 'thermique', label: '5.1 Thermique Paroi Rth, U, Flux', iconLabel: 'Paroi Rth', tag: 'Rth' },
      { id: 'poutres_re', label: '5.2 Poutres, Acoust. & RE2020', iconLabel: 'Pout/RE', tag: 'RE2020' },
    ],
  },
  {
    id: 'ee',
    label: 'EE : Chaîne Én., MCC, Batt & Thermo',
    shortLabel: 'EE',
    iconLabel: 'EE',
    tag: 'EE',
    isSpec: true,
    submodules: [
      { id: 'mcc_batt', label: '5.3 Chaîne Én., MCC & Batteries', iconLabel: 'MCC/Batt', tag: 'MCC' },
      { id: 'thermo_q', label: '5.4 Thermodynamique Q=mc·ΔT', iconLabel: 'Thermo Q', tag: 'Q' },
      { id: 'tp_energie', label: '5.5 TP Énergie (TP08 à TP14 bis)', iconLabel: 'TP 08-14', tag: 'TP' },
    ],
  },
  {
    id: 'solveur_tp',
    label: '4. Solveur Universel & TP',
    shortLabel: 'Solveur & TP',
    iconLabel: 'Solveur',
    tag: 'SOLV',
    submodules: [
      { id: 'equations', label: '6.1 Solveur Équations + Unités', iconLabel: 'Éq+Unit', tag: '25 Éq' },
      { id: 'fcity_sysml', label: '6.2 TD Voiture F-City & SysML', iconLabel: 'F-City', tag: 'TP' },
      { id: 'definitions', label: '6.3 Définitions du cours (DS)', iconLabel: 'Cours DS', tag: 'DEF' },
      { id: 'conversions', label: '6.4 Conversions & Constantes SI', iconLabel: 'Unit.SI', tag: 'SI' },
    ],
  },
];

export function getModuleTabs(m: SubModuleId): string[] {
  switch (m) {
    case 'degre2':
      return ['Étapes', 'Graphe', 'Régler'];
    case 'complexes':
      return ['Étapes', 'Argand', 'Régler'];
    case 'derivees':
      return ['Dérivées', 'Primit.', 'Exp/Ln'];
    case 'suites':
      return ['Formules', 'Calcul', 'Étapes'];
    case 'meca_pc':
      return ['Formules', 'Calc.Ec', 'Fluides'];
    case 'elec_rc':
      return ['Lois', 'Courbe RC', 'Calc.RC'];
    case 'son_chimie':
      return ['Son/Opt', 'Chimie', 'Calc.PC'];
    case 'bame_pfs':
      return ['Méthode', 'Ex.BAME', 'Calc.AB', 'Calc.3F'];
    case 'verin_potence':
      return ['Schémas', 'Calc.Vér', 'Calc.Pot'];
    case 'liaisons':
      return ['Schéma', 'Torseur', 'Cas 2D', 'MacPh.'];
    case 'rdm':
      return ['Formules', 'Young E', 'Calc.RDM'];
    case 'frot_acv':
      return ['Coulomb', '10 ACV', 'Calc.Fr'];
    case 'ondes_fm':
      return ['Ondes FM', 'Formules', 'Calc.FM'];
    case 'can_shannon':
      return ['Codage', 'Escalier', 'Calc.CAN'];
    case 'ip_bin':
      return ['Log/Bus', 'IPv4 ET', 'Bin/Hex'];
    case 'thermique':
      return ['Rth/Prof', 'Isolants', 'Calc.Th'];
    case 'poutres_re':
      return ['Poutres', 'Acoust.', 'RE2020'];
    case 'mcc_batt':
      return ['Chaîne', 'Batt/PV', 'Calc.MCC', 'Calc.Bat'];
    case 'thermo_q':
      return ['Chaleur', 'Carnot', 'Calc.Q'];
    case 'tp_energie':
      return ['TP 08-14', 'Normes', 'Schémas', 'Calc.TP'];
    case 'equations':
      return ['Solveur', 'Catalog.', 'Étapes'];
    case 'fcity_sysml':
      return ['F-City', 'SysML', 'Calc.TP'];
    case 'definitions':
      return ['Ondes', 'Méca', 'Én/PC'];
    case 'conversions':
      return ['Tab.SI', 'Const.', 'Convert'];
  }
}

export const toBin8 = (n: number): string => {
  const v = ((Math.round(n) % 256) + 256) % 256;
  return v.toString(2).padStart(8, '0');
};

export const toHex2 = (n: number): string => {
  const v = ((Math.round(n) % 256) + 256) % 256;
  return v.toString(16).toUpperCase().padStart(2, '0');
};
