import React, { useState, useEffect, useCallback } from 'react';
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
  STI2D_EQUATIONS,
  type BameBeamUnknown,
  type CylinderUnknown,
  type CraneUnknown,
} from '../utils/solvers';
import { LiaisonDiagramSvg, DofMatrixVisual } from './EngineeringDiagrams';
import { TorseurMatrix, Frac } from './MathFormula';

type CategoryId = 'itec' | 'informatique' | 'architecture' | 'energie' | 'tronc_commun';
type SubModuleId =
  | 'bame_pfs'
  | 'verin_potence'
  | 'liaisons'
  | 'rdm'
  | 'frottement'
  | 'acv'
  | 'ondes_fm'
  | 'can_shannon'
  | 'ip_pwm'
  | 'archi_poutres'
  | 'thermique'
  | 'acoustique'
  | 'mcc'
  | 'batterie_pv'
  | 'thermo_q'
  | 'fcity'
  | 'sysml'
  | 'definitions'
  | 'conversions'
  | 'equations';

type ViewLevel = 'home' | 'submenu' | 'module';

interface SubMenuItem {
  id: SubModuleId;
  label: string;
  tag: string;
}

interface CategoryItem {
  id: CategoryId;
  label: string;
  shortLabel: string;
  tag: string;
  submodules: SubMenuItem[];
}

const MENU_TREE: CategoryItem[] = [
  {
    id: 'itec',
    label: '1. ITEC · Mécanique, RDM & ACV',
    shortLabel: 'ITEC',
    tag: 'ITEC',
    submodules: [
      { id: 'bame_pfs', label: '1.1 BAME & PFS (Flèches+Calc)', tag: 'F15' },
      { id: 'verin_potence', label: '1.2 Vérin (F=pS) & Potence', tag: 'BAME' },
      { id: 'liaisons', label: '1.3 Liaisons F6 & MacPherson', tag: 'F6' },
      { id: 'rdm', label: '1.4 RDM Flexion & Traction', tag: 'F12' },
      { id: 'frottement', label: '1.5 Frottement Coulomb', tag: 'F25' },
      { id: 'acv', label: '1.6 ACV (10 Unités) & C2C', tag: 'F31' },
    ],
  },
  {
    id: 'informatique',
    label: '2. Informatique · SIN, CAN & Ondes',
    shortLabel: 'Informatique',
    tag: 'SIN',
    submodules: [
      { id: 'ondes_fm', label: '2.1 Chaîne Info & Ondes FM', tag: 'F17' },
      { id: 'can_shannon', label: '2.2 Codage, CAN & Shannon', tag: '1ère' },
      { id: 'ip_pwm', label: '2.3 IPv4, Bus I2C/SPI & PWM', tag: 'Tle' },
    ],
  },
  {
    id: 'architecture',
    label: '3. Architecture · AC & Thermique',
    shortLabel: 'Architecture',
    tag: 'AC',
    submodules: [
      { id: 'archi_poutres', label: '3.1 Poutres & Matériaux', tag: 'F12' },
      { id: 'thermique', label: '3.2 Thermique Rth, U & Flux', tag: 'Tle' },
      { id: 'acoustique', label: '3.3 Acoustique dB, Lux & RE2020', tag: '1ère' },
    ],
  },
  {
    id: 'energie',
    label: '4. Énergie · EE, MCC & Stockage',
    shortLabel: 'Énergie',
    tag: 'EE',
    submodules: [
      { id: 'mcc', label: '4.1 Chaîne Én. & Moteur MCC', tag: 'F10' },
      { id: 'batterie_pv', label: '4.2 Batteries DoD, PV & AC', tag: '1/T' },
      { id: 'thermo_q', label: '4.3 Thermodynamique Q=mcΔT', tag: '1/T' },
    ],
  },
  {
    id: 'tronc_commun',
    label: '5. Tronc Commun · 1ère & Tle STI2D',
    shortLabel: 'Tronc Commun',
    tag: '1/T',
    submodules: [
      { id: 'equations', label: '5.1 Solveur Équations & Unités', tag: 'SOLV' },
      { id: 'fcity', label: '5.2 TD F-City (Montée & Réduct.)', tag: 'TP' },
      { id: 'sysml', label: '5.3 SysML & Analyse Fonct.', tag: '1ère' },
      { id: 'definitions', label: '5.4 Définitions du cours', tag: 'DEF' },
      { id: 'conversions', label: '5.5 Conversions & Unités SI', tag: 'SI' },
    ],
  },
];

interface CalcField {
  key: string;
  label: string;
  unit: string;
  value: string;
}

