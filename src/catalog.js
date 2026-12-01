// Complete curated dataset of 18 historical & theoretical Perpetual Motion Machines
// Wing I (I–IX): First Kind — Violates Conservation of Energy (First Law)
// Wing II (X–XVIII): Second Kind — Violates Entropy Increase / Kelvin–Planck (Second Law)

export const EXHIBITS = [
  // ==================== FIRST KIND (I–IX) ====================
  {
    id: 'bhaskara',
    numeral: 'I',
    kind: 1,
    name: "Bhāskara's Mercury Wheel",
    shortName: "Bhāskara Wheel",
    inventor: 'Bhāskara II (Bhāskarācārya)',
    year: 'c. 1150',
    origin: 'Ujjain, India',
    category: 'OVERBALANCED GRAVITY',
    lawTag: 'Violates 1st Law',
    equationHTML: '∑ τ<sub>i</sub> = ∑ r<sub>i</sub> × m<sub>i</sub>g = 0 &nbsp;⇒&nbsp; ∮ <b>F</b>·d<b>r</b> = 0',
    dreamClaim:
      'Twelve curved tubes partially filled with dense liquid mercury are set obliquely around the rim. As the wheel turns, mercury flows outward toward the rim on the descending side and inward near the axle on the ascending side—supposedly creating a perpetual clockwise torque imbalance.',
    realityRefutation:
      'Gravity is a conservative force field. Although mercury slugs on the descending side enjoy a larger lever arm, fewer tubes reside on that half than cluster near the ascending side. The net center of mass always sits directly below the axle, yielding zero net torque once initial kinetic energy dissipates.',
    quote:
      '“Make a wheel of light wood and in its circumference put hollow rods… half filled with mercury; the wheel will then turn of itself.” — Siddhānta Śiromaṇi (c. 1150)',
    param: {
      label: 'Axle Friction & Drag',
      min: 0.05,
      max: 1.0,
      default: 0.35,
      format: (v) => `${(v * 100).toFixed(0)}%`,
      hint: 'In Physical Reality, lower friction prolongs damped rocking around the true center-of-mass minimum, yet never sustains rotation.'
    },
    metrics: ['Net Torque', 'Kinetic Energy', 'COM Offset Δx'],
    camera: { pos: [0.4, 2.35, 5.4], target: [0, 1.9, 0] }
  },
  {
    id: 'villard',
    numeral: 'II',
    kind: 1,
    name: "Villard's Hammer Wheel",
    shortName: 'Villard Hammers',
    inventor: 'Villard de Honnecourt',
    year: 'c. 1235',
    origin: 'Picardy, France',
    category: 'ARTICULATED OVERBALANCE',
    lawTag: 'Violates 1st Law',
    equationHTML: 'E<sub>mech</sub> = ½ Iω² + ∑ m<sub>i</sub>gy<sub>i</sub> ≤ E<sub>0</sub>',
    dreamClaim:
      'An odd number (seven) of hinged wooden mallets dangle from the rim. On the right side they swing outward to maximize leverage; on the left they fold down against the rim. Because seven is odd, Villard hoped there would always be four mallets on one side and three on the other.',
    realityRefutation:
      'When each mallet flips over the top, its sudden impact dissipates kinetic energy as sound and heat, while the four-versus-three asymmetry is exactly cancelled by the steeper angles of the descending mallets. At rest, the seven masses settle into a static potential-energy trough.',
    quote:
      '“Many a time have skillful workmen tried to contrive a wheel that shall turn of itself: here is a way to make such by means of an uneven number of mallets.” — Villard’s Portfolio (c. 1235)',
    param: {
      label: 'Pivot & Impact Damping',
      min: 0.05,
      max: 1.0,
      default: 0.38,
      format: (v) => `${(v * 100).toFixed(0)}%`,
      hint: 'Each clack of a hinged mallet converts kinetic energy irreversibly into heat and vibration.'
    },
    metrics: ['Net Torque', 'Angular Speed', 'Dissipated Heat'],
    camera: { pos: [0.6, 2.3, 5.5], target: [0, 1.9, 0] }
  },
  {
    id: 'leonardo',
    numeral: 'III',
    kind: 1,
    name: "Leonardo's Rolling-Ball Wheel",
    shortName: 'Da Vinci Wheel',
    inventor: 'Leonardo da Vinci',
    year: 'c. 1494',
    origin: 'Milan, Italy',
    category: 'CURVED-CHAMBER GRAVITY',
    lawTag: 'Violates 1st Law',
    equationHTML: 'ΔU<sub>grav</sub> = −mg∮ dz = 0',
    dreamClaim:
      'Curved internal pockets guide heavy bronze spheres out toward the perimeter on the falling side and inward toward the hub on the rising side, seeking a silent, continuous gravitational imbalance without noisy exterior hinges.',
    realityRefutation:
      'Leonardo himself carefully calculated the static moments of every ball and proved that the center of gravity of the ensemble cannot be kept ahead of the vertical plumb line. After a few oscillations, the spheres lock into equilibrium.',
    quote:
      '“O ye seekers after perpetual motion, how many vain chimeras have you pursued in the like quest? Go and take your place with the alchemists.” — Leonardo da Vinci, Codex Forster II (1494)',
    param: {
      label: 'Rolling Resistance',
      min: 0.05,
      max: 1.0,
      default: 0.3,
      format: (v) => `${(v * 100).toFixed(0)}%`,
      hint: 'Even near-zero rolling resistance cannot overcome the zero closed-loop work integral of gravity.'
    },
    metrics: ['Torque Moment', 'Ball Speed', 'COM Angle'],
    camera: { pos: [0.3, 2.25, 5.3], target: [0, 1.9, 0] }
  },
  {
    id: 'stevin',
    numeral: 'IV',
    kind: 1,
    name: "Simon Stevin's Clootcrans",
    shortName: 'Stevin Wreath',
    inventor: 'Simon Stevin',
    year: '1586',
    origin: 'Leiden, Flanders',
    category: 'INCLINED-PLANE STATICS',
    lawTag: 'Proof of 1st Law',
    equationHTML: 'F<sub>∥1</sub> = 4mg sin 30° = 2mg sin 60°·(√3/…) ⇒ ∑ F<sub>∥</sub> = 0',
    dreamClaim:
      'Four heavy brass spheres rest on the longer gentle incline while only two sit on the steeper right incline. Naively, the four spheres might seem heavy enough to drag the closed wreath perpetually leftward down the gentle ramp.',
    realityRefutation:
      'Stevin inverted the fallacy into one of physics’ most elegant proofs: since the hanging lower catenary is symmetric and perpetual motion is impossible, the four balls on the gentle slope MUST exactly balance the two balls on the steep slope—deriving the law of inclined planes (sin θ = h/L).',
    quote:
      '“Wonder en is gheen wonder.” (What appears a wonder is no wonder at all.) — Simon Stevin, De Beghinselen der Weeghconst (1586)',
    param: {
      label: 'Chain Damping',
      min: 0.05,
      max: 1.0,
      default: 0.32,
      format: (v) => `${(v * 100).toFixed(0)}%`,
      hint: 'Click Perturb/Kick in Reality mode: the wreath glides freely along the prism and coasts symmetrically to rest.'
    },
    metrics: ['Left Slope Force', 'Right Slope Force', 'Net Tangential F'],
    camera: { pos: [0.3, 2.15, 5.4], target: [0, 1.75, 0] }
  },
  {
    id: 'fludd',
    numeral: 'V',
    kind: 1,
    name: "Robert Fludd's Watermill",
    shortName: 'Fludd Mill',
    inventor: 'Robert Fludd',
    year: '1618',
    origin: 'London, England',
    category: 'CLOSED-LOOP HYDRAULICS',
    lawTag: 'Violates 1st Law',
    equationHTML: 'P<sub>pump</sub> = ρgQ H / η<sub>s</sub> &gt; η<sub>w</sub> ρgQ H = P<sub>wheel</sub>',
    dreamClaim:
      'Water from an elevated cistern cascades onto an overshot millwheel, which turns millstones while simultaneously gearing a helical Archimedes screw to pump the exact same water back up into the cistern forever.',
    realityRefutation:
      'To lift a mass m of water back to height H requires at minimum m g H of work, plus gear friction, turbulence, and leakage losses. Because the falling water can yield at most η·m g H (with η < 1), the cistern drains faster than the screw can refill it and the wheel halts.',
    quote:
      '“By this reciprocating circuit of falling weight and rising helix, the mill shall grind corn without stream or tide.” — Utriusque Cosmi Historia (1618)',
    param: {
      label: 'Hydraulic & Gear Loss',
      min: 0.08,
      max: 1.0,
      default: 0.4,
      format: (v) => `${(v * 100).toFixed(0)}%`,
      hint: 'Notice how the elevated cistern level drops and screw delivery falls short once conservation of energy is enforced.'
    },
    metrics: ['Wheel Output', 'Pump Demand', 'Cistern Head'],
    camera: { pos: [2.8, 2.55, 5.1], target: [0, 1.85, 0] }
  },
  {
    id: 'wilkins',
    numeral: 'VI',
    kind: 1,
    name: "Bishop Wilkins' Magnetic Ramp",
    shortName: 'Wilkins Magnet',
    inventor: 'Bishop John Wilkins',
    year: '1648',
    origin: 'Oxford, England',
    category: 'MAGNETOSTATICS',
    lawTag: 'Violates 1st Law',
    equationHTML: '∮ <b>F</b><sub>mag</sub> · d<b>r</b> = −∮ ∇U<sub>m</sub> · d<b>r</b> = 0',
    dreamClaim:
      'A potent lodestone atop a marble pillar pulls an iron sphere up an inclined ramp. Just before touching the magnet, the sphere drops through an aperture onto a curved lower track, rolls down by gravity, and swings back up the ramp perpetually.',
    realityRefutation:
      'Static magnetic fields are strictly conservative (∇ × B = 0 in free space). A lodestone strong enough to haul the iron ball up the ramp against gravity is also far too strong to release it cleanly through the hole: the ball snaps against the pole or freezes in the magnetic potential well.',
    quote:
      '“If the loadstone be of sufficient virtue to attract the bullet up the inclined plane, why should it not then fall through the hole?” — Mathematical Magick (1648)',
    param: {
      label: 'Lodestone Field B',
      min: 0.2,
      max: 1.5,
      default: 0.9,
      format: (v) => `${v.toFixed(2)} T`,
      hint: 'Make the magnet weak and the ball never climbs; make it strong and the ball locks irreversibly onto the apex pole!'
    },
    metrics: ['Magnetic Pull', 'Gravity Pull', 'Potential U(x)'],
    camera: { pos: [1.3, 2.35, 5.2], target: [0, 1.65, 0] }
  },
  {
    id: 'boyle',
    numeral: 'VII',
    kind: 1,
    name: "Robert Boyle's Perpetual Flask",
    shortName: 'Boyle Flask',
    inventor: 'Robert Boyle',
    year: 'c. 1675',
    origin: 'London, England',
    category: 'HYDROSTATIC PARADOX',
    lawTag: 'Violates 1st Law',
    equationHTML: 'P(h) = P<sub>0</sub> + ρgh &nbsp;⇒&nbsp; h<sub>stem</sub> = h<sub>bowl</sub>',
    dreamClaim:
      'A wide goblet holds a massive weight of water, connected at its base to a slender curved tube. Surely the enormous weight of the broad basin must overwhelm the tiny thread of water in the narrow spout, forcing it upward to spill back into the goblet endlessly.',
    realityRefutation:
      'Pascal’s hydrostatic paradox reveals that fluid pressure depends strictly on vertical depth h, never on vessel width or total fluid volume. Water in the slender gooseneck rises precisely to the level of the goblet surface—never a millimeter higher.',
    quote:
      '“A vessel so shaped that the broader mass of liquor might drive the slender column over the brim—a pleasant hydrostatical riddle.” — Attributed to Boyle (c. 1675)',
    param: {
      label: 'Fluid Viscosity / Density',
      min: 0.2,
      max: 1.5,
      default: 0.7,
      format: (v) => `${v.toFixed(2)} ρ₀`,
      hint: 'In Reality mode, toggle Kick to disturb the meniscus—the fluid oscillates and settles strictly to the horizontal equilibrium plane.'
    },
    metrics: ['Bowl Pressure', 'Spout Pressure', 'Level Δh'],
    camera: { pos: [1.1, 2.3, 4.9], target: [0, 1.75, 0] }
  },
  {
    id: 'buoyancy',
    numeral: 'VIII',
    kind: 1,
    name: 'Submerged Buoyancy Bellows',
    shortName: 'Buoyancy Wheel',
    inventor: '18th-Century Hydrostatic School',
    year: 'c. 1760',
    origin: 'Europe',
    category: 'ARCHIMEDES BUOYANCY',
    lawTag: 'Violates 1st Law',
    equationHTML: 'W<sub>expand</sub>(z<sub>bot</sub>) = P(z<sub>bot</sub>)ΔV &gt; ρgΔV·Δz',
    dreamClaim:
      'Weighted brass bellows ride a submerged wheel. On the descending side, lead caps sit on top and squash the bellows shut; on the rising side, gravity flips the caps downward to pull the bellows open—creating larger buoyant air volume on the rising half.',
    realityRefutation:
      'At the bottom of the tank, ambient hydrostatic pressure P = P₀ + ρgh is highest. Expanding a bellow against deep water pressure requires work P·ΔV that exceeds the buoyant work gained on the ascent (and the heavy caps actually oppose expansion at depth), locking net torque to zero.',
    quote:
      '“Nothing seems more generous than Archimedes’ upward thrust—until one calculates the price of inflating a bubble at the bottom of the tank.” — D. Simanek, Museum of Unworkable Devices',
    param: {
      label: 'Fluid Density ρ',
      min: 0.4,
      max: 1.8,
      default: 1.0,
      format: (v) => `${(v * 1000).toFixed(0)} kg/m³`,
      hint: 'Increasing water density increases upward buoyancy AND equally increases bottom crushing pressure ρgh!'
    },
    metrics: ['Buoyant Torque', 'Bottom P·ΔV', 'Net Work'],
    camera: { pos: [1.4, 2.3, 5.4], target: [0, 1.85, 0] }
  },
  {
    id: 'congreve',
    numeral: 'IX',
    kind: 1,
    name: "Congreve's Capillary Sponge Belt",
    shortName: 'Congreve Sponge',
    inventor: 'Sir William Congreve',
    year: '1827',
    origin: 'London, England',
    category: 'SURFACE TENSION & CAPILLARITY',
    lawTag: 'Violates 1st Law',
    equationHTML: 'h<sub>cap</sub> = 2γ cosθ / (ρgr) &nbsp;·&nbsp; W<sub>detach</sub> = W<sub>climb</sub>',
    dreamClaim:
      'An endless porous sponge belt wrapped with a heavy brass chain runs over a triangular frame dipping into water. Capillary attraction draws water up the vertical face, making it heavier than the inclined side, while the chain squeezes water out at the bottom.',
    realityRefutation:
      'The exact adhesive surface-tension force that pulls water upward into the sponge pores also resists squeezing it out or sliding the wet front past the upper roller. Surface free energy is conservative: capillary climb cannot yield continuous macroscopic work.',
    quote:
      '“By the incessant ascent of water through capillary pores, one side of the band must remain perpetually laden.” — Sir William Congreve, 1827',
    param: {
      label: 'Surface Tension γ',
      min: 0.2,
      max: 1.5,
      default: 0.85,
      format: (v) => `${(v * 72).toFixed(0)} mN/m`,
      hint: 'Higher surface tension raises the blue capillary meniscus, yet binds the liquid proportionally tighter to the pores.'
    },
    metrics: ['Capillary Height', 'Adhesion Lock', 'Belt Velocity'],
    camera: { pos: [0.8, 2.2, 5.2], target: [0, 1.7, 0] }
  },

  // ==================== SECOND KIND (X–XVIII) ====================
  {
    id: 'maxwell',
    numeral: 'X',
    kind: 2,
    name: "Maxwell's Demon",
    shortName: "Maxwell's Demon",
    inventor: 'James Clerk Maxwell',
    year: '1867',
    origin: 'Edinburgh, Scotland',
    category: 'INFORMATION THERMODYNAMICS',
    lawTag: 'Violates 2nd Law',
    equationHTML: 'Q<sub>erase</sub> ≥ k<sub>B</sub>T ln 2 &nbsp;⇒&nbsp; ΔS<sub>univ</sub> ≥ 0',
    dreamClaim:
      'A tiny observant being guards a frictionless trapdoor between two gas chambers at equal temperature. By opening the door only for fast (hot) molecules moving right and slow (cold) molecules moving left, it creates a usable temperature difference without doing work.',
    realityRefutation:
      'Resolved by Rolf Landauer (1961) and Charles Bennett (1982): to operate cyclically, the demon’s finite memory register must erase past measurement bits. Erasing each bit dissipates at least k_B T ln 2 of heat into the bath, increasing total entropy by at least as much as sorting decreased it.',
    quote:
      '“Conceive a being whose faculties are so sharpened that he can follow every molecule in its course…” — James Clerk Maxwell, Letter to P. G. Tait (1867)',
    param: {
      label: 'Bath Temperature T',
      min: 0.3,
      max: 1.8,
      default: 1.0,
      format: (v) => `${Math.round(v * 300)} K`,
      hint: 'Watch the 3D memory tape above the chamber in Reality mode: every bit erasure emits a Landauer heat wave (k_B T ln 2).'
    },
    metrics: ['ΔT (Hot−Cold)', 'Chamber ΔS', 'Landauer Heat'],
    camera: { pos: [0.4, 2.4, 5.4], target: [0, 1.85, 0] }
  },
  {
    id: 'feynman',
    numeral: 'XI',
    kind: 2,
    name: 'Feynman–Smoluchowski Ratchet',
    shortName: 'Feynman Ratchet',
    inventor: 'M. Smoluchowski & R. Feynman',
    year: '1912 / 1963',
    origin: 'Kraków / Pasadena',
    category: 'BROWNIAN RECTIFICATION',
    lawTag: 'Violates 2nd Law (at T₁=T₂)',
    equationHTML: 'η ≤ 1 − T<sub>2</sub>/T<sub>1</sub> &nbsp;·&nbsp; T<sub>1</sub> = T<sub>2</sub> ⇒ ⟨ω⟩ = 0',
    dreamClaim:
      'Random thermal impacts of gas molecules strike a microscopic vane in the left chamber. A sawtooth ratchet and spring-loaded pawl in the right chamber supposedly allow rotation in one direction only—rectifying ambient room-temperature heat to lift a flea-sized weight!',
    realityRefutation:
      'If both chambers share the same temperature (T₁ = T₂), the tiny pawl itself undergoes violent Brownian jiggling. It bounces off the sawtooth teeth just frequently enough to let the weight slip backward as often as forward. Only when T₁ > T₂ (try the slider!) does it legitimately work as a Carnot-limited heat engine.',
    quote:
      '“If T₁ = T₂, the pawl jiggles too—so the ratchet goes forward as often as backward, and no work is done.” — Richard Feynman, Lectures on Physics (1963)',
    param: {
      label: 'Temperature Ratio T₁ / T₂',
      min: 1.0,
      max: 2.5,
      default: 1.0,
      format: (v) => v <= 1.02 ? '1.00 (Equilibrium)' : `${v.toFixed(2)}× (Carnot Active!)`,
      hint: 'At 1.00 in Reality mode it fails (PMM2). Slide above 1.2× to heat the vane chamber and turn it into a REAL heat engine!'
    },
    metrics: ['Vane Temp T₁', 'Pawl Jitter T₂', 'Net Lift Rate'],
    camera: { pos: [0.2, 2.25, 5.4], target: [0, 1.8, 0] }
  },
  {
    id: 'szilard',
    numeral: 'XII',
    kind: 2,
    name: "Leó Szilárd's Engine",
    shortName: 'Szilárd Engine',
    inventor: 'Leó Szilárd',
    year: '1929',
    origin: 'Berlin, Germany',
    category: 'SINGLE-MOLECULE ENGINE',
    lawTag: 'Violates 2nd Law',
    equationHTML: 'W<sub>extract</sub> = k<sub>B</sub>T ln 2 = Q<sub>Landauer</sub>',
    dreamClaim:
      'A single gas molecule bounces inside a chamber bathed at constant temperature T. Drop a sliding partition in the center, note whether the molecule is on the left or right, attach a tiny weight to that side, and let isothermal expansion lift the weight by k_B T ln 2 per cycle.',
    realityRefutation:
      'Szilárd demonstrated the deep equivalence between information and entropy. Measuring the 1-bit position (L or R) correlates the engine’s memory with the particle; resetting that bit to close the cycle requires dissipating at least k_B T ln 2 of heat—yielding zero net free work.',
    quote:
      '“One bit of information is worth exactly k_B T ln 2 of extractable isothermal work—no more, and never for free.” — Leó Szilárd (1929)',
    param: {
      label: 'Thermal Bath T',
      min: 0.4,
      max: 1.8,
      default: 1.0,
      format: (v) => `${Math.round(v * 300)} K`,
      hint: 'Watch the 4-stroke cycle: Insert → Measure Bit → Isothermal Lift → Reset. Reality mode reveals the exact erasure tax.'
    },
    metrics: ['Work / Cycle', 'Bit Memory', 'Erasure Tax'],
    camera: { pos: [0.5, 2.35, 5.2], target: [0, 1.85, 0] }
  },
  {
    id: 'gamgee',
    numeral: 'XIII',
    kind: 2,
    name: "Gamgee's Ammonia Zeromotor",
    shortName: 'Zeromotor',
    inventor: 'John Gamgee',
    year: '1880',
    origin: 'Washington, D.C., USA',
    category: 'SINGLE-RESERVOIR HEAT ENGINE',
    lawTag: 'Violates 2nd Law',
    equationHTML: '∮ δQ / T ≤ 0 &nbsp;⇒&nbsp; W<sub>1-bath</sub> ≤ 0',
    dreamClaim:
      'Because liquid ammonia boils at −33 °C, ambient ocean or air heat effortlessly vaporizes it into high-pressure gas to drive a piston engine—promising a fuel-free ship engine propelled solely by cooling the sea!',
    realityRefutation:
      'Violates the Kelvin–Planck statement of the Second Law. Boiling ammonia at ambient temperature works once, but to run cyclically the exhaust vapor must be condensed back into liquid. Without a cold reservoir colder than −33 °C (or compressing it back at a greater work cost), pressure equalizes and the piston stalls.',
    quote:
      '“A heat engine needs not merely a hot source, but a colder sink into which entropy may be discharged.” — Kelvin–Planck Principle',
    param: {
      label: 'Ambient Bath Temp',
      min: 0.2,
      max: 1.5,
      default: 0.85,
      format: (v) => `${Math.round(-10 + v * 40)} °C`,
      hint: 'No matter how warm the ambient sea is, a single uniform temperature cannot condense ammonia back to liquid for free.'
    },
    metrics: ['Boiler Pressure', 'Condenser Back-P', 'Flywheel RPM'],
    camera: { pos: [1.9, 2.3, 5.4], target: [0, 1.8, 0] }
  },
  {
    id: 'brillouin',
    numeral: 'XIV',
    kind: 2,
    name: "Brillouin's Thermal Noise Diode",
    shortName: 'Brillouin Diode',
    inventor: 'Léon Brillouin',
    year: '1950',
    origin: 'Cambridge, Massachusetts',
    category: 'THERMAL NOISE RECTIFIER',
    lawTag: 'Violates 2nd Law',
    equationHTML: '⟨V<sub>n</sub>²⟩ = 4k<sub>B</sub>T R Δf &nbsp;⇒&nbsp; ⟨I<sub>DC</sub>⟩ = 0',
    dreamClaim:
      'Every warm resistor produces spontaneous AC Johnson–Nyquist voltage noise. Wire it through a one-way semiconductor diode to a capacitor: the diode should rectify positive thermal spikes into steady DC charge, converting room heat directly into electricity!',
    realityRefutation:
      'As Brillouin and Nico van Kampen proved, a diode at the same temperature T as the resistor experiences identical thermal fluctuations across its own junction. Detailed balance guarantees its spontaneous reverse-leakage noise exactly cancels forward rectification, keeping ⟨V_cap⟩ = 0.',
    quote:
      '“Can the rectifier become a demon? Not at uniform temperature: thermal fluctuations in the diode itself restore equilibrium.” — Léon Brillouin, Phys. Rev. (1950)',
    param: {
      label: 'Thermal Noise k_B T',
      min: 0.25,
      max: 1.8,
      default: 1.0,
      format: (v) => `${Math.round(v * 300)} K`,
      hint: 'Watch the 3D oscilloscope trace: Dream mode rectifies only positive peaks; Reality mode restores symmetric zero-mean noise.'
    },
    metrics: ['Resistor Noise', 'Diode Back-Noise', 'Capacitor DC'],
    camera: { pos: [0.9, 2.35, 5.1], target: [0, 1.65, 0] }
  },
  {
    id: 'radiation',
    numeral: 'XV',
    kind: 2,
    name: 'Clausius Blackbody Mirror Cavity',
    shortName: 'Radiation Mirror',
    inventor: 'Rudolf Clausius (Paradox)',
    year: '1864',
    origin: 'Zürich, Switzerland',
    category: 'THERMAL RADIATION OPTICS',
    lawTag: 'Violates 2nd Law',
    equationHTML: 'dΦ<sub>A→B</sub> = dΦ<sub>B→A</sub> &nbsp; (Étendue &amp; Kirchhoff)',
    dreamClaim:
      'Place two blackbody spheres at the foci of a perfectly mirrored ellipsoid, giving one a slightly larger surface area or subtle reflector aperture—hoping focused thermal rays will funnel heat spontaneously from a colder or equal body to overheat the target focus!',
    realityRefutation:
      'Clausius proved via conservation of optical étendue (phase-space volume A·Ω) and Kirchhoff’s law that every ray leaving focus A to strike focus B has an exact time-reversed counterpart from B to A. At equal temperature, radiative exchange is identically zero.',
    quote:
      '“No optical arrangement of lenses or mirrors can ever concentrate thermal radiation to make a target hotter than its source.” — Rudolf Clausius (1864)',
    param: {
      label: 'Cavity Temperature T',
      min: 0.3,
      max: 1.8,
      default: 1.0,
      format: (v) => `${Math.round(400 + v * 600)} K`,
      hint: 'Observe the photon packets bouncing off the gold-silver ellipsoid: Reality enforces exact bidirectional radiative balance.'
    },
    metrics: ['Flux A → B', 'Flux B → A', 'Net ΔT_B'],
    camera: { pos: [0.3, 2.15, 5.2], target: [0, 1.75, 0] }
  },
  {
    id: 'loschmidt',
    numeral: 'XVI',
    kind: 2,
    name: "Loschmidt's Gravity Gas Column",
    shortName: 'Loschmidt Column',
    inventor: 'Johann Josef Loschmidt',
    year: '1876',
    origin: 'Vienna, Austria',
    category: 'STATISTICAL MECHANICS',
    lawTag: 'Violates 2nd Law',
    equationHTML: 'n(z) = n<sub>0</sub> e<sup>−mgz/k<sub>B</sub>T</sup> &nbsp;·&nbsp; ∂T/∂z = 0',
    dreamClaim:
      'In an insulated vertical column of gas under gravity, rising molecules lose kinetic energy (slowing down) while falling molecules accelerate. Loschmidt conjectured the top must stay permanently cooler than the bottom—allowing a side heat engine to harvest endless work!',
    realityRefutation:
      'Maxwell and Boltzmann proved that only the fastest tail of the Boltzmann velocity distribution reaches the top, and their speed loss precisely preserves the SAME Gaussian speed distribution at every altitude! Density drops exponentially, yet temperature remains strictly uniform (∂T/∂z = 0).',
    quote:
      '“Gravity stratifies the density of an ideal gas column, yet leaves its equilibrium temperature utterly uniform from floor to ceiling.” — L. Boltzmann (1877)',
    param: {
      label: 'Gravitational Field g',
      min: 0.2,
      max: 2.0,
      default: 1.0,
      format: (v) => `${(v * 9.8).toFixed(1)} m/s²`,
      hint: 'Crank gravity up in Reality mode: particles bunch tightly near the floor (barometric law), yet top & bottom temperatures stay equal!'
    },
    metrics: ['Bottom Temp', 'Top Temp', 'Density Ratio'],
    camera: { pos: [1.5, 2.35, 5.3], target: [0, 1.9, 0] }
  },
  {
    id: 'osmotic',
    numeral: 'XVII',
    kind: 2,
    name: "van 't Hoff Osmotic Tower",
    shortName: 'Osmotic Tower',
    inventor: "J. H. van 't Hoff (Paradox)",
    year: '1887',
    origin: 'Amsterdam, Netherlands',
    category: 'CHEMICAL POTENTIAL & OSMOSIS',
    lawTag: 'Violates 2nd Law',
    equationHTML: 'Π = i M R T = ρgh<sub>eq</sub> &nbsp;·&nbsp; ΔS<sub>mix</sub> &gt; 0',
    dreamClaim:
      'Pure water diffuses across a semi-permeable membrane into a tall brine column, lifting the liquid high enough to spill over a micro-turbine back into the fresh chamber—supposedly generating perpetual hydroelectric power from room-temperature diffusion!',
    realityRefutation:
      'If the brine column is capped above h_eq = Π/(ρg), flow stops at osmotic equilibrium. If lowered to spill over the turbine, salty solution pours into the pure chamber—mixing the two reservoirs, increasing entropy ΔS_mix > 0, and extinguishing the salinity gradient.',
    quote:
      '“Osmotic pressure can perform work only as long as fresh and saline waters remain unmixed; separating them again demands at least equal work.”',
    param: {
      label: 'Solute Concentration M',
      min: 0.2,
      max: 1.6,
      default: 0.9,
      format: (v) => `${v.toFixed(2)} mol/L`,
      hint: 'In Reality mode, higher salinity raises the equilibrium osmotic height Π/ρg, where flow halts unless dilution destroys the gradient.'
    },
    metrics: ['Osmotic Π', 'Head ρgh', 'Salinity ΔM'],
    camera: { pos: [0.9, 2.3, 5.2], target: [0, 1.85, 0] }
  },
  {
    id: 'curie',
    numeral: 'XVIII',
    kind: 2,
    name: 'Curie-Point Isothermal Wheel',
    shortName: 'Curie Wheel',
    inventor: 'Thermomagnetic Paradox',
    year: '1895',
    origin: 'Paris, France',
    category: 'SPONTANEOUS MAGNETIC ORDER',
    lawTag: 'Violates 2nd Law (at ΔT=0)',
    equationHTML: 'M(T &lt; T<sub>C</sub>) &gt; 0 &nbsp;·&nbsp; ΔT = 0 ⇒ ∮ <b>M</b>·d<b>B</b> = 0',
    dreamClaim:
      'A wheel rimmed with gadolinium segments hovers right at its Curie temperature T_C next to a permanent magnet. Hoping spontaneous thermal fluctuations demagnetize segments after passing the pole, the wheel tries to spin perpetually in a uniform room-temperature bath.',
    realityRefutation:
      'At uniform temperature (ΔT = 0), magnetization M depends solely on local field B, so segments attract identically before and after the pole (zero net torque). Slide the Localized Heat Lamp ΔT above zero in Reality mode to supply a true thermal gradient—and watch it legitimately run as a real Curie-point heat engine!',
    quote:
      '“A thermomagnetic motor is no perpetual motion machine: it converts heat flowing from a lamp to a cool room into rotation, bounded by Carnot.”',
    param: {
      label: 'Heat Lamp Gradient ΔT',
      min: 0.0,
      max: 1.0,
      default: 0.0,
      format: (v) => v <= 0.04 ? '0 K (Isothermal PMM2)' : `+${Math.round(v * 80)} K (Real Engine!)`,
      hint: 'At 0 K in Reality mode it stalls at the magnet. Turn up the ruby Heat Lamp slider to demagnetize one side and run a REAL heat engine!'
    },
    metrics: ['Rim Temp T', 'Lamp Gradient', 'Magnetic Torque'],
    camera: { pos: [0.7, 2.3, 5.3], target: [0, 1.85, 0] }
  }
];
