export interface CourseFormulaRow {
  label: string;
  expr: string;
  unit: string;
  eqId?: string;
}

export interface MathsChapter {
  id: 'degre2' | 'derivation' | 'primitives' | 'complexes_trigo' | 'exp_ln' | 'suites_probas';
  shortTitle: string;
  level: '1ère STI2D' | 'Tle STI2D' | '1ère & Tle';
  title: string;
  summary: string;
  keyPoints: string[];
  formulas: CourseFormulaRow[];
  dsTips: string[];
}

export interface PhysiqueChapter {
  id: 'meca_energie' | 'thermo_transferts' | 'elec_ac_rc' | 'ondes_acoustique' | 'chimie_materiaux';
  shortTitle: string;
  level: '1ère STI2D' | 'Tle STI2D' | '1ère & Tle';
  title: string;
  summary: string;
  keyPoints: string[];
  formulas: CourseFormulaRow[];
  dsTips: string[];
}

export const MATHS_CHAPTERS: MathsChapter[] = [
  {
    id: 'degre2',
    shortTitle: '2nd Degré & Paraboles',
    level: '1ère STI2D',
    title: 'Polynômes du 2nd degré, Discriminant Δ & Signe',
    summary:
      'Résolution dans ℝ et ℂ de ax² + bx + c = 0, forme canonique, factorisation et tableau de signes pour l’étude de systèmes.',
    keyPoints: [
      'Forme développée : f(x) = ax² + bx + c (a ≠ 0). Sommet S(α ; β) avec α = −b/(2a) et β = f(α).',
      'Si Δ > 0 : deux racines réelles x₁ = (−b−√Δ)/(2a) et x₂ = (−b+√Δ)/(2a). Signe de a à l’extérieur des racines.',
      'Si Δ = 0 : racine double x₀ = −b/(2a). Factorisation a(x − x₀)².',
      'Si Δ < 0 (Tle) : deux racines complexes conjuguées z₁,₂ = (−b ± i√|Δ|)/(2a).',
    ],
    formulas: [
      { label: 'Discriminant', expr: 'Δ = b² − 4·a·c', unit: 'Signe de Δ' },
      { label: 'Racines réelles', expr: 'x₁,₂ = (−b ± √Δ) / (2·a)', unit: 'si Δ ≥ 0' },
      { label: 'Sommet S(α;β)', expr: 'α = −b / (2·a) · β = f(α)', unit: 'Extremum' },
      { label: 'Taux variation', expr: 'm = (y₂ − y₁) / Δx', unit: 'Pente', eqId: 'math_taux_var' },
    ],
    dsTips: [
      'En DS de mécanique ou électricité, vérifier toujours que la solution x trouvée est physiquement admissible (ex : temps t > 0).',
      'Somme et produit des racines : x₁ + x₂ = −b/a et x₁·x₂ = c/a (utile pour vérifier un calcul de tête).',
    ],
  },
  {
    id: 'derivation',
    shortTitle: 'Dérivation & Tangentes',
    level: '1ère & Tle',
    title: 'Nombre dérivé, Fonctions dérivées & Variations',
    summary:
      'Lien entre signe de f′(x) et variations de f, équation de la tangente et dérivation des fonctions composées en STI2D.',
    keyPoints: [
      'Le nombre dérivé f′(a) est le coefficient directeur de la tangente à la courbe au point d’abscisse a.',
      'Équation de la tangente en a : y = f′(a)·(x − a) + f(a).',
      'Dérivée positive ⇒ f strictement croissante · Dérivée nulle avec changement de signe ⇒ extremum local.',
      'En physique STI2D : vitesse v(t) = dx/dt et courant condensateur i(t) = C · dU/dt.',
    ],
    formulas: [
      { label: 'Puissance xⁿ', expr: '(xⁿ)′ = n · xⁿ⁻¹', unit: 'n ∈ ℤ' },
      { label: 'Produit u·v', expr: '(u · v)′ = u′·v + u·v′', unit: 'Fonctions' },
      { label: 'Quotient u/v', expr: '(u / v)′ = (u′·v − u·v′) / v²', unit: 'v ≠ 0' },
      { label: 'Composée g(ax+b)', expr: '[g(ax+b)]′ = a · g′(ax+b)', unit: 'Ex: (eᵃᵗ)′ = a·eᵃᵗ' },
    ],
    dsTips: [
      'Ne pas oublier le facteur "a" lors de la dérivation de e^(−t/τ) : la dérivée vaut (−1/τ)·e^(−t/τ) !',
      'Pour étudier une variation, toujours factoriser f′(x) et dresser le tableau de signes complet.',
    ],
  },
  {
    id: 'primitives',
    shortTitle: 'Primitives & Intégrales',
    level: 'Tle STI2D',
    title: 'Primitives usuelles, Calcul intégral & Valeur moyenne',
    summary:
      'Aire sous la courbe, valeur moyenne d’un signal périodique et travail ou énergie cumulée par intégration.',
    keyPoints: [
      'F est une primitive de f sur I si F′(x) = f(x) sur I (à une constante + C près).',
      'Théorème fondamental : ∫ₐᵇ f(x) dx = [F(x)]ₐᵇ = F(b) − F(a).',
      'Valeur moyenne sur [a ; b] : μ = [1 / (b − a)] · ∫ₐᵇ f(t) dt (ex : tension moyenne Umoy = α·Umax pour un signal PWM).',
    ],
    formulas: [
      { label: 'Intégrale définie', expr: '∫ₐᵇ f(x) dx = F(b) − F(a)', unit: 'u.a.' },
      { label: 'Primitive xⁿ', expr: '∫ xⁿ dx = xⁿ⁺¹ / (n + 1)', unit: 'n ≠ −1' },
      { label: 'Primitive 1/x', expr: '∫ (1/x) dx = ln(x)', unit: 'x > 0' },
      { label: 'Valeur moyenne', expr: 'μ = (1 / (b − a)) · ∫ₐᵇ f(t) dt', unit: 'Signaux STI2D' },
    ],
    dsTips: [
      'Pour vérifier une primitive F(x) trouvée, redérivez-la immédiatement : vous devez retrouver f(x).',
      'Attention au signe de l’intégrale : si f(x) < 0 sur [a ; b], ∫ₐᵇ f(x)dx est négative (l’aire géométrique vaut −∫ₐᵇ f(x)dx).',
    ],
  },
  {
    id: 'complexes_trigo',
    shortTitle: 'Complexes & Trigonométrie',
    level: '1ère & Tle',
    title: 'Nombres complexes (j² = −1), Cercle trigonométrique & Vecteurs',
    summary:
      'Formes algébrique, trigonométrique et exponentielle (très utiles en électricité AC avec j), cercle trigonométrique et produit scalaire.',
    keyPoints: [
      'Unité imaginaire : i² = −1 (notée j en électricité/SIN pour éviter la confusion avec le courant i).',
      'Forme algébrique z = a + ib · Module |z| = √(a² + b²) · Argument θ tel que cosθ = a/|z| et sinθ = b/|z|.',
      'Forme exponentielle : z = r·e^(iθ) = r(cosθ + i·sinθ). En multiplication : r₁r₂·e^(i(θ₁+θ₂)).',
      'Produit scalaire : u·v = x·x′ + y·y′ = ‖u‖·‖v‖·cos(u,v). Nul si vecteurs orthogonaux.',
    ],
    formulas: [
      { label: 'Module / Norme', expr: '|z| = √(a² + b²)', unit: 'Pythagore', eqId: 'math_pythagore' },
      { label: 'Forme expo.', expr: 'z = r · e^(iθ) = r·(cosθ + i·sinθ)', unit: 'θ en rad' },
      { label: 'Formules Euler', expr: 'cosθ = (e^(iθ)+e^(−iθ))/2 · sinθ = (e^(iθ)−e^(−iθ))/(2i)', unit: 'Ondes' },
      { label: 'Produit scalaire', expr: 'u·v = xx′ + yy′ = ‖u‖·‖v‖·cos(θ)', unit: 'Travail W' },
    ],
    dsTips: [
      'Attention aux quadrants pour atan2(b, a) : si a < 0 et b > 0, θ ∈ ]π/2 ; π] (ne pas oublier +π par rapport à arctan(b/a)).',
      'Pour les sinusoïdes : ω = 2πf, période T = 1/f et valeurs remarquables π/6 (30°), π/4 (45°), π/3 (60°).',
    ],
  },
  {
    id: 'exp_ln',
    shortTitle: 'Exponentielle & Logarithmes',
    level: '1ère & Tle',
    title: 'Fonctions exp(x), ln(x) et log₁₀ (Décibels & Charge RC)',
    summary:
      'Équations différentielles du 1er ordre (charge/décharge condensateur, refroidissement), logarithme népérien ln et logarithme décimal log₁₀.',
    keyPoints: [
      'Propriétés algébriques : e^(a+b) = eᵃ·eᵇ, ln(a·b) = ln(a) + ln(b), ln(aⁿ) = n·ln(a), ln(eˣ) = x.',
      'Résolution de y′ = a·y + b : solution générale y(t) = C·e^(at) − b/a (ex : Uc(t) = E·(1 − e^(−t/τ))).',
      'Logarithme décimal : log₁₀(10ⁿ) = n · Utilisé en acoustique L = 10·log₁₀(I/I₀) et en pH = −log₁₀[H₃O⁺].',
    ],
    formulas: [
      { label: 'Dérivées', expr: '(eˣ)′ = eˣ  ·  (ln x)′ = 1/x', unit: 'x > 0 pour ln' },
      { label: 'Équation exp.', expr: 'eᵃ = b ⇔ a = ln(b)', unit: 'b > 0' },
      { label: 'Charge RC (1er ordre)', expr: 'u(t) = E · (1 − e^(−t / τ))', unit: 'τ = R·C (s)', eqId: 'phys_rc' },
      { label: 'Log décimal', expr: 'log₁₀(x) = ln(x) / ln(10)', unit: 'dB et pH' },
    ],
    dsTips: [
      'Dans les circuits RC ou thermiques : à t = τ, le système a atteint 63,2 % de son régime permanent ; à t = 5τ, il atteint 99,3 %.',
      'Sur la calculatrice : "ln" est le logarithme népérien (base e) et "log" est le logarithme décimal (base 10).',
    ],
  },
  {
    id: 'suites_probas',
    shortTitle: 'Suites & Probabilités',
    level: '1ère & Tle',
    title: 'Suites arithmétiques/géométriques & Lois de probabilité',
    summary:
      'Modélisation discrète (intérêts, amortissements, signaux échantillonnés) et variables aléatoires en contrôle qualité.',
    keyPoints: [
      'Suite arithmétique : uₙ₊₁ = uₙ + r ⇒ uₙ = u₀ + n·r. Somme : S = (nb termes) × (premier + dernier) / 2.',
      'Suite géométrique : uₙ₊₁ = q·uₙ ⇒ uₙ = u₀·qⁿ. Si 0 < q < 1, lim uₙ = 0. Somme : u₀·(1 − q^(n+1))/(1 − q).',
      'Loi binomiale B(n, p) : P(X = k) = C(n,k)·pᵏ·(1−p)ⁿ⁻ᵏ · Espérance E(X) = n·p · Écart-type σ = √(np(1−p)).',
    ],
    formulas: [
      { label: 'Arithmétique', expr: 'uₙ = u₀ + n·r', unit: 'raison r' },
      { label: 'Géométrique', expr: 'uₙ = u₀ · qⁿ', unit: 'raison q ≠ 1' },
      { label: 'Somme géom.', expr: 'Sₙ = u₀ · (1 − qⁿ⁺¹) / (1 − q)', unit: 'q ≠ 1' },
      { label: 'Binomiale', expr: 'E(X) = n · p · σ = √(n·p·(1−p))', unit: 'B(n, p)' },
    ],
    dsTips: [
      'Pour prouver qu’une suite est géométrique en DS : calculer le quotient uₙ₊₁ / uₙ et montrer qu’il est constant (= q).',
      'Bien identifier u₀ vs u₁ dans l’énoncé pour ne pas se décaler d’un rang dans l’exposant.',
    ],
  },
];

