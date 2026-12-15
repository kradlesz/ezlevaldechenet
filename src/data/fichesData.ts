export interface BameStep {
  step: number;
  title: string;
  detail: string;
  tip: string;
}

export interface LiaisonItem {
  id: string;
  name: string;
  axis: string;
  ddl: number;
  translations: [0 | 1, 0 | 1, 0 | 1];
  rotations: [0 | 1, 0 | 1, 0 | 1];
  torseur3D: {
    R: [string, string, string];
    M: [string, string, string];
  };
  torseur2DPlanXY: string;
}

export interface YoungModulusItem {
  material: string;
  category: string;
  eGPa: number;
  eMPa: number;
}

export interface AcvImpactItem {
  category: string;
  impact: string;
  unit: string;
  substance: string;
}

export interface FicheFormula {
  id: string;
  title: string;
  expression: string;
  units: string;
}

export interface FicheData {
  id: string;
  ficheNumber: string;
  title: string;
  subtitle: string;
  summary: string;
  keyPoints: string[];
  formulas: FicheFormula[];
}

export interface DefinitionItem {
  id: string;
  term: string;
  fiche: string;
  theme: 'Ondes & Info' | 'Statique & BAME' | 'RDM & Matériaux' | 'Énergie & MCC' | 'Frottement' | 'ACV & DD';
  definition: string;
}

export const BAME_STEPS: BameStep[] = [
  {
    step: 1,
    title: 'Définir le système isolé (S)',
    detail:
      'Tracer une frontière fermée entourant uniquement le solide ou sous-ensemble étudié (ex : pont, bras arrière de F-City, véhicule).',
    tip: 'Tout ce qui reste à l’extérieur de cette frontière exerce potentiellement une action extérieure sur (S).',
  },
  {
    step: 2,
    title: 'Actions à distance (Poids)',
    detail:
      'Identifier l’action de la Terre sur (S) : point d’application G, direction verticale, sens vers le bas, norme P = m · g (avec g = 9,81 m/s²).',
    tip: 'Si l’énoncé précise « poids négligé », ne pas l’oublier dans la remarque !',
  },
  {
    step: 3,
    title: 'Actions de contact (Frontière coupée)',
    detail:
      'Suivre la frontière fermée : chaque liaison traversée crée une force/couple. Utiliser le Principe des Actions Mutuelles (PAM) : F(1→2) = −F(2→1).',
    tip: 'Astuce DS : un solide soumis à 2 forces (bielle, amortisseur, roue sans couple moteur) impose la droite d’action passant par ses 2 points.',
  },
  {
    step: 4,
    title: 'Dresser le tableau BAME complet',
    detail:
      'Pour chaque action : Force | Point d’application | Direction (droite support) | Sens | Norme (connue ou inconnue).',
    tip: 'Ne jamais écrire « inconnu » si la direction est déjà fixée par une liaison ou un solide à 2 forces.',
  },
  {
    step: 5,
    title: 'Appliquer le P.F.S. (Équilibre statique)',
    detail:
      'Analytiquement : Σ F = 0 (projection X, Y, Z) et Σ M_A(F) = 0. Graphiquement pour 3 forces : droites concourantes en un point I et dynamique fermé.',
    tip: 'Choisir le point A des moments là où passent le plus d’inconnues pour les annuler immédiatement.',
  },
];

export const LIAISONS_DATA: LiaisonItem[] = [
  {
    id: 'encastrement',
    name: 'Encastrement',
    axis: 'Aucun (0 DDL)',
    ddl: 0,
    translations: [0, 0, 0],
    rotations: [0, 0, 0],
    torseur3D: { R: ['X', 'Y', 'Z'], M: ['L', 'M', 'N'] },
    torseur2DPlanXY: '{ X, Y | N } (3 inconnues)',
  },
  {
    id: 'pivot',
    name: 'Pivot',
    axis: 'Axe (A, x)',
    ddl: 1,
    translations: [0, 0, 0],
    rotations: [1, 0, 0],
    torseur3D: { R: ['X', 'Y', 'Z'], M: ['0', 'M', 'N'] },
    torseur2DPlanXY: '{ X, Y | 0 } (2 inc. sur x/y) ou { 0, Y | N } selon plan',
  },
  {
    id: 'glissiere',
    name: 'Glissière',
    axis: 'Direction x',
    ddl: 1,
    translations: [1, 0, 0],
    rotations: [0, 0, 0],
    torseur3D: { R: ['0', 'Y', 'Z'], M: ['L', 'M', 'N'] },
    torseur2DPlanXY: '{ 0, Y | N } (2 inconnues)',
  },
  {
    id: 'helicoidale',
    name: 'Hélicoïdale',
    axis: 'Axe (A, x) — Tx & Rx liés',
    ddl: 1,
    translations: [1, 0, 0],
    rotations: [1, 0, 0],
    torseur3D: { R: ['X', 'Y', 'Z'], M: ['±(p/2π)·X', 'M', 'N'] },
    torseur2DPlanXY: 'L = ±(p/2π)·X (effort + couple liés par le pas p)',
  },
  {
    id: 'pivot_glissant',
    name: 'Pivot glissant',
    axis: 'Axe (A, x)',
    ddl: 2,
    translations: [1, 0, 0],
    rotations: [1, 0, 0],
    torseur3D: { R: ['0', 'Y', 'Z'], M: ['0', 'M', 'N'] },
    torseur2DPlanXY: '{ 0, Y | 0 } (plan xy) ou { X, Y | 0 }',
  },
  {
    id: 'spherique_doigt',
    name: 'Sphérique à doigt',
    axis: 'Centre A, rot. z bloquée',
    ddl: 2,
    translations: [0, 0, 0],
    rotations: [1, 1, 0],
    torseur3D: { R: ['X', 'Y', 'Z'], M: ['0', '0', 'N'] },
    torseur2DPlanXY: '{ X, Y | N } (rot. z bloquée)',
  },
  {
    id: 'appui_plan',
    name: 'Appui plan',
    axis: 'Normale (A, x)',
    ddl: 3,
    translations: [0, 1, 1],
    rotations: [1, 0, 0],
    torseur3D: { R: ['X', '0', '0'], M: ['0', 'M', 'N'] },
    torseur2DPlanXY: '{ X, 0 | N } (normale x) ou { 0, Y | N } (normale y)',
  },
  {
    id: 'spherique',
    name: 'Sphérique (Rotule)',
    axis: 'Centre A',
    ddl: 3,
    translations: [0, 0, 0],
    rotations: [1, 1, 1],
    torseur3D: { R: ['X', 'Y', 'Z'], M: ['0', '0', '0'] },
    torseur2DPlanXY: '{ X, Y | 0 } (2 inconnues)',
  },
  {
    id: 'lineaire_rectiligne',
    name: 'Linéaire rectiligne',
    axis: 'Droite (A, y), normale x',
    ddl: 4,
    translations: [0, 1, 1],
    rotations: [1, 1, 0],
    torseur3D: { R: ['X', '0', '0'], M: ['0', '0', 'N'] },
    torseur2DPlanXY: '{ 0, Y | 0 } (normale y) ou { X, 0 | N }',
  },
  {
    id: 'lineaire_annulaire',
    name: 'Linéaire annulaire (Sphère-cylindre)',
    axis: 'Axe (A, x)',
    ddl: 4,
    translations: [1, 0, 0],
    rotations: [1, 1, 1],
    torseur3D: { R: ['0', 'Y', 'Z'], M: ['0', '0', '0'] },
    torseur2DPlanXY: '{ 0, Y | 0 } (1 inconnue)',
  },
  {
    id: 'ponctuelle',
    name: 'Ponctuelle (Sphère-plan)',
    axis: 'Normale (A, x)',
    ddl: 5,
    translations: [0, 1, 1],
    rotations: [1, 1, 1],
    torseur3D: { R: ['X', '0', '0'], M: ['0', '0', '0'] },
    torseur2DPlanXY: '{ 0, Y | 0 } ou { X, 0 | 0 } (1 inconnue normale)',
  },
];

export const YOUNG_MODULI: YoungModulusItem[] = [
  { material: 'Diamant', category: 'Céramique technique', eGPa: 1000, eMPa: 1000000 },
  { material: 'Carbure de silicium (SiC)', category: 'Céramique technique', eGPa: 410, eMPa: 410000 },
  { material: 'Acier / Fonte', category: 'Métaux', eGPa: 210, eMPa: 210000 },
  { material: 'Titane', category: 'Métaux', eGPa: 115, eMPa: 115000 },
  { material: 'Cuivre', category: 'Métaux', eGPa: 110, eMPa: 110000 },
  { material: 'Aluminium', category: 'Métaux', eGPa: 69, eMPa: 69000 },
  { material: 'Verre', category: 'Céramique / Verre', eGPa: 68, eMPa: 68000 },
  { material: 'Béton', category: 'Matériau minéral', eGPa: 50, eMPa: 50000 },
  { material: 'Magnésium', category: 'Métaux', eGPa: 45, eMPa: 45000 },
  { material: 'Bambou', category: 'Matériau naturel', eGPa: 20, eMPa: 20000 },
  { material: 'Brique', category: 'Matériau minéral', eGPa: 14, eMPa: 14000 },
  { material: 'Chêne (parallèle aux fibres)', category: 'Bois', eGPa: 12, eMPa: 12000 },
  { material: 'Nylon (Polyamide PA)', category: 'Polymère', eGPa: 3, eMPa: 3000 },
  { material: 'PVC', category: 'Polymère', eGPa: 2.9, eMPa: 2900 },
  { material: 'Polyéthylène haute densité (PEHD)', category: 'Polymère', eGPa: 0.7, eMPa: 700 },
  { material: 'Caoutchouc', category: 'Élastomère', eGPa: 0.01, eMPa: 10 },
];

