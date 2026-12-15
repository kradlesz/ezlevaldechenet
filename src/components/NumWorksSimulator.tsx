import React, { useState, useEffect, useCallback } from 'react';
import { STI2D_EQUATIONS, UNIT_OPTIONS_BY_KIND } from '../utils/solvers';
import {
  HOME_TREE,
  MENU_TREE,
  getModuleTabs,
  type CalcField,
  type SubModuleId,
  type ViewLevel,
} from './numworksSimTypes';
import { renderMathsPhysLcd } from './numworksSimMathsPhys';
import { renderSpecsLcd } from './numworksSimSpecs';
import { LauncherGlyphSvg, NumWorksLauncherGrid } from './numworksSimLauncher';

const SPEC_CATS = MENU_TREE.filter((c) => c.isSpec);

export const NumWorksSimulator: React.FC = () => {
  const [viewLevel, setViewLevel] = useState<ViewLevel>('home');
  const [homeIdx, setHomeIdx] = useState(0);
  const [specIdx, setSpecIdx] = useState(0);
  const [catIndex, setCatIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [module, setModule] = useState<SubModuleId>('degre2');
  const [tabIndex, setTabIndex] = useState(0);
  const [scrollIndex, setScrollIndex] = useState(0);
  const [editingFieldIdx, setEditingFieldIdx] = useState<number | null>(null);
  const [editBuffer, setEditBuffer] = useState('');

  // Maths fields
  const [quadFields, setQuadFields] = useState<CalcField[]>([
    { key: 'a', label: 'Coeff a', unit: '', value: '1' },
    { key: 'b', label: 'Coeff b', unit: '', value: '-3' },
    { key: 'c', label: 'Coeff c', unit: '', value: '2' },
    { key: 'x0', label: 'Tang. x0', unit: '', value: '2' },
  ]);
  const [cpxFields, setCpxFields] = useState<CalcField[]>([
    { key: 'a', label: 'Re(z) a', unit: '', value: '1' },
    { key: 'b', label: 'Im(z) b', unit: '', value: '1.732' },
  ]);
  const [suiFields, setSuiFields] = useState<CalcField[]>([
    { key: 'type', label: 'Type(0Ar/1Ge)', unit: '', value: '1' },
    { key: 'u0', label: 'u0', unit: '', value: '100' },
    { key: 'rq', label: 'Raison r/q', unit: '', value: '1.05' },
    { key: 'n', label: 'Rang n', unit: '', value: '10' },
  ]);

  // Physique-Chimie fields
  const [mecaFields, setMecaFields] = useState<CalcField[]>([
    { key: 'm', label: 'Masse m', unit: 'kg', value: '10' },
    { key: 'v', label: 'Vitesse v', unit: 'm/s', value: '5' },
    { key: 'h', label: 'Hauteur h', unit: 'm', value: '4' },
  ]);
  const [elecFields, setElecFields] = useState<CalcField[]>([
    { key: 'Ue', label: 'Ue', unit: 'V', value: '12' },
    { key: 'R1', label: 'R1', unit: 'kΩ', value: '10' },
    { key: 'R2', label: 'R2', unit: 'kΩ', value: '10' },
    { key: 'C', label: 'Cond. C', unit: 'µF', value: '47' },
  ]);
  const [pcFields, setPcFields] = useState<CalcField[]>([
    { key: 'm', label: 'Masse m', unit: 'g', value: '5.84' },
    { key: 'M', label: 'Masse mol. M', unit: 'g/mol', value: '58.44' },
    { key: 'V', label: 'Volume V', unit: 'L', value: '0.5' },
    { key: 'pH', label: 'pH', unit: '-', value: '3.0' },
  ]);

  // Spécialités fields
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
  const [rdmFields, setRdmFields] = useState<CalcField[]>([
    { key: 'L', label: 'Longueur L', unit: 'm', value: '8' },
    { key: 'a', label: 'Pos. charge a', unit: 'm', value: '2.1' },
    { key: 'P', label: 'Charge P', unit: 'N', value: '1200' },
    { key: 'b', label: 'Largeur b', unit: 'mm', value: '50' },
    { key: 'h', label: 'Hauteur h', unit: 'mm', value: '120' },
    { key: 'E', label: 'Young E', unit: 'GPa', value: '210' },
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
  const [canFields, setCanFields] = useState<CalcField[]>([
    { key: 'Umax', label: 'Pleine ech. U', unit: 'V', value: '5' },
    { key: 'bits', label: 'Bits n', unit: 'bits', value: '10' },
    { key: 'Umes', label: 'Tension mes.', unit: 'V', value: '3.2' },
    { key: 'fmax', label: 'Fréq. signal', unit: 'Hz', value: '1000' },
  ]);
  const [ipFields, setIpFields] = useState<CalcField[]>([
    { key: 'o1', label: 'Octet 1', unit: '', value: '192' },
    { key: 'o2', label: 'Octet 2', unit: '', value: '168' },
    { key: 'o3', label: 'Octet 3', unit: '', value: '1' },
    { key: 'o4', label: 'Octet 4', unit: '', value: '45' },
    { key: 'cidr', label: 'CIDR /n', unit: '', value: '24' },
  ]);
  const [binFields, setBinFields] = useState<CalcField[]>([
    { key: 'a', label: 'Val A (0-255)', unit: '', value: '192' },
    { key: 'b', label: 'Val B (0-255)', unit: '', value: '255' },
  ]);
  const [thermFields, setThermFields] = useState<CalcField[]>([
    { key: 'e', label: 'Épaisseur e', unit: 'cm', value: '20' },
    { key: 'lam', label: 'Conductivité λ', unit: 'W/mK', value: '0.035' },
    { key: 'S', label: 'Surface S', unit: 'm²', value: '12' },
    { key: 'dT', label: 'Écart ΔT', unit: 'K', value: '20' },
  ]);
  const [mccFields, setMccFields] = useState<CalcField[]>([
    { key: 'N', label: 'Vitesse N', unit: 'tr/min', value: '2400' },
    { key: 'C', label: 'Couple C', unit: 'N·m', value: '0.17' },
    { key: 'R', label: 'Résistance R', unit: 'Ω', value: '1.5' },
    { key: 'K', label: 'Constante K', unit: 'mN·m/A', value: '40.52' },
    { key: 'k', label: 'Réduction k', unit: '-', value: '0.316' },
    { key: 'D', label: 'Diam. roue', unit: 'mm', value: '85' },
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
  const [fcityFields, setFcityFields] = useState<CalcField[]>([
    { key: 'm', label: 'Masse m', unit: 'kg', value: '870' },
    { key: 'pente', label: 'Pente', unit: '%', value: '10' },
    { key: 'V', label: 'Vitesse V', unit: 'km/h', value: '10' },
    { key: 'R', label: 'Rayon roue', unit: 'm', value: '0.278' },
    { key: 'eta', label: 'Rendement ηT', unit: '-', value: '0.95' },
  ]);
  const [convFields, setConvFields] = useState<CalcField[]>([
    { key: 'kmh', label: 'Vitesse V', unit: 'km/h', value: '10' },
    { key: 'rpm', label: 'Régime N', unit: 'tr/m', value: '2400' },
    { key: 'gpa', label: 'Module E', unit: 'GPa', value: '210' },
    { key: 'pct', label: 'Pente', unit: '%', value: '10' },
  ]);
  const [tpEeFields, setTpEeFields] = useState<CalcField[]>([
    { key: 'tpMode', label: 'TP (0:PAC 1:Lux 2:Pmp 3:Vol 4:Eol)', unit: 'mode', value: '0' },
    { key: 'p1', label: 'Débit Qv', unit: 'm³/min', value: '17' },
    { key: 'p2', label: 'Écart ΔT', unit: '°C', value: '12' },
    { key: 'p3', label: 'Puiss. Pa', unit: 'W', value: '2500' },
    { key: 'p4', label: 'ΔH évap', unit: 'kJ/kg', value: '165' },
  ]);

  // Universal Equation + Unit Solver state
  const [eqIndex, setEqIndex] = useState(0);
  const [eqUnkIdx, setEqUnkIdx] = useState(0);
  const [eqFieldVals, setEqFieldVals] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const v of STI2D_EQUATIONS[0].vars) init[v.id] = String(v.defaultVal);
    return init;
  });
  const [eqUnitIdx, setEqUnitIdx] = useState<Record<string, number>>({});

  const activeSimEq = STI2D_EQUATIONS[eqIndex % STI2D_EQUATIONS.length];
  const unkVar = activeSimEq.vars[eqUnkIdx % activeSimEq.vars.length];
  const simEqDynamicFields: CalcField[] = activeSimEq.vars
    .filter((v) => v.id !== unkVar.id)
    .map((v) => {
      const opts = v.unitKind
        ? UNIT_OPTIONS_BY_KIND[v.unitKind]
        : [{ label: v.unit, factorToBase: 1 }];
      const u = opts[(eqUnitIdx[v.id] ?? 0) % opts.length];
      return {
        key: v.id,
        label: v.label,
        unit: u.label,
        value: eqFieldVals[v.id] ?? String(v.defaultVal),
      };
    });

  const loadEquationAt = useCallback((idx: number) => {
    const nextIdx = ((idx % STI2D_EQUATIONS.length) + STI2D_EQUATIONS.length) % STI2D_EQUATIONS.length;
    const eq = STI2D_EQUATIONS[nextIdx];
    setEqIndex(nextIdx);
    setEqUnkIdx(0);
    const vals: Record<string, string> = {};
    for (const v of eq.vars) vals[v.id] = String(v.defaultVal);
    setEqFieldVals(vals);
    setEqUnitIdx({});
    setTabIndex(0);
    setScrollIndex(0);
  }, []);

  const jumpToEquationById = useCallback(
    (eqId: string) => {
      const idx = STI2D_EQUATIONS.findIndex((e) => e.id === eqId);
      const targetIdx = idx >= 0 ? idx : 0;
      setHomeIdx(3);
      setCatIndex(6);
      setSubIndex(0);
      setModule('equations');
      setViewLevel('module');
      loadEquationAt(targetIdx);
      setEditingFieldIdx(null);
    },
    [loadEquationAt]
  );

  const cycleEqUnit = useCallback((varId: string) => {
    setEqUnitIdx((prev) => ({ ...prev, [varId]: (prev[varId] ?? 0) + 1 }));
  }, []);

  const getActiveFields = (): [CalcField[], React.Dispatch<React.SetStateAction<CalcField[]>>] | null => {
    if (module === 'degre2' && tabIndex === 2) return [quadFields, setQuadFields];
    if (module === 'complexes' && tabIndex === 2) return [cpxFields, setCpxFields];
    if (module === 'suites' && tabIndex === 1) return [suiFields, setSuiFields];
    if (module === 'meca_pc' && tabIndex === 1) return [mecaFields, setMecaFields];
    if (module === 'elec_rc' && tabIndex === 2) return [elecFields, setElecFields];
    if (module === 'son_chimie' && tabIndex === 2) return [pcFields, setPcFields];
    if (module === 'bame_pfs' && tabIndex === 2) return [bameFields, setBameFields];
    if (module === 'bame_pfs' && tabIndex === 3) return [pfsFields, setPfsFields];
    if (module === 'verin_potence' && tabIndex === 1) return [verinFields, setVerinFields];
    if (module === 'verin_potence' && tabIndex === 2) return [potFields, setPotFields];
    if (module === 'rdm' && tabIndex === 2) return [rdmFields, setRdmFields];
    if (module === 'frot_acv' && tabIndex === 2) return [frotFields, setFrotFields];
    if (module === 'ondes_fm' && tabIndex === 2) return [fmFields, setFmFields];
    if (module === 'can_shannon' && tabIndex === 2) return [canFields, setCanFields];
    if (module === 'ip_bin' && tabIndex === 1) return [ipFields, setIpFields];
    if (module === 'ip_bin' && tabIndex === 2) return [binFields, setBinFields];
    if (module === 'thermique' && tabIndex === 2) return [thermFields, setThermFields];
    if (module === 'mcc_batt' && tabIndex === 2) return [mccFields, setMccFields];
    if (module === 'mcc_batt' && tabIndex === 3) return [battFields, setBattFields];
    if (module === 'thermo_q' && tabIndex === 2) return [qFields, setQFields];
    if (module === 'fcity_sysml' && tabIndex === 2) return [fcityFields, setFcityFields];
    if (module === 'conversions' && tabIndex === 2) return [convFields, setConvFields];
    if (module === 'tp_energie' && tabIndex === 3) {
      const m = ((Math.round(parseFloat(tpEeFields[0]?.value ?? '0')) % 5) + 5) % 5;
      const meta: Array<[string, string][]> = [
        [['Débit Qv', 'm³/min'], ['Écart ΔT', '°C'], ['Puiss. Pa', 'W'], ['ΔH évap', 'kJ/kg']],
        [['Éclair. E', 'lux'], ['Surf a·b', 'm²'], ['Flux F', 'lm'], ['LOR η', '0-1']],
        [['Pres. P', 'bar'], ['Débit Q', 'L/h'], ['P_élec', 'W'], ['H_opt', 'mCE']],
        [['Course d', 'm'], ['Durée t', 's'], ['Rayon R', 'm'], ['Omega ω', 'rd/s']],
        [['Vent V', 'km/h'], ['Rayon r', 'm'], ['Vit. n', 'tr/m'], ['Sync ns', 'tr/m']],
      ];
      const relabeled: CalcField[] = tpEeFields.map((f, i) =>
        i === 0 ? f : { ...f, label: meta[m][i - 1][0], unit: meta[m][i - 1][1] }
      );
      return [relabeled, setTpEeFields];
    }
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

  const applyTpPreset = useCallback((nextMode: number) => {
    const m = ((Math.round(nextMode) % 5) + 5) % 5;
    const presets: string[][] = [
      ['0', '17', '12', '2500', '165'],
      ['1', '500', '40', '3600', '0.80'],
      ['2', '2.5', '3600', '650', '25'],
      ['3', '1.8', '45', '0.04', '1.0'],
      ['4', '36', '2.0', '1440', '1500'],
    ];
    const p = presets[m];
    setTpEeFields((prev) => prev.map((f, idx) => ({ ...f, value: p[idx] ?? f.value })));
  }, []);

  const commitEdit = useCallback(() => {
    if (editingFieldIdx === null) return;
    const pair = getActiveFields();
    if (!pair) return;
    const [fields, setFields] = pair;
    const parsed = parseFloat(editBuffer);
    const nextVal = Number.isFinite(parsed) ? editBuffer : fields[editingFieldIdx].value;
    if (module === 'tp_energie' && tabIndex === 3 && editingFieldIdx === 0 && Number.isFinite(parsed)) {
      applyTpPreset(parsed);
    } else {
      setFields((prev) => prev.map((f, idx) => (idx === editingFieldIdx ? { ...f, value: nextVal } : f)));
    }
    setEditingFieldIdx(null);
    setEditBuffer('');
  }, [editingFieldIdx, editBuffer, module, tabIndex, simEqDynamicFields, applyTpPreset]);

  const openHomeTile = (hIdx: number) => {
    setHomeIdx(hIdx);
    if (hIdx === 2) {
      setSpecIdx(0);
      setViewLevel('spec_menu');
    } else {
      const targetCat = hIdx === 0 ? 0 : hIdx === 1 ? 1 : 6;
      setCatIndex(targetCat);
      setSubIndex(0);
      setViewLevel('submenu');
    }
  };

  const openSpecTile = (sIdx: number) => {
    setHomeIdx(2);
    setSpecIdx(sIdx);
    setCatIndex(2 + sIdx);
    setSubIndex(0);
    setViewLevel('submenu');
  };

  const openSubModule = (cIdx: number, sIdx: number) => {
    const sub = MENU_TREE[cIdx].submodules[sIdx];
    setCatIndex(cIdx);
    if (cIdx >= 2 && cIdx <= 5) {
      setHomeIdx(2);
      setSpecIdx(cIdx - 2);
    } else {
      setHomeIdx(cIdx === 0 ? 0 : cIdx === 1 ? 1 : 3);
    }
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
        if (key === 'RIGHT') setHomeIdx((prev) => (prev + 1) % 4);
        else if (key === 'LEFT') setHomeIdx((prev) => (prev + 3) % 4);
        else if (key === 'DOWN' || key === 'UP') setHomeIdx((prev) => (prev + 2) % 4);
        else if (key === 'OK' || key === 'EXE') openHomeTile(homeIdx);
        else if (/^[1-4]$/.test(key)) openHomeTile(parseInt(key, 10) - 1);
        return;
      }

      if (viewLevel === 'spec_menu') {
        if (key === 'BACK') setViewLevel('home');
        else if (key === 'RIGHT') setSpecIdx((prev) => (prev + 1) % 4);
        else if (key === 'LEFT') setSpecIdx((prev) => (prev + 3) % 4);
        else if (key === 'DOWN' || key === 'UP') setSpecIdx((prev) => (prev + 2) % 4);
        else if (key === 'OK' || key === 'EXE') openSpecTile(specIdx);
        else if (/^[1-4]$/.test(key)) openSpecTile(parseInt(key, 10) - 1);
        return;
      }

      if (viewLevel === 'submenu') {
        const subs = MENU_TREE[catIndex].submodules;
        const cnt = subs.length;
        const cols = cnt === 4 ? 2 : cnt <= 3 ? cnt : 3;
        if (key === 'BACK') {
          setViewLevel(MENU_TREE[catIndex].isSpec ? 'spec_menu' : 'home');
        } else if (key === 'RIGHT') setSubIndex((prev) => (prev + 1) % cnt);
        else if (key === 'LEFT') setSubIndex((prev) => (prev + cnt - 1) % cnt);
        else if (key === 'DOWN' && cnt > cols) {
          setSubIndex((prev) => (prev + cols < cnt ? prev + cols : Math.min(prev % cols, cnt - 1)));
        } else if (key === 'UP' && cnt > cols) {
          setSubIndex((prev) => (prev >= cols ? prev - cols : prev + cols < cnt ? prev + cols : prev));
        } else if (key === 'OK' || key === 'EXE') openSubModule(catIndex, subIndex);
        else if (/^[1-5]$/.test(key)) {
          const idx = parseInt(key, 10) - 1;
          if (idx < cnt) openSubModule(catIndex, idx);
        }
        return;
      }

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
      if (key === 'DOWN') {
        setScrollIndex((prev) => prev + 1);
        return;
      }
      if (key === 'UP') {
        setScrollIndex((prev) => Math.max(0, prev - 1));
        return;
      }

      if (key === 'UNIT' && module === 'tp_energie' && tabIndex === 3) {
        const cur = Math.round(parseFloat(tpEeFields[0]?.value ?? '0')) || 0;
        applyTpPreset((cur + 1) % 5);
        return;
      }

      if (key === 'UNIT' && module === 'equations' && tabIndex === 0) {
        const knownVars = activeSimEq.vars.filter((v) => v.id !== unkVar.id);
        const sel = scrollIndex % (knownVars.length + 2);
        if (sel === knownVars.length + 1) {
          cycleEqUnit(unkVar.id);
        } else if (sel >= 1) {
          cycleEqUnit(knownVars[sel - 1].id);
        }
        return;
      }

      if (module === 'rdm' && tabIndex === 0 && (key === 'OK' || key === 'EXE')) {
        jumpToEquationById('rdm_traction');
        return;
      }

      if (module === 'equations' && tabIndex === 1 && (key === 'OK' || key === 'EXE')) {
        loadEquationAt(scrollIndex);
        return;
      }

      if (module === 'equations' && tabIndex === 0) {
        const knownVars = activeSimEq.vars.filter((v) => v.id !== unkVar.id);
        const sel = scrollIndex % (knownVars.length + 2);
        if (key === 'OK' || key === 'EXE') {
          if (sel === 0) setEqUnkIdx((prev) => (prev + 1) % activeSimEq.vars.length);
          else if (sel === knownVars.length + 1) cycleEqUnit(unkVar.id);
          else {
            setEditingFieldIdx(sel - 1);
            setEditBuffer(simEqDynamicFields[sel - 1].value);
          }
          return;
        }
        if (/^[0-9.]$/.test(key) && sel >= 1 && sel <= knownVars.length) {
          setEditingFieldIdx(sel - 1);
          setEditBuffer(key === '.' ? '0.' : key);
          return;
        }
      }

      const pair = getActiveFields();
      if (pair) {
        const [fields] = pair;
        const idx = scrollIndex % fields.length;
        if (key === 'OK' || key === 'EXE') {
          setEditingFieldIdx(idx);
          setEditBuffer(fields[idx].value);
        } else if (/^[0-9.]$/.test(key)) {
          setEditingFieldIdx(idx);
          setEditBuffer(key === '.' ? '0.' : key);
        }
      }
    },
    [
      viewLevel,
      catIndex,
      subIndex,
      module,
      tabIndex,
      scrollIndex,
      editingFieldIdx,
      editBuffer,
      commitEdit,
      activeSimEq,
      unkVar,
      simEqDynamicFields,
      cycleEqUnit,
      jumpToEquationById,
      loadEquationAt,
      tpEeFields,
      applyTpPreset,
    ]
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
      else if (e.key === '+' || e.key.toLowerCase() === 'u') { handleKey('UNIT'); }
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
    const sel = scrollIndex % fields.length;
    const start = Math.max(0, sel - (maxVisible - 1));
    const slice = fields.slice(start, start + maxVisible);
    return slice.map((field) => {
      const realIdx = fields.findIndex((f) => f.key === field.key);
      const selected = realIdx === sel;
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
          <span className="truncate">{selected ? '▸ ' : '  '}{field.label}</span>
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
        ? 'STI2D & SCIENCES · MENU'
        : viewLevel === 'submenu'
        ? `${activeCat.shortLabel.toUpperCase()} · COURS`
        : activeSub.label.toUpperCase();

    const tabs = viewLevel === 'module' ? getModuleTabs(module) : [];

    if (viewLevel === 'home') {
      return (
        <NumWorksLauncherGrid
          headerTitle="Applications"
          rightHint="STI2D & Sciences"
          items={HOME_TREE.map((h) => ({
            id: h.id,
            shortLabel: h.iconLabel,
            fullLabel: h.label,
          }))}
          selectedIdx={homeIdx}
          onSelectItem={(idx) => openHomeTile(idx)}
        />
      );
    }

    if (viewLevel === 'spec_menu') {
      return (
        <NumWorksLauncherGrid
          headerTitle="Spécialité STI2D"
          rightHint="BACK: Menu"
          items={SPEC_CATS.map((c) => ({
            id: c.id,
            shortLabel: c.iconLabel,
            fullLabel: c.label,
          }))}
          selectedIdx={specIdx}
          onSelectItem={(idx) => openSpecTile(idx)}
        />
      );
    }

    if (viewLevel === 'submenu') {
      return (
        <NumWorksLauncherGrid
          headerTitle={activeCat.iconLabel}
          rightHint={activeCat.isSpec ? 'BACK: Spé.' : 'BACK: Menu'}
          items={activeCat.submodules.map((s) => ({
            id: s.id,
            shortLabel: s.iconLabel,
            fullLabel: s.label,
          }))}
          selectedIdx={subIndex}
          onSelectItem={(idx) => openSubModule(catIndex, idx)}
        />
      );
    }

    return (
      <div className="w-[320px] h-[240px] bg-white text-slate-900 font-mono flex flex-col overflow-hidden select-none border border-slate-900/20">
        <div className="h-[19px] bg-[#FFB734] text-[#111827] px-2 flex items-center justify-between text-[10px] font-semibold tracking-tight shrink-0">
          <span className="truncate">{title}</span>
          <span className="text-[9px] tabular-nums">BACK ↩</span>
        </div>

        {tabs.length > 0 && (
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
          {viewLevel === 'module' &&
            (renderMathsPhysLcd({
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
            }) ??
              renderSpecsLcd({
                module,
                tabIndex,
                scrollIndex,
                renderEditableList,
                num,
                bameFields,
                pfsFields,
                verinFields,
                potFields,
                rdmFields,
                frotFields,
                fmFields,
                canFields,
                ipFields,
                binFields,
                thermFields,
                mccFields,
                battFields,
                qFields,
                fcityFields,
                convFields,
                tpEeFields,
                eqIndex,
                eqUnkIdx,
                eqFieldVals,
                eqUnitIdx,
                onSelectEqFromCatalog: loadEquationAt,
                onJumpToEquation: jumpToEquationById,
                onCycleEqUnk: () => setEqUnkIdx((prev) => (prev + 1) % activeSimEq.vars.length),
                onCycleEqUnit: cycleEqUnit,
                onEditEqField: (kIdx) => {
                  setScrollIndex(kIdx + 1);
                  setEditingFieldIdx(kIdx);
                  setEditBuffer(simEqDynamicFields[kIdx]?.value ?? '');
                },
              }))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 lg:gap-8">
      {/* Hardware Calculator Body */}
      <div className="w-full max-w-[366px] sm:max-w-[386px] bg-[#ECEEF1] rounded-[24px] sm:rounded-[28px] p-2.5 sm:p-5 border border-slate-300 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.22)] select-none">
        <div className="bg-[#181A1F] rounded-[14px] p-2 sm:p-3 pb-2.5 sm:pb-3.5 shadow-inner overflow-hidden">
          <div className="flex items-center justify-between px-1 pb-1.5 sm:pb-2 text-[10px] tracking-widest uppercase text-slate-400 font-display">
            <span>NumWorks</span>
            <span className="text-[#FFB734] tabular-nums">N0120 · STI2D + MATHS</span>
          </div>
          <div className="flex justify-center overflow-hidden">
            <div className="origin-top scale-[0.93] min-[380px]:scale-100 -mb-[16px] min-[380px]:mb-0">
              {renderLcdContent()}
            </div>
          </div>
        </div>

        <div className="mt-3 sm:mt-4 grid grid-cols-3 items-center gap-1.5 sm:gap-2 px-0.5 sm:px-1">
          <div className="grid grid-cols-3 gap-1 w-full max-w-[110px]">
            <div />
            <CalcBtn label="▲" onClick={() => handleKey('UP')} dark />
            <div />
            <CalcBtn label="◀" onClick={() => handleKey('LEFT')} dark />
            <div className="min-h-[36px] sm:min-h-[32px] rounded-md bg-slate-300/60" />
            <CalcBtn label="▶" onClick={() => handleKey('RIGHT')} dark />
            <div />
            <CalcBtn label="▼" onClick={() => handleKey('DOWN')} dark />
            <div />
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleKey('HOME')}
              className="w-14 h-9 sm:w-12 sm:h-8 rounded-full bg-[#FFB734] hover:bg-[#f5a618] active:scale-95 text-slate-950 font-semibold text-[10px] shadow-sm transition-transform cursor-pointer"
              title="Menu principal (Home)"
            >
              HOME
            </button>
            <span className="text-[9px] text-slate-500 font-medium">Accueil</span>
          </div>

          <div className="flex flex-col gap-1.5 sm:gap-2 items-end">
            <div className="flex gap-1.5 sm:gap-2">
              <CalcBtn label="OK" onClick={() => handleKey('OK')} accent />
              <CalcBtn label="Back" onClick={() => handleKey('BACK')} dark />
            </div>
            <div className="flex gap-1.5 sm:gap-2">
              <CalcBtn label="Unit+" onClick={() => handleKey('UNIT')} muted />
              <CalcBtn label="DEL" onClick={() => handleKey('DEL')} muted />
            </div>
          </div>
        </div>

        <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-300/80 grid grid-cols-4 gap-1.5 sm:gap-2 px-0.5 sm:px-1">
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
          <CalcBtn label="CLR" onClick={() => handleKey('CLEAR')} muted />
          <CalcBtn label="EXE" onClick={() => handleKey('EXE')} accent />
        </div>
      </div>

      {/* Side Interactive Icon Launcher (Phone & NumWorks Grid Style) */}
      <div className="w-full flex-1 max-w-md space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-slate-900">
            Simulateur NumWorks 320×240
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            Accueil logique : Maths · Physique · Spécialité (ITEC, SIN, AC, EE) · Solveur. Identique au fichier compilé <span className="font-mono">sti2d_ds.nwa</span>.
          </p>
        </div>

        <div
          className="rounded-2xl p-3.5 sm:p-4 space-y-4 border border-emerald-950/30 text-white"
          style={{
            backgroundColor: '#223632',
            backgroundImage:
              'repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 8px)',
          }}
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-bold text-[#F6CF4E] border-b-2 border-[#F6CF4E] pb-0.5">
              1. Menu Principal
            </span>
            <button
              type="button"
              onClick={() => handleKey('HOME')}
              className="text-[11px] font-medium text-slate-200 hover:text-[#F6CF4E] px-2 py-1 rounded bg-[#152320] cursor-pointer"
            >
              Accueil HOME
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {HOME_TREE.map((pole, idx) => {
              const active = homeIdx === idx && viewLevel !== 'home';
              return (
                <button
                  key={pole.id}
                  type="button"
                  onClick={() => openHomeTile(idx)}
                  className="group flex flex-col items-center p-1.5 rounded-xl cursor-pointer transition-colors hover:bg-white/5"
                >
                  <div
                    className={`w-12 h-12 rounded-[10px] flex items-center justify-center transition-transform ${
                      active
                        ? 'bg-[#152320] border-2 border-[#F6CF4E] scale-[1.03]'
                        : 'bg-[#192B27] border-2 border-slate-100/80 group-hover:border-[#F6CF4E]/80'
                    }`}
                  >
                    <LauncherGlyphSvg kind={pole.id} active={active} />
                  </div>
                  <span
                    className={`mt-1.5 text-[11px] font-semibold leading-tight text-center ${
                      active ? 'text-[#F6CF4E]' : 'text-slate-100'
                    }`}
                  >
                    {pole.iconLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 4 Spécialités STI2D (ITEC, SIN, AC, EE) */}
          <div className="pt-2 border-t border-white/10 space-y-2">
            <div className="text-xs font-semibold text-slate-200 flex items-center justify-between">
              <span>2. Spécialités STI2D</span>
              <span className="text-[11px] text-[#F6CF4E]">ITEC · SIN · AC · EE</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {SPEC_CATS.map((sp, idx) => {
                const active =
                  viewLevel !== 'home' &&
                  viewLevel !== 'spec_menu' &&
                  MENU_TREE[catIndex].id === sp.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => openSpecTile(idx)}
                    className={`flex flex-col items-center p-1.5 rounded-xl border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#152320] border-[#F6CF4E] text-[#F6CF4E]'
                        : 'bg-[#192B27] border-white/15 text-slate-100 hover:border-[#F6CF4E]/60'
                    }`}
                  >
                    <LauncherGlyphSvg kind={sp.id} active={active} />
                    <span className="mt-1 text-[11px] font-semibold">{sp.iconLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 space-y-2.5">
            <div className="text-xs font-semibold text-slate-200 flex items-center justify-between">
              <span>3. Modules · {MENU_TREE[catIndex].shortLabel}</span>
              <span className="text-[11px] text-[#F6CF4E] tabular-nums">
                {MENU_TREE[catIndex].submodules.length} outils
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MENU_TREE[catIndex].submodules.map((sub, sIdx) => {
                const active = viewLevel === 'module' && module === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => openSubModule(catIndex, sIdx)}
                    className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-colors min-h-[46px] cursor-pointer ${
                      active
                        ? 'bg-[#152320] border-[#F6CF4E] text-[#F6CF4E]'
                        : 'bg-[#192B27] border-white/15 text-slate-100 hover:border-[#F6CF4E]/60'
                    }`}
                  >
                    <div className="w-8 h-8 shrink-0 flex items-center justify-center rounded-lg bg-[#152320]">
                      <LauncherGlyphSvg kind={sub.id} active={active} />
                    </div>
                    <span className="text-[11px] font-medium leading-tight line-clamp-2">
                      {sub.iconLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs text-slate-600">
          <div className="font-semibold text-slate-900">Commandes rapides (Calculatrice &amp; Clavier PC)</div>
          <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 font-mono tabular-nums text-[11px]">
            <span>↑ ↓ / ← →</span><span className="font-sans">Naviguer / Onglets</span>
            <span>OK / EXE</span><span className="font-sans">Ouvrir / Éditer</span>
            <span>Unit+ / +</span><span className="font-sans">Changer d&apos;unité</span>
            <span>BACK / Échap</span><span className="font-sans">Retour</span>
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
      className={`min-h-[38px] sm:min-h-[34px] min-w-[30px] px-1.5 rounded-lg sm:rounded-md border text-[11px] font-mono shadow-xs active:translate-y-px transition-all cursor-pointer whitespace-nowrap ${cls}`}
    >
      {label}
    </button>
  );
};