export const NumWorksSimulator: React.FC = () => {
  const [viewLevel, setViewLevel] = useState<ViewLevel>('home');
  const [catIndex, setCatIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [module, setModule] = useState<SubModuleId>('bame_pfs');
  const [tabIndex, setTabIndex] = useState(0);
  const [scrollIndex, setScrollIndex] = useState(0);
  const [editingFieldIdx, setEditingFieldIdx] = useState<number | null>(null);
  const [editBuffer, setEditBuffer] = useState('');

  // Calculator input states
  const [bameFields, setBameFields] = useState<CalcField[]>([
    { key: 'mode', label: 'Inconnue (0AB 1P 2a 3L)', unit: 'mode', value: '0' },
    { key: 'P', label: 'Poids G(Terre->2)', unit: 'N', value: '15000' },
    { key: 'A', label: 'Action A(0->2)', unit: 'N', value: '10500' },
    { key: 'L', label: 'Portee L = AB', unit: 'm', value: '10' },
    { key: 'a', label: 'Distance a = AG', unit: 'm', value: '3' },
  ]);

  const [pfsFields, setPfsFields] = useState<CalcField[]>([
    { key: 'F1', label: 'Norme F1', unit: 'N', value: '500' },
    { key: 'a1', label: 'Angle F1', unit: '°', value: '-90' },
    { key: 'a2', label: 'Angle F2', unit: '°', value: '30' },
    { key: 'a3', label: 'Angle F3', unit: '°', value: '150' },
  ]);

  const [rdmFields, setRdmFields] = useState<CalcField[]>([
    { key: 'L', label: 'Longueur L', unit: 'm', value: '8' },
    { key: 'a', label: 'Pos. charge a', unit: 'm', value: '2.1' },
    { key: 'P', label: 'Charge P', unit: 'N', value: '1200' },
    { key: 'b', label: 'Largeur b', unit: 'mm', value: '50' },
    { key: 'h', label: 'Hauteur h', unit: 'mm', value: '120' },
    { key: 'E', label: 'Young E', unit: 'GPa', value: '210' },
  ]);

  const [mccFields, setMccFields] = useState<CalcField[]>([
    { key: 'N', label: 'Vitesse N', unit: 'tr/min', value: '2400' },
    { key: 'C', label: 'Couple C', unit: 'N·m', value: '0.17' },
    { key: 'R', label: 'Résistance R', unit: 'Ω', value: '1.5' },
    { key: 'K', label: 'Constante K', unit: 'mN·m/A', value: '40.52' },
    { key: 'k', label: 'Réduction k', unit: '-', value: '0.316' },
    { key: 'D', label: 'Diam. roue', unit: 'mm', value: '85' },
  ]);

  const [frotFields, setFrotFields] = useState<CalcField[]>([
    { key: 'm', label: 'Masse m', unit: 'kg', value: '10' },
    { key: 'theta', label: 'Angle pente θ', unit: '°', value: '19' },
    { key: 'mu', label: 'Facteur adhé. μ', unit: '-', value: '0.35' },
  ]);

  const [fmFields, setFmFields] = useState<CalcField[]>([
    { key: 'f1', label: 'Fréq. max f1', unit: 'Hz', value: '5000' },
    { key: 'f2', label: 'Fréq. min f2', unit: 'Hz', value: '3000' },
    { key: 'fm', label: 'Fréq. mod. fm', unit: 'Hz', value: '500' },
  ]);

  const [fcityFields, setFcityFields] = useState<CalcField[]>([
    { key: 'm', label: 'Masse m', unit: 'kg', value: '870' },
    { key: 'pente', label: 'Pente', unit: '%', value: '10' },
    { key: 'V', label: 'Vitesse V', unit: 'km/h', value: '10' },
    { key: 'R', label: 'Rayon roue', unit: 'm', value: '0.278' },
    { key: 'eta', label: 'Rendement ηT', unit: '-', value: '0.95' },
  ]);

  const [canFields, setCanFields] = useState<CalcField[]>([
    { key: 'Umax', label: 'Pleine ech. U', unit: 'V', value: '5' },
    { key: 'bits', label: 'Bits n', unit: 'bits', value: '10' },
    { key: 'Umes', label: 'Tension mes.', unit: 'V', value: '3.2' },
    { key: 'fmax', label: 'Fréq. signal', unit: 'Hz', value: '1000' },
  ]);

  const [thermFields, setThermFields] = useState<CalcField[]>([
    { key: 'e', label: 'Épaisseur e', unit: 'cm', value: '20' },
    { key: 'lam', label: 'Conductivité λ', unit: 'W/mK', value: '0.035' },
    { key: 'S', label: 'Surface S', unit: 'm²', value: '12' },
    { key: 'dT', label: 'Écart ΔT', unit: 'K', value: '20' },
  ]);

  const [battFields, setBattFields] = useState<CalcField[]>([
    { key: 'U', label: 'Tension U', unit: 'V', value: '72' },
    { key: 'Q', label: 'Capacité Q', unit: 'Ah', value: '200' },
    { key: 'dod', label: 'DoD max', unit: '%', value: '80' },
    { key: 'P', label: 'Puissance P', unit: 'W', value: '3410' },
  ]);

  const [qFields, setQFields] = useState<CalcField[]>([
    { key: 'm', label: 'Masse m', unit: 'kg', value: '150' },
    { key: 'c', label: 'Capacité c', unit: 'J/kgK', value: '4185' },
    { key: 'dT', label: 'Écart ΔT', unit: 'K', value: '35' },
    { key: 'dt', label: 'Durée Δt', unit: 's', value: '3600' },
  ]);

  const [convFields, setConvFields] = useState<CalcField[]>([
    { key: 'kmh', label: 'Vitesse V', unit: 'km/h', value: '10' },
    { key: 'rpm', label: 'Régime N', unit: 'tr/m', value: '2400' },
    { key: 'gpa', label: 'Module E', unit: 'GPa', value: '210' },
    { key: 'pct', label: 'Pente', unit: '%', value: '10' },
  ]);

  const [verinFields, setVerinFields] = useState<CalcField[]>([
    { key: 'mode', label: 'Inc(0F 1p 2D 3d)', unit: 'mode', value: '0' },
    { key: 'p', label: 'Pression p', unit: 'bar', value: '6' },
    { key: 'D', label: 'Alésage D', unit: 'mm', value: '80' },
    { key: 'd', label: 'Diam. tige d', unit: 'mm', value: '25' },
    { key: 'F', label: 'Effort F cible', unit: 'N', value: '3015.9' },
  ]);

  const [potFields, setPotFields] = useState<CalcField[]>([
    { key: 'mode', label: 'Inc(0Fv 1Pmax)', unit: 'mode', value: '0' },
    { key: 'L', label: 'Portée L_AC', unit: 'm', value: '2.4' },
    { key: 'dab', label: 'Attache d_AB', unit: 'm', value: '1.2' },
    { key: 'alpha', label: 'Angle vérin α', unit: '°', value: '30' },
    { key: 'P', label: 'Charge P / Fv', unit: 'N', value: '1000' },
  ]);

  const [eqIndex, setEqIndex] = useState(0);
  const [eqUnkIdx, setEqUnkIdx] = useState(0);
  const [eqFieldVals, setEqFieldVals] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const v of STI2D_EQUATIONS[0].vars) init[v.id] = String(v.defaultVal);
    return init;
  });

  const activeSimEq = STI2D_EQUATIONS[eqIndex % STI2D_EQUATIONS.length];
  const simEqDynamicFields: CalcField[] = activeSimEq.vars
    .filter((_, idx) => idx !== eqUnkIdx % activeSimEq.vars.length)
    .map((v) => ({
      key: v.id,
      label: v.label,
      unit: v.unit,
      value: eqFieldVals[v.id] ?? String(v.defaultVal),
    }));

  const getActiveFields = (): [CalcField[], React.Dispatch<React.SetStateAction<CalcField[]>>] | null => {
    if (module === 'bame_pfs' && tabIndex === 2) return [bameFields, setBameFields];
    if (module === 'bame_pfs' && tabIndex === 3) return [pfsFields, setPfsFields];
    if (module === 'verin_potence' && tabIndex === 1) return [verinFields, setVerinFields];
    if (module === 'verin_potence' && tabIndex === 2) return [potFields, setPotFields];
    if (module === 'rdm' && tabIndex === 2) return [rdmFields, setRdmFields];
    if (module === 'mcc' && tabIndex === 2) return [mccFields, setMccFields];
    if (module === 'frottement' && tabIndex === 2) return [frotFields, setFrotFields];
    if (module === 'ondes_fm' && tabIndex === 2) return [fmFields, setFmFields];
    if (module === 'fcity' && tabIndex === 2) return [fcityFields, setFcityFields];
    if (module === 'can_shannon' && tabIndex === 2) return [canFields, setCanFields];
    if (module === 'thermique' && tabIndex === 2) return [thermFields, setThermFields];
    if (module === 'batterie_pv' && tabIndex === 2) return [battFields, setBattFields];
    if (module === 'thermo_q' && tabIndex === 2) return [qFields, setQFields];
    if (module === 'conversions' && tabIndex === 1) return [convFields, setConvFields];
    if (module === 'equations' && tabIndex === 0) {
      const setter: React.Dispatch<React.SetStateAction<CalcField[]>> = (updater) => {
        const nextList = typeof updater === 'function' ? updater(simEqDynamicFields) : updater;
        setEqFieldVals((prev) => {
          const copy = { ...prev };
          for (const item of nextList) copy[item.key] = item.value;
          return copy;
        });
      };
      return [simEqDynamicFields, setter];
    }
    return null;
  };

  const getModuleTabs = (m: SubModuleId): string[] => {
    switch (m) {
      case 'bame_pfs':
        return ['Méthode', 'Ex.BAME', 'Calc.AB', 'Calc.3F'];
      case 'verin_potence':
        return ['Schémas', 'Calc.Vérin', 'Calc.Pot.'];
      case 'liaisons':
        return ['Schéma/F', 'Torseur', 'Cas 2D', 'MacPhers.'];
      case 'rdm':
        return ['Formules', 'Modules E', 'Calc.RDM'];
      case 'mcc':
        return ['Chaîne Én.', 'Formules', 'Calc.MCC'];
      case 'frottement':
        return ['Coulomb', 'Propriétés', 'Calc.θ'];
      case 'acv':
        return ['10 Unités', 'UF & Flux', '3R & C2C'];
      case 'ondes_fm':
        return ['Chaîne Info', 'Formules', 'Calc.FM'];
      case 'can_shannon':
        return ['Codage', 'CAN/Shan.', 'Calc.CAN'];
      case 'ip_pwm':
        return ['Logique', 'Bus I2C/SPI', 'IPv4/PWM'];
      case 'archi_poutres':
        return ['Charges', 'Poutres', 'Matériaux'];
      case 'thermique':
        return ['Rth & U', 'Isolants', 'Calc.Flux'];
      case 'acoustique':
        return ['Acoustique', 'Éclairement', 'RE2020'];
      case 'batterie_pv':
        return ['Batteries', 'PV & AC', 'Calc.Batt'];
      case 'thermo_q':
        return ['Chaleur Q', 'Fluides', 'Calc.Q'];
      case 'fcity':
        return ['Formules', 'Résultats', 'Calc.TP'];
      case 'sysml':
        return ['Bête/Pieuvre', '9 Diagr.', 'FAST/CdCF'];
      case 'definitions':
        return ['Ondes/Info', 'Méca/RDM', 'Én./ACV'];
      case 'conversions':
        return ['Tableau SI', 'Convertir'];
      case 'equations':
        return ['Solveur', '14 Équat.', 'Unités SI'];
    }
  };

  const getMaxScroll = (): number => {
    if (module === 'bame_pfs' && tabIndex === 0) return BAME_STEPS.length - 1;
    if (module === 'bame_pfs' && tabIndex === 1) return 3;
    if (module === 'verin_potence' && tabIndex === 0) return 1;
    if (module === 'equations' && tabIndex === 1) return STI2D_EQUATIONS.length - 1;
    if (module === 'liaisons' && tabIndex === 3) return MACPHERSON_JOINTS.length - 1;
    if (module === 'liaisons') return LIAISONS_DATA.length - 1;
    if (module === 'rdm' && tabIndex === 0) return 1;
    if (module === 'rdm' && tabIndex === 1) return YOUNG_MODULI.length - 1;
    if (module === 'acv' && tabIndex === 0) return ACV_IMPACTS.length - 1;
    if (module === 'definitions') return 6;
    const active = getActiveFields();
    if (active) return active[0].length - 1;
    return 3;
  };

  const commitEdit = useCallback(() => {
    if (editingFieldIdx === null) return;
    const pair = getActiveFields();
    if (!pair) return;
    const [fields, setFields] = pair;
    const parsed = parseFloat(editBuffer);
    const nextVal = Number.isFinite(parsed) ? editBuffer : fields[editingFieldIdx].value;
    setFields((prev) =>
      prev.map((f, idx) => (idx === editingFieldIdx ? { ...f, value: nextVal } : f))
    );
    setEditingFieldIdx(null);
    setEditBuffer('');
  }, [editingFieldIdx, editBuffer, module, tabIndex]);

  const openCategory = (cIdx: number) => {
    setCatIndex(cIdx);
    setSubIndex(0);
    setViewLevel('submenu');
  };

  const openSubModule = (cIdx: number, sIdx: number) => {
    const sub = MENU_TREE[cIdx].submodules[sIdx];
    setCatIndex(cIdx);
    setSubIndex(sIdx);
    setModule(sub.id);
    setViewLevel('module');
    setTabIndex(0);
    setScrollIndex(0);
    setEditingFieldIdx(null);
  };

  const handleKey = useCallback(
    (key: string) => {
      if (editingFieldIdx !== null) {
        if (/^[0-9.]$/.test(key)) {
          if (key === '.' && editBuffer.includes('.')) return;
          setEditBuffer((prev) => (prev === '0' && key !== '.' ? key : prev + key));
          return;
        }
        if (key === '(-)') {
          setEditBuffer((prev) => (prev.startsWith('-') ? prev.slice(1) : '-' + prev));
          return;
        }
        if (key === 'DEL') {
          setEditBuffer((prev) => (prev.length > 0 ? prev.slice(0, -1) : ''));
          return;
        }
        if (key === 'CLEAR') {
          setEditBuffer('');
          return;
        }
        if (key === 'OK' || key === 'EXE') {
          commitEdit();
          return;
        }
        if (key === 'BACK') {
          setEditingFieldIdx(null);
          setEditBuffer('');
          return;
        }
        if (key === 'HOME') {
          setEditingFieldIdx(null);
          setEditBuffer('');
          setViewLevel('home');
          return;
        }
        return;
      }

      if (key === 'HOME') {
        setViewLevel('home');
        setTabIndex(0);
        setScrollIndex(0);
        return;
      }

      if (viewLevel === 'home') {
        if (key === 'DOWN') {
          setCatIndex((prev) => (prev + 1) % MENU_TREE.length);
        } else if (key === 'UP') {
          setCatIndex((prev) => (prev - 1 + MENU_TREE.length) % MENU_TREE.length);
        } else if (key === 'OK' || key === 'EXE' || key === 'RIGHT') {
          openCategory(catIndex);
        } else if (/^[1-5]$/.test(key)) {
          openCategory(parseInt(key, 10) - 1);
        }
        return;
      }

      if (viewLevel === 'submenu') {
        const subs = MENU_TREE[catIndex].submodules;
        if (key === 'BACK') {
          setViewLevel('home');
          return;
        }
        if (key === 'DOWN') {
          setSubIndex((prev) => (prev + 1) % subs.length);
        } else if (key === 'UP') {
          setSubIndex((prev) => (prev - 1 + subs.length) % subs.length);
        } else if (key === 'OK' || key === 'EXE' || key === 'RIGHT') {
          openSubModule(catIndex, subIndex);
        } else if (/^[1-5]$/.test(key)) {
          const idx = parseInt(key, 10) - 1;
          if (idx < subs.length) openSubModule(catIndex, idx);
        }
        return;
      }

      // Inside module
      const tabs = getModuleTabs(module);
      if (key === 'BACK') {
        setViewLevel('submenu');
        setTabIndex(0);
        setScrollIndex(0);
        return;
      }
      if (key === 'LEFT') {
        setTabIndex((prev) => (prev - 1 + tabs.length) % tabs.length);
        setScrollIndex(0);
        return;
      }
      if (key === 'RIGHT') {
        setTabIndex((prev) => (prev + 1) % tabs.length);
        setScrollIndex(0);
        return;
      }

      const maxScroll = getMaxScroll();
      if (key === 'DOWN') {
        setScrollIndex((prev) => Math.min(prev + 1, maxScroll));
        return;
      }
      if (key === 'UP') {
        setScrollIndex((prev) => Math.max(prev - 1, 0));
        return;
      }

      const pair = getActiveFields();
      if (module === 'equations' && tabIndex === 1 && (key === 'OK' || key === 'EXE')) {
        const nextIdx = scrollIndex % STI2D_EQUATIONS.length;
        const eq = STI2D_EQUATIONS[nextIdx];
        setEqIndex(nextIdx);
        setEqUnkIdx(0);
        const vals: Record<string, string> = {};
        for (const v of eq.vars) vals[v.id] = String(v.defaultVal);
        setEqFieldVals(vals);
        setTabIndex(0);
        setScrollIndex(0);
        return;
      }
      if (pair) {
        const [fields] = pair;
        const idx = Math.min(scrollIndex, fields.length - 1);
        if (key === 'OK' || key === 'EXE') {
          setEditingFieldIdx(idx);
          setEditBuffer(fields[idx].value);
        } else if (/^[0-9.]$/.test(key)) {
          setEditingFieldIdx(idx);
          setEditBuffer(key === '.' ? '0.' : key);
        }
      }
    },
    [viewLevel, catIndex, subIndex, module, tabIndex, scrollIndex, editingFieldIdx, editBuffer, commitEdit]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.key === 'ArrowUp') { e.preventDefault(); handleKey('UP'); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); handleKey('DOWN'); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); handleKey('LEFT'); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); handleKey('RIGHT'); }
      else if (e.key === 'Enter') { e.preventDefault(); handleKey('OK'); }
      else if (e.key === 'Backspace' && editingFieldIdx !== null) { e.preventDefault(); handleKey('DEL'); }
      else if (e.key === 'Escape') { e.preventDefault(); handleKey('BACK'); }
      else if (/^[0-9.]$/.test(e.key)) { handleKey(e.key); }
      else if (e.key === '-') { handleKey('(-)'); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKey, editingFieldIdx]);

  const num = (fields: CalcField[], key: string): number => {
    const f = fields.find((item) => item.key === key);
    const v = parseFloat(f?.value ?? '0');
    return Number.isFinite(v) ? v : 0;
  };

  const renderEditableList = (fields: CalcField[], maxVisible = 5) => {
    const start = Math.max(0, scrollIndex - (maxVisible - 1));
    const slice = fields.slice(start, start + maxVisible);
    return slice.map((field) => {
      const realIdx = fields.findIndex((f) => f.key === field.key);
      const selected = realIdx === scrollIndex;
      const isEditing = realIdx === editingFieldIdx;
      return (
        <div
          key={field.key}
          onClick={() => {
            setScrollIndex(realIdx);
            setEditingFieldIdx(realIdx);
            setEditBuffer(field.value);
          }}
          className={`flex items-center justify-between px-1.5 py-[2px] rounded-[2px] cursor-pointer ${
            selected ? 'bg-[#FFB734]/25 font-semibold' : 'bg-slate-50'
          }`}
        >
          <span className="truncate">
            {selected ? '▸ ' : '  '}
            {field.label}
          </span>
          <span className="tabular-nums shrink-0">
            {isEditing ? (
              <span className="bg-slate-900 text-white px-1">{editBuffer || '_'}</span>
            ) : (
              field.value
            )}{' '}
            <span className="text-[8.5px] text-slate-500">{field.unit}</span>
          </span>
        </div>
      );
    });
  };

  const renderLcdContent = () => {
    const activeCat = MENU_TREE[catIndex];
    const activeSub = activeCat.submodules[subIndex];
    const title =
      viewLevel === 'home'
        ? 'STI2D 1ÈRE & TLE · MENU'
        : viewLevel === 'submenu'
        ? `${activeCat.shortLabel.toUpperCase()} · SOUS-MENU`
        : activeSub.label.toUpperCase();

    const tabs = viewLevel === 'module' ? getModuleTabs(module) : [];

    return (
      <div className="w-[320px] h-[240px] bg-white text-slate-900 font-mono flex flex-col overflow-hidden select-none border border-slate-900/20">
        <div className="h-[19px] bg-[#FFB734] text-[#111827] px-2 flex items-center justify-between text-[10px] font-semibold tracking-tight shrink-0">
          <span className="truncate">{title}</span>
          <span className="text-[9px] tabular-nums">
            {viewLevel === 'home' ? '5 Filières' : 'BACK ↩'}
          </span>
        </div>

        {viewLevel === 'module' && tabs.length > 0 && (
          <div className="h-[20px] bg-slate-100 border-b border-slate-300 flex items-center text-[9.5px] shrink-0">
            {tabs.map((t, idx) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setEditingFieldIdx(null);
                  setTabIndex(idx);
                  setScrollIndex(0);
                }}
                className={`flex-1 h-full px-0.5 text-center truncate transition-colors cursor-pointer ${
                  tabIndex === idx
                    ? 'bg-white text-[#B45309] font-semibold border-b-2 border-[#FFB734]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )}

        <div className="flex-1 overflow-hidden p-1.5 text-[10px] leading-[1.35]">
          {/* LEVEL 0: ROOT CATEGORIES */}
          {viewLevel === 'home' && (
            <div className="h-full flex flex-col justify-between">
              <div className="space-y-1 pt-0.5">
                {MENU_TREE.map((cat, idx) => {
                  const active = idx === catIndex;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => openCategory(idx)}
                      className={`w-full flex items-center justify-between px-2 py-2 text-left rounded-[3px] cursor-pointer ${
                        active ? 'bg-[#FFB734]/25 text-slate-950 font-semibold border border-[#FFB734]' : 'bg-slate-50 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <span className="truncate">{active ? '▸ ' : '  '}{cat.label}</span>
                      <span className="text-[8.5px] text-slate-500 shrink-0 ml-1">
                        {cat.submodules.length} cours ›
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="border-t border-slate-200 pt-1 flex items-center justify-between text-[9px] text-slate-500">
                <span>↑↓ Choisir filière · OK Ouvrir</span>
                <span>Touches 1–5</span>
              </div>
            </div>
          )}

          {/* LEVEL 1: SUBMENU */}
          {viewLevel === 'submenu' && (
            <div className="h-full flex flex-col justify-between">
              <div className="space-y-0.5 pt-0.5">
                {activeCat.submodules.map((sub, idx) => {
                  const active = idx === subIndex;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => openSubModule(catIndex, idx)}
                      className={`w-full flex items-center justify-between px-2 py-1.5 text-left rounded-[3px] cursor-pointer ${
                        active ? 'bg-[#FFB734]/25 text-slate-950 font-semibold border border-[#FFB734]' : 'bg-slate-50 text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <span className="truncate">{active ? '▸ ' : '  '}{sub.label}</span>
                      <span className="text-[8.5px] text-amber-800 shrink-0 ml-1">{sub.tag} ›</span>
                    </button>
                  );
                })}
              </div>
              <div className="border-t border-slate-200 pt-1 flex items-center justify-between text-[9px] text-slate-500">
                <span>↑↓ Choisir cours · OK Ouvrir</span>
                <span>BACK: Filières</span>
              </div>
            </div>
          )}

          {/* LEVEL 2: MODULES */}
          {viewLevel === 'module' && module === 'bame_pfs' && tabIndex === 0 && (
            <div className="h-full flex flex-col justify-between">
              <div className="space-y-1">
                {BAME_STEPS.map((s, idx) => (
                  <div
                    key={s.step}
                    className={`px-1.5 py-1 rounded-[2px] ${
                      scrollIndex === idx ? 'bg-[#FFB734]/20 border border-[#FFB734]' : 'bg-slate-50'
                    }`}
                  >
                    <div className="font-semibold text-slate-900 truncate">
                      {s.step}. {s.title}
                    </div>
                    {scrollIndex === idx && (
                      <div className="text-[8.5px] text-slate-700 mt-0.5 leading-tight">
                        {s.detail}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
                ↑↓ Étapes · → Ex.BAME (Photo 7) / Calc.AB
              </div>
            </div>
          )}

          {viewLevel === 'module' && module === 'bame_pfs' && tabIndex === 1 && (() => {
            const ex = scrollIndex % 4;
            return (
              <div className="h-full flex flex-col justify-between text-[8.5px]">
                {ex === 0 && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between font-semibold text-teal-900">
                      <span>Pont 2 sur appuis 0(A) &amp; 1(B)</span>
                      <span className="text-amber-800">1/4</span>
                    </div>
                    <svg viewBox="0 0 300 68" className="w-full h-[66px] bg-slate-50 border border-slate-200">
                      <rect x="24" y="34" width="248" height="8" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.5" />
                      <text x="278" y="41" fontSize="9" fontWeight="700" fill="#0F766E">2</text>
                      <polygon points="44,42 36,54 52,54" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="1.2" />
                      <text x="26" y="54" fontSize="8" fontWeight="700" fill="#6D28D9">0</text>
                      <polygon points="252,42 244,54 260,54" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="1.2" />
                      <text x="264" y="54" fontSize="8" fontWeight="700" fill="#6D28D9">1</text>
                      {/* Flèche A haut */}
                      <line x1="44" y1="34" x2="44" y2="11" stroke="#1D4ED8" strokeWidth="2.2" />
                      <polygon points="44,4 39,13 49,13" fill="#1D4ED8" />
                      <text x="51" y="16" fontSize="8" fontWeight="700" fill="#1D4ED8">A(0→2)=10500N</text>
                      {/* Flèche B haut */}
                      <line x1="252" y1="34" x2="252" y2="11" stroke="#DC2626" strokeWidth="2.2" />
                      <polygon points="252,4 247,13 257,13" fill="#DC2626" />
                      <text x="245" y="16" textAnchor="end" fontSize="8" fontWeight="700" fill="#DC2626">B(1→2)=4500N</text>
                      {/* Flèche G bas */}
                      <line x1="106" y1="42" x2="106" y2="59" stroke="#0F172A" strokeWidth="2.2" />
                      <polygon points="106,66 101,57 111,57" fill="#0F172A" />
                      <text x="114" y="59" fontSize="8" fontWeight="700" fill="#0F172A">G(Terre→2)=15000N</text>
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
                )}
                {ex === 1 && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between font-semibold text-teal-900">
                      <span>BAME Vérin : Piston + Tige (2)</span>
                      <span className="text-amber-800">2/4</span>
                    </div>
                    <svg viewBox="0 0 300 68" className="w-full h-[66px] bg-slate-50 border border-slate-200">
                      <rect x="28" y="14" width="146" height="40" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
                      <rect x="30" y="16" width="54" height="36" fill="#FEF3C7" />
                      <text x="57" y="29" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#B45309">p=6bar</text>
                      <line x1="36" y1="38" x2="74" y2="38" stroke="#D97706" strokeWidth="2" />
                      <polygon points="82,38 73,34 73,42" fill="#D97706" />
                      <rect x="84" y="16" width="14" height="36" fill="#FECACA" stroke="#DC2626" strokeWidth="1.5" />
                      <rect x="98" y="28" width="128" height="12" fill="#FECACA" stroke="#DC2626" strokeWidth="1.5" />
                      <line x1="120" y1="34" x2="200" y2="34" stroke="#0F766E" strokeWidth="2.2" />
                      <polygon points="210,34 200,29 200,39" fill="#0F766E" />
                      <text x="160" y="24" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0F766E">F+=3016 N</text>
                      <line x1="274" y1="34" x2="236" y2="34" stroke="#0F172A" strokeWidth="2.2" />
                      <polygon points="227,34 237,29 237,39" fill="#0F172A" />
                      <text x="260" y="50" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#0F172A">F_ch</text>
                    </svg>
                    <div className="border border-slate-300 bg-white">
                      <div className="grid grid-cols-4 bg-slate-100 font-semibold px-1 py-0.5">
                        <span>Action</span><span>Pt</span><span>Sens</span><span>Norme</span>
                      </div>
                      <div className="grid grid-cols-4 px-1 py-0.5 border-t border-slate-200 text-amber-800">
                        <span>Fluide→2</span><span>Pist.</span><span>Droite →</span><span>p·S=3016N</span>
                      </div>
                      <div className="grid grid-cols-4 px-1 py-0.5 border-t border-slate-200">
                        <span>Charge→2</span><span>Tige</span><span>Gauche ←</span><span>3016 N</span>
                      </div>
                      <div className="grid grid-cols-4 px-1 py-0.5 border-t border-slate-200 text-blue-700">
                        <span>Rentrée F⁻</span><span>Ann.</span><span>1bar=0.1MPa</span><span>2721 N</span>
                      </div>
                    </div>
                  </div>
                )}
                {ex === 2 && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between font-semibold text-teal-900">
                      <span>BAME Potence + Vérin (3 Forces)</span>
                      <span className="text-amber-800">3/4</span>
                    </div>
                    <svg viewBox="0 0 300 68" className="w-full h-[66px] bg-slate-50 border border-slate-200">
                      <rect x="26" y="8" width="10" height="52" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="1.5" />
                      <rect x="36" y="40" width="218" height="8" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.5" />
                      <line x1="142" y1="40" x2="86" y2="16" stroke="#DC2626" strokeWidth="2.2" />
                      <polygon points="78,12 89,12 85,20" fill="#DC2626" />
                      <text x="150" y="20" fontSize="8" fontWeight="700" fill="#DC2626">F_vérin=4000N</text>
                      <line x1="36" y1="44" x2="70" y2="33" stroke="#1D4ED8" strokeWidth="2" />
                      <polygon points="78,30 67,29 70,38" fill="#1D4ED8" />
                      <text x="42" y="61" fontSize="7.5" fontWeight="700" fill="#1D4ED8">A(0→2)=3606N</text>
                      <line x1="246" y1="48" x2="246" y2="60" stroke="#0F172A" strokeWidth="2.2" />
                      <polygon points="246,66 241,58 251,58" fill="#0F172A" />
                      <text x="236" y="62" textAnchor="end" fontSize="7.5" fontWeight="700" fill="#0F172A">P=1000N</text>
                    </svg>
                    <div className="p-1 bg-slate-50 border border-slate-200">
                      ΣM_A=0 ⇒ F_v·d_AB·sin(α) = P·L_AC ⇒ F_vérin = 4000 N
                    </div>
                    <div className="p-1 bg-[#FFB734]/20">
                      Astuce : module 1.2 calcule F_vérin, A(0→2) ou P_max !
                    </div>
                  </div>
                )}
                {ex === 3 && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between font-semibold text-slate-900">
                      <span>Ex 4 : 3 Forces concourantes en I</span>
                      <span className="text-amber-800">4/4</span>
                    </div>
                    <svg viewBox="0 0 300 58" className="w-full h-[56px] bg-slate-50 border border-slate-200">
                      <polygon points="82,46 150,24 202,46" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
                      <line x1="150" y1="24" x2="150" y2="51" stroke="#0F172A" strokeWidth="2" />
                      <polygon points="150,57 146,49 154,49" fill="#0F172A" />
                      <text x="158" y="54" fontSize="7.5" fontWeight="700" fill="#0F172A">P=500N</text>
                      <line x1="82" y1="46" x2="112" y2="27" stroke="#1D4ED8" strokeWidth="2" />
                      <polygon points="119,22 108,24 114,32" fill="#1D4ED8" />
                      <text x="20" y="24" fontSize="7.5" fontWeight="700" fill="#1D4ED8">FA=433N</text>
                      <line x1="202" y1="46" x2="177" y2="28" stroke="#DC2626" strokeWidth="2" />
                      <polygon points="170,22 175,32 181,25" fill="#DC2626" />
                      <text x="218" y="24" fontSize="7.5" fontWeight="700" fill="#DC2626">FB=250N</text>
                    </svg>
                    <div className="p-1 bg-[#FFB734]/20">
                      PFS : 2F → droite AB · 3F → concourantes en I · Dynamique fermé
                    </div>
                  </div>
                )}
                <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
                  ↑↓ Pont (1/4) · Vérin (2/4) · Potence (3/4) · 3F (4/4)
                </div>
              </div>
            );
          })()}

          {viewLevel === 'module' && module === 'bame_pfs' && tabIndex === 2 && (() => {
            const mIdx = Math.round(num(bameFields, 'mode')) % 4;
            const unkMap: BameBeamUnknown[] = ['AB', 'P', 'a', 'L'];
            const unk = unkMap[(mIdx + 4) % 4];
            const res = solveBameBeamUnknowns({
              unknown: unk,
              P: num(bameFields, 'P'),
              RA: num(bameFields, 'A'),
              L: num(bameFields, 'L'),
              a: num(bameFields, 'a'),
              RB: 0,
            });
            return (
              <div className="h-full flex flex-col justify-between">
                <div className="space-y-0.5">{renderEditableList(bameFields, 5)}</div>
                <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums space-y-0.5">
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
          })()}

          {viewLevel === 'module' && module === 'bame_pfs' && tabIndex === 3 && (() => {
            const res = solvePfs3Forces(
              num(pfsFields, 'F1'),
              num(pfsFields, 'a1'),
              num(pfsFields, 'a2'),
              num(pfsFields, 'a3')
            );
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
          })()}

          {/* VERIN & POTENCE */}
          {viewLevel === 'module' && module === 'verin_potence' && tabIndex === 0 && (
            <div className="h-full flex flex-col justify-between text-[8.5px]">
              {scrollIndex % 2 === 0 ? (
                <div className="space-y-1">
                  <div className="font-semibold text-teal-900">Vérin (2) : Poussée &amp; Rentrée (1/2)</div>
                  <svg viewBox="0 0 300 66" className="w-full h-[64px] bg-slate-50 border border-slate-200">
                    <rect x="24" y="12" width="144" height="40" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
                    <rect x="26" y="14" width="54" height="36" fill="#FEF3C7" />
                    <rect x="80" y="14" width="14" height="36" fill="#FECACA" stroke="#DC2626" strokeWidth="1.5" />
                    <rect x="94" y="26" width="130" height="12" fill="#FECACA" stroke="#DC2626" strokeWidth="1.5" />
                    <line x1="114" y1="32" x2="196" y2="32" stroke="#0F766E" strokeWidth="2.2" />
                    <polygon points="206,32 196,27 196,37" fill="#0F766E" />
                    <text x="152" y="22" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0F766E">F = p · S →</text>
                  </svg>
                  <div className="p-1 bg-slate-50">F⁺ = p(MPa)·πD²/4 · F⁻ = p(MPa)·π(D²−d²)/4</div>
                  <div className="p-1 bg-amber-50 border border-amber-300 text-[8px] text-amber-950 font-semibold">
                    Unités : F(N) · p(MPa = 0,1×bar) · D,d(mm) · S(mm²)
                  </div>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="font-semibold text-teal-900">Potence + Vérin : BAME 3 Forces (2/2)</div>
                  <div className="p-1 bg-slate-50">• Charge P(N) en C (L_AC) · Vérin F_v(N) en B (d_AB, α)</div>
                  <div className="p-1 bg-slate-50">• ΣM_A = 0 ⇒ F_v = (P · L_AC) / (d_AB · sin α)</div>
                  <div className="p-1 bg-slate-50">• Pivot A : Ax = F_v·cos α · Ay = P − F_v·sin α</div>
                  <div className="p-1 bg-amber-50 border border-amber-300 text-[8px] text-amber-950 font-semibold">
                    Unités : F_v, P, A(N) · L_AC, d_AB(m) · α(°)
                  </div>
                </div>
              )}
              <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
                ↑↓ Basculer Schéma Vérin / Potence · → Calc.Vérin
              </div>
            </div>
          )}
          {viewLevel === 'module' && module === 'verin_potence' && tabIndex === 1 && (() => {
            const mIdx = Math.round(num(verinFields, 'mode')) % 4;
            const unkMap: CylinderUnknown[] = ['F', 'p_bar', 'D_mm', 'd_mm'];
            const unk = unkMap[(mIdx + 4) % 4];
            const res = solveCylinderUnknown(
              unk,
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
                      <div className="flex justify-between">
                        <span>D={res.D_mm.toFixed(1)}mm · d={res.d_mm.toFixed(1)}mm</span>
                        <span>S={res.Spiston_mm2.toFixed(0)}mm²</span>
                      </div>
                    </>
                  ) : (
                    <span className="text-amber-300">{res.error}</span>
                  )}
                </div>
              </div>
            );
          })()}
          {viewLevel === 'module' && module === 'verin_potence' && tabIndex === 2 && (() => {
            const unk: CraneUnknown = Math.round(num(potFields, 'mode')) % 2 === 0 ? 'Fverin' : 'Pmax';
            const res = solveCraneArmBame(
              unk,
              num(potFields, 'L'),
              num(potFields, 'dab'),
              num(potFields, 'alpha'),
              num(potFields, 'P'),
              num(potFields, 'P')
            );
            return (
              <div className="h-full flex flex-col justify-between">
                <div className="space-y-0.5">{renderEditableList(potFields, 5)}</div>
                <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
                  {res.valid ? (
                    <>
                      <div className="flex justify-between text-[#FFB734]">
                        <span>F_vérin={res.Fverin_N.toFixed(0)}N</span>
                        <span>P={res.P_N.toFixed(0)}N ({res.mass_kg.toFixed(1)}kg)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Ax={res.Ax_N.toFixed(0)}N · Ay={res.Ay_N.toFixed(0)}N</span>
                        <span>‖A‖={res.A_norm_N.toFixed(0)}N</span>
                      </div>
                    </>
                  ) : (
                    <span className="text-amber-300">{res.error}</span>
                  )}
                </div>
              </div>
            );
          })()}
          {viewLevel === 'module' && module === 'liaisons' && tabIndex < 3 && (() => {
            const item = LIAISONS_DATA[Math.min(scrollIndex, LIAISONS_DATA.length - 1)];
            return (
              <div className="h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between bg-[#FFB734]/20 px-1.5 py-0.5 mb-1">
                    <span className="font-semibold text-slate-950 truncate">
                      {scrollIndex + 1}/11 · {item.name}
                    </span>
                    <span className="text-[9px] text-slate-700 shrink-0">{item.ddl} DDL</span>
                  </div>
                  <div className="text-[8.5px] text-slate-600 mb-1 truncate">Repère : {item.axis}</div>
                  {tabIndex === 0 && (
                    <div className="grid grid-cols-[110px_1fr] gap-1.5 items-center bg-slate-50 p-1 border border-slate-200">
                      <div className="bg-white border border-slate-200 rounded p-0.5">
                        <LiaisonDiagramSvg id={item.id} mode="2d" />
                      </div>
                      <div className="scale-[0.84] origin-left w-[118%]">
                        <DofMatrixVisual
                          translations={item.translations}
                          rotations={item.rotations}
                          r={item.torseur3D.R}
                          m={item.torseur3D.M}
                        />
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
                <div className="text-[9px] text-slate-500 border-t border-slate-200 pt-0.5">
                  ↑↓ Changer liaison · → Ex. MacPherson
                </div>
              </div>
            );
          })()}

          {viewLevel === 'module' && module === 'liaisons' && tabIndex === 3 && (() => {
            const j = MACPHERSON_JOINTS[Math.min(scrollIndex, MACPHERSON_JOINTS.length - 1)];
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
                      <div className="text-[8px] text-emerald-700">Libres : {j.mobilities}</div>
                    </div>
                    <div className="bg-white border border-slate-200 p-1 scale-90 origin-right">
                      <TorseurMatrix r={j.r} m={j.m} point={j.point} compact />
                    </div>
                  </div>
                </div>
                <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
                  ↑↓ Pt A..G (MacPherson) · Mobilité=1 ⇒ 0 statique
                </div>
              </div>
            );
          })()}

          {/* RDM */}
          {viewLevel === 'module' && module === 'rdm' && tabIndex === 0 && (
            <div className="h-full flex flex-col justify-between text-[9px]">
              {scrollIndex % 2 === 0 ? (
                <div className="space-y-1">
                  <div className="px-1.5 py-0.5 bg-slate-50 flex items-center justify-between">
                    <span>Traction : σ = <Frac num="N" den="S" /> ≤ <Frac num="Rₑ" den="s" /></span>
                    <span className="text-[8px] text-slate-500">MPa</span>
                  </div>
                  <div className="px-1.5 py-0.5 bg-slate-50 flex items-center justify-between">
                    <span>Hooke : σ = E · ε</span>
                    <span>ε = <Frac num="Δl" den="l₀" /></span>
                  </div>
                  <div className="px-1.5 py-0.5 bg-slate-50">
                    Flexion : σ = − <Frac num={<>M<sub>fz</sub></>} den={<>I<sub>Gz</sub></>} /> · y
                  </div>
                  <div className="px-1.5 py-0.5 bg-slate-50 flex items-center justify-between">
                    <span>Rect : <Frac num="b·h³" den="12" /></span>
                    <span>Rond : <Frac num="π·d⁴" den="64" /></span>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="p-1 bg-slate-50 border border-slate-200">
                    <div className="font-semibold text-[8.5px] text-slate-700 mb-0.5">Cas 1 (répartie q) :</div>
                    <div className="flex items-center justify-between">
                      <span>R<sub>A</sub>=<Frac num="qL" den="2" /></span>
                      <span>M₀=<Frac num="qL²" den="8" /></span>
                      <span>f=<Frac num="5qL⁴" den="384EI" /></span>
                    </div>
                  </div>
                  <div className="p-1 bg-slate-50 border border-slate-200">
                    <div className="font-semibold text-[8.5px] text-slate-700 mb-0.5">Cas 2 (P en a, b=L−a) :</div>
                    <div className="flex items-center justify-between">
                      <span>R<sub>A</sub>=<Frac num="Pb" den="L" /></span>
                      <span>M₀=<Frac num="Pab" den="L" /></span>
                      <span>f<sub>a</sub>=<Frac num="−Pa²b²" den="3EIL" /></span>
                    </div>
                  </div>
                </div>
              )}
              <div className="text-[8.5px] text-slate-500 border-t border-slate-200 pt-0.5">
                ↑↓ Page {(scrollIndex % 2) + 1}/2 · → Modules E / Calcul
              </div>
            </div>
          )}

          {viewLevel === 'module' && module === 'rdm' && tabIndex === 1 && (
            <div className="h-full flex flex-col justify-between">
              <div className="space-y-0.5">
                {YOUNG_MODULI.slice(Math.max(0, scrollIndex - 5), Math.max(6, scrollIndex + 1)).map((m) => (
                  <div
                    key={m.material}
                    className={`flex justify-between px-1.5 py-[2.5px] ${
                      YOUNG_MODULI[scrollIndex]?.material === m.material ? 'bg-[#FFB734]/25 font-semibold' : 'bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{m.material}</span>
                    <span className="tabular-nums shrink-0">{m.eGPa} GPa</span>
                  </div>
                ))}
              </div>
              <div className="text-[9px] text-slate-500 border-t border-slate-200 pt-0.5">
                1 GPa = 1000 MPa · ↑↓ Défiler
              </div>
            </div>
          )}

          {viewLevel === 'module' && module === 'rdm' && tabIndex === 2 && (() => {
            const flex = solveRdmFlexion({
              L: num(rdmFields, 'L'),
              a: num(rdmFields, 'a'),
              P: num(rdmFields, 'P'),
              q: 0,
              bSec: num(rdmFields, 'b'),
              hSec: num(rdmFields, 'h'),
              E_GPa: num(rdmFields, 'E'),
              y_mm: num(rdmFields, 'h') / 2,
              mode: 'concentree',
            });
            return (
              <div className="h-full flex flex-col justify-between">
                <div className="space-y-0.5">{renderEditableList(rdmFields, 5)}</div>
                <div className="p-1 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums space-y-0.5">
                  <div className="flex justify-between">
                    <span>RA={flex.RA.toFixed(0)}N · M0={flex.Mmax.toFixed(1)}Nm</span>
                    <span>fa={flex.flechePoint_mm.toFixed(2)}mm</span>
                  </div>
                  <div className="text-[#FFB734]">σ_max = {flex.sigmaMax_MPa.toFixed(2)} MPa</div>
                </div>
              </div>
            );
          })()}

          {/* FROTTEMENT */}
          {viewLevel === 'module' && module === 'frottement' && tabIndex < 2 && (
            <div className="space-y-1.5 text-[9.5px]">
              <div className="p-1.5 bg-slate-50 border border-slate-200">
                <div className="font-semibold">Adhérence (statique)</div>
                <div><Frac num="T" den="N" /> ≤ μ = tan(φ₀) · T<sub>a</sub> = μ·N</div>
              </div>
              <div className="p-1.5 bg-slate-50 border border-slate-200">
                <div className="font-semibold">Glissement &amp; Indépendance</div>
                <div>f = Tg/N = tan(φ) · Indép. de la masse et surface</div>
              </div>
            </div>
          )}

          {viewLevel === 'module' && module === 'frottement' && tabIndex === 2 && (() => {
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
          })()}

          {/* ACV */}
          {viewLevel === 'module' && module === 'acv' && tabIndex === 0 && (
            <div className="h-full flex flex-col justify-between">
              <div className="space-y-0.5">
                {ACV_IMPACTS.slice(Math.max(0, scrollIndex - 5), Math.max(6, scrollIndex + 1)).map((imp) => (
                  <div
                    key={imp.impact}
                    className={`flex justify-between px-1.5 py-[2.5px] text-[9px] ${
                      ACV_IMPACTS[scrollIndex]?.impact === imp.impact ? 'bg-[#FFB734]/25 font-semibold' : 'bg-slate-50'
                    }`}
                  >
                    <span className="truncate pr-1">{imp.impact}</span>
                    <span className="tabular-nums shrink-0">{imp.unit}</span>
                  </div>
                ))}
              </div>
              <div className="text-[9px] text-slate-500 border-t border-slate-200 pt-0.5">↑↓ 10 unités ACV</div>
            </div>
          )}
          {viewLevel === 'module' && module === 'acv' && tabIndex > 0 && (
            <div className="space-y-1 text-[9.5px]">
              <div className="p-1 bg-slate-50 font-semibold">Unité Fonctionnelle (UF) &amp; Flux réf.</div>
              <div className="px-1.5">Quel service ? Quelle durée ? Quelle performance ?</div>
              <div className="p-1 bg-slate-50">3R : Réduire · Réutiliser · Recycler (reste = ultime)</div>
              <div className="p-1 bg-slate-50">C2C : Cradle to Cradle · DD (1987) : Éco+Soc+Env</div>
            </div>
          )}

          {/* INFORMATIQUE: ONDES FM */}
          {viewLevel === 'module' && module === 'ondes_fm' && tabIndex === 0 && (
            <div className="space-y-1 text-[8.5px]">
              <svg viewBox="0 0 296 34" className="w-full h-8 bg-slate-50 border border-slate-200">
                <rect x="4" y="4" width="84" height="24" rx="3" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.2" />
                <text x="46" y="19" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1D4ED8">ACQUÉRIR</text>
                <line x1="88" y1="16" x2="104" y2="16" stroke="#1D4ED8" strokeWidth="1.6" />
                <rect x="104" y="4" width="84" height="24" rx="3" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.2" />
                <text x="146" y="19" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1D4ED8">TRAITER (µC)</text>
                <line x1="188" y1="16" x2="204" y2="16" stroke="#1D4ED8" strokeWidth="1.6" />
                <rect x="204" y="4" width="88" height="24" rx="3" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.2" />
                <text x="248" y="19" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1D4ED8">COMMUNIQUER</text>
              </svg>
              <div className="p-1 bg-slate-50">Modulant : info utile · Porteur : fp, Ap constants</div>
              <div className="p-1 bg-slate-50">Modulé FM : la fréquence varie selon le modulant</div>
              <div className="p-1 bg-[#FFB734]/15">Onde EM : c = 300 000 km/s · f = 1/T</div>
            </div>
          )}
          {viewLevel === 'module' && module === 'ondes_fm' && tabIndex === 1 && (
            <div className="space-y-1.5 text-[9px]">
              <div className="p-1 bg-slate-50">s(t) = A<sub>p</sub>·cos[ω<sub>p</sub>·t + <Frac num="Δf" den={<>f<sub>m</sub></>} />·sin(ω<sub>m</sub>·t)]</div>
              <div className="p-1 bg-slate-50 flex justify-between">
                <span>f<sub>p</sub> = <Frac num="f₁+f₂" den="2" /></span>
                <span>Δf = <Frac num="f₁−f₂" den="2" /></span>
                <span>λ = <Frac num="c" den="f" /></span>
              </div>
            </div>
          )}
          {viewLevel === 'module' && module === 'ondes_fm' && tabIndex === 2 && (() => {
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
          })()}

          {/* INFORMATIQUE: CAN & SHANNON */}
          {viewLevel === 'module' && module === 'can_shannon' && tabIndex < 2 && (
            <div className="space-y-1 text-[9px]">
              <div className="p-1 bg-slate-50 border border-slate-200 font-semibold text-blue-900">
                1ère STI2D · Numérisation CAN &amp; Codage
              </div>
              <div className="p-1 bg-slate-50">• 1 octet = 8 bits (0..255 ou 00..FF)</div>
              <div className="p-1 bg-slate-50">• Quantum : q = <Frac num="Umax" den="2ⁿ" /> · Erreur max ±q/2</div>
              <div className="p-1 bg-slate-50">• Shannon : f<sub>e</sub> ≥ 2·f<sub>max</sub> (sinon repliement)</div>
              <div className="p-1 bg-[#FFB734]/15">• Temps transfert : t = Taille(bits) / Débit(bit/s)</div>
            </div>
          )}
          {viewLevel === 'module' && module === 'can_shannon' && tabIndex === 2 && (() => {
            const res = solveCanShannon(num(canFields, 'Umax'), num(canFields, 'bits'), num(canFields, 'Umes'), num(canFields, 'fmax'));
            return (
              <div className="h-full flex flex-col justify-between">
                <div className="space-y-0.5">{renderEditableList(canFields)}</div>
                <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
                  <div className="text-[#FFB734]">q={res.quantum_mV.toFixed(2)} mV ({res.levels} niv.)</div>
                  <div>Code={res.digitalCode} · fe_min={res.feMinShannon_Hz} Hz</div>
                </div>
              </div>
            );
          })()}

          {/* INFORMATIQUE: IPv4 / BUS / PWM */}
          {viewLevel === 'module' && module === 'ip_pwm' && (
            <div className="space-y-1 text-[9px]">
              {tabIndex === 0 && (
                <>
                  <div className="p-1 bg-slate-50 font-semibold text-blue-900">Tle STI2D · Portes logiques</div>
                  <div className="p-1 bg-slate-50">ET (a·b) · OU (a+b) · NON (ā) · XOR (a⊕b)</div>
                  <div className="p-1 bg-slate-50">De Morgan : <span className="underline">a·b</span> = ā + b̄</div>
                </>
              )}
              {tabIndex === 1 && (
                <>
                  <div className="p-1 bg-slate-50 font-semibold text-blue-900">Bus embarqués</div>
                  <div className="p-1 bg-slate-50">I2C : 2 fils SDA/SCL, adressage 7 bits</div>
                  <div className="p-1 bg-slate-50">SPI : 4 fils MISO/MOSI/SCK/CS (très rapide)</div>
                  <div className="p-1 bg-slate-50">UART : TX/RX asynchrone (bauds)</div>
                </>
              )}
              {tabIndex === 2 && (
                <>
                  <div className="p-1 bg-slate-50 font-semibold text-blue-900">IPv4 &amp; MLI (PWM)</div>
                  <div className="p-1 bg-slate-50">IP /24 ⇒ Masque 255.255.255.0 ⇒ 254 hôtes</div>
                  <div className="p-1 bg-slate-50">Hôtes = 2^(32 − CIDR) − 2</div>
                  <div className="p-1 bg-[#FFB734]/20">PWM : α = t_ON / T · Umoy = α · Umax</div>
                </>
              )}
            </div>
          )}

          {/* ARCHITECTURE: POUTRES */}
          {viewLevel === 'module' && module === 'archi_poutres' && (
            <div className="space-y-1 text-[9px]">
              <div className="p-1 bg-slate-50 font-semibold text-emerald-800">Descente de charges &amp; Poutres</div>
              <div className="p-1 bg-slate-50">Charges permanentes G + exploitation Q</div>
              <div className="p-1 bg-slate-50">Cas 1 : RA=qL/2 · M₀=qL²/8 · f=5qL⁴/(384EI)</div>
              <div className="p-1 bg-slate-50">Matériaux : Acier 210 · Béton 50 · Bambou 20 · Chêne 12 GPa</div>
            </div>
          )}

          {/* ARCHITECTURE: THERMIQUE */}
          {viewLevel === 'module' && module === 'thermique' && tabIndex < 2 && (
            <div className="space-y-1 text-[9px]">
              <div className="p-1 bg-slate-50 font-semibold text-emerald-800">Enveloppe Thermique Paroi</div>
              <div className="p-1 bg-slate-50">Rth = <Frac num="e (m)" den="λ" /> · Rtot = Rsi(0.13) + ΣRth + Rse(0.04)</div>
              <div className="p-1 bg-slate-50">Coeff U = <Frac num="1" den="Rtot" /> (W/m²·K)</div>
              <div className="p-1 bg-[#FFB734]/15">Flux déperdition : Φ = U · S · ΔT (Watts)</div>
            </div>
          )}
          {viewLevel === 'module' && module === 'thermique' && tabIndex === 2 && (() => {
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
          })()}

          {/* ARCHITECTURE: ACOUSTIQUE / LUX / RE2020 */}
          {viewLevel === 'module' && module === 'acoustique' && (
            <div className="space-y-1 text-[9px]">
              <div className="p-1 bg-slate-50 font-semibold text-emerald-800">Confort &amp; Réglementation RE2020</div>
              <div className="p-1 bg-slate-50">Acoustique : L = 10·log10(I/I₀) · +3 dB = ×2 puis.</div>
              <div className="p-1 bg-slate-50">Éclairement : E (lux) = Flux(lm) / Surface(m²)</div>
              <div className="p-1 bg-[#FFB734]/15">RE2020 : Bbio (bioclim.) · Cep (énerg.) · Ic (CO₂)</div>
            </div>
          )}

          {/* ENERGIE: MCC */}
          {viewLevel === 'module' && module === 'mcc' && tabIndex === 0 && (
            <div className="space-y-1.5 text-[8.5px]">
              <svg viewBox="0 0 300 54" className="w-full h-14 bg-slate-50 border border-slate-200">
                {[
                  { x: 4, t: 'ALIM.', sub: 'Batt.' },
                  { x: 63, t: 'DIST.', sub: 'Hach.' },
                  { x: 122, t: 'CONV.', sub: 'MCC' },
                  { x: 181, t: 'TRAN.', sub: 'Réd.k' },
                  { x: 240, t: 'AGIR', sub: 'Roue' },
                ].map((b, i) => (
                  <g key={b.t}>
                    <rect x={b.x} y="8" width="52" height="36" rx="3" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.2" />
                    <text x={b.x + 26} y="23" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0F172A">{b.t}</text>
                    <text x={b.x + 26} y="35" textAnchor="middle" fontSize="7" fill="#64748B">{b.sub}</text>
                    {i < 4 && <line x1={b.x + 52} y1="26" x2={b.x + 59} y2="26" stroke="#D97706" strokeWidth="1.8" />}
                  </g>
                ))}
              </svg>
              <div className="p-1 bg-slate-50">MCC : U = E + R·i · E = Ke·ω · C = Kc·i</div>
              <div className="p-1 bg-[#FFB734]/15">Ampèremètre SÉRIE (I) · Voltmètre DÉRIVATION (U)</div>
            </div>
          )}
          {viewLevel === 'module' && module === 'mcc' && tabIndex === 1 && (
            <div className="space-y-1 text-[9px]">
              <div className="p-1 bg-slate-50">Pa = U·I · Pu = C·ω · η = <Frac num="Pu" den="Pa" /></div>
              <div className="p-1 bg-slate-50">ω = <Frac num="2πN" den="60" /> · k = <Frac num="Z₁" den="Z₂" /> · V = ω·R</div>
              <div className="p-1 bg-slate-50">Convertir K(mN·m/A) ÷ 1000 → N·m/A</div>
            </div>
          )}
          {viewLevel === 'module' && module === 'mcc' && tabIndex === 2 && (() => {
            const res = solveMcc(num(mccFields, 'N'), num(mccFields, 'C'), num(mccFields, 'R'), num(mccFields, 'K'), num(mccFields, 'k'), num(mccFields, 'D'));
            return (
              <div className="h-full flex flex-col justify-between">
                <div className="space-y-0.5">{renderEditableList(mccFields, 5)}</div>
                <div className="p-1 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
                  <div className="text-[#FFB734]">i={res.current_A.toFixed(2)}A · E={res.fem_V.toFixed(2)}V · U={res.tension_V.toFixed(2)}V</div>
                  <div>Pu={res.Pu_W.toFixed(1)}W · η={res.eta_pct.toFixed(1)}% · V={res.vitesseLin_kmh.toFixed(1)}km/h</div>
                </div>
              </div>
            );
          })()}

          {/* ENERGIE: BATTERIES & PV */}
          {viewLevel === 'module' && module === 'batterie_pv' && tabIndex < 2 && (
            <div className="space-y-1 text-[9px]">
              <div className="p-1 bg-slate-50 font-semibold text-rose-800">Stockage &amp; Solaire PV / AC</div>
              <div className="p-1 bg-slate-50">Batterie : E_nom = U·Q (Wh) · E_utile = DoD·E_nom</div>
              <div className="p-1 bg-slate-50">PV : P_élec = Irradiance(W/m²) × S × η_PV</div>
              <div className="p-1 bg-slate-50">AC Mono : P = U·I·cos(φ) · Tri : P = √3·U·I·cos(φ)</div>
            </div>
          )}
          {viewLevel === 'module' && module === 'batterie_pv' && tabIndex === 2 && (() => {
            const res = solveBatteryAutonomy(num(battFields, 'U'), num(battFields, 'Q'), num(battFields, 'dod'), num(battFields, 'P'));
            return (
              <div className="h-full flex flex-col justify-between">
                <div className="space-y-0.5">{renderEditableList(battFields)}</div>
                <div className="p-1.5 bg-slate-900 text-white rounded-[2px] text-[9px] tabular-nums">
                  <div className="text-[#FFB734]">Enom={(res.eNom_Wh / 1000).toFixed(2)}kWh · Utile={(res.eUsable_Wh / 1000).toFixed(2)}kWh</div>
                  <div>Autonomie t={res.autonomy_h.toFixed(2)} h · I={res.current_A.toFixed(1)} A</div>
                </div>
              </div>
            );
          })()}

          {/* ENERGIE: THERMODYNAMIQUE Q=mcΔT */}
          {viewLevel === 'module' && module === 'thermo_q' && tabIndex < 2 && (
            <div className="space-y-1 text-[9px]">
              <div className="p-1 bg-slate-50 font-semibold text-rose-800">Thermodynamique &amp; Fluides</div>
              <div className="p-1 bg-slate-50">Chaleur sensible : Q = m · c · ΔT (J) · Eau c=4185</div>
              <div className="p-1 bg-slate-50">Puissance thermique : P = Q / Δt (W)</div>
              <div className="p-1 bg-slate-50">Débit volumique : Qv = S · v · S₁·v₁ = S₂·v₂</div>
            </div>
          )}
          {viewLevel === 'module' && module === 'thermo_q' && tabIndex === 2 && (() => {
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
          })()}

          {/* TRONC COMMUN: F-CITY */}
          {viewLevel === 'module' && module === 'fcity' && tabIndex < 2 && (
            <div className="space-y-1 text-[8.8px]">
              <div className="p-1 bg-slate-50">k = <Frac num="Z₁·Z₃" den="Z₂·Z₄" /> = 0,1005 · F<sub>aéro</sub> = ½ρV²C<sub>x</sub>S</div>
              <div className="p-1 bg-slate-50">T<sub>roues</sub> = λmg·cosα + Rma + Rmg·sinα + RF<sub>aéro</sub></div>
              <div className="p-1 bg-slate-50">T<sub>mot</sub> = (T<sub>roues</sub>·k)/η<sub>T</sub> = 34,4 Nm · P = 3,41 kW</div>
              <div className="p-1 bg-[#FFB734]/15">Ni-Mh 14,4 kWh · DoD 80% = 11,52 kWh util.</div>
            </div>
          )}
          {viewLevel === 'module' && module === 'fcity' && tabIndex === 2 && (() => {
            const res = solveFCityClimb({
              mass_kg: num(fcityFields, 'm'),
              slope_pct: num(fcityFields, 'pente'),
              speed_kmh: num(fcityFields, 'V'),
              accel_ms2: 0,
              wheelRadius_m: num(fcityFields, 'R'),
              lambda_m: 0.0104,
              cx: 0.37,
              area_m2: 2.1,
              rhoAir: 1.2,
              etaT: num(fcityFields, 'eta'),
              Z1: 17,
              Z2: 50,
              Z3: 13,
              Z4: 44,
              pNom_W: 8000,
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
          })()}

          {/* TRONC COMMUN: SYSML */}
          {viewLevel === 'module' && module === 'sysml' && (
            <div className="space-y-1 text-[9px]">
              <div className="p-1 bg-slate-50 font-semibold text-slate-900">1ère &amp; Tle · SysML &amp; Analyse Fonct.</div>
              <div className="p-1 bg-slate-50">• Bête à cornes : À qui ? Sur quoi ? Dans quel but ?</div>
              <div className="p-1 bg-slate-50">• Pieuvre : FP (2 milieux) · FC (1 milieu → système)</div>
              <div className="p-1 bg-slate-50">• SysML : req (Exigences) · uc · bdd · ibd (Flux M/E/I) · stm</div>
              <div className="p-1 bg-[#FFB734]/15">• CdCF : Critère + Niveau + Flexibilité (F0..F3)</div>
            </div>
          )}

          {/* TRONC COMMUN: DEFINITIONS */}
          {viewLevel === 'module' && module === 'definitions' && (() => {
            const themeFilter =
              tabIndex === 0
                ? ['Ondes & Info']
                : tabIndex === 1
                ? ['Statique & BAME', 'RDM & Matériaux', 'Frottement']
                : ['Énergie & MCC', 'ACV & DD'];
            const list = DEFINITIONS_DATA.filter((d) => themeFilter.includes(d.theme));
            const idx = Math.min(scrollIndex, Math.max(0, list.length - 1));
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
                    <div className="p-1.5 bg-slate-50 border border-slate-200 text-[9px] leading-snug text-slate-800">
                      {item.definition}
                    </div>
                  </div>
                )}
                <div className="text-[9px] text-slate-500 border-t border-slate-200 pt-0.5">↑↓ Défiler · ←→ Thème</div>
              </div>
            );
          })()}

          {/* TRONC COMMUN: CONVERSIONS SI */}
          {viewLevel === 'module' && module === 'conversions' && tabIndex === 0 && (
            <div className="space-y-1 text-[9px]">
              <div className="p-1 bg-slate-50">1 m/s = 3,6 km/h · ω = 2πN / 60 (rad/s)</div>
              <div className="p-1 bg-slate-50">1 GPa = 1000 MPa = 1000 N/mm² = 10⁹ Pa</div>
              <div className="p-1 bg-slate-50">1 kWh = 3,6 MJ · 1 Wh = 3600 J · 1 octet = 8 bits</div>
              <div className="p-1 bg-[#FFB734]/15">Pente % : α = arctan(pente / 100)</div>
            </div>
          )}
          {viewLevel === 'module' && module === 'conversions' && tabIndex === 1 && (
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
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8">
      {/* Hardware Calculator Body */}
      <div className="w-[376px] max-w-full bg-[#ECEEF1] rounded-[28px] p-5 border border-slate-300 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.22)] select-none">
        <div className="bg-[#181A1F] rounded-[14px] p-3 pb-3.5 shadow-inner">
          <div className="flex items-center justify-between px-1 pb-2 text-[10px] tracking-widest uppercase text-slate-400 font-display">
            <span>NumWorks</span>
            <span className="text-[#FFB734]">N0120 · STI2D</span>
          </div>
          <div className="flex justify-center">{renderLcdContent()}</div>
        </div>

        <div className="mt-4 grid grid-cols-3 items-center gap-2 px-1">
          <div className="grid grid-cols-3 gap-1 w-[104px]">
            <div />
            <CalcBtn label="▲" onClick={() => handleKey('UP')} dark />
            <div />
            <CalcBtn label="◀" onClick={() => handleKey('LEFT')} dark />
            <div className="h-7 rounded-md bg-slate-300/60" />
            <CalcBtn label="▶" onClick={() => handleKey('RIGHT')} dark />
            <div />
            <CalcBtn label="▼" onClick={() => handleKey('DOWN')} dark />
            <div />
          </div>

          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => handleKey('HOME')}
              className="w-12 h-8 rounded-full bg-[#FFB734] hover:bg-[#f5a618] active:scale-95 text-slate-950 font-semibold text-[10px] shadow-sm transition-transform cursor-pointer"
              title="Menu principal (Home)"
            >
              HOME
            </button>
            <span className="text-[9px] text-slate-500 font-medium">Filières</span>
          </div>

          <div className="flex flex-col gap-2 items-end">
            <div className="flex gap-2">
              <CalcBtn label="OK" onClick={() => handleKey('OK')} accent />
              <CalcBtn label="Back" onClick={() => handleKey('BACK')} dark />
            </div>
            <div className="flex gap-2">
              <CalcBtn label="CLR" onClick={() => handleKey('CLEAR')} muted />
              <CalcBtn label="DEL" onClick={() => handleKey('DEL')} muted />
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-300/80 grid grid-cols-4 gap-2 px-1">
          {['7', '8', '9', 'DEL'].map((k) => (
            <CalcBtn key={k} label={k} onClick={() => handleKey(k)} muted={k === 'DEL'} />
          ))}
          {['4', '5', '6', '(-)'].map((k) => (
            <CalcBtn key={k} label={k} onClick={() => handleKey(k)} muted={k === '(-)'} />
          ))}
          {['1', '2', '3', 'OK'].map((k) => (
            <CalcBtn key={k} label={k} onClick={() => handleKey(k)} accent={k === 'OK'} />
          ))}
          <CalcBtn label="0" onClick={() => handleKey('0')} />
          <CalcBtn label="." onClick={() => handleKey('.')} />
          <CalcBtn label="(-)" onClick={() => handleKey('(-)')} muted />
          <CalcBtn label="EXE" onClick={() => handleKey('EXE')} accent />
        </div>
      </div>

      {/* Side Interactive Hierarchical Launcher */}
      <div className="flex-1 max-w-md space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Simulateur NumWorks 320×240 (Menu 1ère &amp; Tle STI2D)
          </h2>
          <p className="text-sm text-slate-600 mt-1 leading-relaxed">
            Menu arborescent exact : Filière → Sous-menu → Cours &amp; Solveurs (BAME Photo 7 + toutes inconnues, 11 Liaisons, CAN/Shannon, Thermique, Batteries, Q=mcΔT).
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="text-xs font-semibold text-slate-900">
            1. Choisir la filière :
          </div>
          <div className="flex flex-wrap gap-1.5">
            {MENU_TREE.map((cat, idx) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => openCategory(idx)}
                className={`px-2.5 py-1.5 text-xs rounded-lg border transition-colors cursor-pointer ${
                  catIndex === idx && viewLevel !== 'home'
                    ? 'bg-slate-900 text-white border-slate-900 font-medium'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {cat.shortLabel}
              </button>
            ))}
          </div>

          <div className="text-xs font-semibold text-slate-900 pt-1">
            2. Sous-modules ({MENU_TREE[catIndex].shortLabel}) :
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {MENU_TREE[catIndex].submodules.map((sub, sIdx) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => openSubModule(catIndex, sIdx)}
                className={`px-2.5 py-2 text-left text-xs rounded-lg border transition-colors cursor-pointer truncate ${
                  viewLevel === 'module' && module === sub.id
                    ? 'bg-amber-50 border-amber-400 text-slate-900 font-semibold'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs text-slate-600">
          <div className="font-semibold text-slate-900">Raccourcis clavier PC</div>
          <div className="grid grid-cols-2 gap-y-1 gap-x-4 font-mono tabular-nums">
            <span>↑ ↓</span><span className="font-sans">Naviguer / Sélectionner champ</span>
            <span>← →</span><span className="font-sans">Changer d’onglet</span>
            <span>Entrée</span><span className="font-sans">Ouvrir / Éditer (OK)</span>
            <span>Échap</span><span className="font-sans">Remonter d’un niveau (Back)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

interface CalcBtnProps {
  label: string;
  onClick: () => void;
  dark?: boolean;
  accent?: boolean;
  muted?: boolean;
}

const CalcBtn: React.FC<CalcBtnProps> = ({ label, onClick, dark, accent, muted }) => {
  let cls = 'bg-white text-slate-900 border-slate-300 hover:bg-slate-50';
  if (dark) cls = 'bg-[#2C313A] text-white border-[#1F2329] hover:bg-[#383E49]';
  if (accent) cls = 'bg-[#FFB734] text-slate-950 border-[#E59E1C] hover:bg-[#f5a618] font-semibold';
  if (muted) cls = 'bg-slate-200 text-slate-800 border-slate-300 hover:bg-slate-300';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-8 min-w-[30px] px-1.5 rounded-md border text-[11px] font-mono shadow-xs active:translate-y-px transition-all cursor-pointer whitespace-nowrap ${cls}`}
    >
      {label}
    </button>
  );
};