export const ACV_IMPACTS: AcvImpactItem[] = [
  { category: 'Énergie & Ressources', impact: 'Consommation d’énergie primaire', unit: 'MJ', substance: 'Énergie totale' },
  { category: 'Énergie & Ressources', impact: 'Épuisement des ressources non renouvelables', unit: 'kg Sb eq', substance: 'Antimoine (Sb)' },
  { category: 'Énergie & Ressources', impact: 'Consommation d’eau', unit: 'm³', substance: 'Eau douce' },
  { category: 'Atmosphère', impact: 'Réchauffement climatique (Effet de serre / GWP)', unit: 'kg CO₂ eq', substance: 'Dioxyde de carbone' },
  { category: 'Atmosphère', impact: 'Acidification atmosphérique', unit: 'kg SO₂ eq', substance: 'Dioxyde de soufre' },
  { category: 'Eau & Sols', impact: 'Eutrophisation', unit: 'kg PO₄³⁻ eq', substance: 'Phosphate' },
  { category: 'Atmosphère', impact: 'Appauvrissement de la couche d’ozone', unit: 'kg CFC-11 eq', substance: 'CFC-11' },
  { category: 'Atmosphère', impact: 'Oxydation photochimique (Ozone troposphérique)', unit: 'kg C₂H₄ eq', substance: 'Éthylène' },
  { category: 'Santé & Vivant', impact: 'Toxicité humaine', unit: 'kg 1,4 DCB eq', substance: '1,4-Dichlorobenzène' },
  { category: 'Santé & Vivant', impact: 'Écotoxicité (aquatique / terrestre)', unit: 'kg 1,4 DCB eq', substance: '1,4-Dichlorobenzène' },
];

export const FICHES_LIST: FicheData[] = [
  {
    id: 'fiche15',
    ficheNumber: 'Fiche 15',
    title: 'Statique des Solides & P.F.S.',
    subtitle: 'BAME · Principe Actions Mutuelles · Solides à 2 et 3 forces',
    summary:
      'Méthode fondamentale d’étude d’équilibre mécanique. Tout solide isolé en équilibre vérifie la nullité de la résultante des forces et du moment résultant.',
    keyPoints: [
      'Principe des Actions Mutuelles (PAM) : F(1→2) = −F(2→1).',
      'Solide soumis à 2 forces : même droite d’action (droite AB), sens opposés, même norme.',
      'Solide soumis à 3 forces non parallèles : droites d’action concourantes en un point I et dynamique fermé.',
    ],
    formulas: [
      { id: 'pfs_eq', title: 'Principe Fondamental de la Statique (PFS)', expression: 'Σ F_ext = 0 et Σ M_A(F_ext) = 0', units: 'N et N·m' },
      { id: 'pam', title: 'Principe des Actions Mutuelles (PAM)', expression: 'F(1→2) = −F(2→1)', units: 'N' },
      { id: 'poids', title: 'Poids d’un solide', expression: 'P = m · g', units: 'P en N · m en kg · g = 9,81 m/s²' },
    ],
  },
  {
    id: 'fiche6',
    ficheNumber: 'Fiche 6',
    title: 'Liaisons Cinématiques & Torseurs',
    subtitle: 'Les 11 liaisons normalisées · DDL · Actions transmissibles',
    summary:
      'Chaque mobilité bloquée (T=0 ou R=0) engendre une composante d’effort (X,Y,Z) ou de moment (L,M,N) dans le torseur des actions transmissibles.',
    keyPoints: [
      'Symbole normalisé : Bleu = solide 1 (référence), Rouge = solide 2.',
      'Nombre d’inconnues statiques 3D = 6 − DDL (sauf hélicoïdale qui lie X et L par le pas).',
    ],
    formulas: [
      { id: 'torseur_3d', title: 'Torseur 3D des actions transmissibles', expression: '{ X, Y, Z | L, M, N }_A', units: 'X,Y,Z en N · L,M,N en N·m' },
      { id: 'hel_rel', title: 'Relation liaison hélicoïdale', expression: 'L = ± (p / 2π) · X', units: 'p = pas en m' },
    ],
  },
  {
    id: 'fiche12',
    ficheNumber: 'Fiche 12',
    title: 'Résistance des Matériaux (RDM)',
    subtitle: 'Traction · Loi de Hooke · Flexion simple · Poutres Cas 1 & 2',
    summary:
      'Dimensionnement mécanique en élasticité : contrainte normale en traction et flexion, moment quadratique et flèche maximale d’une poutre sur 2 appuis.',
    keyPoints: [
      'Fibre neutre (y = 0, σ = 0) : sépare la zone comprimée (y < 0, σ > 0) et tendue (y > 0, σ < 0).',
      'Moment quadratique IGz toujours positif (m⁴ ou mm⁴).',
      'Conversion clé : 1 MPa = 1 N/mm² = 10⁶ Pa · 1 GPa = 1000 MPa.',
    ],
    formulas: [
      { id: 'rdm_trac', title: 'Condition de résistance en traction', expression: 'σ = N / S ≤ Rpe = Re / s', units: 'σ, Re en MPa · N en N · S en mm²' },
      { id: 'rdm_hooke', title: 'Loi de Hooke & Allongement relatif', expression: 'σ = E · ε avec ε = Δl / l₀', units: 'E en MPa · ε sans unité' },
      { id: 'rdm_flex', title: 'Contrainte de flexion & Moment quadratique', expression: 'σ = −(Mfz / IGz)·y · IGz = bh³/12', units: 'Mfz en N·m · IGz en m⁴' },
      { id: 'rdm_poutre', title: 'Poutre sur 2 appuis (Cas 1 répartie & Cas 2 concentrée)', expression: 'Cas1: M0=qL²/8 · Cas2: M0=Pab/L', units: 'f en m · M0 en N·m' },
    ],
  },
  {
    id: 'fiche10',
    ficheNumber: 'Fiche 10',
    title: 'Chaîne d’Énergie & Moteur CC (MCC)',
    subtitle: 'Grandeurs électriques · Puissances · Rendement · Réducteur',
    summary:
      'Conversion électromécanique dans un moteur à courant continu (MCC) associé à un réducteur mécanique et mesures électriques (ampèremètre série, voltmètre dérivation).',
    keyPoints: [
      'Ampèremètre toujours branché en SÉRIE (mesure I en A) ; Voltmètre toujours en DÉRIVATION (mesure U en V).',
      'Attention à la constante K : souvent donnée en mN·m/A (diviser par 1000 pour passer en N·m/A = V·s/rad).',
    ],
    formulas: [
      { id: 'mcc_p', title: 'Puissances & Rendement', expression: 'Pa = U·I · Pu = C·ω · η = Pu/Pa', units: 'P en W · U en V · I en A · ω en rad/s' },
      { id: 'mcc_eq', title: 'Modèle électrique & mécanique du MCC', expression: 'U = E + R·i · E = Ke·ω · C = Kc·i', units: 'E en V · R en Ω · K en N·m/A' },
      { id: 'mcc_red', title: 'Vitesse angulaire & Rapport de réduction', expression: 'ω = 2πN/60 · k = ωs/ωe = Z1/Z2', units: 'N en tr/min · k sans unité' },
    ],
  },
  {
    id: 'fiche25',
    ficheNumber: 'Fiche 25',
    title: 'Le Frottement & Adhérence',
    subtitle: 'Lois de Coulomb · Cône de frottement · Plan incliné',
    summary:
      'Modélise le contact réel avec adhérence (statique) ou glissement (dynamique), et définit la limite d’équilibre strict.',
    keyPoints: [
      'Tant que le solide ne glisse pas, on parle d’ADHÉRENCE (μ) ; dès qu’il glisse, on parle de FROTTEMENT (f).',
      'Le coefficient μ ou f dépend uniquement : 1) nature des matériaux, 2) rugosité, 3) état des surfaces (sèches/lubrifiées).',
      'Il est INDÉPENDANT de la masse et de l’aire des surfaces en contact.',
    ],
    formulas: [
      { id: 'frot_adh', title: 'Condition d’adhérence & Équilibre strict', expression: 'T / N ≤ μ = tan(φ₀)', units: 'T, N en N · μ sans unité · φ₀ en °' },
      { id: 'frot_glis', title: 'Facteur de frottement (glissement)', expression: 'f = Tg / N = tan(φ)', units: 'Tg, N en N · φ angle de frottement (°)' },
    ],
  },
  {
    id: 'fiche17',
    ficheNumber: 'Fiche 17',
    title: 'Chaîne d’Information & Ondes FM',
    subtitle: 'Acquérir · Traiter · Communiquer · Modulation de fréquence',
    summary:
      'Structure fonctionnelle du traitement des signaux (capteurs → microcontrôleur → communication) et caractérisation d’un signal modulé en fréquence.',
    keyPoints: [
      'Signal modulant : information utile (basse fréquence) · Signal porteur : sinusoïde haute fréquence constante.',
      'Vitesse de propagation des ondes EM dans le vide/air : c = 300 000 km/s = 3 × 10⁸ m/s.',
    ],
    formulas: [
      { id: 'fm_eq', title: 'Équation d’un signal modulé en fréquence', expression: 's(t) = Ap · cos[ ωp·t + (Δf / fm) · sin(ωm·t) ]', units: 'Ap en V · ω = 2πf en rad/s' },
      { id: 'fm_params', title: 'Fréquence porteuse & Excursion', expression: 'fp = (f₁ + f₂) / 2 · Δf = (f₁ − f₂) / 2', units: 'f en Hz · T en s' },
      { id: 'fm_lambda', title: 'Longueur d’onde électromagnétique', expression: 'λ = c / f (c = 3 × 10⁸ m/s)', units: 'λ en m · f en Hz' },
    ],
  },
  {
    id: 'fiche31',
    ficheNumber: 'Fiche 31',
    title: 'Cycle de Vie (ACV) & Éco-conception',
    subtitle: 'Impacts environnementaux · Unité Fonctionnelle · 3R · DD',
    summary:
      'Quantification des impacts environnementaux du berceau à la tombe (ou Cradle to Cradle C2C) pour comparer objectivement deux solutions sur un même service rendu.',
    keyPoints: [
      'Unité Fonctionnelle (UF) : répond à « quel service offert ? », « quelle durée ? », « quelle performance ? ».',
      'Flux de référence : quantité de produit nécessaire pour remplir l’UF (« qu’est-ce qui est acheté ? »).',
      'Les 3 R : Réduire, Réutiliser, Recycler (le reste = déchets ultimes).',
      'Développement Durable (Brundtland 1987) : 3 piliers (Économie, Société, Environnement → Viable, Vivable, Équitable).',
    ],
    formulas: [
      { id: 'acv_ratio', title: 'Comparaison par Unité Fonctionnelle', expression: 'Impact total = Flux de référence × Impact unitaire', units: 'Voir tableau des 10 unités de référence ACV' },
    ],
  },
  {
    id: 'td_fcity',
    ficheNumber: 'TD F-City',
    title: 'Voiture Électrique F-City (Synthèse TP)',
    subtitle: 'Montée 10% · Réducteur · Bras arrière PFS · Autonomie batterie',
    summary:
      'Formules spécifiques du dossier technique DT1–DT5 : dimensionnement moteur en montée, train simple d’engrenages, statique du bras arrière, bilan énergétique et comparaison Ni-Mh / Plomb-acide.',
    keyPoints: [
      'Données F-City : m = 870 kg (essai montée), R = 0,278 m, S = 2,1 m², Cx = 0,37, ρ = 1,2 kg/m³, λ = 0,0104 m, ηT = 0,95.',
      'Réducteur DT2 : Z1 = 17, Z2 = 50, Z3 = 13, Z4 = 44 → k = (17×13)/(50×44) ≈ 0,10045.',
      'Batterie Ni-Mh : 72 V / 200 Ah, énergie embarquée 14,4 kWh, DoD max 80% → 11,52 kWh utilisables.',
      'DT5 (parcours 10,6 km) : Ni-Mh finit à ~91,8% SoC (8,2% utilisés) ; Plomb-acide finit à ~89,9% SoC (10,1% utilisés) avec capacité réduite de moitié.',
    ],
    formulas: [
      { id: 'fc_faero', title: 'Force de traînée aérodynamique', expression: 'Faéro = ½ · ρ_air · V² · Cx · S', units: 'Faéro en N · V en m/s · S en m²' },
      { id: 'fc_troues', title: 'Couple à l’essieu motorisé', expression: 'T_roues = λ·m·g·cos(α) + R·m·a + R·m·g·sin(α) + R·Faéro', units: 'T_roues en N·m · α = arctan(pente%/100)' },
      { id: 'fc_tmot', title: 'Couple, Vitesse & Puissance moteur', expression: 'T_mot = (T_roues · k) / ηT · ω_m = V / (R · k)', units: 'T_mot en N·m · ω_m en rad/s · P_mot en W' },
      { id: 'fc_auton', title: 'Énergie & Autonomie batterie', expression: 'Autonomie = 10,6 × (DoD · E_nom) / W_bat', units: 'W en kWh · DoD = 0,80 · E_nom = 14,4 kWh' },
    ],
  },
];

