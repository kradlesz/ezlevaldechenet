import React, { useMemo, useState } from 'react';
import { ArrowRight, Cpu, Download, Search } from 'lucide-react';
import {
  MATHS_CHAPTERS,
  PHYSIQUE_CHAPTERS,
  type MathsChapter,
  type PhysiqueChapter,
} from '../data/mathsPhysiqueData';
import { STI2D_CURRICULUM_TREE } from '../data/fichesData';
import { STI2D_EQUATIONS } from '../utils/solvers';
import type { CourseSubView, CurriculumCatId } from './CourseFichesPanel';
import type { SolverTab } from './InteractiveSolversPanel';
import { LauncherGlyphSvg } from './numworksSimLauncher';
import type { CategoryId, HomePoleId, SubModuleId } from './numworksSimTypes';

interface QuickOverviewHubProps {
  onOpenMaths: (chapId?: MathsChapter['id']) => void;
  onOpenSpecialites: (catId?: CurriculumCatId, view?: CourseSubView) => void;
  onOpenPhysique: (chapId?: PhysiqueChapter['id']) => void;
  onOpenSolverTab: (tab: SolverTab, eqId?: string) => void;
  onOpenNumWorks: (subTab?: 'sim' | 'export') => void;
  onDownloadNwa: () => void;
}

interface SearchHit {
  id: string;
  pillar: 'Mathématiques' | 'Spécialités' | 'Physique-Chimie' | 'Solveur';
  title: string;
  subtitle: string;
  onSelect: () => void;
}

interface AppLauncherTile {
  id: string;
  glyph: HomePoleId | CategoryId | SubModuleId;
  title: string;
  subtitle: string;
  highlight?: boolean;
  onClick: () => void;
}