export const DERIVATIVES_PRIMITIVES_TABLE = [
  { fn: 'k (constante)', deriv: '0', prim: 'k · x' },
  { fn: 'x', deriv: '1', prim: 'x² / 2' },
  { fn: 'xⁿ (n ∈ ℕ*)', deriv: 'n · xⁿ⁻¹', prim: 'xⁿ⁺¹ / (n + 1)' },
  { fn: '1 / x (x > 0)', deriv: '−1 / x²', prim: 'ln(x)' },
  { fn: '√x (x > 0)', deriv: '1 / (2√x)', prim: '(2/3) · x√x' },
  { fn: 'eᵃˣ', deriv: 'a · eᵃˣ', prim: '(1/a) · eᵃˣ' },
  { fn: 'ln(x)', deriv: '1 / x', prim: 'x·ln(x) − x' },
  { fn: 'cos(ωt)', deriv: '−ω · sin(ωt)', prim: '(1/ω) · sin(ωt)' },
  { fn: 'sin(ωt)', deriv: 'ω · cos(ωt)', prim: '−(1/ω) · cos(ωt)' },
];

export const TRIGO_VALUES_TABLE = [
  { deg: '0°', rad: '0', cos: '1', sin: '0', tan: '0' },
  { deg: '30°', rad: 'π/6', cos: '√3 / 2', sin: '1 / 2', tan: '1 / √3' },
  { deg: '45°', rad: 'π/4', cos: '√2 / 2', sin: '√2 / 2', tan: '1' },
  { deg: '60°', rad: 'π/3', cos: '1 / 2', sin: '√3 / 2', tan: '√3' },
  { deg: '90°', rad: 'π/2', cos: '0', sin: '1', tan: '∞' },
  { deg: '180°', rad: 'π', cos: '−1', sin: '0', tan: '0' },
];