export const DEFINITIONS_DATA: DefinitionItem[] = [
  { id: 'def_modulant', term: 'Signal modulant', fiche: 'Fiche 17', theme: 'Ondes & Info', definition: 'C’est le signal utile, l’information que l’on veut transmettre (audio, vidéo, données numériques ou analogiques).' },
  { id: 'def_porteur', term: 'Signal porteur', fiche: 'Fiche 17', theme: 'Ondes & Info', definition: 'C’est un signal sinusoïdal haute fréquence dont la fréquence (fp) et l’amplitude (Ap) sont constantes.' },
  { id: 'def_module', term: 'Signal modulé', fiche: 'Fiche 17', theme: 'Ondes & Info', definition: 'Signal haute fréquence résultant dont la fréquence (en modulation FM) varie pour contenir et transporter l’information utile.' },
  { id: 'def_fm', term: 'Modulation de fréquence (FM)', fiche: 'Fiche 17', theme: 'Ondes & Info', definition: 'Procédé consistant à générer un signal de fréquence variable dans lequel la variation de fréquence est directement liée au signal modulant.' },
  { id: 'def_onde_em', term: 'Onde électromagnétique', fiche: 'Fiche 17', theme: 'Ondes & Info', definition: 'Succession d’oscillations (perturbation des champs électrique et magnétique) se propageant dans le vide, l’air ou les solides à la vitesse c = 300 000 km/s (3×10⁸ m/s).' },
  { id: 'def_freq', term: 'Fréquence (f) et Période (T)', fiche: 'Fiche 17', theme: 'Ondes & Info', definition: 'La fréquence est le nombre d’oscillations en une seconde, mesurée en Hertz (Hz) : f = 1 / T (avec T en secondes).' },
  { id: 'def_chaine_info', term: 'Chaîne d’information (Acquérir · Traiter · Communiquer)', fiche: 'Fiche 17', theme: 'Ondes & Info', definition: 'Partie qui prend les décisions selon les tâches à réaliser à partir des informations reçues. Acquérir : capteurs/IHM → numérique ; Traiter : µcontrôleur/automate ; Communiquer : IHM/liaisons/ordres.' },
  { id: 'def_statique', term: 'Statique du solide & P.F.S.', fiche: 'Fiche 15', theme: 'Statique & BAME', definition: 'Étude de l’équilibre des solides. Un solide indéformable reste en équilibre si la somme vectorielle des forces est nulle (Σ F = 0) et le moment résultant en tout point A est nul (Σ M_A = 0).' },
  { id: 'def_bame', term: 'B.A.M.E. (Bilan des Actions Mécaniques Extérieures)', fiche: 'Fiche 15', theme: 'Statique & BAME', definition: 'Inventaire complet des forces à distance (poids) et de contact (liaisons) agissant sur le solide isolé, précisant Point d’application, Direction, Sens et Norme.' },
  { id: 'def_pam', term: 'Principe des Actions Mutuelles (P.A.M.)', fiche: 'Fiche 15', theme: 'Statique & BAME', definition: 'Toute force implique l’existence d’une autre force qui lui est directement égale et opposée : F(1→2) = −F(2→1).' },
  { id: 'def_rdm', term: 'Résistance des Matériaux (RDM) & Hypothèses', fiche: 'Fiche 12', theme: 'RDM & Matériaux', definition: 'Discipline visant à dimensionner les pièces à partir des efforts internes, contraintes et déformations. Hypothèses : matériaux homogènes et isotropes, sections constantes ou variant linéairement.' },
  { id: 'def_contrainte', term: 'Contrainte normale (σ) & Condition de résistance', fiche: 'Fiche 12', theme: 'RDM & Matériaux', definition: 'Effort interne rapporté à la section (σ = N / S, en MPa = N/mm²). La pièce résiste si σ ≤ Rpe avec Rpe = Re / s (résistance pratique élastique).' },
  { id: 'def_hooke', term: 'Loi de Hooke (σ = E · ε)', fiche: 'Fiche 12', theme: 'RDM & Matériaux', definition: 'Relation linéaire en élasticité entre la contrainte σ (MPa) et l’allongement unitaire ε = (l − l₀)/l₀, via le module de Young E (MPa).' },
  { id: 'def_quadratique', term: 'Moment quadratique (IGz) & Fibre neutre', fiche: 'Fiche 12', theme: 'RDM & Matériaux', definition: 'Aussi appelé moment d’inertie de la section (en m⁴ ou mm⁴), il est toujours positif. La fibre neutre (y = 0) sépare la zone comprimée (y < 0, σ > 0) de la zone tendue (y > 0, σ < 0).' },
  { id: 'def_elec_uir', term: 'Intensité (I), Tension (U) et Résistance (R)', fiche: 'Fiche 10', theme: 'Énergie & MCC', definition: 'Intensité (A) : charge portée par les électrons en 1 s (ampèremètre en série). Tension (V) : différence de potentiel entre 2 points (voltmètre en dérivation). Résistance (Ω) : aptitude à s’opposer au courant (U = R·I).' },
  { id: 'def_puissances', term: 'Puissance absorbée (Pa), Utile (Pu) et f.é.m. (E)', fiche: 'Fiche 10', theme: 'Énergie & MCC', definition: 'Pa = U·I (électrique prélevée), Pu = C·ω (mécanique disponible). Dans un MCC : U = E + R·i où E = Ke·ω est la force électromotrice (f.é.m.) et C = Kc·i.' },
  { id: 'def_adherence', term: 'Adhérence (μ) vs Frottement (f) & Équilibre strict', fiche: 'Fiche 25', theme: 'Frottement', definition: 'Tant que le solide ne glisse pas, il adhère (μ = Ta/N = tan φ₀). À la limite de glisser : équilibre strict (θ_lim = φ₀). Dès qu’il glisse : frottement (f = Tg/N = tan φ). Indépendant de la masse et de l’aire de contact.' },
  { id: 'def_acv_c2c', term: 'A.C.V. & Cradle to Cradle (C2C)', fiche: 'Fiche 31', theme: 'ACV & DD', definition: 'L’ACV quantifie les impacts environnementaux de l’extraction des matières jusqu’à la fin de vie. C2C (« du berceau au berceau ») : le déchet devient ressource et réintègre la production.' },
  { id: 'def_uf_flux', term: 'Unité Fonctionnelle (UF) & Flux de référence', fiche: 'Fiche 31', theme: 'ACV & DD', definition: 'L’UF quantifie le service rendu (quel service ? quelle durée ? quelle performance ?) pour comparer deux produits. Le flux de référence est la quantité de produit achetée pour remplir cette UF.' },
  { id: 'def_3r_dd', term: 'Les 3R, Déchets ultimes & Développement Durable', fiche: 'Fiche 31', theme: 'ACV & DD', definition: '3R : Réduire, Réutiliser, Recycler (le reste = déchets ultimes stockés). DD (Brundtland, 1987) : répondre aux besoins du présent sans compromettre les générations futures (Économie + Social + Environnement).' },
];