export const QuickOverviewHub: React.FC<QuickOverviewHubProps> = ({
  onOpenMaths,
  onOpenSpecialites,
  onOpenPhysique,
  onOpenSolverTab,
  onOpenNumWorks,
  onDownloadNwa,
}) => {
  const [query, setQuery] = useState('');
  const [launcherFolder, setLauncherFolder] = useState<'root' | 'specialites'>('root');

  const searchResults = useMemo<SearchHit[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const hits: SearchHit[] = [];

    for (const m of MATHS_CHAPTERS) {
      if (
        m.title.toLowerCase().includes(q) ||
        m.shortTitle.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.formulas.some((f) => f.label.toLowerCase().includes(q) || f.expr.toLowerCase().includes(q))
      ) {
        hits.push({
          id: `math-${m.id}`,
          pillar: 'Mathématiques',
          title: m.shortTitle,
          subtitle: m.title,
          onSelect: () => onOpenMaths(m.id),
        });
      }
    }

    for (const p of PHYSIQUE_CHAPTERS) {
      if (
        p.title.toLowerCase().includes(q) ||
        p.shortTitle.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.formulas.some((f) => f.label.toLowerCase().includes(q) || f.expr.toLowerCase().includes(q))
      ) {
        hits.push({
          id: `phys-${p.id}`,
          pillar: 'Physique-Chimie',
          title: p.shortTitle,
          subtitle: p.title,
          onSelect: () => onOpenPhysique(p.id),
        });
      }
    }

    for (const cat of STI2D_CURRICULUM_TREE) {
      for (const sub of cat.submodules) {
        if (
          sub.title.toLowerCase().includes(q) ||
          sub.summary.toLowerCase().includes(q) ||
          cat.name.toLowerCase().includes(q)
        ) {
          hits.push({
            id: `spe-${sub.id}`,
            pillar: 'Spécialités',
            title: sub.title,
            subtitle: cat.name,
            onSelect: () => onOpenSpecialites(cat.id, 'specialites'),
          });
        }
      }
    }

    for (const eq of STI2D_EQUATIONS) {
      if (
        eq.name.toLowerCase().includes(q) ||
        eq.formulaDisplay.toLowerCase().includes(q) ||
        eq.domain.toLowerCase().includes(q)
      ) {
        hits.push({
          id: `eq-${eq.id}`,
          pillar: 'Solveur',
          title: `${eq.name} (${eq.formulaDisplay})`,
          subtitle: `Isoler toute inconnue · ${eq.domain}`,
          onSelect: () => onOpenSolverTab('equations', eq.id),
        });
      }
    }

    return hits.slice(0, 8);
  }, [query, onOpenMaths, onOpenPhysique, onOpenSpecialites, onOpenSolverTab]);

  const primaryApps: AppLauncherTile[] = [
    {
      id: 'app-maths',
      glyph: 'maths',
      title: 'Mathématiques',
      subtitle: 'NumSolve · 2nd degré · Complexes',
      onClick: () => onOpenMaths('degre2'),
    },
    {
      id: 'app-phys',
      glyph: 'physique',
      title: 'Physique-Chimie',
      subtitle: 'Méca · Élec RC · Ondes · pH',
      onClick: () => onOpenPhysique('meca_energie'),
    },
    {
      id: 'app-spe',
      glyph: 'specialite',
      title: 'Spécialité',
      subtitle: 'ITEC · SIN · AC · EE',
      highlight: launcherFolder === 'specialites',
      onClick: () => setLauncherFolder('specialites'),
    },
    {
      id: 'app-solveur',
      glyph: 'equations',
      title: 'Solveur & Unités',
      subtitle: '25 formules · Inconnues libres',
      highlight: true,
      onClick: () => onOpenSolverTab('equations'),
    },
  ];

  const specialtyApps: AppLauncherTile[] = [
    {
      id: 'spe-itec',
      glyph: 'itec',
      title: 'ITEC',
      subtitle: 'BAME · Potence · Liaisons · RDM',
      onClick: () => onOpenSpecialites('itec', 'specialites'),
    },
    {
      id: 'spe-sin',
      glyph: 'sin',
      title: 'SIN',
      subtitle: 'Ondes FM · CAN · IPv4 (ET)',
      onClick: () => onOpenSpecialites('informatique', 'specialites'),
    },
    {
      id: 'spe-ac',
      glyph: 'ac',
      title: 'AC',
      subtitle: 'Paroi Rth · Poutres · RE2020',
      onClick: () => onOpenSpecialites('architecture', 'specialites'),
    },
    {
      id: 'spe-ee',
      glyph: 'ee',
      title: 'EE · Énergie',
      subtitle: 'MCC · Batteries · Thermo Q',
      onClick: () => onOpenSpecialites('energie', 'specialites'),
    },
    {
      id: 'spe-tp-ee',
      glyph: 'tp_energie',
      title: 'TP Énergie 08–14',
      subtitle: 'PAC · DIALux · Éolien · PID',
      onClick: () => onOpenSpecialites('energie_tp', 'specialites'),
    },
  ];

  const shortcutApps: AppLauncherTile[] = [
    {
      id: 'sc-degre2',
      glyph: 'degre2',
      title: '2nd Degré Δ',
      subtitle: 'Étapes + Parabole',
      onClick: () => onOpenMaths('degre2'),
    },
    {
      id: 'sc-bame',
      glyph: 'verin_potence',
      title: 'BAME & Potence',
      subtitle: 'Poutre · Vérin F=p·S',
      onClick: () => onOpenSolverTab('bame_inconnues'),
    },
    {
      id: 'sc-liaisons',
      glyph: 'liaisons',
      title: '11 Liaisons F6',
      subtitle: 'Schémas & Torseurs',
      onClick: () => onOpenSpecialites('itec', 'liaisons'),
    },
    {
      id: 'sc-rdm',
      glyph: 'rdm',
      title: 'RDM Traction',
      subtitle: 'σ = N/S · Flexion',
      onClick: () => onOpenSolverTab('equations', 'rdm_traction'),
    },
    {
      id: 'sc-ip',
      glyph: 'ip_bin',
      title: 'IPv4 (ET) / Bin',
      subtitle: '32 bits · ET/OU/XOR',
      onClick: () => onOpenSolverTab('sin_can_ip'),
    },
    {
      id: 'sc-can',
      glyph: 'can_shannon',
      title: 'Ondes FM / CAN',
      subtitle: 'Spectres & Shannon',
      onClick: () => onOpenSpecialites('informatique', 'specialites'),
    },
  ];

  const activeTiles = launcherFolder === 'root' ? primaryApps : specialtyApps;

  return (
    <div className="space-y-6">
      {/* Compact Header + Search */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-mono text-amber-800">
            NumWorks &amp; Mobile · Programme 1ère &amp; Terminale STI2D
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 tracking-tight [text-wrap:balance]">
            Applications NumWorks &amp; Révisions DS
          </h1>
        </div>

        <div className="w-full lg:w-96 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Accès direct : potence, RDM, IPv4, 2nd degré..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-slate-900"
          />
          {searchResults.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 max-h-64 overflow-y-auto shadow-lg">
              {searchResults.map((hit) => (
                <button
                  key={hit.id}
                  type="button"
                  onClick={hit.onSelect}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer min-h-[44px]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">{hit.title}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {hit.pillar} · {hit.subtitle}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Phone/NumWorks App-Grid Launcher */}
      <section
        className="rounded-3xl p-5 sm:p-7 text-white border border-slate-800"
        style={{
          backgroundColor: '#223632',
          backgroundImage:
            'repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 3px, transparent 3px, transparent 12px)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2.5">
              {launcherFolder === 'specialites' && (
                <button
                  type="button"
                  onClick={() => setLauncherFolder('root')}
                  className="px-2.5 py-1 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white rounded-lg cursor-pointer min-h-[36px]"
                >
                  ← Retour
                </button>
              )}
              <h2 className="text-base sm:text-lg font-display font-bold text-[#F6CF4E] border-b-2 border-[#F6CF4E] inline-block pb-0.5">
                {launcherFolder === 'root' ? 'Applications' : 'Spécialités STI2D'}
              </h2>
            </div>
            <p className="text-xs text-slate-200/80 mt-1">
              {launcherFolder === 'root'
                ? 'Maths, Physique, Spécialités STI2D (ITEC, SIN, AC, EE) et Solveur.'
                : 'Choisissez votre spécialité STI2D pour ouvrir ses fiches et calculateurs.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenNumWorks('sim')}
            className="px-4 py-2 text-xs font-semibold bg-[#F6CF4E] hover:bg-amber-300 text-slate-950 rounded-xl transition-colors cursor-pointer min-h-[44px]"
          >
            Ouvrir l&apos;écran NumWorks →
          </button>
        </div>

        {/* 4 Core Poles (2x2 on phone, 4 cols on desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {activeTiles.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={app.onClick}
              className="group flex flex-col items-center text-center p-2.5 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F6CF4E] min-h-[44px]"
            >
              <div className="relative">
                {app.highlight && (
                  <svg
                    viewBox="0 0 16 16"
                    className="w-4 h-4 absolute -top-2 -right-2 pointer-events-none"
                    aria-hidden="true"
                  >
                    <line x1="2" y1="8" x2="6" y2="2" stroke="#F6CF4E" strokeWidth="2" strokeLinecap="round" />
                    <line x1="6" y1="10" x2="13" y2="5" stroke="#F6CF4E" strokeWidth="2" strokeLinecap="round" />
                    <line x1="7" y1="14" x2="14" y2="14" stroke="#F6CF4E" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                )}
                <div
                  className={`w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 group-active:scale-95 ${
                    app.highlight
                      ? 'bg-[#192B27] border-2 border-[#F6CF4E]'
                      : 'bg-[#1A2B28] border-2 border-slate-100/85 group-hover:border-[#F6CF4E]'
                  }`}
                >
                  <div className="scale-125">
                    <LauncherGlyphSvg kind={app.glyph} active={app.highlight} />
                  </div>
                </div>
              </div>
              <span
                className={`mt-2 text-xs sm:text-sm font-semibold leading-tight ${
                  app.highlight ? 'text-[#F6CF4E]' : 'text-white group-hover:text-[#F6CF4E]'
                }`}
              >
                {app.title}
              </span>
              <span className="mt-0.5 text-[11px] text-slate-300/80 leading-tight line-clamp-2">
                {app.subtitle}
              </span>
            </button>
          ))}
        </div>

        {/* Hairline divider + Fast DS Shortcuts */}
        <div className="mt-6 pt-5 border-t border-white/10">
          <div className="text-xs font-medium text-slate-300 mb-3">
            Raccourcis directs de calcul &amp; schémas
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-4">
            {shortcutApps.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={app.onClick}
                className="group flex flex-col items-center text-center p-2 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer min-h-[44px]"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#1A2B28] border border-white/40 group-hover:border-[#F6CF4E] flex items-center justify-center transition-transform group-hover:scale-105 group-active:scale-95">
                  <LauncherGlyphSvg kind={app.glyph} />
                </div>
                <span className="mt-1.5 text-xs font-medium text-slate-100 group-hover:text-[#F6CF4E] leading-tight">
                  {app.title}
                </span>
                <span className="mt-0.5 text-[10.5px] text-slate-300/75 leading-tight hidden sm:block">
                  {app.subtitle}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2 Clean Action Cards: Simulator & Native .nwa Export */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900">
              <Cpu className="w-4 h-4 text-slate-800 shrink-0" />
              <span>Simulateur NumWorks 320×240</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Testez le menu Maths, Physique, Spécialités (ITEC, SIN, AC, EE) et le solveur à unités.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenNumWorks('sim')}
            className="shrink-0 px-4 py-2.5 text-xs font-semibold bg-amber-100 hover:bg-amber-200 text-slate-900 border border-amber-300 rounded-xl cursor-pointer whitespace-nowrap min-h-[44px]"
          >
            Lancer →
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-slate-900">
              <Download className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Installer sur NumWorks (.nwa · 131 Ko)</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Binaire ARM natif pour my.numworks.com/apps avec script Python (.py) et sources C99.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onDownloadNwa}
              className="px-4 py-2.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-xl cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              Télécharger .nwa
            </button>
            <button
              type="button"
              onClick={() => onOpenNumWorks('export')}
              className="px-3 py-2.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              Code
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
