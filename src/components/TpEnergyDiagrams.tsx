import React from 'react';

const SLATE = '#0F172A';
const MUTED = '#64748B';
const BLUE = '#2563EB';
const RED = '#DC2626';
const TEAL = '#0F766E';
const GOLD = '#D97706';
const PURPLE = '#7C3AED';

export const Tp08MotorWiringSvg: React.FC = () => (
  <svg
    viewBox="0 0 560 225"
    className="w-full max-w-[650px] h-auto mx-auto block border border-slate-200 rounded-lg bg-white"
    role="img"
    aria-label="Schéma moteur triphasé 2 sens de marche et bornes normalisées TP08"
  >
    <text x="14" y="19" fontSize="11" fontWeight="700" fill={TEAL}>
      TP08 · Puissance Triphasé 2 sens &amp; Commande 24 V AC (Bornes normalisées)
    </text>

    {/* Left: Power circuit (L1 L2 L3 -> Q1 -> KM1 / KM2 -> F1 -> M3~) */}
    <rect x="14" y="30" width="218" height="182" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
    <text x="123" y="45" textAnchor="middle" fontSize="10" fontWeight="700" fill={SLATE}>
      Circuit Puissance (400 V Tri)
    </text>
    {['L1', 'L2', 'L3'].map((ph, i) => {
      const x = 44 + i * 32;
      return (
        <g key={ph}>
          <text x={x} y="61" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={RED}>
            {ph}
          </text>
          <line x1={x} y1="66" x2={x} y2="178" stroke={SLATE} strokeWidth="1.6" />
        </g>
      );
    })}

    {/* Q1 Fusibles */}
    <rect x="33" y="74" width="86" height="18" rx="3" fill="#FEF3C7" stroke={GOLD} strokeWidth="1.3" />
    <text x="130" y="86" fontSize="9" fontWeight="700" fill={GOLD}>
      Q1 (Sectionneur)
    </text>

    {/* KM1 contacts 1-2, 3-4, 5-6 */}
    <rect x="33" y="102" width="86" height="22" rx="3" fill="#EFF6FF" stroke={BLUE} strokeWidth="1.4" />
    <text x="76" y="116" textAnchor="middle" fontSize="8.8" fontWeight="700" fill={BLUE}>
      KM1 (1-2 3-4 5-6)
    </text>

    {/* KM2 inversion 2 phases */}
    <rect x="128" y="102" width="92" height="22" rx="3" fill="#FFF1F2" stroke={RED} strokeWidth="1.4" />
    <text x="174" y="116" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={RED}>
      KM2 (inv. 2 ph.)
    </text>
    <line x1="44" y1="98" x2="152" y2="98" stroke={RED} strokeWidth="1.1" strokeDasharray="3 2" />
    <line x1="108" y1="128" x2="198" y2="128" stroke={RED} strokeWidth="1.1" strokeDasharray="3 2" />
    <text x="174" y="140" textAnchor="middle" fontSize="8" fontWeight="700" fill={RED}>
      ▲▼ Verrou. méca
    </text>

    {/* F1 Relais thermique */}
    <rect x="33" y="144" width="86" height="18" rx="3" fill="#EDE9FE" stroke={PURPLE} strokeWidth="1.3" />
    <text x="128" y="156" fontSize="9" fontWeight="700" fill={PURPLE}>
      F1 (Surcharges)
    </text>

    {/* Motor M3~ */}
    <circle cx="76" cy="191" r="14" fill="#CCFBF1" stroke={TEAL} strokeWidth="1.8" />
    <text x="76" y="195" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={TEAL}>
      M 3~
    </text>

    {/* Right: Command circuit 24 V AC */}
    <rect x="242" y="30" width="304" height="182" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
    <text x="394" y="45" textAnchor="middle" fontSize="10" fontWeight="700" fill={SLATE}>
      Circuit Commande (T1 : 230 V → 24 V AC)
    </text>

    {/* Top & Bottom rails 24V */}
    <line x1="256" y1="58" x2="530" y2="58" stroke={BLUE} strokeWidth="2" />
    <line x1="256" y1="198" x2="530" y2="198" stroke={BLUE} strokeWidth="2" />
    <text x="260" y="54" fontSize="8.5" fontWeight="700" fill={BLUE}>24V~ (T1)</text>
    <text x="260" y="208" fontSize="8.5" fontWeight="700" fill={BLUE}>0V~</text>

    {/* Main serial chain: Q2 -> F1(95-96) -> S0(1-2) */}
    <line x1="296" y1="58" x2="296" y2="122" stroke={SLATE} strokeWidth="1.6" />
    <rect x="262" y="65" width="68" height="15" rx="2" fill="#FFFFFF" stroke={GOLD} strokeWidth="1.2" />
    <text x="296" y="75.5" textAnchor="middle" fontSize="8.2" fontWeight="700" fill={GOLD}>Q2 · F1(95-96)</text>

    <rect x="262" y="88" width="68" height="15" rx="2" fill="#FFFFFF" stroke={RED} strokeWidth="1.2" />
    <text x="296" y="98.5" textAnchor="middle" fontSize="8.2" fontWeight="700" fill={RED}>S0 Arrêt (1-2)</text>

    {/* Branch KM1 */}
    <line x1="296" y1="112" x2="404" y2="112" stroke={SLATE} strokeWidth="1.5" />
    <line x1="348" y1="112" x2="348" y2="198" stroke={SLATE} strokeWidth="1.5" />
    <rect x="316" y="118" width="64" height="15" rx="2" fill="#EFF6FF" stroke={BLUE} strokeWidth="1.2" />
    <text x="348" y="128.5" textAnchor="middle" fontSize="8" fontWeight="700" fill={BLUE}>S1 (3-4) || km1(13-14)</text>

    <rect x="320" y="140" width="56" height="15" rx="2" fill="#FFF1F2" stroke={RED} strokeWidth="1.2" />
    <text x="348" y="150.5" textAnchor="middle" fontSize="8" fontWeight="700" fill={RED}>km2 NF (21-22)</text>

    <rect x="324" y="164" width="48" height="19" rx="3" fill="#CCFBF1" stroke={TEAL} strokeWidth="1.6" />
    <text x="348" y="176.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={TEAL}>KM1 A1-A2</text>

    {/* Branch KM2 */}
    <line x1="404" y1="112" x2="438" y2="112" stroke={SLATE} strokeWidth="1.5" />
    <line x1="438" y1="112" x2="438" y2="198" stroke={SLATE} strokeWidth="1.5" />
    <rect x="406" y="118" width="64" height="15" rx="2" fill="#EFF6FF" stroke={BLUE} strokeWidth="1.2" />
    <text x="438" y="128.5" textAnchor="middle" fontSize="8" fontWeight="700" fill={BLUE}>S2 (3-4) || km2(13-14)</text>

    <rect x="410" y="140" width="56" height="15" rx="2" fill="#FFF1F2" stroke={RED} strokeWidth="1.2" />
    <text x="438" y="150.5" textAnchor="middle" fontSize="8" fontWeight="700" fill={RED}>km1 NF (21-22)</text>

    <rect x="414" y="164" width="48" height="19" rx="3" fill="#CCFBF1" stroke={TEAL} strokeWidth="1.6" />
    <text x="438" y="176.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={TEAL}>KM2 A1-A2</text>

    {/* Default Signal F1 97-98 + Voyant X1-X2 */}
    <line x1="506" y1="58" x2="506" y2="198" stroke={SLATE} strokeWidth="1.4" />
    <rect x="480" y="96" width="52" height="16" rx="2" fill="#FEF3C7" stroke={GOLD} strokeWidth="1.2" />
    <text x="506" y="107" textAnchor="middle" fontSize="8" fontWeight="700" fill={GOLD}>F1 (97-98)</text>
    <circle cx="506" cy="172" r="11" fill="#FEF3C7" stroke={GOLD} strokeWidth="1.5" />
    <text x="506" y="175" textAnchor="middle" fontSize="8" fontWeight="700" fill={GOLD}>X1-X2</text>
  </svg>
);