export interface MacPhersonJointItem {
  point: string;
  solids: string;
  visualCue: string;
  liaisonName: string;
  axisOrNormal: string;
  ddl: number;
  mobilities: string;
  r: [string, string, string];
  m: [string, string, string];
  frame: string;
  explanation: string;
}

export const MACPHERSON_METHOD_STEPS = [
  { step: 1, title: 'Repérer les solides (classes d’équivalence) et le repère', detail: 'Identifier chaque pièce numérotée autour du point demandé (ex : 1 = châssis, 2 = roue, 3 = porte-fusée, 4 = amortisseur, 5 = triangle) et relever les axes x⃗, y⃗, z⃗.' },
  { step: 2, title: 'Identifier le symbole normalisé (Fiche 6)', detail: 'Tube avec flasques aux bouts = Pivot · Tube ouvert sans flasques = Pivot glissant · Boule dans cuvette C = Rotule · Boule dans rigole U = Linéaire annulaire · Pointe sur plan = Ponctuelle.' },
  { step: 3, title: 'Déterminer les mobilités (Tx, Ty, Tz, Rx, Ry, Rz)', detail: 'Noter 1 (libre) là où le solide peut bouger par rapport à l’autre dans le repère choisi, et 0 (bloqué) là où le mouvement est empêché.' },
  { step: 4, title: 'Règle d’or du Torseur { R | M }', detail: 'Là où la mobilité vaut 1 (libre), la composante statique vaut 0 (pas de frottement). Là où le mouvement est bloqué (0), il y a une inconnue (X, Y, Z ou L, M, N).' },
];

export const MACPHERSON_JOINTS: MacPhersonJointItem[] = [
  { point: 'A', solids: 'Sol (0) → Roue (2)', visualCue: 'Pointe / contact unique sur plan horizontal « Sol »', liaisonName: 'Ponctuelle', axisOrNormal: 'Normale (A, z⃗)', ddl: 5, mobilities: 'Tx, Ty, Rx, Ry, Rz libres (Tz = 0)', r: ['0', '0', 'Z_A'], m: ['0', '0', '0'], frame: '(A, x⃗, y⃗, z⃗)', explanation: 'La roue touche le sol en un point : seul le déplacement vertical Tz est bloqué (force normale Z_A), les 2 translations horizontales et les 3 rotations sont libres.' },
  { point: 'B', solids: 'Porte-fusée (3) → Roue (2)', visualCue: 'Cylindre traversé par l’axe x⃗ + 2 disques/flasques d’arrêt', liaisonName: 'Pivot', axisOrNormal: 'Axe (B, x⃗)', ddl: 1, mobilities: 'Rx libre uniquement (5 blocages)', r: ['X_B', 'Y_B', 'Z_B'], m: ['0', 'M_B', 'N_B'], frame: '(B, x⃗, y⃗, z⃗)', explanation: 'Les deux flasques bloquent la translation le long de x⃗. La roue ne peut que tourner autour de (B, x⃗) : donc L_B = 0 sur x⃗ et 5 composantes non nulles.' },
  { point: 'C', solids: 'Corps (4) → Tige (3)', visualCue: 'Cylindre le long de l’axe incliné u⃗ SANS flasques d’arrêt', liaisonName: 'Pivot glissant', axisOrNormal: 'Axe (C, u⃗) (axe amortisseur)', ddl: 2, mobilities: 'Tu et Ru libres suivant l’axe u⃗', r: ['0', 'Y_C', 'Z_C'], m: ['0', 'M_C', 'N_C'], frame: '(C, u⃗, v⃗, w⃗)', explanation: 'Pas de flasque ni de butée : la tige coulisse (Tu) et pivote (Ru) autour de l’axe u⃗ de l’amortisseur. Dans ce repère local, la composante F_u = 0 et le moment L_u = 0.' },
  { point: 'D', solids: 'Châssis (1) → Corps (4)', visualCue: 'Boule bleue/noire emboîtée dans une cuvette en C', liaisonName: 'Sphérique (Rotule)', axisOrNormal: 'Centre D', ddl: 3, mobilities: 'Rx, Ry, Rz libres (translations bloquées)', r: ['X_D', 'Y_D', 'Z_D'], m: ['0', '0', '0'], frame: '(D, x⃗, y⃗, z⃗)', explanation: 'Toutes les translations sont bloquées (X_D, Y_D, Z_D) mais les 3 rotations autour du centre D sont libres : aucun moment transmissible (L = M = N = 0).' },
  { point: 'G', solids: 'Châssis (1) → Triangle (5)', visualCue: 'Boule coulissant dans un berceau/rigole ouvert suivant y⃗', liaisonName: 'Linéaire annulaire', axisOrNormal: 'Centre G, direction y⃗', ddl: 4, mobilities: 'Ty, Rx, Ry, Rz libres', r: ['X_G', '0', 'Z_G'], m: ['0', '0', '0'], frame: '(G, x⃗, y⃗, z⃗)', explanation: 'En G seul, la sphère peut coulisser suivant l’axe y⃗ (donc Y_G = 0) et pivoter dans les 3 directions (L=M=N=0). Note DS : associée à la rotule F sur le même axe y⃗, (F+G) forme un Pivot d’axe (F, y⃗).' },
];

export interface SpecialiteCategory {
  id: 'informatique' | 'itec' | 'architecture' | 'energie' | 'energie_tp';
  name: string;
  sigle: string;
  tagline: string;
  accentHex: string;
  bgTintClass: string;
  fiches: string;
  essentials: string[];
  formulas: { title: string; expr: string; unit: string }[];
  dsTips: string[];
}

