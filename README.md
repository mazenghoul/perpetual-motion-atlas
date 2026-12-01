# Perpetuum Impossibile — Interactive 3D Atlas of Perpetual Motion

![Perpetuum Impossibile — Interactive 3D Atlas of Perpetual Motion · Created by Mazen Al-Ghoul](./assets/og-preview.jpg)

**Created by Mazen Al-Ghoul** · [Live Interactive 3D Atlas](https://mazenghoul.github.io/perpetual-motion-atlas/)

An artistic, scientifically grounded interactive **Three.js** observatory exploring **18 historical and theoretical perpetual motion machines** of the **First Kind** (violating Conservation of Energy) and **Second Kind** (violating the Second Law of Thermodynamics).

## Features
- **18 Handcrafted 3D Mechanisms** arranged in a two-wing **Grand Rotunda** (West Arc: First Kind I–IX · East Arc: Second Kind X–XVIII).
- **Dual Physics Modes:** Switch live between **✦ Inventor's Dream** (the idealized impossible fantasy) and **⚖ Physical Reality** (enforcing thermodynamics, conservative fields, thermal back-action, and Landauer's Principle).
- **Real Heat-Engine Transitions:** On the **Feynman–Smoluchowski Brownian Ratchet** and **Curie-Point Wheel**, increase the temperature gradient slider ($\Delta T > 0$) in Reality mode to turn an impossible PMM2 into a valid Carnot-bounded heat engine.
- **3D Force, Flux & Center-of-Mass Vectors** plus real-time telemetry sparklines and an optional procedural WebAudio soundscape.
- **Zero Build Step:** Uses locally bundled Three.js ES modules (`vendor/three/`) so it runs directly from any static web server or GitHub Pages.

## Exhibits Included

### First Kind — Violates Conservation of Energy ($\Delta E > 0$)
1. **Bhāskara's Mercury Wheel** (*c. 1150*)
2. **Villard de Honnecourt's Hammer Wheel** (*c. 1235*)
3. **Leonardo da Vinci's Rolling-Ball Wheel** (*c. 1494*)
4. **Simon Stevin's *Clootcrans*** (*1586*)
5. **Robert Fludd's Closed-Cycle Watermill** (*1618*)
6. **Bishop John Wilkins' Magnetic Ramp** (*1648*)
7. **Robert Boyle's Perpetual Flask** (*c. 1675*)
8. **Submerged Buoyancy Bellows Wheel** (*c. 1760*)
9. **Sir William Congreve's Capillary Sponge Belt** (*1827*)

### Second Kind — Violates the Second Law ($\Delta S < 0$)
10. **Maxwell's Demon** (*1867*)
11. **Feynman–Smoluchowski Brownian Ratchet** (*1912 / 1963*)
12. **Leó Szilárd's Single-Molecule Engine** (*1929*)
13. **John Gamgee's Ammonia Zeromotor** (*1880*)
14. **Léon Brillouin's Thermal Noise Diode** (*1950*)
15. **Clausius Blackbody Ellipsoidal Mirror Cavity** (*1864*)
16. **Loschmidt's Gravity Gas Column** (*1876*)
17. **van 't Hoff Osmotic Membrane Tower** (*1887*)
18. **Curie-Point Isothermal Magnetic Wheel** (*1895*)

## Running Locally
Because the project uses native ES modules, serve the folder with any static HTTP server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.

## Keyboard Shortcuts
- `←` / `→` — Previous / Next exhibit
- `R` — Toggle **Inventor's Dream** ↔ **Physical Reality**
- `G` — Toggle **Grand Rotunda (18)** overview
- `K` — Perturb / Kick active machine
- `V` — Toggle 3D Force & Flux vectors
- `A` — Open Catalog & Laws modal
- `I` — Toggle Scientific Dossier panel
- `M` — Toggle Ambient Soundscape
- `Space` — Pause / Resume
