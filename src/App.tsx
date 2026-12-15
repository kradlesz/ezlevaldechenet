import { useState } from 'react';
import { Atom, Calculator, Cpu, FunctionSquare, Home, Wrench } from 'lucide-react';
import { NumWorksSimulator } from './components/NumWorksSimulator';
import {
  CourseFichesPanel,
  type CourseSubView,
  type CurriculumCatId,
} from './components/CourseFichesPanel';
import {
  InteractiveSolversPanel,
  type SolverTab,
} from './components/InteractiveSolversPanel';
import { ExportNwaPanel } from './components/ExportNwaPanel';
import { MathsModulePanel } from './components/MathsModulePanel';
import { PhysiqueChimiePanel } from './components/PhysiqueChimiePanel';
import { QuickOverviewHub } from './components/QuickOverviewHub';
import type { MathsChapter, PhysiqueChapter } from './data/mathsPhysiqueData';
import { downloadPrebuiltNwa } from './utils/numworksGenerators';

type ActiveSection =
  | 'accueil'
  | 'maths'
  | 'specialites'
  | 'physique'
  | 'solvers'
  | 'numworks';

export default function App() {
  const [section, setSection] = useState<ActiveSection>('accueil');
  const [downloadingNwa, setDownloadingNwa] = useState(false);

  // Deep-link states across sections
  const [mathsChapter, setMathsChapter] = useState<MathsChapter['id']>('degre2');
  const [physiqueChapter, setPhysiqueChapter] =
    useState<PhysiqueChapter['id']>('meca_energie');
  const [specCatId, setSpecCatId] = useState<CurriculumCatId>('itec');
  const [specView, setSpecView] = useState<CourseSubView>('specialites');
  const [solverTab, setSolverTab] = useState<SolverTab>('equations');
  const [solverEqId, setSolverEqId] = useState<string | undefined>(undefined);
  const [numworksTab, setNumworksTab] = useState<'sim' | 'export'>('sim');

  const handleHeaderDownloadNwa = async () => {
    setDownloadingNwa(true);
    try {
      await downloadPrebuiltNwa();
    } catch {
      setNumworksTab('export');
      setSection('numworks');
    } finally {
      setDownloadingNwa(false);
    }
  };

  const openMaths = (chapId?: MathsChapter['id']) => {
    if (chapId) setMathsChapter(chapId);
    setSection('maths');
  };

  const openSpecialites = (catId?: CurriculumCatId, view?: CourseSubView) => {
    if (catId) setSpecCatId(catId);
    if (view) setSpecView(view);
    setSection('specialites');
  };

  const openPhysique = (chapId?: PhysiqueChapter['id']) => {
    if (chapId) setPhysiqueChapter(chapId);
    setSection('physique');
  };

  const openSolverTab = (tab: SolverTab, eqId?: string) => {
    setSolverTab(tab);
    setSolverEqId(eqId);
    setSection('solvers');
  };

  const openEquationSolver = (eqId: string) => {
    setSolverTab('equations');
    setSolverEqId(eqId);
    setSection('solvers');
  };

  const openNumWorks = (subTab: 'sim' | 'export' = 'sim') => {
    setNumworksTab(subTab);
    setSection('numworks');
  };

  const navItems: { id: ActiveSection; label: string }[] = [
    { id: 'maths', label: 'Mathématiques' },
    { id: 'specialites', label: 'Spécialités' },
    { id: 'physique', label: 'Physique-Chimie' },
    { id: 'solvers', label: 'Solveurs' },
    { id: 'numworks', label: 'NumWorks' },
  ];

  return (
    <div className="min-h-screen flex flex-col drafting-grid text-slate-900">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setSection('accueil')}
            className="text-base sm:text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
          >
            <span className="inline-block w-2.5 h-5 rounded-xs bg-[#FFB734]" aria-hidden="true" />
            <span>NumWorks STI2D</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                  section === item.id
                    ? 'text-slate-900 border-[#FFB734]'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleHeaderDownloadNwa}
              disabled={downloadingNwa}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {downloadingNwa ? 'Téléchargement...' : 'Télécharger .nwa'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:py-7 space-y-6">
        {/* Compact Breadcrumb when inside a sub-pillar */}
        {section !== 'accueil' && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSection('accueil')}
                className="hover:text-slate-900 font-medium cursor-pointer"
              >
                Accueil 3 Pôles
              </button>
              <span aria-hidden="true">/</span>
              <span className="text-slate-900 font-semibold">
                {navItems.find((n) => n.id === section)?.label}
              </span>
            </div>

            {section !== 'solvers' && (
              <button
                type="button"
                onClick={() => openSolverTab('equations')}
                className="text-amber-800 hover:text-amber-950 font-medium cursor-pointer"
              >
                Ouvrir Solveur Équations &amp; Unités →
              </button>
            )}
          </div>
        )}

        {section === 'accueil' && (
          <QuickOverviewHub
            onOpenMaths={openMaths}
            onOpenSpecialites={openSpecialites}
            onOpenPhysique={openPhysique}
            onOpenSolverTab={openSolverTab}
            onOpenNumWorks={openNumWorks}
            onDownloadNwa={handleHeaderDownloadNwa}
          />
        )}

        {section === 'maths' && (
          <MathsModulePanel
            initialChapterId={mathsChapter}
            onOpenEquation={openEquationSolver}
          />
        )}

        {section === 'specialites' && (
          <CourseFichesPanel
            initialView={specView}
            initialCatId={specCatId}
            onOpenEquation={openEquationSolver}
            onOpenSolverTab={openSolverTab}
          />
        )}

        {section === 'physique' && (
          <PhysiqueChimiePanel
            initialChapterId={physiqueChapter}
            onOpenEquation={openEquationSolver}
          />
        )}

        {section === 'solvers' && (
          <InteractiveSolversPanel
            initialTab={solverTab}
            initialEqId={solverEqId}
          />
        )}

        {section === 'numworks' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono uppercase tracking-wide text-amber-800">
                  Calculatrice NumWorks · Écran 320×240
                </div>
                <h2 className="text-lg font-display font-bold text-slate-900 mt-0.5">
                  Simulateur interactif &amp; Téléchargement (.nwa / .py)
                </h2>
              </div>

              <div className="flex gap-1.5 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setNumworksTab('sim')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                    numworksTab === 'sim'
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Simulateur 320×240
                </button>
                <button
                  type="button"
                  onClick={() => setNumworksTab('export')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                    numworksTab === 'export'
                      ? 'bg-white text-slate-900 font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Export .nwa / .py / Sources C
                </button>
              </div>
            </div>

            {numworksTab === 'sim' ? <NumWorksSimulator /> : <ExportNwaPanel />}
          </div>
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>NumWorks STI2D · Mathématiques · Spécialités · Physique-Chimie</span>
          <div className="flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => setSection('accueil')} className="hover:text-slate-900 cursor-pointer">
              Accueil
            </button>
            <button type="button" onClick={() => setSection('maths')} className="hover:text-slate-900 cursor-pointer">
              Mathématiques
            </button>
            <button type="button" onClick={() => setSection('specialites')} className="hover:text-slate-900 cursor-pointer">
              Spécialités
            </button>
            <button type="button" onClick={() => setSection('physique')} className="hover:text-slate-900 cursor-pointer">
              Physique-Chimie
            </button>
            <button type="button" onClick={() => openNumWorks('export')} className="hover:text-slate-900 cursor-pointer">
              Export .nwa / .py
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar (thumb-zone) */}
      <nav
        aria-label="Navigation mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-6 items-center"
      >
        {[
          { id: 'accueil' as ActiveSection, label: 'Apps', icon: Home },
          { id: 'maths' as ActiveSection, label: 'Maths', icon: FunctionSquare },
          { id: 'specialites' as ActiveSection, label: 'Spé.', icon: Wrench },
          { id: 'physique' as ActiveSection, label: 'Phys.', icon: Atom },
          { id: 'solvers' as ActiveSection, label: 'Solveur', icon: Calculator },
          { id: 'numworks' as ActiveSection, label: 'Calcul.', icon: Cpu },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active ? 'text-amber-700 font-semibold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className="text-[10px] leading-none">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