export const SPECIALITES_DATA: SpecialiteCategory[] = [
  {
    id: 'informatique',
    name: 'Informatique',
    sigle: 'SIN · Numérique & Réseaux',
    tagline: 'Chaîne d’information, codage binaire/CAN, ondes FM et protocoles',
    accentHex: '#1D4ED8',
    bgTintClass: 'bg-blue-50/60 border-blue-200',
    fiches: 'Fiche 17 · Chaîne Info & Ondes',
    essentials: [
      'Chaîne d’information : Acquérir (capteurs/IHM) → Traiter (µContrôleur/automate) → Communiquer (bus/ondes EM).',
      'Numérisation CAN : résolution q = Vref / 2ⁿ (sur n bits, ex : 5 V / 1024 = 4,88 mV sur 10 bits).',
      'Modulation FM : signal modulant (BF info) + porteuse (fp, Ap cstes) → signal modulé f = fp ± Δf.',
      'Réseaux & Bus : UART/RS232, I2C (2 fils SDA/SCL), SPI (rapide), Ethernet/IP (masque, passerelle).',
    ],
    formulas: [
      { title: 'Quantum CAN (n bits)', expr: 'q = Umax / 2ⁿ', unit: 'q en V · n bits' },
      { title: 'Porteuse & Excursion FM', expr: 'fp = (f₁+f₂)/2 · Δf = (f₁−f₂)/2', unit: 'Hz' },
      { title: 'Longueur d’onde EM', expr: 'λ = c / f  (c = 3×10⁸ m/s)', unit: 'λ en m · f en Hz' },
      { title: 'Débit binaire & Temps', expr: 't = Taille(bits) / Débit(bit/s)', unit: '1 octet = 8 bits' },
    ],
    dsTips: [
      'Toujours convertir la taille en bits (×8 depuis les octets) et kHz/MHz en Hz avant λ = c/f.',
      'Vérifier la fréquence d’échantillonnage fe ≥ 2 · fmax (théorème de Shannon).',
    ],
  },
  {
    id: 'itec',
    name: 'ITEC',
    sigle: 'Innovation Tech. & Éco-conception',
    tagline: 'Cinématique, 11 liaisons & torseurs, statique BAME/PFS, RDM et ACV',
    accentHex: '#D97706',
    bgTintClass: 'bg-amber-50/60 border-amber-200',
    fiches: 'Fiches 6, 12, 15, 25, 31',
    essentials: [
      'Cinématique (F6) : identifier chaque liaison, ses DDL (Tx..Rz) et son torseur {R | M}.',
      'Statique (F15) : Isolement → Tableau BAME (Pt/Dir/Sens/Norme) → PFS (2F, 3F concourantes/parallèles).',
      'Frottement (F25) : Adhérence T/N ≤ μ = tan(φ₀) ; indépendant de la masse et de la surface.',
      'Éco-conception (F31) : Unité Fonctionnelle (UF), Flux de référence, 3R et Cradle-to-Cradle (C2C).',
    ],
    formulas: [
      { title: 'PFS Analytique', expr: 'Σ F = 0  ;  Σ M_A(F) = 0', unit: 'N et N·m' },
      { title: 'Traction & Hooke', expr: 'σ = N / S ≤ Re / s  ·  σ = E · ε', unit: 'MPa = N/mm²' },
      { title: 'Frottement Coulomb', expr: 'Ta = μ · N  (μ = tan φ₀)', unit: 'Ta, N en N' },
      { title: 'Torseur 3D', expr: '{ X, Y, Z | L, M, N }_A', unit: 'N et N·m' },
    ],
    dsTips: [
      'Sur un schéma cinématique : mobilité = 1 ⇒ composante statique nulle (0) dans le torseur.',
      'En BAME 2 forces : droite d’action imposée par AB · 3 forces : concourantes en un point I.',
    ],
  },
  {
    id: 'architecture',
    name: 'Architecture',
    sigle: 'AC · Architecture & Construction',
    tagline: 'Poutres RDM, descentes de charges, matériaux et thermique du bâtiment',
    accentHex: '#059669',
    bgTintClass: 'bg-emerald-50/60 border-emerald-200',
    fiches: 'Fiches 12, 15, 31 + Thermique',
    essentials: [
      'Descente de charges & Appuis (pont / plancher) : réactions RA = Pb/L, RB = Pa/L ou qL/2.',
      'Poutres & Flèches : flèche admissible L/300 à L/500, moment quadratique IGz = bh³/12.',
      'Matériaux construction : Acier (E = 210 GPa), Béton (50 GPa), Bambou (20 GPa), Brique (14 GPa), Chêne (12 GPa).',
      'Thermique paroi & ACV bâtiment : résistance Rth = e/λ, coefficient U = 1/Rtot, bilan carbone kg CO₂ eq.',
    ],
    formulas: [
      { title: 'Poutre répartie (Cas 1)', expr: 'RA = qL/2 · M₀ = qL²/8 · f = 5qL⁴/(384EI)', unit: 'q en N/m' },
      { title: 'Moment quadratique rect.', expr: 'IGz = b · h³ / 12', unit: 'm⁴ ou mm⁴' },
      { title: 'Résistance thermique', expr: 'Rth = e / λ  ·  U = 1 / Rtot', unit: 'm²·K/W · W/(m²·K)' },
      { title: 'Flux thermique paroi', expr: 'Φ = U · S · ΔT = S · ΔT / Rtot', unit: 'Φ en W · S en m²' },
    ],
    dsTips: [
      'En construction : Rth totale = Rsi + Σ(e/λ) + Rse (les résistances s’additionnent en série).',
      'Penser à convertir b et h en mètres si E est en Pa et L en m (ou tout en mm et MPa).',
    ],
  },
  {
    id: 'energie',
    name: 'Énergie',
    sigle: 'EE · Énergies & Environnement',
    tagline: 'Chaîne d’énergie, modèle moteur MCC, rendements en cascade et batteries',
    accentHex: '#DC2626',
    bgTintClass: 'bg-rose-50/60 border-rose-200',
    fiches: 'Fiche 10 · TD F-City · Fiche 31',
    essentials: [
      'Chaîne d’énergie : Alimenter/Stocker → Distribuer → Convertir → Adapter/Transmettre → Agir.',
      'Mesures : Ampèremètre toujours en SÉRIE (I en A), Voltmètre toujours en DÉRIVATION (U en V).',
      'Rendements en cascade : η_global = η₁ × η₂ × ... = Pu / Pa (toujours ≤ 1).',
      'Stockage batterie (F-City) : E(Wh) = U·Q, énergie utile = DoD · Enom (Ni-Mh vs Plomb).',
    ],
    formulas: [
      { title: 'Puissances & Rendement', expr: 'Pa = U·I · Pu = C·ω · η = Pu/Pa', unit: 'W · V · A · N·m · rd/s' },
      { title: 'Modèle MCC', expr: 'U = E + R·i · E = Ke·ω · C = Kc·i', unit: 'K en V·s/rd ou N·m/A' },
      { title: 'Réducteur & Vitesse', expr: 'ω = 2πN/60 · k = ωs/ωe = Z₁/Z₂', unit: 'ω en rad/s · N tr/min' },
      { title: 'Énergie & Autonomie', expr: 'E(Wh) = U·Q(Ah) = P(W)·t(h)', unit: '1 kWh = 3,6 MJ' },
    ],
    dsTips: [
      'Convertir K donné en mN·m/A vers N·m/A en divisant par 1000 (ex : 40,52 mN·m/A = 0,04052).',
      'Pour les pentes en % : α = arctan(pente / 100) ; vitesse : V(m/s) = V(km/h) / 3,6.',
    ],
  },
  {
    id: 'energie_tp',
    name: 'TP Énergie (TP08–TP14 bis)',
    sigle: 'TP EE · Travaux Pratiques Énergie',
    tagline: 'Schémas triphasés, PAC R410A, DIALux, Pompage, Volet/Habilitations, Éolienne/MAS & PID/Pneumatique',
    accentHex: '#0F766E',
    bgTintClass: 'bg-teal-50/60 border-teal-200',
    fiches: '1. TP08 · 2. TP09 · 3. TP10 · 4. TP11 · 5. TP12 · 6. TP13 · 7. TP14 & TP14 bis',
    essentials: [
      'TP08 Bornes : Bobine A1-A2 · Puiss. 1-2/3-4/5-6 · NO 13-14 · NF 21-22 (61-62) · F1 95-96 (NF) / 97-98 (NO) · BP Arrêt 1-2, Marche 3-4 · Voyant X1-X2.',
      'TP09 Piège débit : Qv en m³/min × 60 → m³/h (17 m³/min = 1020 m³/h) · Détente 3→4 isenthalpique (H3 = H4) · COP_théo > COP_réel.',
      'TP10 / TP11 : Arrondir N luminaires à l’entier supérieur (ceil) · Pompage Q(m³/s) = Q(L/h) / 3 600 000 et 1 bar = 10⁵ Pa ≈ 10 mCE.',
      'TP12–14 bis : Habilitations NF C 18-510 (B0/B1/B2/B2V/BR) · Betz 16/27 ≈ 0,593 · RDU monté sur l’échappement !',
    ],
    formulas: [
      { title: 'TP08 Éq. 2 sens', expr: 'KM1 = Q2·/F1·/S0·(S1+KM1)·/KM2', unit: 'Inv. 2 phases/3' },
      { title: 'TP09 PAC & COP', expr: 'Pu = 0,34·Qv·ΔT · COP = (H1−H4)/(H2−H1)', unit: 'Qv en m³/h' },
      { title: 'TP10 DIALux', expr: 'N = ceil((E·a·b·d)/(η·F·u)) · Emin/Emoy ≥ 0,4', unit: '500 lux bureau' },
      { title: 'TP11 & TP13', expr: 'Phyd = P·Q · Pvent = ½·ρ·S·V³ · g = (ns−n)/ns', unit: 'Pa · m³/s' },
    ],
    dsTips: [
      'Toujours vérifier les pièges de conversion : m³/min → ×60 → m³/h (TP09), L/h → ÷3 600 000 → m³/s (TP11), km/h → ÷3,6 → m/s (TP13).',
      'En TP14 bis pneumatique : vérin DE ↔ 4/2 ou 5/2 bistable ; vérin SE ↔ 3/2 monostable ressort ; RDU toujours sur l’échappement.',
    ],
  },
];

export interface CurriculumSubModule {
  id: string;
  level: '1ère STI2D' | 'Tle STI2D' | '1ère & Tle';
  title: string;
  summary: string;
  keyPoints: string[];
  formulas: { label: string; expr: string; unit: string }[];
  relatedFicheId?: string;
}

export interface CurriculumCategory {
  id: 'itec' | 'informatique' | 'architecture' | 'energie' | 'energie_tp' | 'tronc_commun';
  name: string;
  subtitle: string;
  submodules: CurriculumSubModule[];
}