export const Tp09CycleR410aSvg: React.FC = () => (
  <svg
    viewBox="0 0 560 220"
    className="w-full max-w-[650px] h-auto mx-auto block border border-slate-200 rounded-lg bg-white"
    role="img"
    aria-label="Diagramme enthalpique P-h R410A et schéma Inverter TP09"
  >
    <text x="14" y="19" fontSize="11" fontWeight="700" fill={TEAL}>
      TP09 · Cycle frigorifique R410A (Diagramme Enthalpique P-h) &amp; Inverter
    </text>

    {/* P-h axes */}
    <line x1="48" y1="36" x2="48" y2="190" stroke={SLATE} strokeWidth="1.8" />
    <polygon points="48,29 44,38 52,38" fill={SLATE} />
    <line x1="48" y1="190" x2="364" y2="190" stroke={SLATE} strokeWidth="1.8" />
    <polygon points="372,190 362,186 362,194" fill={SLATE} />
    <text x="20" y="42" fontSize="9.5" fontWeight="700" fill={SLATE}>log P</text>
    <text x="355" y="205" textAnchor="end" fontSize="9.5" fontWeight="700" fill={SLATE}>Enthalpie H (kJ/kg)</text>

    {/* Saturation bell curve */}
    <path
      d="M 88 184 Q 145 52 198 52 Q 252 52 280 184"
      fill="#F1F5F9"
      stroke={MUTED}
      strokeWidth="1.6"
      strokeDasharray="4 3"
    />
    <text x="198" y="64" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={MUTED}>
      Cloche saturation
    </text>

    {/* HP & BP levels */}
    <line x1="48" y1="78" x2="335" y2="78" stroke="#FCA5A5" strokeWidth="1" strokeDasharray="3 2" />
    <text x="20" y="81" fontSize="9" fontWeight="700" fill={RED}>HP</text>
    <line x1="48" y1="158" x2="335" y2="158" stroke="#93C5FD" strokeWidth="1" strokeDasharray="3 2" />
    <text x="20" y="161" fontSize="9" fontWeight="700" fill={BLUE}>BP</text>

    {/* 4 points: 1(282,158), 2(314,78), 3(132,78), 4(132,158) */}
    {/* 1 -> 2 Compression */}
    <line x1="282" y1="158" x2="314" y2="78" stroke={PURPLE} strokeWidth="2.8" />
    <text x="307" y="122" fontSize="8.8" fontWeight="700" fill={PURPLE}>1→2 Compr.</text>

    {/* 2 -> 3 Condensation (HP cste) */}
    <line x1="314" y1="78" x2="132" y2="78" stroke={RED} strokeWidth="2.8" />
    <text x="223" y="73" textAnchor="middle" fontSize="8.8" fontWeight="700" fill={RED}>2→3 Condensation (cède Q)</text>

    {/* 3 -> 4 Detente isenthalpique vertical */}
    <line x1="132" y1="78" x2="132" y2="158" stroke={GOLD} strokeWidth="2.8" />
    <text x="126" y="122" textAnchor="end" fontSize="8.5" fontWeight="700" fill="#B45309">3→4 Détente</text>
    <text x="126" y="133" textAnchor="end" fontSize="8" fill={MUTED}>(H3 = H4)</text>

    {/* 4 -> 1 Evaporation (BP cste) */}
    <line x1="132" y1="158" x2="282" y2="158" stroke={BLUE} strokeWidth="2.8" />
    <text x="207" y="172" textAnchor="middle" fontSize="8.8" fontWeight="700" fill={BLUE}>4→1 Évaporation (absorbe Q)</text>

    {/* Points dots */}
    {[
      { x: 282, y: 158, lbl: '1', dx: 8, dy: 4 },
      { x: 314, y: 78, lbl: '2', dx: 8, dy: 2 },
      { x: 132, y: 78, lbl: '3', dx: -10, dy: -4 },
      { x: 132, y: 158, lbl: '4', dx: -10, dy: 10 },
    ].map((pt) => (
      <g key={pt.lbl}>
        <circle cx={pt.x} cy={pt.y} r="4" fill={SLATE} />
        <text x={pt.x + pt.dx} y={pt.y + pt.dy} fontSize="10" fontWeight="700" fill={SLATE}>
          {pt.lbl}
        </text>
      </g>
    ))}

    {/* Right: Inverter & COP box */}
    <rect x="382" y="34" width="166" height="176" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
    <text x="465" y="51" textAnchor="middle" fontSize="9.8" fontWeight="700" fill={SLATE}>
      Chaîne Inverter (VRV)
    </text>
    <rect x="396" y="60" width="138" height="22" rx="4" fill="#EFF6FF" stroke={BLUE} strokeWidth="1.2" />
    <text x="465" y="74" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={BLUE}>Réseau 230V / 50Hz</text>

    <line x1="465" y1="82" x2="465" y2="92" stroke={SLATE} strokeWidth="1.4" />
    <rect x="396" y="92" width="138" height="22" rx="4" fill="#FEF3C7" stroke={GOLD} strokeWidth="1.2" />
    <text x="465" y="106" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#B45309">Pont diodes (AC → DC)</text>

    <line x1="465" y1="114" x2="465" y2="124" stroke={SLATE} strokeWidth="1.4" />
    <rect x="396" y="124" width="138" height="22" rx="4" fill="#CCFBF1" stroke={TEAL} strokeWidth="1.2" />
    <text x="465" y="138" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={TEAL}>Onduleur (DC → AC f var.)</text>

    <text x="465" y="164" textAnchor="middle" fontSize="8.8" fontWeight="700" fill={SLATE}>
      COP_froid = (H1 − H4)/(H2 − H1)
    </text>
    <text x="465" y="179" textAnchor="middle" fontSize="8.2" fill={RED}>
      Piège : Qv m³/min × 60 → m³/h
    </text>
    <text x="465" y="194" textAnchor="middle" fontSize="8.2" fill={MUTED}>
      COP_théo &gt; COP_réel
    </text>
  </svg>
);

