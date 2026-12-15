import React from 'react';
import type { CategoryId, HomePoleId, SubModuleId } from './numworksSimTypes';

export const LauncherGlyphSvg: React.FC<{
  kind: HomePoleId | CategoryId | SubModuleId;
  active?: boolean;
}> = ({ kind, active = false }) => {
  const stroke = active ? '#F6CF4E' : '#F8FAFC';
  const accent = '#F6CF4E';
  const muted = '#64748B';

  switch (kind) {
    case 'maths':
    case 'degre2':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <line x1="6" y1="30" x2="34" y2="30" stroke={muted} strokeWidth="1.4" />
          <line x1="20" y1="6" x2="20" y2="34" stroke={muted} strokeWidth="1.4" />
          <path d="M 9 10 Q 20 38 31 10" fill="none" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          {kind === 'degre2' && (
            <>
              <circle cx="13" cy="30" r="2.2" fill={accent} />
              <circle cx="27" cy="30" r="2.2" fill={accent} />
            </>
          )}
        </svg>
      );

    case 'complexes':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <line x1="6" y1="20" x2="34" y2="20" stroke={muted} strokeWidth="1.2" />
          <line x1="20" y1="6" x2="20" y2="34" stroke={muted} strokeWidth="1.2" />
          <circle cx="20" cy="20" r="11" fill="none" stroke={stroke} strokeWidth="1.8" />
          <line x1="20" y1="20" x2="28" y2="12" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="28" cy="12" r="2.2" fill={accent} />
        </svg>
      );

    case 'derivees':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <line x1="7" y1="32" x2="33" y2="10" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <text x="8" y="18" fill={stroke} fontSize="13" fontWeight="700" fontFamily="monospace">
            f&apos;
          </text>
        </svg>
      );

    case 'suites':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <rect x="7" y="26" width="5" height="8" rx="1" fill={stroke} />
          <rect x="14" y="21" width="5" height="13" rx="1" fill={stroke} />
          <rect x="21" y="15" width="5" height="19" rx="1" fill={stroke} />
          <rect x="28" y="8" width="5" height="26" rx="1" fill={accent} />
        </svg>
      );

    case 'physique':
    case 'elec_rc':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <line x1="7" y1="31" x2="33" y2="31" stroke={muted} strokeWidth="1.6" />
          <line x1="7" y1="9" x2="7" y2="31" stroke={muted} strokeWidth="1.6" />
          <path d="M 7 31 Q 14 11 33 11" fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="15" cy="18" r="2.2" fill={accent} />
        </svg>
      );

    case 'meca_pc':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <line x1="6" y1="30" x2="34" y2="30" stroke={muted} strokeWidth="1.6" />
          <rect x="8" y="17" width="13" height="11" rx="1.5" fill={stroke} />
          <line x1="22" y1="22" x2="33" y2="22" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <polyline points="29,18 33,22 29,26" fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'son_chimie':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <text x="11" y="19" fill={stroke} fontSize="13" fontWeight="700" fontFamily="monospace">
            pH
          </text>
          <text x="11" y="32" fill={accent} fontSize="10" fontWeight="700" fontFamily="monospace">
            dB
          </text>
        </svg>
      );

    case 'itec':
    case 'bame_pfs':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <rect x="6" y="21" width="28" height="4" rx="1" fill={stroke} />
          <polygon points="10,25 6,33 14,33" fill="none" stroke={stroke} strokeWidth="1.8" />
          <polygon points="30,25 26,33 34,33" fill="none" stroke={stroke} strokeWidth="1.8" />
          <line x1="20" y1="7" x2="20" y2="20" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <polyline points="16,16 20,20 24,16" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'verin_potence':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <polyline points="9,33 9,10 32,10" fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <line x1="10" y1="25" x2="23" y2="11" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="30" y1="12" x2="30" y2="22" stroke={stroke} strokeWidth="2" />
        </svg>
      );

    case 'liaisons':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <circle cx="20" cy="20" r="8" fill="none" stroke={stroke} strokeWidth="2.2" />
          <line x1="6" y1="20" x2="34" y2="20" stroke={accent} strokeWidth="2.2" />
        </svg>
      );

    case 'rdm':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <path d="M 6 19 Q 20 31 34 19" fill="none" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="20" y1="7" x2="20" y2="23" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <polyline points="16,19 20,23 24,19" fill="none" stroke={accent} strokeWidth="2" />
        </svg>
      );

    case 'frot_acv':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <polyline points="7,31 33,31 33,15 7,31" fill="none" stroke={stroke} strokeWidth="2" />
          <rect x="17" y="17" width="8" height="6" transform="rotate(-28 21 20)" fill={accent} />
        </svg>
      );

    case 'sin':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <polyline
            points="6,20 12,20 12,10 20,10 20,20 28,20 28,10 34,10"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
          />
          <text x="8" y="34" fill={accent} fontSize="10" fontWeight="700" fontFamily="monospace">
            0101
          </text>
        </svg>
      );

    case 'ondes_fm':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <path
            d="M 6 20 Q 10 9 14 20 T 20 20 T 24 20 T 29 20 T 35 20"
            fill="none"
            stroke={stroke}
            strokeWidth="2.2"
          />
        </svg>
      );

    case 'can_shannon':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <polyline
            points="7,31 13,31 13,25 19,25 19,19 26,19 26,12 33,12"
            fill="none"
            stroke={stroke}
            strokeWidth="2.3"
          />
          <path d="M 7 31 Q 20 21 33 12" fill="none" stroke={accent} strokeWidth="1.4" strokeDasharray="2 2" />
        </svg>
      );

    case 'ip_bin':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <text x="8" y="19" fill={stroke} fontSize="12" fontWeight="700" fontFamily="monospace">
            IP&amp;
          </text>
          <text x="8" y="32" fill={accent} fontSize="9.5" fontWeight="700" fontFamily="monospace">
            0101
          </text>
        </svg>
      );

    case 'specialite':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <rect x="7" y="7" width="11" height="11" rx="2" fill={stroke} />
          <rect x="22" y="7" width="11" height="11" rx="2" fill={accent} />
          <rect x="7" y="22" width="11" height="11" rx="2" fill={accent} />
          <rect x="22" y="22" width="11" height="11" rx="2" fill={stroke} />
        </svg>
      );

    case 'ac':
    case 'thermique':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <rect x="8" y="9" width="6" height="22" fill={muted} />
          <rect x="16" y="9" width="9" height="22" fill={stroke} />
          <rect x="27" y="9" width="6" height="22" fill={muted} />
          <line x1="9" y1="20" x2="32" y2="20" stroke={accent} strokeWidth="2.2" />
          <polyline points="28,16 32,20 28,24" fill="none" stroke={accent} strokeWidth="2" />
        </svg>
      );

    case 'poutres_re':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <text x="11" y="18" fill={stroke} fontSize="12" fontWeight="700" fontFamily="monospace">
            RE
          </text>
          <text x="7" y="32" fill={accent} fontSize="10" fontWeight="700" fontFamily="monospace">
            2020
          </text>
        </svg>
      );

    case 'ee':
    case 'mcc_batt':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <circle cx="20" cy="18" r="10" fill="none" stroke={stroke} strokeWidth="2.2" />
          <text x="15" y="22" fill={accent} fontSize="12" fontWeight="700" fontFamily="monospace">
            M
          </text>
          <rect x="10" y="31" width="20" height="3.5" rx="1" fill={accent} />
        </svg>
      );

    case 'thermo_q':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <text x="10" y="19" fill={stroke} fontSize="12" fontWeight="700" fontFamily="monospace">
            Q=
          </text>
          <text x="6" y="32" fill={accent} fontSize="9.5" fontWeight="700" fontFamily="monospace">
            mcΔT
          </text>
        </svg>
      );

    case 'tp_energie':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <polygon points="22,7 12,22 20,22 17,33 28,17 20,17" fill={accent} />
          <text x="6" y="14" fill={stroke} fontSize="8" fontWeight="700" fontFamily="monospace">
            TP
          </text>
        </svg>
      );

    case 'fcity_sysml':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <rect x="7" y="16" width="26" height="9" rx="2" fill={stroke} />
          <circle cx="13" cy="28" r="4" fill="none" stroke={accent} strokeWidth="2.2" />
          <circle cx="27" cy="28" r="4" fill="none" stroke={accent} strokeWidth="2.2" />
        </svg>
      );

    case 'definitions':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <rect x="10" y="8" width="20" height="24" rx="2" fill="none" stroke={stroke} strokeWidth="2" />
          <line x1="14" y1="14" x2="26" y2="14" stroke={accent} strokeWidth="2" />
          <line x1="14" y1="20" x2="26" y2="20" stroke={stroke} strokeWidth="1.8" />
          <line x1="14" y1="26" x2="22" y2="26" stroke={stroke} strokeWidth="1.8" />
        </svg>
      );

    case 'conversions':
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <text x="12" y="18" fill={stroke} fontSize="13" fontWeight="700" fontFamily="monospace">
            SI
          </text>
          <text x="10" y="31" fill={accent} fontSize="11" fontWeight="700" fontFamily="monospace">
            ↔
          </text>
        </svg>
      );

    case 'solveur_tp':
    case 'equations':
    default:
      return (
        <svg viewBox="0 0 40 40" className="w-8 h-8">
          <text x="7" y="25" fill={stroke} fontSize="14" fontWeight="700" fontFamily="monospace">
            x=
          </text>
          <rect x="26" y="14" width="8" height="11" rx="1" fill={stroke} />
        </svg>
      );
  }
};

