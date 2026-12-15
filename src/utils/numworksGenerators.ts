import { getCHelpersSource } from './numworks/cHelpers';
import { getCDiagramsSource } from './numworks/cDiagrams';
import { getCDataAndSolversSource } from './numworks/cDataAndSolvers';
import { getCMainRenderASource } from './numworks/cMainRenderA';
import { getCMainRenderBSource } from './numworks/cMainRenderB';
import { getPythonScriptSource } from './numworks/pyGenerator';

export function generateCMainSource(): string {
  return (
    getCHelpersSource() +
    getCDiagramsSource() +
    getCDataAndSolversSource() +
    getCMainRenderASource() +
    getCMainRenderBSource()
  );
}

export function generateMakefile(): string {
  return `CC = arm-none-eabi-gcc
STRIP = arm-none-eabi-strip
NWLINK = npx --yes nwlink@1.0.0

CFLAGS = -std=c99 -Os -Wall $(shell $(NWLINK) eadk-cflags-device)
LDFLAGS = $(shell $(NWLINK) eadk-ldflags-device) -lm

OBJS = target/main.o target/icon.o

all: target/sti2d_ds.nwa

target:
\tmkdir -p target

target/main.o: src/main.c | target
\t$(CC) $(CFLAGS) -c $< -o $@

target/icon.o: src/icon.png | target
\t$(NWLINK) png-icon-o $< $@

target/sti2d_ds.nwa: $(OBJS)
\t$(CC) $(CFLAGS) $(OBJS) $(LDFLAGS) -o $@
\t$(STRIP) --strip-debug $@
\t@echo "Build termine : target/sti2d_ds.nwa"

run: target/sti2d_ds.nwa
\t$(NWLINK) install-nwa $<

clean:
\trm -rf target
`;
}

export function generateGithubWorkflow(): string {
  return `name: Build NumWorks .nwa

on:
  workflow_dispatch:
  push:
    branches: [ main, master ]

jobs:
  build-nwa:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Install ARM Toolchain
        run: |
          sudo apt-get update
          sudo apt-get install -y gcc-arm-none-eabi binutils-arm-none-eabi libnewlib-arm-none-eabi
      - name: Compile .nwa
        run: make
      - name: Upload .nwa artifact
        uses: actions/upload-artifact@v4
        with:
          name: sti2d_ds-nwa
          path: target/sti2d_ds.nwa
`;
}

export function generateReadme(): string {
  return `# STI2D & Sciences Pack — Application Externe NumWorks (.nwa)

Application native C99 (EADK) pour calculatrice NumWorks (Epsilon 20+ / 23+) organisée en **4 pôles principaux** et **4 spécialités STI2D (24 modules)** :
- **1. Mathématiques (NumSolve)** : Solveur 2nd degré pas-à-pas + parabole & tangente tracées, Nombres complexes pas-à-pas + plan d'Argand, Dérivées/Primitives/Exp-ln, Suites Arithmétiques & Géométriques.
- **2. Physique-Chimie (1ère/Tle)** : Mécanique Ec/Ep/Em & Débit, Loi d'Ohm / Pont diviseur / Courbe de charge RC, Son dB / Optique Snell-Descartes / Chimie moles & pH.
- **3. Spécialités STI2D** :
  - **ITEC** : BAME & PFS (schéma Pont Photo 7 + solveur A/B/P/a/L & 3F), Potence ABC + Vérin F=p.S, 11 Liaisons F6 + MacPherson, RDM, Frottement & ACV (10 unités).
  - **SIN** : Chaîne Info & 3 courbes FM, Codage/CAN escalier & Shannon, IPv4 binaire (masque + ET logique) & Convertisseur Binaire/Hex.
  - **AC** : Thermique paroi Rth/U/Flux + profil T°, Poutres/Acoust./RE2020.
  - **EE** : Chaîne d'énergie/MCC/Batteries, Thermodynamique Q=mcΔT & Carnot, **TP Énergie (TP08 à TP14 bis : Moteurs tri, PAC R410A, DIALux, Pompage, Volet/Habilitations, Éolienne/MAS, PID & Pneumatique)**.
- **4. Solveur Universel & TP** : Solveur 16 équations avec choix d'inconnue et **changement d'unités sur chaque grandeur (+ / Toolbox)** + étapes de calcul, TD Voiture F-City, Définitions, Conversions & Constantes SI.

## Installation sur NumWorks
Branchez votre NumWorks en USB et envoyez \`sti2d_ds.nwa\` via **https://my.numworks.com/apps** (ou \`npx nwlink install-nwa sti2d_ds.nwa\`).
`;
}

export function generatePythonScript(): string {
  return getPythonScriptSource();
}

export async function generateIconPngBytes(): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = 55;
  canvas.height = 56;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, 55, 56);
    ctx.fillStyle = '#FFB734';
    ctx.fillRect(4, 4, 47, 16);
    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 9px monospace';
    ctx.fillText('STI2D', 11, 15);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('DS.NWA', 6, 36);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '8px monospace';
    ctx.fillText('MATH+SPE', 5, 48);
  }
  return new Promise((resolve) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        resolve(new Uint8Array());
        return;
      }
      const buf = await blob.arrayBuffer();
      resolve(new Uint8Array(buf));
    }, 'image/png');
  });
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

export interface ZipEntryInput {
  path: string;
  data: Uint8Array | string;
}

export function buildZipBlob(entries: ZipEntryInput[]): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path);
    const dataBytes =
      typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data;
    const crc = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const cp of centralParts) centralSize += cp.length;

  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, endRecord] as BlobPart[], {
    type: 'application/zip',
  });
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function downloadPrebuiltNwa(): Promise<number> {
  const res = await fetch('/sti2d_ds.nwa', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const buf = await res.arrayBuffer();
  const bytes = new Uint8Array(buf);
  if (
    bytes.length < 4 ||
    bytes[0] !== 0x7f ||
    bytes[1] !== 0x45 ||
    bytes[2] !== 0x4c ||
    bytes[3] !== 0x46
  ) {
    throw new Error('Fichier .nwa invalide (en-tête ELF manquant)');
  }
  const blob = new Blob([bytes], { type: 'application/octet-stream' });
  triggerBlobDownload(blob, 'sti2d_ds.nwa');
  return bytes.length;
}