export const Tp10AlgorigrammeSvg: React.FC = () => (
  <svg
    viewBox="0 0 560 165"
    className="w-full max-w-[650px] h-auto mx-auto block border border-slate-200 rounded-lg bg-white"
    role="img"
    aria-label="Règles des algorigrammes et formule DIALux TP10"
  >
    <text x="14" y="19" fontSize="11" fontWeight="700" fill={TEAL}>
      TP10 · Symboles normalisés Algorigramme &amp; Calcul DIALux
    </text>

    {/* Ovale */}
    <rect x="24" y="42" width="106" height="32" rx="16" fill="#CCFBF1" stroke={TEAL} strokeWidth="2" />
    <text x="77" y="61" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={TEAL}>Début / Fin</text>
    <text x="77" y="92" textAnchor="middle" fontSize="8.5" fill={MUTED}>Ovale</text>

    {/* Rectangle */}
    <rect x="160" y="42" width="118" height="32" rx="3" fill="#EFF6FF" stroke={BLUE} strokeWidth="2" />
    <text x="219" y="61" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={BLUE}>Action (infinitif)</text>
    <text x="219" y="92" textAnchor="middle" fontSize="8.5" fill={MUTED}>Rectangle</text>

    {/* Losange */}
    <polygon points="364,32 424,58 364,84 304,58" fill="#FEF3C7" stroke={GOLD} strokeWidth="2" />
    <text x="364" y="61" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#B45309">Condition ?</text>
    <line x1="424" y1="58" x2="458" y2="58" stroke={TEAL} strokeWidth="1.8" />
    <text x="441" y="52" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={TEAL}>OUI</text>
    <line x1="364" y1="84" x2="364" y2="112" stroke={RED} strokeWidth="1.8" />
    <text x="380" y="102" fontSize="8.5" fontWeight="700" fill={RED}>NON</text>
    <text x="364" y="128" textAnchor="middle" fontSize="8.5" fill={MUTED}>Losange : 2 sorties H/V</text>

    {/* Bottom reminder */}
    <rect x="18" y="138" width="524" height="20" rx="4" fill="#F8FAFC" stroke="#E2E8F0" />
    <text x="280" y="151" textAnchor="middle" fontSize="9" fontWeight="600" fill={SLATE}>
      DIALux (EN 12464 · 500 lux bureau) : N = ceil( (E · a · b · d) / (η · F · u) ) · Uniformité E_min / E_moy ≥ 0,4
    </text>
  </svg>
);

