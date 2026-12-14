import { useState } from 'react';
import { NumWorksSimulator } from './components/NumWorksSimulator';
import { CourseFichesPanel } from './components/CourseFichesPanel';
import { InteractiveSolversPanel } from './components/InteractiveSolversPanel';
import { ExportNwaPanel } from './components/ExportNwaPanel';
import { downloadPrebuiltNwa } from './utils/numworksGenerators';

type ActiveSection = 'simulator' | 'fiches' | 'solvers' | 'export';

export default function App() {
  const [section, setSection] = useState<ActiveSection>('simulator');
  const [downloadingNwa, setDownloadingNwa] = useState(false);

  const handleHeaderDownloadNwa = async () => {
    setDownloadingNwa(true);
    try {
      await downloadPrebuiltNwa();
    } catch {
      setSection('export');
    } finally {
      setDownloadingNwa(false);
    }
  };

  const navItems: { id: ActiveSection; label: string }[] = [
    { id: 'simulator', label: 'Simulateur' },
    { id: 'fiches', label: 'Fiches & Programme' },
    { id: 'solvers', label: 'Solveurs Inconnues' },
    { id: 'export', label: 'Export .nwa' },
  ];

  return (
    <div className="min-h-screen flex flex-col drafting-grid text-slate-900">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setSection('simulator')}
            className="text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            NumWorks STI2D
          </button>

          <nav className="flex items-center gap-5 sm:gap-7 overflow-x-auto">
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

          <div className="hidden sm:flex items-center shrink-0">
            <button
              type="button"
              onClick={handleHeaderDownloadNwa}
              disabled={downloadingNwa}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {downloadingNwa ? 'Téléchargement...' : 'Télécharger .nwa'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs text-slate-500">
            <span>1ère &amp; Tle STI2D · ITEC · SIN · AC · EE</span>
            <span aria-hidden="true"> · </span>
            <span>Fiches 6, 10, 12, 15, 17, 25, 31 &amp; TD F-City</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight [text-wrap:balance]">
            Compagnon de DS &amp; Application Externe NumWorks (.nwa)
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Naviguez dans le menu complet 1ère/Terminale STI2D (ITEC, Informatique, Architecture, Énergie, Tronc Commun), calculez toutes les inconnues BAME et exportez l&apos;application native .nwa ou Python sur votre calculatrice.
          </p>
        </div>

        {section === 'simulator' && <NumWorksSimulator />}
        {section === 'fiches' && <CourseFichesPanel />}
        {section === 'solvers' && <InteractiveSolversPanel />}
        {section === 'export' && <ExportNwaPanel />}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>NumWorks STI2D · Programme 1ère &amp; Tle + TD F-City</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSection('simulator')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Simulateur
            </button>
            <button
              type="button"
              onClick={() => setSection('fiches')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Fiches &amp; Programme
            </button>
            <button
              type="button"
              onClick={() => setSection('export')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Export .nwa / .py
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
