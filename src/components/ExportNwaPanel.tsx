import React, { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  FileArchive,
  FileCode2,
  Terminal,
  Usb,
} from 'lucide-react';
import {
  buildZipBlob,
  downloadPrebuiltNwa,
  generateCMainSource,
  generateGithubWorkflow,
  generateMakefile,
  generatePythonScript,
  generateReadme,
  triggerBlobDownload,
} from '../utils/numworksGenerators';

type PreviewFile = 'main.c' | 'sti2d_ds.py' | 'Makefile' | 'README.md';

const PREBUILT_NWA_BYTES = 134268;

async function createNumWorksIconPng(): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = 55;
  canvas.height = 56;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new Uint8Array();
  }
  ctx.fillStyle = '#FFB734';
  ctx.fillRect(0, 0, 55, 56);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(8, 8, 39, 11);
  ctx.fillStyle = '#0F766E';
  ctx.fillRect(8, 25, 39, 6);
  ctx.fillStyle = '#6D28D9';
  ctx.fillRect(11, 31, 6, 15);
  ctx.fillRect(38, 31, 6, 15);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) return new Uint8Array();
  return new Uint8Array(await blob.arrayBuffer());
}

export const ExportNwaPanel: React.FC = () => {
  const [previewTab, setPreviewTab] = useState<PreviewFile>('main.c');
  const [downloadingNwa, setDownloadingNwa] = useState(false);
  const [buildingZip, setBuildingZip] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const cSource = useMemo(() => generateCMainSource(), []);
  const pySource = useMemo(() => generatePythonScript(), []);
  const makefileSource = useMemo(() => generateMakefile(), []);
  const readmeSource = useMemo(() => generateReadme(), []);

  const currentCode = useMemo(() => {
    if (previewTab === 'main.c') return cSource;
    if (previewTab === 'sti2d_ds.py') return pySource;
    if (previewTab === 'Makefile') return makefileSource;
    return readmeSource;
  }, [previewTab, cSource, pySource, makefileSource, readmeSource]);

  const handleDownloadNwa = async () => {
    setDownloadingNwa(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const sizeBytes = await downloadPrebuiltNwa();
      setStatusMessage(
        `Fichier sti2d_ds.nwa téléchargé (${Math.round(sizeBytes / 1024)} Ko, binaire ARM EADK vérifié).`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? `Échec du téléchargement .nwa : ${err.message}`
          : 'Échec du téléchargement du fichier .nwa.'
      );
    } finally {
      setDownloadingNwa(false);
    }
  };

  const handleDownloadPython = () => {
    setErrorMessage(null);
    const blob = new Blob([pySource], { type: 'text/x-python;charset=utf-8' });
    triggerBlobDownload(blob, 'sti2d_ds.py');
    setStatusMessage('Script Python NumWorks sti2d_ds.py téléchargé.');
  };

  const handleDownloadZip = async () => {
    setBuildingZip(true);
    setErrorMessage(null);
    try {
      const iconBytes = await createNumWorksIconPng();
      const entries = [
        { path: 'src/main.c', data: cSource },
        ...(iconBytes.length > 0 ? [{ path: 'src/icon.png', data: iconBytes }] : []),
        { path: 'Makefile', data: makefileSource },
        { path: '.github/workflows/build.yml', data: generateGithubWorkflow() },
        { path: 'README.md', data: readmeSource },
        { path: 'sti2d_ds.py', data: pySource },
      ];
      const zipBlob = buildZipBlob(entries);
      triggerBlobDownload(zipBlob, 'sti2d_ds_numworks_kit.zip');
      setStatusMessage('Archive source C + Makefile + Python téléchargée.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? `Erreur ZIP : ${err.message}` : 'Impossible de générer le ZIP.'
      );
    } finally {
      setBuildingZip(false);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorMessage('Copie dans le presse-papiers refusée par le navigateur.');
    }
  };

  const sizeKb = Math.round(PREBUILT_NWA_BYTES / 1024);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-mono uppercase tracking-wide text-amber-700">
                Application native C99 · EADK NumWorks
              </div>
              <h2 className="text-xl font-semibold text-slate-900">
                sti2d_ds.nwa — Pack Complet NumWorks (Maths NumSolve · Physique · STI2D)
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Binaire ELF ARM Cortex-M7 compilé sans allocation dynamique ({sizeKb} Ko) : accueil structuré en 4 pôles (Maths NumSolve, Physique-Chimie, Spécialités ITEC / SIN / AC / EE, Solveur Universel), 23 sous-modules avec graphes, schémas vectoriels et changement d&apos;unités en direct.
              </p>
            </div>
            <div className="shrink-0 text-right font-mono text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <div className="text-slate-500">Taille binaire</div>
              <div className="text-sm font-semibold text-slate-900">{sizeKb} Ko</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={handleDownloadNwa}
              disabled={downloadingNwa}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{downloadingNwa ? 'Téléchargement...' : 'Télécharger .nwa'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPython}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-slate-900 text-sm font-medium transition-colors cursor-pointer"
            >
              <FileCode2 className="w-4 h-4 shrink-0 text-amber-700" />
              <span>Script Python (.py)</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={buildingZip}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              <FileArchive className="w-4 h-4 shrink-0 text-slate-600" />
              <span>{buildingZip ? 'Création ZIP...' : 'Sources C + Makefile'}</span>
            </button>
          </div>

          {statusMessage && (
            <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              {statusMessage}
            </div>
          )}
          {errorMessage && (
            <div className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs text-slate-600">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
              <div className="font-semibold text-slate-800">Maths NumSolve &amp; Physique-Chimie</div>
              <div>
                2nd degré pas-à-pas + parabole &amp; tangente, Complexes + Argand, Dérivées/Primitives/Exp-Ln, Suites, Méca/Débit, RC uC(t) + U=RI, Son dB, Optique &amp; Chimie pH.
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
              <div className="font-semibold text-slate-800">Spécialités (ITEC · SIN · AC · EE) &amp; Solveur</div>
              <div>
                BAME + tableau, Potence + Vérin, 11 liaisons F6, RDM, IPv4 (ET) binaire 32 bits, Ondes FM, CAN, Paroi Rth, MCC/Batteries, Thermo Q et Solveur 16+ formules à unités (+/Toolbox/Var).
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Usb className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Installation sur NumWorks</span>
          </div>
          <ol className="space-y-3 text-xs text-slate-600 leading-relaxed list-decimal list-inside">
            <li>
              Téléchargez <span className="font-mono text-slate-800">sti2d_ds.nwa</span> ci-contre.
            </li>
            <li>
              Branchez la NumWorks en USB-C puis ouvrez{' '}
              <span className="font-mono text-slate-800">my.numworks.com/apps</span> dans Chrome ou Edge.
            </li>
            <li>
              Cliquez sur <strong className="text-slate-800">Ajouter une application</strong> et sélectionnez{' '}
              <span className="font-mono text-slate-800">sti2d_ds.nwa</span>.
            </li>
            <li>
              Alternative sans flash : envoyez <span className="font-mono text-slate-800">sti2d_ds.py</span> dans l&apos;éditeur Python de la calculatrice.
            </li>
          </ol>

          <div className="bg-slate-900 text-slate-100 rounded-lg p-3 font-mono text-[11px] space-y-1">
            <div className="flex items-center gap-1.5 text-amber-300">
              <Terminal className="w-3.5 h-3.5" />
              <span>Ligne de commande (optionnel)</span>
            </div>
            <div className="overflow-x-auto whitespace-nowrap text-slate-300">
              npx nwlink install-nwa sti2d_ds.nwa
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div className="flex items-center gap-2 overflow-x-auto">
            <Code2 className="w-4 h-4 text-slate-500 shrink-0" />
            {(['main.c', 'sti2d_ds.py', 'Makefile', 'README.md'] as PreviewFile[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setPreviewTab(tab)}
                className={`px-3 py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  previewTab === tab
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-md transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copié</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copier</span>
              </>
            )}
          </button>
        </div>

        <pre className="p-4 text-xs font-mono text-slate-800 bg-slate-50/50 overflow-x-auto max-h-96 overflow-y-auto leading-relaxed">
          <code>{currentCode}</code>
        </pre>
      </div>
    </div>
  );
};