export interface LauncherTileItem {
  id: HomePoleId | CategoryId | SubModuleId;
  shortLabel: string;
  fullLabel: string;
}

export const NumWorksLauncherGrid: React.FC<{
  headerTitle: string;
  rightHint: string;
  items: LauncherTileItem[];
  selectedIdx: number;
  onSelectItem: (idx: number) => void;
}> = ({ headerTitle, rightHint, items, selectedIdx, onSelectItem }) => {
  const activeItem = items[selectedIdx] ?? items[0];
  const count = items.length;
  const gridClass =
    count === 4
      ? 'grid-cols-2 grid-rows-2 gap-x-10 gap-y-2 px-10'
      : count <= 2
      ? 'grid-cols-2 grid-rows-1 gap-x-10 px-10'
      : count === 3
      ? 'grid-cols-3 grid-rows-1 gap-x-4 px-4'
      : 'grid-cols-3 grid-rows-2 gap-x-4 gap-y-1.5 px-4';

  return (
    <div
      className="w-[320px] h-[240px] font-mono flex flex-col justify-between overflow-hidden select-none border border-slate-900/30"
      style={{
        backgroundColor: '#223632',
        backgroundImage:
          'repeating-linear-gradient(135deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 2px, transparent 2px, transparent 8px)',
      }}
    >
      {/* Top header matching screenshot: gold underlined title */}
      <div className="px-3.5 pt-2 pb-1 flex items-center justify-between shrink-0">
        <div className="text-[11px] font-bold text-[#F6CF4E] border-b-2 border-[#F6CF4E] pb-0.5 leading-none">
          {headerTitle}
        </div>
        <div className="text-[9px] text-slate-200/85">{rightHint}</div>
      </div>

      {/* Adaptive Centered Rounded Icon Tiles */}
      <div className={`flex-1 py-1 grid items-center justify-items-center ${gridClass}`}>
        {items.slice(0, 6).map((item, idx) => {
          const active = idx === selectedIdx;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectItem(idx)}
              className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
            >
              {active && (
                <svg
                  viewBox="0 0 14 14"
                  className="w-3 h-3 absolute -top-1.5 -right-1.5 pointer-events-none"
                  aria-hidden="true"
                >
                  <line x1="2" y1="7" x2="5" y2="2" stroke="#F6CF4E" strokeWidth="1.8" strokeLinecap="round" />
                  <line x1="5" y1="9" x2="11" y2="5" stroke="#F6CF4E" strokeWidth="1.8" strokeLinecap="round" />
                  <line x1="6" y1="12" x2="12" y2="12" stroke="#F6CF4E" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              )}
              <div
                className={`w-[54px] h-[54px] rounded-[9px] flex items-center justify-center transition-transform ${
                  active
                    ? 'bg-[#192B27] border-2 border-[#F6CF4E] scale-[1.03]'
                    : 'bg-[#1A2B28] border-2 border-slate-100/90 group-hover:border-[#F6CF4E]/75'
                }`}
              >
                <LauncherGlyphSvg kind={item.id} active={active} />
              </div>
              <span
                className={`mt-1 text-[9.5px] leading-none font-semibold tracking-tight ${
                  active ? 'text-[#F6CF4E]' : 'text-slate-100'
                }`}
              >
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom contextual status bar */}
      <div className="h-[22px] bg-[#152320] px-2.5 flex items-center justify-between text-[9px] shrink-0">
        <span className="text-[#F6CF4E] truncate font-semibold">{activeItem?.fullLabel}</span>
        <span className="text-slate-300 shrink-0 ml-2">OK ↵</span>
      </div>
    </div>
  );
};