export const STI2D_CURRICULUM_TREE: CurriculumCategory[] = [
  {
    id: 'itec',
    name: 'ITEC · Mécanique, RDM & Éco-conception',
    subtitle: 'Ingénierie, Statique, Cinématique, Matériaux & Cycle de vie',
    submodules: [
      {
        id: 'itec_bame',
        level: '1ère & Tle',
        title: 'Statique : BAME & PFS (Solide 2 appuis / 3 forces)',
        summary: 'Méthode d’isolement, tableau des actions mécaniques extérieures (P/D/S/N) et résolution analytique/graphique du PFS.',
        keyPoints: [
          '1. Isoler le solide (frontière fermée) · 2. Actions à distance P = m·g · 3. Actions de contact (liaisons, PAM F1→2 = −F2→1).',
          'Équilibre à 2 forces : même droite d’action AB, sens opposés, même norme.',
          'Équilibre à 3 forces non parallèles : droites concourantes en un point I et dynamique fermé.',
          'Solide 2 sur 2 appuis 0(A) et 1(B) : A(0→2) = P·b/L et B(1→2) = P·a/L (avec a + b = L).',
        ],
        formulas: [
          { label: 'Poids', expr: 'P = m · g', unit: 'g = 9,81 m/s²' },
          { label: 'PFS 2D/3D', expr: 'Σ F = 0   et   Σ M_A(F) = 0', unit: 'N et N·m' },
          { label: 'Appuis A & B', expr: 'A(0→2) = P·b / L · B(1→2) = P·a / L', unit: 'N (a+b=L)' },
        ],
        relatedFicheId: 'fiche15',
      },
      {
        id: 'itec_liaisons',
        level: '1ère & Tle',
        title: 'Cinématique : 11 Liaisons Fiche 6, Torseurs & Schéma (MacPherson)',
        summary: 'Symboles normalisés 2D/3D bleu-rouge, mobilités (Tx..Rz), torseur des actions transmissibles {Fx,Fy,Fz | L,M,N}.',
        keyPoints: [
          'Règle d’or : mobilité libre = 1 ⇒ effort statique nul (0) dans le torseur.',
          'Pivot (flasques aux bouts) vs Pivot glissant (tube lisse sans flasques) vs Glissière (carré + croix en vue en bout).',
          'Exemple MacPherson : A Ponctuelle (z), B Pivot (x), C Pivot glissant (u), D Rotule, G Linéaire annulaire (y).',
        ],
        formulas: [
          { label: 'Torseur 3D', expr: '{ X, Y, Z | L, M, N }_A', unit: '6 − DDL inconnues' },
          { label: 'Hélicoïdale', expr: 'L = ± (p / 2π) · X', unit: 'pas p en m' },
        ],
        relatedFicheId: 'fiche6',
      },
      {
        id: 'itec_rdm',
        level: 'Tle STI2D',
        title: 'Résistance des Matériaux (RDM) : Traction, Hooke & Flexion',
        summary: 'Dimensionnement des pièces mécaniques, contraintes normales, flèche et choix de matériaux.',
        keyPoints: [
          'Hypothèses RDM : matériau homogène, isotrope, sections constantes ou variant linéairement.',
          'Condition de résistance : σ ≤ Rpe = Re / s (s = coefficient de sécurité).',
          'Fibre neutre (y = 0, σ = 0) sépare zone comprimée et zone tendue.',
        ],
        formulas: [
          { label: 'Traction', expr: 'σ = N / S ≤ Re / s', unit: 'MPa = N/mm²' },
          { label: 'Loi de Hooke', expr: 'σ = E · ε  avec  ε = Δl / l₀', unit: 'E en MPa' },
          { label: 'Flexion & IGz', expr: 'σ = −(Mfz / IGz)·y · IGz = bh³/12', unit: 'm⁴ / mm⁴' },
        ],
        relatedFicheId: 'fiche12',
      },
      {
        id: 'itec_meca_trans',
        level: '1ère & Tle',
        title: 'Frottement (Coulomb) & Transmission de puissance (Engrenages)',
        summary: 'Adhérence vs glissement, cône de frottement, train d’engrenages et rapport de réduction.',
        keyPoints: [
          'Adhérence (statique) : T/N ≤ μ = tan(φ₀) ; Glissement : f = Tg/N = tan(φ) (indépendant masse/surface).',
          'Train d’engrenages (TD F-City) : k = (−1)^n · Π Z_menants / Π Z_menés.',
        ],
        formulas: [
          { label: 'Coulomb', expr: 'Ta = μ · N = N · tan(φ₀)', unit: 'N' },
          { label: 'Réducteur', expr: 'k = ωs/ωe = Ns/Ne = Z1/Z2', unit: 'sans unité' },
        ],
        relatedFicheId: 'fiche25',
      },
      {
        id: 'itec_acv',
        level: '1ère & Tle',
        title: 'Éco-conception, ACV (10 unités) & Cradle-to-Cradle',
        summary: 'Évaluation multicritère des impacts sur tout le cycle de vie via l’Unité Fonctionnelle.',
        keyPoints: [
          'UF : quel service ? quelle durée ? quelle performance ? Flux de référence = quantité achetée pour remplir l’UF.',
          '10 indicateurs : MJ, kg Sb eq, m³, kg CO₂ eq, kg SO₂ eq, kg PO₄³⁻ eq, kg CFC-11 eq, kg C₂H₄ eq, kg 1,4-DCB eq.',
          '3R (Réduire, Réutiliser, Recycler) + 3 piliers Développement Durable (Brundtland 1987).',
        ],
        formulas: [
          { label: 'Impact ACV', expr: 'Impact = Flux_réf × Impact_unitaire', unit: '10 unités réf.' },
        ],
        relatedFicheId: 'fiche31',
      },
    ],
  },
  {
    id: 'informatique',
    name: 'Informatique · SIN, Numérique & Réseaux',
    subtitle: 'Chaîne d’information, Codage, CAN/Shannon, Ondes FM & Bus/IP',
    submodules: [
      {
        id: 'sin_chaine_fm',
        level: '1ère & Tle',
        title: 'Chaîne d’Information & Modulation FM / Ondes EM (F17)',
        summary: 'Acquérir → Traiter → Communiquer, signal modulant/porteur/modulé et propagation radio.',
        keyPoints: [
          'Modulant = signal utile (BF info) · Porteur = sinusoïde HF (fp, Ap cstes) · Modulé = HF dont f varie selon l’info.',
          'Ondes EM : champs E et B à c = 300 000 km/s = 3 × 10⁸ m/s.',
        ],
        formulas: [
          { label: 'Signal FM', expr: 's(t) = Ap·cos[ωp·t + (Δf/fm)·sin(ωm·t)]', unit: 'rad/s, Hz' },
          { label: 'Porteuse & Δf', expr: 'fp = (f₁+f₂)/2 · Δf = (f₁−f₂)/2 · λ = c/f', unit: 'm, Hz' },
        ],
        relatedFicheId: 'fiche17',
      },
      {
        id: 'sin_codage_can',
        level: '1ère STI2D',
        title: 'Codage Binaire/Hexa, Numérisation CAN & Théorème de Shannon',
        summary: 'Représentation de l’information (bits, octets), conversion analogique-numérique et échantillonnage.',
        keyPoints: [
          '1 octet = 8 bits (0..255 en non signé, 00..FF en hexadécimal).',
          'CAN sur n bits : 2ⁿ niveaux possibles, erreur maximale ±q/2.',
          'Shannon : la fréquence d’échantillonnage fe doit vérifier fe ≥ 2 · fmax pour éviter le repliement.',
        ],
        formulas: [
          { label: 'Quantum CAN', expr: 'q = U_pleine_échelle / 2ⁿ', unit: 'V ou mV' },
          { label: 'Shannon', expr: 'fe ≥ 2 · fmax', unit: 'Hz' },
          { label: 'Débit & Transfert', expr: 't = Taille(bits) / Débit(bit/s)', unit: 's (1 o = 8 b)' },
        ],
      },
      {
        id: 'sin_logique_ip',
        level: 'Tle STI2D',
        title: 'Logique Combinatoire, Bus (I2C/SPI/UART), PWM & Réseaux IPv4',
        summary: 'Portes logiques, commande MLI (PWM), protocoles embarqués et adressage IP.',
        keyPoints: [
          'Portes de base : ET (a·b), OU (a+b), NON (ā), OU-Exclusif XOR (a⊕b), NAND.',
          'Bus embarqués : I2C (2 fils SDA/SCL, adresses), SPI (4 fils MISO/MOSI/SCK/CS rapide), UART (TX/RX asynchrone).',
          'IPv4 : Adresse réseau = IP ET Masque (ex : /24 → 255.255.255.0 → 254 hôtes utilisables).',
        ],
        formulas: [
          { label: 'PWM / MLI', expr: 'α = t_ON / T   ·   Umoy = α · Umax', unit: '0 ≤ α ≤ 1' },
          { label: 'Hôtes IPv4', expr: 'Nb_hôtes = 2^(32 − CIDR) − 2', unit: 'ex: /24 ⇒ 254' },
        ],
      },
    ],
  },
  {
    id: 'architecture',
    name: 'Architecture · AC, Structures & Thermique',
    subtitle: 'Descente de charges, Poutres, Matériaux & Enveloppe thermique',
    submodules: [
      {
        id: 'ac_structures',
        level: '1ère & Tle',
        title: 'Descente de charges, Poutres & Matériaux de construction',
        summary: 'Appuis simples, charges réparties (planchers, toitures), flèche admissible et choix matériaux.',
        keyPoints: [
          'Charges permanentes (G : poids propre) + charges d’exploitation (Q : personnes, neige, vent).',
          'Modules d’Young usuels : Acier (210 GPa), Béton (50 GPa), Bambou (20 GPa), Brique (14 GPa), Chêne (12 GPa).',
          'Stabilité : contreventement (croix de Saint-André / voiles) contre le déversement latéral.',
        ],
        formulas: [
          { label: 'Cas 1 répartie', expr: 'RA = RB = qL/2 · M₀ = qL²/8 · f = 5qL⁴/(384EI)', unit: 'q en N/m' },
          { label: 'Moment quad.', expr: 'IGz = b · h³ / 12', unit: 'm⁴' },
        ],
        relatedFicheId: 'fiche12',
      },
      {
        id: 'ac_thermique',
        level: 'Tle STI2D',
        title: 'Thermique du Bâtiment : Résistance Rth, Coefficient U & Flux Φ',
        summary: 'Isolation des parois multicouches, ponts thermiques et déperditions énergétiques (RE2020).',
        keyPoints: [
          'Plus λ est faible (laine de verre ~0,035 W/m·K), meilleur est l’isolant.',
          'Paroi multicouche : Rtot = Rsi (0,13) + Σ(eᵢ / λᵢ) + Rse (0,04) en m²·K/W.',
          'Le coefficient de transmission surfacique U = 1 / Rtot doit être le plus faible possible.',
        ],
        formulas: [
          { label: 'Résistance Rth', expr: 'Rth = e / λ   (e en mètres)', unit: 'm²·K/W' },
          { label: 'Flux thermique', expr: 'Φ = U · S · ΔT = (S · ΔT) / Rtot', unit: 'W (Watts)' },
        ],
      },
      {
        id: 'ac_acoustique_lum',
        level: '1ère STI2D',
        title: 'Acoustique (dB), Éclairement (lux) & Réglementation RE2020',
        summary: 'Confort acoustique, dimensionnement lumineux des locaux et bilan carbone du bâtiment.',
        keyPoints: [
          'Acoustique : doubler la puissance sonore ajoute seulement +3 dB (échelle logarithmique).',
          'Éclairage : éclairement E (lux) = Flux lumineux (lm) / Surface (m²) ; efficacité en lm/W.',
          'RE2020 : Bbio (besoin bioclimatique), Cep (énergie primaire), Ic (impact carbone kg CO₂ eq/m²).',
        ],
        formulas: [
          { label: 'Niveau sonore', expr: 'L = 10 · log10(I / I₀)  (I₀ = 10⁻¹² W/m²)', unit: 'dB' },
          { label: 'Éclairement', expr: 'E = Φ_lum / S', unit: 'lux (lm/m²)' },
        ],
      },
    ],
  },
  {
    id: 'energie',
    name: 'Énergie · EE, Moteur CC, Stockage & Thermodynamique',
    subtitle: 'Chaîne d’énergie, Électricité, Batteries, PV & Transferts thermiques',
    submodules: [
      {
        id: 'ee_chaine_mcc',
        level: '1ère & Tle',
        title: 'Chaîne d’Énergie, Lois électriques & Moteur CC (F10)',
        summary: 'Alimenter → Distribuer → Convertir → Transmettre → Agir, schémas de mesure et modèle MCC.',
        keyPoints: [
          'Ampèremètre toujours branché en SÉRIE (I en A) · Voltmètre toujours branché en DÉRIVATION (U en V).',
          'Rendements en cascade : η_total = η₁ × η₂ × ... = Pu / Pa.',
          'MCC : E = Ke·ω et C = Kc·i (convertir K donné en mN·m/A en divisant par 1000).',
        ],
        formulas: [
          { label: 'Puissances', expr: 'Pa = U·I · Pu = C·ω · η = Pu/Pa', unit: 'W' },
          { label: 'Modèle MCC', expr: 'U = E + R·i · E = Ke·ω · C = Kc·i', unit: 'V, Ω, A' },
        ],
        relatedFicheId: 'fiche10',
      },
      {
        id: 'ee_batt_pv',
        level: '1ère & Tle',
        title: 'Stockage Batteries (DoD, SoC), Photovoltaïque & Triphasé',
        summary: 'Capacité utile des batteries (Ni-Mh vs Plomb F-City), énergie solaire et réseaux AC.',
        keyPoints: [
          'Énergie nominale E = U · Q (Wh) ; énergie utilisable = DoD × Enom (ex: DoD 80% sur Ni-Mh F-City = 11,52 kWh).',
          'Panneau PV : Puissance crête Wc à 1000 W/m², 25°C ; P_élec = E_irrad × S × η_PV.',
          'Réseau AC monophasé : P = U·I·cos(φ) (W) ; S = U·I (VA) ; Triphasé : P = √3·U·I·cos(φ).',
        ],
        formulas: [
          { label: 'Batterie', expr: 'E_nom = U · Q(Ah) · E_utile = DoD · E_nom', unit: 'Wh (1kWh=3,6MJ)' },
          { label: 'Autonomie', expr: 't(h) = E_utile(Wh) / P_charge(W)', unit: 'h' },
        ],
      },
      {
        id: 'ee_thermo_fluides',
        level: '1ère & Tle',
        title: 'Thermodynamique (Q = m·c·ΔT) & Mécanique des fluides',
        summary: 'Chaleur sensible, changement d’état, débit volumique et puissance hydraulique.',
        keyPoints: [
          'Chaleur sensible : Q = m · c · ΔT (pour l’eau liquide : c = 4185 J/(kg·K)).',
          'Débit volumique : Qv = S · v (conservation du débit S₁·v₁ = S₂·v₂).',
        ],
        formulas: [
          { label: 'Chaleur sensible', expr: 'Q = m · c · ΔT   ·   P = Q / Δt', unit: 'J et W' },
          { label: 'Fluide / Hydr.', expr: 'Qv = S · v   ·   P_hydr = ρ · g · Qv · H', unit: 'm³/s et W' },
        ],
      },
    ],
  },
  {
    id: 'energie_tp',
    name: 'TP Énergie · TP08 à TP14 bis',
    subtitle: 'Tous les Travaux Pratiques numérotés : Moteurs tri, PAC R410A, DIALux, Pompage, Volet, Éolienne/MAS, PID & Pneumatique',
    submodules: [
      {
        id: 'tp08',
        level: 'Tle STI2D',
        title: '1. TP08 — Schémas électriques & Moteurs triphasés',
        summary: 'Repères normalisés des bornes, rôles des protections Q1/Q2/F1/T1, démarrage 1 & 2 sens et double verrouillage.',
        keyPoints: [
          'Bornes à connaître par cœur : Bobine contacteur A1 - A2 · Pôles puissance 1-2, 3-4, 5-6 · Aux NO auto-maintien 13 - 14 · Aux NF verrouillage 21 - 22 (ou 61-62).',
          'Relais thermique F1 : contact NF coupure commande 95 - 96 · contact NO signalisation défaut 97 - 98 · BP Arrêt/AU NF 1 - 2 · Marche NO 3 - 4 · Voyant X1 - X2.',
          'Protections : Q1/Q2 sectionneur porte-fusibles (isoler pour consignation à vide + fusibles contre courts-circuits) ; F1 relais thermique (surcharges lentes, ouvre 95-96) ; T1 transformateur (230 V → 24 V AC sécurité commande).',
          'Double verrouillage (2 sens par inversion de 2 phases sur 3 en puissance) : verrouillage mécanique (triangle inversé entre KM1 et KM2) + verrouillage électrique (contact NF km2 devant bobine KM1 et inversement) contre court-circuit franc entre phases.',
          'Passage Manuel → Automatique : remplacer les boutons-poussoirs par des capteurs (température, hygrométrie, fin de course) pilotés par un automate ou régulateur.',
        ],
        formulas: [
          { label: 'Démarrage 1 sens', expr: 'KM = Q · /ARRET · (MARCHE + KM) · /F', unit: 'Logique' },
          { label: 'Inversion Sens 1', expr: 'KM1 = Q2 · /F1 · /S0 · (S1 + KM1) · /KM2', unit: 'Auto-maintien + Verr.' },
          { label: 'Inversion Sens 2', expr: 'KM2 = Q2 · /F1 · /S0 · (S2 + KM2) · /KM1', unit: 'Inv. 2 phases / 3' },
        ],
      },
      {
        id: 'tp09',
        level: 'Tle STI2D',
        title: '2. TP09 — Pompe à chaleur (PAC) réversible & Cycle R410A',
        summary: 'Puissance frigorifique air & fluide, COP réel vs théorique, 4 phases du cycle enthalpique P-h, vanne 4 voies et Inverter.',
        keyPoints: [
          'Piège débit Qv : dans le tableau TP, Qv est en m³/min ⇒ multiplier par 60 pour avoir des m³/h (ex : 17 m³/min = 1 020 m³/h) dans Pu = 0,34 × Qv × ΔT.',
          'COP théorique (diagramme) > COP réel (air) : le diagramme enthalpique néglige les pertes thermiques et le rendement du compresseur.',
          '4 phases du cycle P-h : 1→2 Compression (gaz BP → gaz HP chaud, ΔH_cp = H2 − H1) ; 2→3 Condensation à HP cste (liquéfaction, cède chaleur = unité ext. en mode froid, ΔH_cd = H2 − H3).',
          'Suite cycle : 3→4 Détente isenthalpique (H3 = H4, trait vertical, chute P et T) ; 4→1 Évaporation à BP cste (vaporisation, absorbe chaleur local = unité int. en froid, ΔH_évap = H1 − H4).',
          'Vanne d’inversion 4 voies : son tiroir mobile inverse le sens du fluide pour échanger les rôles des deux échangeurs (rafraîchissement ↔ chauffage).',
          'Inverter (VRV/DRV) : adapte la vitesse du compresseur (donc Qm) aux besoins sans arrêts/redémarrages · Chaîne : Réseau 230V/50Hz → Pont diodes (AC→DC) → Onduleur (DC→AC f variable).',
        ],
        formulas: [
          { label: 'Puissance air', expr: 'Pu = 0,34 × Qv(m³/h) × |T_e − T_s|', unit: 'W (Piège ×60)' },
          { label: 'Puissance fluide', expr: 'Φ₀ = Qm(kg/s) × ΔH_évap(kJ/kg)', unit: 'kW' },
          { label: 'COP réel (air)', expr: 'COP_froid = Pu / Pa  (Pa = U·I·cosφ)', unit: 'sans unité' },
          { label: 'COP diagramme', expr: 'COP_froid = Φ₀ / Φ_cp = (H1 − H4) / (H2 − H1)', unit: 'COP_théo > COP_réel' },
        ],
      },
      {
        id: 'tp10',
        level: 'Tle STI2D',
        title: '3. TP10 — Éclairage (DIALux) & Algorigrammes',
        summary: 'Dimensionnement du nombre de luminaires N (norme EN 12464), uniformité, LOR, courbe Isolux et tracé d’algorigramme.',
        keyPoints: [
          'Règle impérative : toujours arrondir le nombre de luminaires N à l’entier supérieur (ex : 10,2 → 11 luminaires).',
          'Paramètres DIALux : E = 500 lux pour bureau / salle de réunion (norme EN 12464) ; d = facteur de dépréciation (1,2 faible · 1,4 moyen · 1,6 fort) ; η = rendement LOR (ex : 80% ⇒ 0,80) ; u = utilance (ex : 0,98).',
          'LOR : rapport entre le flux lumineux sortant du luminaire et le flux émis par les lampes internes · Courbe Isolux : courbe reliant tous les points de même éclairement (en lux).',
          'Règles des algorigrammes : Ovale = Début / Fin · Rectangle = Action (verbe à l’infinitif) · Losange = Question ? avec obligatoirement 2 sorties (OUI / NON) et des flèches uniquement horizontales ou verticales.',
        ],
        formulas: [
          { label: 'Nb luminaires', expr: 'N = (E × a × b × d) / (η × F × u)', unit: 'Arrondi sup. (ceil)' },
          { label: 'Puissance tot.', expr: 'P_tot = N × P_luminaire', unit: 'W' },
          { label: 'Uniformité', expr: 'E_min / E_moy ≥ 0,4', unit: 'Norme EN 12464' },
        ],
      },
      {
        id: 'tp11',
        level: 'Tle STI2D',
        title: '4. TP11 — Système de pompage & Bilan énergétique',
        summary: 'Puissance hydraulique P_hyd = P × Q, conversion L/h → m³/s, hauteur manométrique mCE, composants et point optimal.',
        keyPoints: [
          'Conversions clés : 1 bar = 10⁵ Pa · Q(m³/s) = Q(L/h) / 3 600 000 (car 1 m³ = 1000 L et 1 h = 3600 s).',
          'Hauteur manométrique H_max : pression max délivrée exprimée en mètres de colonne d’eau (mCE), avec 1 bar ≈ 10 mCE.',
          'Composants hydrauliques : Crépine (filtre aspiration) · Clapet anti-retour (sens unique, empêche désamorçage) · Réservoir à vessie (réserve d’eau sous pression, limite démarrages fréquents + anti-coup de bélier).',
          'Suite composants : Pressostat (démarre la pompe à P_min = 2 bars et l’arrête à P_max = 2,5 bars) · Électrovanne (vanne commandée électriquement).',
          'Analyse énergétique : hors de son point de fonctionnement optimal (débit où η est maximal), le rendement s’effondre et la consommation électrique devient excessive.',
        ],
        formulas: [
          { label: 'Puissance hydr.', expr: 'P_hyd = P(Pa) × Q(m³/s)', unit: 'W (1 bar = 10⁵ Pa)' },
          { label: 'Débit SI', expr: 'Q(m³/s) = Q(L/h) / 3 600 000', unit: 'm³/s' },
          { label: 'Rendement', expr: 'η = P_hyd / P_électrique absorbée', unit: 'sans unité (%)' },
        ],
      },
      {
        id: 'tp12',
        level: 'Tle STI2D',
        title: '5. TP12 — Volet roulant (Automate & Habilitations)',
        summary: 'Équations logiques Crouzet Millénium, vitesse du volet V ≥ 3 cm/s et habilitations électriques NF C 18-510.',
        keyPoints: [
          'Automate Crouzet Millénium : /haut et /bas = capteur fin de course non atteint (porte NOT) ; /F1 = absence de défaut thermique ; /auto = commutateur en position Manuel (I6 = bouton montée, I7 = descente).',
          'Exigence TP vitesse : V ≥ 3 cm/s = 0,03 m/s (vérifier avec V = d / t et V = R × ω).',
          'Habilitations NF C 18-510 : B = Basse Tension (≤ 1000 V AC) · B0 = travaux non-électriques en zone élec · B1 = exécutant électricien.',
          'Suite habilitations : B2 = chargé de travaux (dirige chantier) · B2V = travail au voisinage · BR = chargé d’intervention générale (dépannage, mesures, consignation). Élève non habilité : interdiction d’intervenir seul sous tension.',
        ],
        formulas: [
          { label: 'KM1 (Monter)', expr: 'KM1 = /F1 · /haut · (soleil·auto + I6·/auto)', unit: 'Millénium' },
          { label: 'KM2 (Descendre)', expr: 'KM2 = /F1 · /bas · (/soleil·auto + I7·/auto)', unit: 'Millénium' },
          { label: 'Vitesse volet', expr: 'V = d / t = R × ω ≥ 0,03 m/s', unit: 'm/s (3 cm/s)' },
        ],
      },
      {
        id: 'tp13',
        level: 'Tle STI2D',
        title: '6. TP13 — Éolienne & Machine Asynchrone (MAS)',
        summary: 'Réseau 230/400 V, couplage Étoile Y, glissement g, mode moteur/génératrice, puissance du vent et limite de Betz.',
        keyPoints: [
          'Réseau 230 V / 400 V : U = V·√3 (U = 400 V composée, V = 230 V simple). Couplage Étoile Y si plaque 230/400 V sur réseau 400 V (chaque enroulement reçoit 230 V).',
          'Glissement g = (ns − n) / ns (ns = 1500 tr/min à 50 Hz) : Hyposynchrone (n < ns, g > 0) = Moteur (P > 0) ; Hypersynchrone (n > ns, g < 0) = Génératrice (P < 0 : fournit P au réseau, absorbe Q).',
          'Intérêt cos φ ≈ 1 : diminuer le courant de ligne I pour une même puissance P, réduisant les pertes par effet Joule (R·I²).',
          'Éolienne : convertir V(km/h) ÷ 3,6 → V(m/s). Limite de Betz = 16/27 ≈ 0,593 (59,3 % max récupérable). P_élec = η_global × P_méca (avec η_global ≈ 0,60). Note : certains TP utilisent la formule simplifiée P_vent = ρ·S·V³ sans ½.',
        ],
        formulas: [
          { label: 'Glissement & ω', expr: 'g = (ns − n)/ns  ·  ω = 2πn / 60', unit: 'rad/s · %' },
          { label: 'Puissances Tri', expr: 'P = √3·U·I·cosφ · Q = √3·U·I·sinφ', unit: 'W et var' },
          { label: 'Rendements MAS', expr: 'η_mot = (C·ω)/P  ·  η_gén = |P|/|C·ω|', unit: 'Ptr = C·ω' },
          { label: 'Éolienne & Betz', expr: 'P_vent = ½·ρ·S·V³ (ρ=1,225, S=πr²) · Betz 16/27', unit: 'V en m/s' },
        ],
      },
      {
        id: 'tp14',
        level: 'Tle STI2D',
        title: '7. TP14 & TP14 bis — Régulation TOR/PID & Pneumatique',
        summary: 'Régulation vs asservissement, TOR vs PID, réponse indicielle (εs, A1, TM, TPR), distributeurs 4/2–3/2, RDU et diagnostic pannes.',
        keyPoints: [
          'Régulation (maintien consigne cste face perturbations) vs Asservissement (suivi consigne variable). Boucle fermée : Consigne → Comparateur → Correcteur → Pré-actionneur → Actionneur → Grandeur physique + Capteur PT100 (4–20 mA).',
          'TOR (Tout Ou Rien) : commutation 0/100%, oscillations inévitables par inertie. PID : P (rapidité), I (annule erreur statique εs), D (anticipe et freine dépassement).',
          '3 critères de performance : Rapidité (TM à 90% et TPR à 100% 1re fois), Précision (erreur statique εs), Stabilité (1er dépassement A1 % = (Pic − Finale)/Finale × 100).',
          'Pneumatique (TP14 bis) : Vérin Double Effet (DE) ↔ Distributeur 4/2 (ou 5/2) bistable ; Vérin Simple Effet (SE) ↔ Distributeur 3/2 monostable à rappel ressort.',
          'RDU (réducteur de débit unidirectionnel) : toujours monté sur l’échappement pour freiner la sortie d’air et obtenir un mouvement fluide sans à-coups.',
          'Diagnostic de pannes : action réalisée mais cycle bloqué ⇒ défaut capteur ou câblage ; ordre envoyé mais vérin immobile ⇒ défaut énergie pneumatique, pré-actionneur ou actionneur.',
        ],
        formulas: [
          { label: 'Dépassement A1', expr: 'A1 (%) = ((Val_pic − Val_finale) / Val_finale) × 100', unit: '%' },
          { label: 'Erreur statique', expr: 'εs = Consigne − Valeur_finale', unit: 'Grandeur' },
          { label: 'Pneumatique', expr: 'P = F / S  (et F = P × S)', unit: 'Pa, N, m²' },
        ],
      },
    ],
  },
  {
    id: 'tronc_commun',
    name: 'Tronc Commun · 1ère IT & Tle I2D (SysML, TP F-City, Défs)',
    subtitle: 'Ingénierie système SysML, Analyse fonctionnelle, TD F-City & Glossaire complet',
    submodules: [
      {
        id: 'tc_sysml',
        level: '1ère STI2D',
        title: 'Analyse Fonctionnelle & Diagrammes SysML',
        summary: 'Expression du besoin (Bête à cornes), diagramme Pieuvre, FAST et les 9 diagrammes SysML.',
        keyPoints: [
          'Bête à cornes : À qui rend-il service ? Sur quoi agit-il ? Dans quel but ?',
          'Pieuvre : Fonctions Principales FP (relient 2 milieux via le système) et Contraintes FC (1 milieu → système).',
          'SysML : req (Exigences), uc (Cas d’utilisation), bdd (Définition blocs), ibd (Bloc interne flux M/E/I), stm (États).',
        ],
        formulas: [
          { label: 'Cahier des charges', expr: 'Critère + Niveau + Flexibilité (F0..F3)', unit: 'CdCF' },
        ],
      },
      {
        id: 'tc_fcity',
        level: 'Tle STI2D',
        title: 'TD Voiture Électrique F-City (Synthèse complète DT1–DT5)',
        summary: 'Montée 10%, réducteur Z1..Z4, traînée aérodynamique, statique bras arrière et autonomie.',
        keyPoints: [
          'k = (17×13)/(50×44) ≈ 0,10045 · R = 0,278 m · ηT = 0,95 · λ = 0,0104 m.',
          'Montée 10% à 10 km/h (870 kg) : T_roues = 325,4 N·m ⇒ T_mot = 34,4 N·m, ωm = 99,5 rd/s, Pmot = 3,41 kW.',
          'Bras arrière (Q3.4) : 1 cm = 750 N, dynamique fermé 3 forces concourantes en I.',
        ],
        formulas: [
          { label: 'Couple roues', expr: 'Tr = λmg·cosα + Rma + Rmgsinα + R·Faéro', unit: 'N·m' },
          { label: 'Moteur', expr: 'Tmot = (Tr · k) / ηT · ωm = V / (R · k)', unit: 'N·m · rad/s' },
        ],
        relatedFicheId: 'td_fcity',
      },
      {
        id: 'tc_defs',
        level: '1ère & Tle',
        title: 'Toutes les Définitions & Unités SI indispensables au DS',
        summary: 'Ondes (modulant/porteur/modulé), Statique (BAME/PFS/PAM), RDM (Hooke), Élec (I, U, R, E) et ACV.',
        keyPoints: [
          'Conversions clés : 1 m/s = 3,6 km/h · 1 GPa = 1000 MPa = 10⁹ Pa · 1 kWh = 3,6 MJ · 1 octet = 8 bits.',
          'Moteur CC : mN·m/A ÷ 1000 → N·m/A · Régime : ω = 2πN / 60.',
        ],
        formulas: [
          { label: 'Conversions', expr: '1 kWh = 3,6 MJ · 1 MPa = 1 N/mm²', unit: 'SI' },
        ],
      },
    ],
  },
];