export const PHYSIQUE_CHAPTERS: PhysiqueChapter[] = [
  {
    id: 'meca_energie',
    shortTitle: 'Mécanique, Énergie & Fluides',
    level: '1ère & Tle',
    title: 'Énergies Ec/Ep/Em, Travail d’une force, Pression & Débit',
    summary:
      'Conservation de l’énergie mécanique, puissance instantanée, dynamique des fluides incompressibles et statique des fluides.',
    keyPoints: [
      'Énergie cinétique Ec = ½·m·v² · Énergie potentielle Ep = m·g·h · Énergie mécanique Em = Ec + Ep.',
      'En l’absence de frottement, Em se conserve : ΔEc + ΔEp = 0 ⇒ v = √(2·g·h) en chute libre.',
      'Travail d’une force constante : W = F · d · cos(α) (en Joules). Puissance P = W / Δt = F · v.',
      'Fluides : Conservation du débit Qv = S·v = constante · Pression hydrostatique p = p₀ + ρ·g·h (ρ_eau = 1000 kg/m³).',
    ],
    formulas: [
      { label: 'Énergie cinétique', expr: 'Ec = ½ · m · v²', unit: 'J (m kg, v m/s)', eqId: 'phys_ec' },
      { label: 'Énergie potentielle', expr: 'Ep = m · g · h', unit: 'J (g=9,81 m/s²)', eqId: 'phys_ep' },
      { label: 'Poids / Pression', expr: 'P = m·g · p = F / S', unit: 'N · Pa (1 bar = 10⁵ Pa)', eqId: 'meca_verin' },
      { label: 'Débit volumique', expr: 'Qv = S · v', unit: 'm³/s (1 m³/s = 1000 L/s)', eqId: 'phys_debit' },
    ],
    dsTips: [
      'Convertir toujours la vitesse de km/h vers m/s en divisant par 3,6 avant de calculer Ec = ½mv².',
      '1 bar = 10⁵ Pa = 0,1 MPa = 0,1 N/mm² : retenir ce lien pour les exercices de vérins et d’hydraulique.',
    ],
  },
  {
    id: 'thermo_transferts',
    shortTitle: 'Thermodynamique & Transferts',
    level: '1ère & Tle',
    title: 'Premier Principe, Chaleur Q=m·c·ΔT & Transferts thermiques',
    summary:
      'Bilans énergétiques thermiques, changements d’état, conduction/convection/rayonnement et rendement des machines thermiques.',
    keyPoints: [
      '1er principe de la thermodynamique : ΔU = W + Q (variation d’énergie interne = Travail + Chaleur reçus).',
      'Chaleur sensible (sans changement d’état) : Q = m · c · ΔT (eau liquide : c = 4185 J/(kg·K)).',
      'Chaleur latente (fusion/vaporisation) : Q = m · L (ex : L_vap eau ≈ 2257 kJ/kg).',
      'Conduction à travers une paroi : Rth = e / λ · Flux Φ = U·S·ΔT = ΔT / Rtot (en Watts).',
    ],
    formulas: [
      { label: 'Chaleur sensible', expr: 'Q = m · c · ΔT', unit: 'J · kg · J/(kg·K) · K', eqId: 'therm_chaleur' },
      { label: 'Flux paroi', expr: 'Φ = U · S · ΔT = S·ΔT / Rtot', unit: 'W · m² · K', eqId: 'therm_flux' },
      { label: 'Résistance Rth', expr: 'Rth = e / λ', unit: 'm²·K/W (e en m)', eqId: 'therm_flux' },
      { label: 'Rendement Carnot', expr: 'η_max = 1 − (T_froid / T_chaud)', unit: 'T en Kelvin (+273,15)' },
    ],
    dsTips: [
      'Pour Carnot (η_max), convertir IMPÉRATIVEMENT les températures en Kelvin : T(K) = θ(°C) + 273,15.',
      'Pour un écart ΔT, ΔT(K) = Δθ(°C) : inutile d’ajouter 273,15 quand on fait une soustraction !',
    ],
  },
  {
    id: 'elec_ac_rc',
    shortTitle: 'Électricité AC/DC & Dipôle RC',
    level: '1ère & Tle',
    title: 'Lois électriques, Pont diviseur, Régime sinusoïdal AC & RC',
    summary:
      'Loi d’Ohm, lois de Kirchhoff (nœuds/mailles), diviseur de tension, puissances active/apparente en mono & triphasé, charge RC.',
    keyPoints: [
      'Loi des mailles : somme algébrique des tensions = 0 · Loi des nœuds : Σ I_entrants = Σ I_sortants.',
      'Pont diviseur de tension à vide : U_s = U_e · R₂ / (R₁ + R₂).',
      'Régime sinusoïdal AC : P = U·I·cos(φ) (W active), S = U·I (VA apparente), Q = U·I·sin(φ) (var réactive).',
      'En triphasé équilibré : P = √3 · U · I · cos(φ) (avec U = tension composée entre phases = 400 V en France).',
    ],
    formulas: [
      { label: 'Loi d’Ohm', expr: 'U = R · I · P_joule = R · I²', unit: 'V, Ω, A, W', eqId: 'phys_ohm' },
      { label: 'Puissance DC', expr: 'P = U · I  ·  E = P · t', unit: 'W et J (ou Wh)', eqId: 'elec_puissance' },
      { label: 'AC Monophasé', expr: 'P = U · I · cos(φ) · S = U · I', unit: 'W et VA', eqId: 'phys_ac_mono' },
      { label: 'Constante RC', expr: 'τ = R · C', unit: 's (Ω × F)', eqId: 'phys_rc' },
    ],
    dsTips: [
      'Un facteur de puissance cos(φ) proche de 1 limite les pertes en ligne et le courant appelé.',
      'Pensez à convertir mA → A (×10⁻³), kΩ → Ω (×10³) et µF → F (×10⁻⁶).',
    ],
  },
  {
    id: 'ondes_acoustique',
    shortTitle: 'Ondes, Acoustique & Lumière',
    level: '1ère & Tle',
    title: 'Propagation λ = c/f, Acoustique (dB), Optique & Éclairement',
    summary:
      'Ondes mécaniques et électromagnétiques, décibels acoustiques, atténuation géométrique et photométrie (lux, lumen).',
    keyPoints: [
      'Double périodicité : temporelle T = 1/f (s) et spatiale λ = c·T = c / f (m).',
      'Lumière / Ondes EM dans le vide : c = 3,00 × 10⁸ m/s · Son dans l’air (20°C) : v ≈ 340 m/s.',
      'Niveau sonore : L = 10·log₁₀(I / I₀) avec I₀ = 10⁻¹² W/m². Doubler l’intensité = +3 dB ; doubler la distance = −6 dB.',
      'Photométrie : Éclairement E (lux) = Φ_lumineux (lm) / Surface (m²).',
    ],
    formulas: [
      { label: 'Longueur d’onde', expr: 'λ = c / f = v · T', unit: 'm, m/s, Hz', eqId: 'onde_lambda' },
      { label: 'Niveau sonore', expr: 'L = 10 · log₁₀(I / I₀)', unit: 'dB (I₀ = 10⁻¹² W/m²)' },
      { label: 'Éclairement', expr: 'E = Φ_lum / S', unit: 'lux = lm/m²', eqId: 'phys_eclairement' },
      { label: 'Snell-Descartes', expr: 'n₁ · sin(i₁) = n₂ · sin(i₂)', unit: 'Réfraction' },
    ],
    dsTips: [
      'Deux sources sonores identiques de 70 dB chacune produisent 73 dB ensemble (et NON 140 dB !).',
      'Dans les fibres optiques, le cœur a un indice n₁ > n₂ (gaine) pour assurer la réflexion totale.',
    ],
  },
  {
    id: 'chimie_materiaux',
    shortTitle: 'Chimie, pH, Redox & Matériaux',
    level: '1ère & Tle',
    title: 'Quantité de matière, pH, Combustion, Piles Redox & Matériaux',
    summary:
      'Moles et concentrations, acidité pH, stœchiométrie de combustion (bilan CO₂), accumulateurs/piles et corrosion.',
    keyPoints: [
      'Quantité de matière : n = m / M (solide) · C = n / V (solution en mol/L) · Volume molaire gaz Vm ≈ 24 L/mol à 20°C.',
      'Échelle de pH (0 à 14) : pH = −log₁₀([H₃O⁺]) ⇔ [H₃O⁺] = 10^(−pH) mol/L. pH < 7 acide, = 7 neutre, > 7 basique.',
      'Oxydoréduction (piles & batteries) : Oxydation à l’Anode (perte d’e⁻), Réduction à la Cathode (gain d’e⁻).',
      'Capacité faradique : Q = n(e⁻)·F avec F = 96 500 C/mol (1 Ah = 3 600 C).',
    ],
    formulas: [
      { label: 'Quantité de matière', expr: 'n = m / M', unit: 'mol · g · g/mol', eqId: 'phys_quantite_matiere' },
      { label: 'Concentration', expr: 'C = n / V', unit: 'mol/L · mol · L', eqId: 'phys_concentration' },
      { label: 'pH solution', expr: 'pH = −log₁₀([H₃O⁺])', unit: '[H₃O⁺] en mol/L' },
      { label: 'Capacité pile', expr: 'Q = n(e⁻) · F = I · Δt', unit: 'C (F = 96 500 C/mol)' },
    ],
    dsTips: [
      'En combustion complète d’un alcane CₙH₂ₙ₊₂ : chaque mole de carburant libère n moles de CO₂ (M_CO2 = 44 g/mol).',
      'Moyen mnémotechnique Redox : "Anode = Oxydation" (deux voyelles), "Cathode = Réduction" (deux consonnes).',
    ],
  },
];

export const PHYSICS_CONSTANTS_TABLE = [
  { symbol: 'g', name: 'Intensité de pesanteur terrestre', value: '9,81 m/s² (ou N/kg)' },
  { symbol: 'c', name: 'Célérité lumière / ondes EM (vide)', value: '3,00 × 10⁸ m/s' },
  { symbol: 'v_son', name: 'Vitesse du son dans l’air (20°C)', value: '340 m/s' },
  { symbol: 'c_eau', name: 'Capacité thermique eau liquide', value: '4 185 J/(kg·K)' },
  { symbol: 'I₀', name: 'Seuil d’audibilité acoustique', value: '10⁻¹² W/m² (0 dB)' },
  { symbol: 'F', name: 'Constante de Faraday (1 mol e⁻)', value: '96 500 C/mol' },
  { symbol: 'N_A', name: 'Constante d’Avogadro', value: '6,022 × 10²³ mol⁻¹' },
  { symbol: 'M(H,C,O)', name: 'Masses molaires atomiques', value: 'H = 1 · C = 12 · O = 16 g/mol' },
];