export const Tp14PidResponseSvg: React.FC = () => (
  <svg
    viewBox="0 0 560 215"
    className="w-full max-w-[650px] h-auto mx-auto block border border-slate-200 rounded-lg bg-white"
    role="img"
    aria-label="Courbe réponse indicielle PID vs TOR et indicateurs de performance TP14"
  >
    <text x="14" y="19" fontSize="11" fontWeight="700" fill={TEAL}>
      TP14 · Réponse indicielle (TOR vs PID) : Dépassement A1, TM, TPR et εs
    </text>

    {/* Axes */}
    <line x1="46" y1="34" x2="46" y2="188" stroke={SLATE} strokeWidth="1.8" />
    <polygon points="46,27 42,36 50,36" fill={SLATE} />
    <line x1="46" y1="188" x2="364" y2="188" stroke={SLATE} strokeWidth="1.8" />
    <polygon points="372,188 362,184 362,192" fill={SLATE} />
    <text x="348" y="203" textAnchor="end" fontSize="9.2" fontWeight="700" fill={SLATE}>Temps t (s)</text>

    {/* Consigne line */}
    <line x1="46" y1="78" x2="352" y2="78" stroke={SLATE} strokeWidth="1.4" strokeDasharray="5 3" />
    <text x="52" y="72" fontSize="9" fontWeight="700" fill={SLATE}>Consigne (100%)</text>

    {/* 90% level */}
    <line x1="46" y1="90" x2="145" y2="90" stroke={MUTED} strokeWidth="1" strokeDasharray="2 2" />
    <text x="20" y="93" fontSize="8.5" fill={MUTED}>90%</text>

    {/* TOR oscillation curve (dashed red) */}
    <path
      d="M 46 188 L 96 62 L 146 98 L 196 62 L 246 98 L 296 62 L 346 95"
      fill="none"
      stroke={RED}
      strokeWidth="1.6"
      strokeDasharray="4 3"
      opacity="0.7"
    />
    <text x="304" y="54" fontSize="8.5" fontWeight="700" fill={RED}>TOR (oscille)</text>

    {/* PID response curve (smooth blue) */}
    <path
      d="M 46 188 C 72 185, 86 116, 118 78 C 134 59, 148 44, 166 44 C 186 44, 206 90, 234 86 C 258 83, 286 83, 348 83"
      fill="none"
      stroke={BLUE}
      strokeWidth="2.8"
    />
    <text x="284" y="102" fontSize="9" fontWeight="700" fill={BLUE}>Réponse PID</text>

    {/* Markers: TM, TPR, A1, epsilon_s */}
    <line x1="106" y1="90" x2="106" y2="188" stroke={TEAL} strokeWidth="1" strokeDasharray="2 2" />
    <text x="106" y="200" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={TEAL}>TM</text>

    <line x1="118" y1="78" x2="118" y2="188" stroke={PURPLE} strokeWidth="1" strokeDasharray="2 2" />
    <text x="128" y="200" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={PURPLE}>TPR</text>

    {/* A1 double arrow */}
    <line x1="166" y1="44" x2="166" y2="78" stroke={GOLD} strokeWidth="2" />
    <text x="172" y="59" fontSize="9" fontWeight="700" fill="#B45309">A1 (%)</text>

    {/* epsilon_s gap at end */}
    <line x1="342" y1="78" x2="342" y2="83" stroke={RED} strokeWidth="2.4" />
    <text x="347" y="84" fontSize="9" fontWeight="700" fill={RED}>εs</text>

    {/* Right info card: PID & Pneumatique */}
    <rect x="382" y="34" width="166" height="170" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.2" />
    <text x="465" y="51" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={SLATE}>
      Actions PID &amp; Critères
    </text>
    <text x="392" y="68" fontSize="8.5" fontWeight="600" fill={BLUE}>• P : Rapidité (réduit TM)</text>
    <text x="392" y="83" fontSize="8.5" fontWeight="600" fill={TEAL}>• I : Précision (annule εs)</text>
    <text x="392" y="98" fontSize="8.5" fontWeight="600" fill={PURPLE}>• D : Stabilité (freine A1)</text>
    <line x1="392" y1="108" x2="538" y2="108" stroke="#E2E8F0" />
    <text x="465" y="124" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={SLATE}>
      Pneumatique TP14 bis
    </text>
    <text x="392" y="140" fontSize="8.3" fill={SLATE}>• Vérin DE ↔ Distrib. 4/2 ou 5/2</text>
    <text x="392" y="155" fontSize="8.3" fill={SLATE}>• Vérin SE ↔ 3/2 monostable</text>
    <text x="392" y="170" fontSize="8.3" fontWeight="700" fill="#B45309">• RDU sur échappement !</text>
    <text x="392" y="186" fontSize="8.3" fill={MUTED}>• P = F / S · Capteur PT100</text>
  </svg>
);
