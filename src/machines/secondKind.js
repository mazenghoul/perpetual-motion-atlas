import * as THREE from 'three';
import {
  createVectorArrow,
  createGlowSprite
} from '../materials.js';

// =========================================================================
// X. MAXWELL'S DEMON (1867)
// =========================================================================
function buildMaxwell(mats) {
  const group = new THREE.Group();

  // Brass base plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 1.32), mats.brass);
  base.position.y = 0.07;
  group.add(base);

  // Twin crystal gas chambers (Left: x in [-1.25, -0.04], Right: x in [0.04, 1.25])
  const chamberW = 2.56, chamberH = 1.65, chamberD = 1.18;
  const chamberY = 0.98;
  const glassBox = new THREE.Mesh(new THREE.BoxGeometry(chamberW, chamberH, chamberD), mats.glass);
  glassBox.position.set(0, chamberY, 0);
  group.add(glassBox);

  // Wireframe brass edge struts
  const frameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(chamberW, chamberH, chamberD));
  const frame = new THREE.LineSegments(frameGeo, new THREE.LineBasicMaterial({ color: 0xdca74f }));
  frame.position.set(0, chamberY, 0);
  group.add(frame);

  // Subtle volumetric chamber tint boxes (Cold left, Hot right)
  const leftTintMat = new THREE.MeshBasicMaterial({ color: 0x26b8f5, transparent: true, opacity: 0.06, depthWrite: false });
  const rightTintMat = new THREE.MeshBasicMaterial({ color: 0xff5a36, transparent: true, opacity: 0.06, depthWrite: false });
  const leftTint = new THREE.Mesh(new THREE.BoxGeometry(1.22, chamberH - 0.06, chamberD - 0.06), leftTintMat);
  leftTint.position.set(-0.63, chamberY, 0);
  const rightTint = new THREE.Mesh(new THREE.BoxGeometry(1.22, chamberH - 0.06, chamberD - 0.06), rightTintMat);
  rightTint.position.set(0.63, chamberY, 0);
  group.add(leftTint, rightTint);

  // Central brass bulkhead with aperture in middle
  const topWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, chamberD), mats.agedBronze);
  topWall.position.set(0, chamberY + 0.54, 0);
  const botWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, chamberD), mats.agedBronze);
  botWall.position.set(0, chamberY - 0.54, 0);
  group.add(topWall, botWall);

  // Sliding trapdoor shutter
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.52), mats.brass);
  door.position.set(0, chamberY, 0);
  group.add(door);

  // Sculptural Brass "Demon" Automaton perched above the gate
  const demon = new THREE.Group();
  demon.position.set(0, chamberY + chamberH * 0.5 + 0.34, 0);
  const dBody = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 6), mats.copper);
  const dHead = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), mats.brass);
  dHead.position.y = 0.28;
  // Tiny brass horns
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 8), mats.brass);
  hornL.position.set(-0.1, 0.42, 0);
  hornL.rotation.z = 0.45;
  const hornR = hornL.clone();
  hornR.position.x = 0.1;
  hornR.rotation.z = -0.45;
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), mats.coldEmissive);
  eye.position.set(0, 0.29, 0.12);
  demon.add(dBody, dHead, hornL, hornR, eye);
  group.add(demon);

  // 3D Binary Memory Tape / Register hovering behind Demon (visualizes Landauer's Principle!)
  const memGroup = new THREE.Group();
  memGroup.position.set(0, chamberY + chamberH * 0.5 + 0.92, -0.15);
  group.add(memGroup);

  const memRail = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.24, 0.06), mats.obsidian);
  memGroup.add(memRail);
  const bitCells = [];
  for (let i = 0; i < 8; i++) {
    const bm = new THREE.MeshStandardMaterial({ color: 0x26324a, emissive: 0x101829, emissiveIntensity: 0.4 });
    const cell = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.15, 0.09), bm);
    cell.position.set(-0.77 + i * 0.22, 0, 0.02);
    memGroup.add(cell);
    bitCells.push({ mesh: cell, mat: bm, filled: false });
  }

  // Landauer erasure heat pulse ring
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xff8040, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
  const heatPulse = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.28, 36), pulseMat);
  heatPulse.position.set(0, chamberY + 0.65, 0.15);
  group.add(heatPulse);

  // 54 bouncing gas molecules (fast = hot amber-red, slow = cold cyan)
  const N = 54;
  const particles = [];
  const pGeo = new THREE.SphereGeometry(0.052, 10, 10);
  for (let i = 0; i < N; i++) {
    const isHot = i % 2 === 0;
    const mat = isHot ? mats.hotEmissive : mats.coldEmissive;
    const mesh = new THREE.Mesh(pGeo, mat);
    const side = Math.random() < 0.5 ? -1 : 1;
    const speed = isHot ? (1.55 + Math.random() * 0.65) : (0.52 + Math.random() * 0.28);
    const theta = Math.random() * Math.PI * 2;
    const phi = (Math.random() - 0.5) * 1.1;
    mesh.position.set(
      side * (0.2 + Math.random() * 0.95),
      chamberY + (Math.random() - 0.5) * (chamberH - 0.25),
      (Math.random() - 0.5) * (chamberD - 0.25)
    );
    group.add(mesh);
    particles.push({
      mesh,
      isHot,
      vx: Math.cos(theta) * Math.cos(phi) * speed,
      vy: Math.sin(phi) * speed,
      vz: Math.sin(theta) * Math.cos(phi) * speed
    });
  }

  // Vector overlay: Entropy & Heat Flux arrows
  const vecGroup = new THREE.Group();
  group.add(vecGroup);
  const fluxArrow = createVectorArrow(0xff6952, 0.75);
  fluxArrow.position.set(-0.35, chamberY, 0.68);
  fluxArrow.rotation.z = -Math.PI / 2;
  vecGroup.add(fluxArrow);

  let doorOpen = 0;
  let memCount = 0;
  let pulsePhase = 1;
  let totalLandauerHeat = 0;

  return {
    group,
    kick() {
      // Scramble all particles back to mixed equilibrium!
      for (const p of particles) {
        p.mesh.position.x = (Math.random() < 0.5 ? -1 : 1) * (0.2 + Math.random() * 0.92);
      }
      memCount = 0;
      totalLandauerHeat = 0;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const T = param; // 0.3..1.8
      let wantOpen = false;
      let leftHot = 0, leftTotal = 0, rightHot = 0, rightTotal = 0;

      for (const p of particles) {
        const prevX = p.mesh.position.x;
        const speedMult = 0.65 + T * 0.55;
        p.mesh.position.x += p.vx * speedMult * dt;
        p.mesh.position.y += p.vy * speedMult * dt;
        p.mesh.position.z += p.vz * speedMult * dt;

        // Outer box bounds
        if (p.mesh.position.x > 1.2) { p.mesh.position.x = 1.2; p.vx = -Math.abs(p.vx); }
        if (p.mesh.position.x < -1.2) { p.mesh.position.x = -1.2; p.vx = Math.abs(p.vx); }
        if (p.mesh.position.y > chamberY + 0.74) { p.mesh.position.y = chamberY + 0.74; p.vy = -Math.abs(p.vy); }
        if (p.mesh.position.y < chamberY - 0.74) { p.mesh.position.y = chamberY - 0.74; p.vy = Math.abs(p.vy); }
        if (p.mesh.position.z > 0.5) { p.mesh.position.z = 0.5; p.vz = -Math.abs(p.vz); }
        if (p.mesh.position.z < -0.5) { p.mesh.position.z = -0.5; p.vz = Math.abs(p.vz); }

        // Central wall crossing logic
        const nearAperture = Math.abs(p.mesh.position.y - chamberY) < 0.3 && Math.abs(p.mesh.position.z) < 0.28;
        const crossing = (prevX < 0 && p.mesh.position.x >= 0) || (prevX > 0 && p.mesh.position.x <= 0);

        if (crossing) {
          let allow = false;
          if (nearAperture) {
            if (mode === 'dream') {
              // Perfect demon: hot goes right, cold goes left
              if (p.isHot && prevX < 0 && p.vx > 0) allow = true;
              if (!p.isHot && prevX > 0 && p.vx < 0) allow = true;
            } else {
              // Reality: Demon sorts a bit until memory fills; Landauer erasure heats & scrambles back
              if (memCount < 8) {
                if ((p.isHot && prevX < 0) || (!p.isHot && prevX > 0)) {
                  allow = true;
                  memCount++;
                }
              } else {
                // Memory full -> must erase (dissipating k_B T ln 2 heat) & thermal jitter opens door randomly
                allow = Math.random() < 0.45;
              }
            }
          }
          if (allow) {
            wantOpen = true;
          } else {
            p.mesh.position.x = prevX;
            p.vx = -p.vx;
          }
        }

        if (p.mesh.position.x < 0) {
          leftTotal++;
          if (p.isHot) leftHot++;
        } else {
          rightTotal++;
          if (p.isHot) rightHot++;
        }
      }

      // Landauer memory erasure pulse in Reality mode
      memGroup.visible = true;
      if (mode === 'reality' && memCount >= 8 && pulsePhase >= 1) {
        pulsePhase = 0;
        memCount = 0;
        totalLandauerHeat += 8 * T * 0.693; // 8 * k_B T ln 2
        // Heat dumped back into gas re-thermalizes a few sorted particles
        for (let i = 0; i < 6; i++) {
          const p = particles[Math.floor(Math.random() * N)];
          p.mesh.position.x = -p.mesh.position.x * 0.65;
        }
      }
      if (mode === 'dream') {
        memCount = 0;
        totalLandauerHeat = 0;
      }

      for (let i = 0; i < bitCells.length; i++) {
        const on = mode === 'reality' && i < memCount;
        bitCells[i].mat.color.setHex(on ? 0xffb84d : 0x1e2840);
        bitCells[i].mat.emissive.setHex(on ? 0xf5842c : 0x0b101d);
        bitCells[i].mat.emissiveIntensity = on ? 1.2 : 0.3;
      }

      if (pulsePhase < 1) {
        pulsePhase = Math.min(1, pulsePhase + dt * 1.15);
        heatPulse.scale.setScalar(1 + pulsePhase * 5.2);
        pulseMat.opacity = (1 - pulsePhase) * 0.68;
      } else {
        pulseMat.opacity = 0;
      }

      doorOpen += ((wantOpen ? 0.48 : 0) - doorOpen) * Math.min(1, dt * 14);
      door.position.y = chamberY + doorOpen;
      demon.rotation.y = Math.sin(performance.now() * 0.002) * 0.25;

      const fracLeftHot = leftHot / Math.max(1, leftTotal);
      const fracRightHot = rightHot / Math.max(1, rightTotal);
      const separation = Math.max(0, fracRightHot - fracLeftHot); // 0 = mixed, 1 = fully sorted
      const deltaT = separation * 180 * T;

      leftTintMat.opacity = 0.04 + separation * 0.16;
      rightTintMat.opacity = 0.04 + separation * 0.16;

      const deltaS = mode === 'dream' ? -separation * 3.8 : Math.max(0, totalLandauerHeat * 0.12 - separation * 1.1);

      return {
        m1: `+${deltaT.toFixed(0)} K`,
        m2: `${deltaS >= 0 ? '+' : ''}${deltaS.toFixed(2)} k_B`,
        m3: `${totalLandauerHeat.toFixed(1)} kT`,
        seriesA: separation,
        seriesB: mode === 'dream' ? 0.08 : Math.min(1, 0.35 + memCount / 12),
        energy: 0.35 + separation * 0.5
      };
    }
  };
}

// =========================================================================
// XI. FEYNMAN–SMOLUCHOWSKI BROWNIAN RATCHET (1912 / 1963)
// =========================================================================
function buildFeynman(mats) {
  const group = new THREE.Group();

  // Base platform
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.14, 1.3), mats.obsidian);
  base.position.y = 0.07;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.04, 1.36), mats.brass);
  trim.position.y = 0.14;
  group.add(base, trim);

  const axisY = 1.68;

  // Left Glass Bell Chamber (Vane Bath T1)
  const jarLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.55, 28, 1, true), mats.glassStrong);
  jarLeft.position.set(-0.85, axisY, 0);
  const capLTop = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 28), mats.copper);
  capLTop.position.set(-0.85, axisY + 0.79, 0);
  const capLBot = capLTop.clone();
  capLBot.position.y = axisY - 0.79;
  group.add(jarLeft, capLTop, capLBot);

  // Subtle hot bath tint inside left chamber (glows ruby when T1/T2 > 1!)
  const hotBathMat = new THREE.MeshBasicMaterial({ color: 0xff5a30, transparent: true, opacity: 0.05, depthWrite: false });
  const hotBath = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 1.48, 24), hotBathMat);
  hotBath.position.set(-0.85, axisY, 0);
  group.add(hotBath);

  // Right Glass Bell Chamber (Ratchet & Pawl Bath T2)
  const jarRight = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.55, 28, 1, true), mats.glassStrong);
  jarRight.position.set(0.85, axisY, 0);
  const capRTop = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 28), mats.brass);
  capRTop.position.set(0.85, axisY + 0.79, 0);
  const capRBot = capRTop.clone();
  capRBot.position.y = axisY - 0.79;
  group.add(jarRight, capRTop, capRBot);

  // Rotating horizontal micro-axle joining both chambers
  const rotor = new THREE.Group();
  rotor.position.set(0, axisY, 0);
  group.add(rotor);

  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 2.35, 16), mats.chrome);
  axle.rotation.z = Math.PI / 2;
  rotor.add(axle);

  // 4-blade Nano-Vane inside Left Chamber
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 0.025), mats.brass);
    vane.position.set(-0.85, Math.sin(a) * 0.22, Math.cos(a) * 0.22);
    vane.rotation.x = -a;
    rotor.add(vane);
  }

  // Asymmetric Sawtooth Ratchet Wheel inside Right Chamber
  const teethShape = new THREE.Shape();
  const teethCount = 12;
  const rInner = 0.34, rOuter = 0.46;
  for (let i = 0; i < teethCount; i++) {
    const a0 = (i / teethCount) * Math.PI * 2;
    const a1 = ((i + 0.78) / teethCount) * Math.PI * 2;
    if (i === 0) teethShape.moveTo(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
    else teethShape.lineTo(Math.cos(a0) * rInner, Math.sin(a0) * rInner);
    teethShape.lineTo(Math.cos(a1) * rOuter, Math.sin(a1) * rOuter);
  }
  teethShape.closePath();
  const ratchetMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(teethShape, { depth: 0.14, bevelEnabled: false }),
    mats.brass
  );
  ratchetMesh.rotation.y = Math.PI / 2;
  ratchetMesh.position.set(0.78, 0, 0);
  rotor.add(ratchetMesh);

  // Spool & hanging flea-weight in the center bridge
  const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 16), mats.copper);
  spool.rotation.z = Math.PI / 2;
  rotor.add(spool);

  const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.0, 6), mats.goldEmissive);
  thread.position.set(0, axisY - 0.5, 0.11);
  group.add(thread);

  const fleaWeight = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.22, 14), mats.brass);
  fleaWeight.position.set(0, 0.72, 0.11);
  group.add(fleaWeight);

  // Hinged Pawl & Spring inside Right Chamber (jiggles thermally in Reality mode!)
  const pawlPivot = new THREE.Group();
  pawlPivot.position.set(0.85, axisY + 0.54, -0.35);
  const pawlArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.42), mats.copper);
  pawlArm.position.set(0, -0.05, 0.18);
  pawlPivot.add(pawlArm);
  group.add(pawlPivot);

  // Brownian gas particles in Left chamber
  const particles = [];
  const pGeo = new THREE.SphereGeometry(0.036, 8, 8);
  for (let i = 0; i < 28; i++) {
    const m = new THREE.Mesh(pGeo, mats.coldEmissive.clone());
    m.position.set(
      -0.85 + (Math.random() - 0.5) * 0.9,
      axisY + (Math.random() - 0.5) * 1.1,
      (Math.random() - 0.5) * 0.9
    );
    group.add(m);
    particles.push({
      mesh: m,
      vx: (Math.random() - 0.5) * 2.2,
      vy: (Math.random() - 0.5) * 2.2,
      vz: (Math.random() - 0.5) * 2.2
    });
  }

  // Vector overlay: Thermal bombardment & Carnot efficiency arrows
  const vecGroup = new THREE.Group();
  group.add(vecGroup);
  const liftArrow = createVectorArrow(0x46d6f5, 0.65);
  liftArrow.position.set(0.24, 0.65, 0.12);
  vecGroup.add(liftArrow);

  let rotX = 0;
  let omega = 0;
  let liftHeight = 0.35; // 0..1
  let pawlBounce = 0;

  return {
    group,
    kick() {
      omega += 4.2;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const ratio = param; // T1 / T2 from 1.0 to 2.5
      const isCarnotWorking = mode === 'reality' && ratio > 1.08;

      // Update bath glow based on temperature gradient
      const heatFrac = (ratio - 1.0) / 1.5;
      hotBathMat.opacity = 0.04 + heatFrac * 0.24;

      // Animate Brownian particles in Left Jar
      const pSpeed = 0.8 + heatFrac * 1.6;
      for (const p of particles) {
        p.mesh.position.x += p.vx * pSpeed * dt;
        p.mesh.position.y += p.vy * pSpeed * dt;
        p.mesh.position.z += p.vz * pSpeed * dt;
        if (Math.abs(p.mesh.position.x + 0.85) > 0.56) p.vx = -p.vx;
        if (Math.abs(p.mesh.position.y - axisY) > 0.64) p.vy = -p.vy;
        if (Math.abs(p.mesh.position.z) > 0.54) p.vz = -p.vz;
        p.mesh.material.color.setHSL(0.55 - heatFrac * 0.5, 0.9, 0.6);
        p.mesh.material.emissive.setHSL(0.55 - heatFrac * 0.5, 0.9, 0.4);
      }

      if (mode === 'dream') {
        // Impossible steady ratchet forward even at T1 = T2!
        omega += (1.35 - omega) * Math.min(1, dt * 4);
        pawlBounce = Math.abs(Math.sin(rotX * teethCount * 0.5)) * 0.18;
        liftHeight = (liftHeight + dt * 0.14) % 1.0;
      } else if (isCarnotWorking) {
        // Legitimate Carnot heat engine when T1 > T2!
        const carnotEta = 1 - 1 / ratio;
        const targetW = carnotEta * 2.4;
        omega += (targetW - omega) * Math.min(1, dt * 3.5);
        pawlBounce = Math.abs(Math.sin(rotX * teethCount * 0.5)) * 0.22;
        liftHeight = (liftHeight + omega * dt * 0.1) % 1.0;
      } else {
        // T1 == T2 in Reality: Thermal jitter hits BOTH vane AND pawl! Random zero-mean walk
        const brownianKick = (Math.random() - 0.5) * 9.5;
        omega += (brownianKick - omega * 3.8) * dt;
        // Pawl violently hops thermally so slips occur backward as often as forward!
        pawlBounce = 0.08 + Math.abs(Math.sin(performance.now() * 0.028)) * 0.34 + Math.random() * 0.15;
        liftHeight = THREE.MathUtils.clamp(liftHeight + omega * dt * 0.05, 0.12, 0.88);
      }

      rotX += omega * dt;
      rotor.rotation.x = rotX;
      pawlPivot.rotation.x = -pawlBounce;

      // Update hanging flea-weight height
      const wY = 0.42 + liftHeight * 0.85;
      fleaWeight.position.y = wY;
      const len = axisY - wY;
      thread.scale.y = Math.max(0.1, len);
      thread.position.y = wY + len * 0.5;

      liftArrow.visible = showVectors;
      liftArrow.position.y = wY;
      liftArrow.rotation.z = omega >= 0 ? 0 : Math.PI;
      liftArrow.userData.setLength(0.22 + Math.min(0.85, Math.abs(omega) * 0.4));

      const T1 = Math.round(300 * ratio);
      const T2 = 300;
      const netRate = mode === 'dream' ? 1.35 : (isCarnotWorking ? omega : 0.0);
      return {
        m1: `${T1} K`,
        m2: `${T2} K`,
        m3: `${netRate >= 0 ? '+' : ''}${netRate.toFixed(2)} rad/s`,
        seriesA: Math.min(1, Math.abs(omega) / 2.0),
        seriesB: isCarnotWorking ? (1 - 1 / ratio) : (mode === 'dream' ? 0.85 : 0.05),
        energy: Math.min(1, Math.abs(omega) / 1.5),
        statusOverride: isCarnotWorking ? 'valid' : null
      };
    }
  };
}

// =========================================================================
// XII. LEÓ SZILÁRD'S SINGLE-MOLECULE ENGINE (1929)
// =========================================================================
function buildSzilard(mats) {
  const group = new THREE.Group();

  // Glowing thermal bath base ring
  const bathRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.06, 14, 48), mats.hotEmissive);
  bathRing.rotation.x = Math.PI / 2;
  bathRing.position.y = 0.2;
  group.add(bathRing);

  // Horizontal crystal cylinder chamber
  const cylY = 1.55;
  const cylLen = 2.1;
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, cylLen, 32, 1, true), mats.glassStrong);
  cyl.rotation.z = Math.PI / 2;
  cyl.position.set(0, cylY, 0);
  group.add(cyl);

  // Brass end caps
  [-1, 1].forEach((dir) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.09, 32), mats.brass);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(dir * (cylLen * 0.5 + 0.03), cylY, 0);
    group.add(cap);
    // Overhead pulley wheel
    const pul = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 10, 24), mats.brass);
    pul.position.set(dir * 1.25, cylY + 0.72, 0);
    group.add(pul);
  });

  // Movable central brass-and-glass piston partition
  const partition = new THREE.Mesh(new THREE.CylinderGeometry(0.53, 0.53, 0.08, 28), mats.copper);
  partition.rotation.z = Math.PI / 2;
  partition.position.set(0, cylY, 0);
  group.add(partition);

  // Hanging brass weight on right pulley
  const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.28, 16), mats.brass);
  weight.position.set(1.25, 0.85, 0);
  group.add(weight);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.0, 6), mats.goldEmissive);
  cord.position.set(1.25, 1.4, 0);
  group.add(cord);

  // THE SINGLE MOLECULE (blazing golden-white star orb)
  const molecule = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 18), mats.goldEmissive);
  molecule.add(createGlowSprite(mats.glowGoldTex, 0xffe080, 0.7));
  molecule.position.set(-0.45, cylY, 0);
  group.add(molecule);

  // Memory bit indicator orb above center (L = cyan, R = amber)
  const bitMat = new THREE.MeshStandardMaterial({ color: 0x46d6f5, emissive: 0x2299dd, emissiveIntensity: 1.2 });
  const bitOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), bitMat);
  bitOrb.position.set(0, cylY + 1.08, 0);
  group.add(bitOrb);

  // Erasure shockwave ring (Reality mode)
  const eraseMat = new THREE.MeshBasicMaterial({ color: 0xff6b4a, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const eraseRing = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.24, 32), eraseMat);
  eraseRing.position.set(0, cylY + 1.08, 0);
  group.add(eraseRing);

  const vecGroup = new THREE.Group();
  group.add(vecGroup);
  const pushArrow = createVectorArrow(0xf5a142, 0.7);
  pushArrow.position.set(0, cylY + 0.68, 0.35);
  pushArrow.rotation.z = -Math.PI / 2;
  vecGroup.add(pushArrow);

  let cycleT = 0; // 0..4 (4 stages: Insert, Measure, Isothermal Expand, Erase/Reset)
  let molSide = -1; // -1 = Left, +1 = Right
  let mx = -0.45, my = cylY, mz = 0;
  let mvx = 1.6, mvy = 1.1, mvz = 0.9;
  let eraseAnim = 1;

  return {
    group,
    kick() {
      cycleT = 0;
      molSide = -molSide;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const T = param;
      cycleT = (cycleT + dt * (0.52 + T * 0.22)) % 4.0;

      let partX = 0;
      let partVisible = true;
      let liftFrac = 0;

      if (cycleT < 0.7) {
        // Stage 1: Drop partition into center
        const u = cycleT / 0.7;
        partition.position.y = cylY + (1 - u) * 0.95;
        partX = 0;
      } else if (cycleT < 1.3) {
        // Stage 2: Measure which side molecule is on (1 bit stored!)
        partition.position.y = cylY;
        partX = 0;
        molSide = mx < 0 ? -1 : 1;
        bitMat.color.setHex(molSide < 0 ? 0x46d6f5 : 0xf5a142);
        bitMat.emissive.setHex(molSide < 0 ? 0x1b9de0 : 0xe07b22);
      } else if (cycleT < 3.1) {
        // Stage 3: Isothermal expansion pushes partition away from molecule, lifting weight!
        const u = (cycleT - 1.3) / 1.8;
        partition.position.y = cylY;
        partX = -molSide * u * 0.92;
        liftFrac = u;
      } else {
        // Stage 4: Remove partition & Erase memory bit (Landauer tax in Reality!)
        const u = (cycleT - 3.1) / 0.9;
        partition.position.y = cylY + u * 0.95;
        partX = -molSide * 0.92;
        liftFrac = 1 - u;
        if (mode === 'reality' && u < 0.2) eraseAnim = 0;
      }

      partition.position.x = partX;
      partition.visible = partVisible;

      // Single molecule bounces inside its allowed sub-chamber
      const speed = 1.1 + T * 0.9;
      mx += mvx * speed * dt;
      my += mvy * speed * dt;
      mz += mvz * speed * dt;

      const minX = (cycleT >= 0.65 && cycleT < 3.1 && molSide > 0) ? partX + 0.16 : -0.94;
      const maxX = (cycleT >= 0.65 && cycleT < 3.1 && molSide < 0) ? partX - 0.16 : 0.94;
      if (mx < minX) { mx = minX; mvx = Math.abs(mvx); }
      if (mx > maxX) { mx = maxX; mvx = -Math.abs(mvx); }
      if (my > cylY + 0.42) { my = cylY + 0.42; mvy = -Math.abs(mvy); }
      if (my < cylY - 0.42) { my = cylY - 0.42; mvy = Math.abs(mvy); }
      if (mz > 0.4) { mz = 0.4; mvz = -Math.abs(mvz); }
      if (mz < -0.4) { mz = -0.4; mvz = Math.abs(mvz); }
      molecule.position.set(mx, my, mz);

      // Update weight & cord
      const wY = 0.58 + liftFrac * 0.95;
      weight.position.y = wY;
      const cLen = (cylY + 0.72) - wY;
      cord.scale.y = Math.max(0.1, cLen);
      cord.position.y = wY + cLen * 0.5;

      // Landauer heat wave animation in Reality
      if (mode === 'reality' && eraseAnim < 1) {
        eraseAnim = Math.min(1, eraseAnim + dt * 1.4);
        eraseRing.scale.setScalar(1 + eraseAnim * 4.5);
        eraseMat.opacity = (1 - eraseAnim) * 0.75;
      } else {
        eraseMat.opacity = 0;
      }

      bitOrb.rotation.y += dt * 1.8;
      pushArrow.rotation.z = molSide < 0 ? -Math.PI / 2 : Math.PI / 2;

      const workPerCycle = 0.693 * T; // in k_B T_0
      const tax = mode === 'dream' ? 0 : workPerCycle;
      return {
        m1: `+${workPerCycle.toFixed(2)} kT`,
        m2: molSide < 0 ? 'BIT = 0 (L)' : 'BIT = 1 (R)',
        m3: `−${tax.toFixed(2)} kT`,
        seriesA: liftFrac,
        seriesB: mode === 'dream' ? 0.05 : 0.693,
        energy: 0.45 + liftFrac * 0.45
      };
    }
  };
}

// =========================================================================
// XIII. JOHN GAMGEE'S AMMONIA ZEROMOTOR (1880)
// =========================================================================
function buildGamgee(mats) {
  const group = new THREE.Group();

  // Lower Ambient Sea-Water Glass Tank with Copper Boiler Coil
  const bathGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.24, 0.85, 32), mats.glass);
  bathGlass.position.y = 0.44;
  const bathWater = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.72, 32), mats.water);
  bathWater.position.y = 0.39;
  group.add(bathGlass, bathWater);

  // Copper helical boiler coil submerged in ambient water
  const coilPts = [];
  for (let i = 0; i <= 45; i++) {
    const t = i / 45;
    const a = t * Math.PI * 8;
    coilPts.push(new THREE.Vector3(Math.cos(a) * 0.68, 0.18 + t * 0.56, Math.sin(a) * 0.68));
  }
  const boilerCoil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 64, 0.045, 10, false), mats.copper);
  group.add(boilerCoil);

  // Vertical glass working cylinder (left-center)
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.45, 24, 1, true), mats.glassStrong);
  cyl.position.set(-0.45, 1.68, 0);
  const cylCap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 24), mats.brass);
  cylCap.position.set(-0.45, 0.95, 0);
  group.add(cyl, cylCap);

  // Turquoise ammonia vapor fill inside cylinder
  const vapor = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.8, 20), mats.ammonia);
  vapor.position.set(-0.45, 1.38, 0);
  group.add(vapor);

  // Reciprocating brass piston + connecting rod
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.16, 22), mats.brass);
  piston.position.set(-0.45, 1.78, 0);
  group.add(piston);

  const conRod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.2, 10), mats.chrome);
  group.add(conRod);

  // Heavy Victorian Flywheel on right-upper pedestal
  const stanchion = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.85, 0.35), mats.iron);
  stanchion.position.set(0.68, 1.65, -0.22);
  group.add(stanchion);

  const flywheel = new THREE.Group();
  flywheel.position.set(0.68, 2.45, 0);
  group.add(flywheel);
  const fwRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.075, 14, 48), mats.copper);
  flywheel.add(fwRim);
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.32, 8), mats.brass);
    sp.rotation.z = (i / 6) * Math.PI;
    flywheel.add(sp);
  }
  const crankPin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 12), mats.chrome);
  crankPin.rotation.x = Math.PI / 2;
  crankPin.position.set(0.32, 0, 0.08);
  flywheel.add(crankPin);

  // Exhaust return pipe curving into condenser coil (same ambient temperature!)
  const retCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.75, 2.15, 0),
    new THREE.Vector3(-1.18, 2.25, 0),
    new THREE.Vector3(-1.18, 1.15, 0),
    new THREE.Vector3(-0.7, 0.65, 0)
  ]);
  const retPipe = new THREE.Mesh(new THREE.TubeGeometry(retCurve, 36, 0.042, 10, false), mats.copper);
  group.add(retPipe);

  // Rising turquoise vapor bubbles
  const bubbles = [];
  const bGeo = new THREE.SphereGeometry(0.04, 8, 8);
  for (let i = 0; i < 14; i++) {
    const b = new THREE.Mesh(bGeo, mats.coldEmissive);
    group.add(b);
    bubbles.push({ mesh: b, t: i / 14 });
  }

  const vecGroup = new THREE.Group();
  group.add(vecGroup);
  const qIn = createVectorArrow(0xf5a142, 0.65);
  qIn.position.set(-0.45, 0.45, 0.72);
  const backP = createVectorArrow(0xff6952, 0.65);
  backP.position.set(-1.35, 1.9, 0.2);
  backP.rotation.z = Math.PI;
  vecGroup.add(qIn, backP);

  let crankAngle = 0;
  let omega = 2.4;

  return {
    group,
    kick() {
      omega = 3.8;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const amb = param; // 0.2..1.5
      if (mode === 'dream') {
        omega += ((1.6 + amb * 1.4) - omega) * Math.min(1, dt * 3);
      } else {
        // Single reservoir -> condenser back-pressure equals boiler pressure! Piston stalls!
        omega *= Math.exp(-1.55 * dt);
      }

      crankAngle += omega * dt;
      flywheel.rotation.z = crankAngle;

      const cx = 0.68 + Math.cos(crankAngle) * 0.32;
      const cy = 2.45 + Math.sin(crankAngle) * 0.32;
      const py = 1.68 + Math.sin(crankAngle) * 0.32;
      piston.position.y = py;

      const vH = Math.max(0.15, py - 0.98);
      vapor.scale.y = vH / 0.8;
      vapor.position.y = 0.98 + vH * 0.5;

      // Connect piston to crank pin
      const dx = cx - (-0.45), dy = cy - py;
      const len = Math.hypot(dx, dy);
      conRod.scale.y = len / 1.2;
      conRod.position.set((-0.45 + cx) * 0.5, (py + cy) * 0.5, 0.08);
      conRod.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;

      for (const b of bubbles) {
        b.t = (b.t + dt * (0.15 + omega * 0.25)) % 1;
        b.mesh.position.set(
          -0.45 + Math.sin(b.t * 14) * 0.16,
          0.95 + b.t * vH,
          Math.cos(b.t * 11) * 0.16
        );
      }

      const pBoiler = (4.2 + amb * 4.8).toFixed(1);
      const pCond = mode === 'dream' ? '1.0' : pBoiler;
      return {
        m1: `${pBoiler} atm`,
        m2: `${pCond} atm`,
        m3: `${Math.round(omega * 18)} RPM`,
        seriesA: Math.min(1, omega / 3.2),
        seriesB: mode === 'dream' ? 0.2 : 0.95,
        energy: Math.min(1, omega / 2.5)
      };
    }
  };
}

// =========================================================================
// XIV. LÉON BRILLOUIN'S THERMAL NOISE DIODE (1950)
// =========================================================================
function buildBrillouin(mats) {
  const group = new THREE.Group();

  // Obsidian lab breadboard with brass corner posts
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 1.5), mats.obsidian);
  board.position.y = 0.08;
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.04, 1.56), mats.brass);
  trim.position.y = 0.16;
  group.add(board, trim);

  // 1) Left: Glowing Carbon-Film Thermal Resistor
  const resBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.72, 20), mats.copper);
  resBody.rotation.z = Math.PI / 2;
  resBody.position.set(-0.92, 0.62, 0.18);
  const resGlow = createGlowSprite(mats.glowHotTex, 0xff6e3b, 0.85);
  resGlow.position.set(-0.92, 0.62, 0.18);
  group.add(resBody, resGlow);

  // 2) Center: Large Vacuum-Tube Glass PN-Junction Diode
  const tubeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.2, 24), mats.brass);
  tubeBase.position.set(0, 0.26, 0.18);
  const tubeGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.92, 24), mats.glassStrong);
  tubeGlass.position.set(0, 0.82, 0.18);
  const tubeDome = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), mats.glassStrong);
  tubeDome.position.set(0, 1.28, 0.18);
  const cathode = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 16), mats.hotEmissive);
  cathode.position.set(0, 0.66, 0.18);
  const anode = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 18), mats.chrome);
  anode.position.set(0, 0.98, 0.18);
  const diodeGlow = createGlowSprite(mats.glowCyanTex, 0x46d6f5, 0.7);
  diodeGlow.position.set(0, 0.85, 0.18);
  group.add(tubeBase, tubeGlass, tubeDome, cathode, anode, diodeGlow);

  // 3) Right: Parallel-Plate Copper Capacitor
  const plate1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.62), mats.copper);
  plate1.position.set(0.84, 0.68, 0.18);
  const plate2 = plate1.clone();
  plate2.position.set(1.1, 0.68, 0.18);
  const capFieldMat = new THREE.MeshBasicMaterial({ color: 0x46d6f5, transparent: true, opacity: 0.12 });
  const capField = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, 0.56), capFieldMat);
  capField.position.set(0.97, 0.68, 0.18);
  group.add(plate1, plate2, capField);

  // Copper bus wires connecting circuit loop
  const wirePts = [
    new THREE.Vector3(-1.28, 0.62, 0.18),
    new THREE.Vector3(-1.28, 0.3, -0.45),
    new THREE.Vector3(1.1, 0.3, -0.45),
    new THREE.Vector3(1.1, 0.5, 0.18)
  ];
  const busWire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), 32, 0.022, 8, false), mats.brass);
  const midWire1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 8), mats.brass);
  midWire1.rotation.z = Math.PI / 2;
  midWire1.position.set(-0.42, 0.62, 0.18);
  const midWire2 = midWire1.clone();
  midWire2.position.set(0.45, 0.62, 0.18);
  group.add(busWire, midWire1, midWire2);

  // Live 3D Holographic Oscilloscope Screen hovering above the circuit!
  const scopeY = 2.18;
  const scopeFrame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.92, 0.04), mats.obsidian);
  scopeFrame.position.set(0, scopeY, -0.2);
  const scopeEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.52, 0.94, 0.05)),
    new THREE.LineBasicMaterial({ color: 0xdfa954 })
  );
  scopeEdge.position.set(0, scopeY, -0.2);
  group.add(scopeFrame, scopeEdge);

  // Oscilloscope waveform trace (dynamic BufferGeometry)
  const WAVE_N = 64;
  const wavePos = new Float32Array(WAVE_N * 3);
  const dcPos = new Float32Array(WAVE_N * 3);
  for (let i = 0; i < WAVE_N; i++) {
    const x = -1.16 + (i / (WAVE_N - 1)) * 2.32;
    wavePos[i * 3] = x; wavePos[i * 3 + 1] = scopeY; wavePos[i * 3 + 2] = -0.15;
    dcPos[i * 3] = x; dcPos[i * 3 + 1] = scopeY; dcPos[i * 3 + 2] = -0.14;
  }
  const waveGeo = new THREE.BufferGeometry();
  waveGeo.setAttribute('position', new THREE.BufferAttribute(wavePos, 3));
  const waveLine = new THREE.Line(waveGeo, new THREE.LineBasicMaterial({ color: 0x46d6f5 }));

  const dcGeo = new THREE.BufferGeometry();
  dcGeo.setAttribute('position', new THREE.BufferAttribute(dcPos, 3));
  const dcLine = new THREE.Line(dcGeo, new THREE.LineBasicMaterial({ color: 0xf5a142 }));
  group.add(waveLine, dcLine);

  // Animated electron sparks flowing along circuit
  const electrons = [];
  const eGeo = new THREE.SphereGeometry(0.036, 8, 8);
  for (let i = 0; i < 12; i++) {
    const e = new THREE.Mesh(eGeo, mats.goldEmissive);
    group.add(e);
    electrons.push({ mesh: e, u: i / 12 });
  }

  const vecGroup = new THREE.Group();
  group.add(vecGroup);
  const fwdArrow = createVectorArrow(0x46d6f5, 0.55);
  fwdArrow.position.set(-0.25, 1.38, 0.35);
  fwdArrow.rotation.z = -Math.PI / 2;
  const backArrow = createVectorArrow(0xff6952, 0.55);
  backArrow.position.set(0.25, 1.15, 0.35);
  backArrow.rotation.z = Math.PI / 2;
  vecGroup.add(fwdArrow, backArrow);

  const history = new Array(WAVE_N).fill(0);
  const dcHist = new Array(WAVE_N).fill(0);
  let capCharge = 0;
  let sampleAccum = 0;

  return {
    group,
    kick() {
      capCharge = 0.85;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const T = param;
      resGlow.scale.setScalar(0.55 + T * 0.4);
      diodeGlow.scale.setScalar(mode === 'reality' ? 0.5 + T * 0.45 : 0.35);
      backArrow.visible = showVectors && mode === 'reality';

      sampleAccum += dt;
      if (sampleAccum > 0.035) {
        sampleAccum = 0;
        const rawNoise = (Math.random() - 0.5) * 2.0 * Math.sqrt(T);
        let currentSample;
        if (mode === 'dream') {
          // Half-wave rectification of thermal noise!
          currentSample = Math.max(0, rawNoise);
          capCharge = Math.min(1.0, capCharge + currentSample * 0.055);
        } else {
          // Diode's own thermal back-action restores symmetric zero-mean noise!
          const backNoise = (Math.random() - 0.5) * 2.0 * Math.sqrt(T);
          currentSample = (rawNoise + backNoise) * 0.5;
          capCharge = capCharge * 0.92 + currentSample * 0.04;
        }

        history.shift();
        history.push(currentSample);
        dcHist.shift();
        dcHist.push(capCharge);

        const posA = waveGeo.attributes.position.array;
        const posB = dcGeo.attributes.position.array;
        for (let i = 0; i < WAVE_N; i++) {
          posA[i * 3 + 1] = scopeY + THREE.MathUtils.clamp(history[i] * 0.32, -0.38, 0.38);
          posB[i * 3 + 1] = scopeY + THREE.MathUtils.clamp(dcHist[i] * 0.34, -0.38, 0.38);
        }
        waveGeo.attributes.position.needsUpdate = true;
        dcGeo.attributes.position.needsUpdate = true;
      }

      capFieldMat.opacity = 0.06 + Math.abs(capCharge) * 0.42;

      // Move electrons along bus
      for (const e of electrons) {
        const dir = mode === 'dream' ? 0.45 : (Math.random() - 0.5) * 0.65;
        e.u = (e.u + dir * dt + 10) % 1;
        const x = -1.15 + e.u * 2.25;
        e.mesh.position.set(x, 0.62 + (Math.random() - 0.5) * 0.04 * T, 0.18);
      }

      const vRMS = (Math.sqrt(T) * 12.8).toFixed(1);
      const backRMS = mode === 'dream' ? '0.0' : vRMS;
      return {
        m1: `${vRMS} µV`,
        m2: `${backRMS} µV`,
        m3: `${(capCharge * 18.5).toFixed(2)} µV`,
        seriesA: Math.min(1, Math.abs(capCharge)),
        seriesB: Math.min(1, T * 0.55),
        energy: mode === 'dream' ? 0.68 : 0.35
      };
    }
  };
}

// =========================================================================
// XV. CLAUSIUS ELLIPSOIDAL BLACKBODY MIRROR CAVITY (1864)
// =========================================================================
function buildRadiation(mats) {
  const group = new THREE.Group();

  // Brass cradle supporting half-cutaway mirrored ellipsoid
  const cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.38, 0.72, 20), mats.agedBronze);
  cradle.position.y = 0.36;
  group.add(cradle);

  const cavityY = 1.65;
  const a = 1.55; // semi-major axis along X
  const b = 1.05; // semi-minor axis along Y & Z
  const cFocus = Math.sqrt(a * a - b * b); // exact focal distance ≈ 1.14

  // Cutaway mirrored ellipsoid (open toward viewer +Z so you see photons reflecting!)
  const ellGeo = new THREE.SphereGeometry(1, 42, 28, Math.PI, Math.PI);
  ellGeo.scale(a, b, b);
  const mirrorShell = new THREE.Mesh(ellGeo, mats.mirrorSilver);
  mirrorShell.position.set(0, cavityY, 0);
  group.add(mirrorShell);

  // Brass rim bordering the cutaway plane
  const rimPts = [];
  for (let i = 0; i <= 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    rimPts.push(new THREE.Vector3(Math.cos(t) * a, cavityY + Math.sin(t) * b, 0));
  }
  const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), 64, 0.032, 10, true), mats.brass);
  group.add(rim);

  // Two Blackbody Spheres at exact foci F1 (-cFocus) and F2 (+cFocus)
  const matA = mats.hotEmissive.clone();
  const matB = mats.hotEmissive.clone();
  const sphereA = new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 20), matA);
  sphereA.position.set(-cFocus, cavityY, 0);
  const glowA = createGlowSprite(mats.glowHotTex, 0xff8844, 0.95);
  sphereA.add(glowA);

  const sphereB = new THREE.Mesh(new THREE.SphereGeometry(0.18, 22, 20), matB);
  sphereB.position.set(cFocus, cavityY, 0);
  const glowB = createGlowSprite(mats.glowGoldTex, 0xffaa55, 0.95);
  sphereB.add(glowB);
  group.add(sphereA, sphereB);

  // 24 Photon Packets bouncing from F1 -> Ellipsoid Wall -> F2 (and back!)
  const photons = [];
  const phGeo = new THREE.SphereGeometry(0.035, 8, 8);
  const F1 = new THREE.Vector3(-cFocus, cavityY, 0);
  const F2 = new THREE.Vector3(cFocus, cavityY, 0);

  for (let i = 0; i < 24; i++) {
    const dirAB = i % 2 === 0;
    const phi = (i / 24) * Math.PI * 2;
    const zBack = -Math.abs(Math.sin(phi * 1.5)) * 0.72;
    const bounceX = Math.cos(phi) * a * 0.85;
    const bounceY = cavityY + Math.sin(phi) * b * Math.sqrt(Math.max(0.05, 1 - (bounceX / a) ** 2 - (zBack / b) ** 2));
    const wallPt = new THREE.Vector3(bounceX, bounceY, zBack);

    const mesh = new THREE.Mesh(phGeo, dirAB ? mats.goldEmissive : mats.coldEmissive);
    group.add(mesh);

    // Optical ray trace line for Vector overlay
    const rayGeo = new THREE.BufferGeometry().setFromPoints([F1, wallPt, F2]);
    const rayLine = new THREE.Line(
      rayGeo,
      new THREE.LineBasicMaterial({ color: dirAB ? 0xffcc55 : 0x46d6f5, transparent: true, opacity: 0.25 })
    );
    group.add(rayLine);

    photons.push({ mesh, rayLine, wallPt, dirAB, t: Math.random() });
  }

  let excessTempB = 0;

  return {
    group,
    kick() {
      excessTempB = 0.65;
    },
    update(dt, mode, param, showVectors) {
      const T = param;
      if (mode === 'dream') {
        excessTempB += (0.9 - excessTempB) * Math.min(1, dt * 1.4);
      } else {
        // Kirchhoff's law & étendue reciprocity relax excess temperature back to 0
        excessTempB *= Math.exp(-1.3 * dt);
      }

      for (const ph of photons) {
        ph.rayLine.visible = showVectors && (mode === 'reality' || ph.dirAB);
        // In Dream mode, pretend reverse rays are blocked!
        ph.mesh.visible = mode === 'reality' || ph.dirAB;
        ph.t = (ph.t + dt * (0.45 + T * 0.35)) % 1;

        const start = ph.dirAB ? F1 : F2;
        const end = ph.dirAB ? F2 : F1;
        if (ph.t < 0.5) {
          ph.mesh.position.lerpVectors(start, ph.wallPt, ph.t * 2);
        } else {
          ph.mesh.position.lerpVectors(ph.wallPt, end, (ph.t - 0.5) * 2);
        }
      }

      matA.emissiveIntensity = 0.7 + T * 0.6;
      matB.emissiveIntensity = 0.7 + T * 0.6 + excessTempB * 1.4;
      matB.emissive.setHSL(0.05 + excessTempB * 0.08, 0.95, 0.45 + excessTempB * 0.25);
      glowB.scale.setScalar(0.85 + T * 0.25 + excessTempB * 0.75);

      const flux = (T * T * 4.5).toFixed(1);
      const revFlux = mode === 'dream' ? (T * T * 1.4).toFixed(1) : flux;
      return {
        m1: `${flux} W`,
        m2: `${revFlux} W`,
        m3: `+${(excessTempB * 240).toFixed(0)} K`,
        seriesA: Math.min(1, 0.35 + excessTempB * 0.65),
        seriesB: mode === 'dream' ? 0.22 : 0.75,
        energy: 0.45 + excessTempB * 0.45
      };
    }
  };
}

// =========================================================================
// XVI. LOSCHMIDT'S GRAVITO-THERMAL GAS COLUMN (1876)
// =========================================================================
function buildLoschmidt(mats) {
  const group = new THREE.Group();

  // Tall insulated crystal gas column (left of center)
  const colX = -0.35;
  const colH = 2.85;
  const colR = 0.56;

  const baseCap = new THREE.Mesh(new THREE.CylinderGeometry(colR + 0.06, colR + 0.1, 0.14, 32), mats.copper);
  baseCap.position.set(colX, 0.07, 0);
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(colR + 0.06, colR + 0.06, 0.14, 32), mats.brass);
  topCap.position.set(colX, colH + 0.14, 0);
  const glassCol = new THREE.Mesh(new THREE.CylinderGeometry(colR, colR, colH, 32, 1, true), mats.glassStrong);
  glassCol.position.set(colX, colH * 0.5 + 0.14, 0);
  group.add(baseCap, topCap, glassCol);

  // Brass graduation rings marking altitude z
  for (let i = 1; i <= 4; i++) {
    const gr = new THREE.Mesh(new THREE.TorusGeometry(colR + 0.015, 0.012, 8, 36), mats.agedBronze);
    gr.rotation.x = Math.PI / 2;
    gr.position.set(colX, 0.14 + (i / 5) * colH, 0);
    group.add(gr);
  }

  // Side miniature Stirling heat-engine tap between bottom and top
  const pipeBot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 10), mats.copper);
  pipeBot.rotation.z = Math.PI / 2;
  pipeBot.position.set(colX + 0.85, 0.42, 0);
  const pipeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 10), mats.bluedSteel);
  pipeTop.rotation.z = Math.PI / 2;
  pipeTop.position.set(colX + 0.85, colH - 0.18, 0);
  const vertCore = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.35, 16), mats.agedBronze);
  vertCore.position.set(colX + 1.25, 1.56, 0);
  group.add(pipeBot, pipeTop, vertCore);

  const sideWheel = new THREE.Group();
  sideWheel.position.set(colX + 1.25, 1.56, 0.24);
  const swRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 10, 32), mats.brass);
  sideWheel.add(swRim);
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.8, 8), mats.copper);
    sp.rotation.z = (i / 6) * Math.PI;
    sideWheel.add(sp);
  }
  group.add(sideWheel);

  // 70 bouncing gas molecules experiencing downward gravity g
  const N = 70;
  const mols = [];
  const mGeo = new THREE.SphereGeometry(0.044, 8, 8);
  for (let i = 0; i < N; i++) {
    const mat = mats.goldEmissive.clone();
    const mesh = new THREE.Mesh(mGeo, mat);
    const r = Math.random() * (colR - 0.1);
    const ang = Math.random() * Math.PI * 2;
    mesh.position.set(colX + Math.cos(ang) * r, 0.28 + Math.random() * (colH - 0.3), Math.sin(ang) * r);
    group.add(mesh);
    mols.push({
      mesh,
      mat,
      vx: (Math.random() - 0.5) * 1.4,
      vy: (Math.random() - 0.5) * 2.6,
      vz: (Math.random() - 0.5) * 1.4
    });
  }

  // Gravity & Isothermal profile vector overlay
  const vecGroup = new THREE.Group();
  group.add(vecGroup);
  const gArrow = createVectorArrow(0xf5a142, 0.9);
  gArrow.position.set(colX - 0.85, 2.1, 0);
  gArrow.rotation.z = Math.PI;
  vecGroup.add(gArrow);

  let wheelOmega = 2.0;

  return {
    group,
    kick() {
      wheelOmega = 4.2;
      for (const m of mols) m.vy += 1.6;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const gField = param * 3.8; // gravitational acceleration
      gArrow.userData.setLength(0.4 + param * 0.45);

      let botCount = 0, topCount = 0;
      let botKE = 0, topKE = 0;

      for (const m of mols) {
        m.vy -= gField * dt;
        m.mesh.position.x += m.vx * dt;
        m.mesh.position.y += m.vy * dt;
        m.mesh.position.z += m.vz * dt;

        // Cylindrical radial wall bounce
        const dx = m.mesh.position.x - colX;
        const dz = m.mesh.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist > colR - 0.08) {
          const nx = dx / dist, nz = dz / dist;
          m.mesh.position.x = colX + nx * (colR - 0.08);
          m.mesh.position.z = nz * (colR - 0.08);
          const dot = m.vx * nx + m.vz * nz;
          m.vx -= 2 * dot * nx;
          m.vz -= 2 * dot * nz;
        }

        // Floor thermal bounce (maintains Boltzmann distribution!)
        if (m.mesh.position.y < 0.2) {
          m.mesh.position.y = 0.2;
          // Sample Maxwell-Boltzmann upward speed
          m.vy = Math.abs(Math.sqrt(-2 * Math.log(Math.max(0.01, Math.random()))) * 1.55);
        }
        if (m.mesh.position.y > colH + 0.04) {
          m.mesh.position.y = colH + 0.04;
          m.vy = -Math.abs(m.vy);
        }

        const normH = (m.mesh.position.y - 0.2) / colH;
        const ke = m.vx * m.vx + m.vy * m.vy + m.vz * m.vz;
        if (normH < 0.5) { botCount++; botKE += ke; }
        else { topCount++; topKE += ke; }

        if (mode === 'dream') {
          // Dream exaggerates temperature color gradient (red bottom, icy top)
          m.mat.color.setHSL(0.05 + normH * 0.52, 0.9, 0.58);
          m.mat.emissive.setHSL(0.05 + normH * 0.52, 0.9, 0.35);
        } else {
          // Reality: uniform isothermal golden-amber mean temperature everywhere!
          const speedHue = THREE.MathUtils.clamp(0.14 - Math.min(1, ke / 12) * 0.08, 0.04, 0.16);
          m.mat.color.setHSL(speedHue, 0.85, 0.62);
          m.mat.emissive.setHSL(speedHue, 0.85, 0.35);
        }
      }

      if (mode === 'dream') {
        wheelOmega += (2.4 - wheelOmega) * Math.min(1, dt * 3);
      } else {
        wheelOmega *= Math.exp(-1.6 * dt);
      }
      sideWheel.rotation.z -= wheelOmega * dt;

      const tBot = 300;
      const tTop = mode === 'dream' ? Math.round(300 - param * 58) : 300;
      const densRatio = (botCount / Math.max(1, topCount)).toFixed(1);

      return {
        m1: `${tBot} K`,
        m2: `${tTop} K`,
        m3: `${densRatio} : 1`,
        seriesA: Math.min(1, wheelOmega / 3.0),
        seriesB: Math.min(1, (botCount / N)),
        energy: Math.min(1, wheelOmega / 2.5)
      };
    }
  };
}

// =========================================================================
// XVII. VAN 'T HOFF OSMOTIC MEMBRANE TOWER (1887)
// =========================================================================
function buildOsmotic(mats) {
  const group = new THREE.Group();

  // Base bridge housing the semi-permeable membrane
  const baseBox = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.58, 0.85), mats.glassStrong);
  baseBox.position.set(0, 0.36, 0);
  const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.1, 0.92), mats.brass);
  basePlinth.position.y = 0.05;
  group.add(baseBox, basePlinth);

  // Glowing Violet Semi-Permeable Membrane dividing Left (Fresh) & Right (Brine)
  const membrane = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.56, 0.82), mats.violetEmissive);
  membrane.position.set(0, 0.36, 0);
  group.add(membrane);

  // Left Glass Column (Pure Freshwater)
  const colL = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.85, 28, 1, true), mats.glassStrong);
  colL.position.set(-0.68, 1.56, 0);
  const waterL = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.25, 24), mats.water);
  waterL.position.set(-0.68, 0.85, 0);
  group.add(colL, waterL);

  // Right Tall Glass Column (Saline Brine Column)
  const colR = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 2.55, 28, 1, true), mats.glassStrong);
  colR.position.set(0.68, 1.92, 0);
  const waterR = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 2.15, 24), mats.brine);
  waterR.position.set(0.68, 1.25, 0);
  group.add(colR, waterR);

  // Upper overflow spout from Right tower to micro-turbine above Left tower
  const spout = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.24), mats.brass);
  spout.position.set(0.05, 3.06, 0);
  spout.rotation.z = 0.12;
  group.add(spout);

  // Micro-turbine wheel under spout
  const turbine = new THREE.Group();
  turbine.position.set(-0.56, 2.38, 0);
  const tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 14), mats.brass);
  tHub.rotation.x = Math.PI / 2;
  turbine.add(tHub);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 0.22), mats.copper);
    b.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0);
    b.rotation.z = a;
    turbine.add(b);
  }
  group.add(turbine);

  // Sparkling golden salt solute ions bouncing inside Right brine column
  const ions = [];
  const ionGeo = new THREE.OctahedronGeometry(0.042, 0);
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(ionGeo, mats.goldEmissive);
    m.position.set(0.68 + (Math.random() - 0.5) * 0.45, 0.35 + Math.random() * 1.9, (Math.random() - 0.5) * 0.45);
    group.add(m);
    ions.push({ mesh: m, vy: (Math.random() - 0.5) * 0.45, phase: Math.random() * Math.PI * 2 });
  }

  // Overflow falling drops (Dream mode)
  const drops = [];
  for (let i = 0; i < 10; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mats.brine);
    group.add(d);
    drops.push({ mesh: d, t: i / 10 });
  }

  const vecGroup = new THREE.Group();
  group.add(vecGroup);
  const osmArrow = createVectorArrow(0xa678f5, 0.72);
  osmArrow.position.set(-0.35, 0.36, 0.56);
  osmArrow.rotation.z = -Math.PI / 2;
  const headArrow = createVectorArrow(0xff6952, 0.72);
  headArrow.position.set(1.25, 1.95, 0.2);
  headArrow.rotation.z = Math.PI;
  vecGroup.add(osmArrow, headArrow);

  let rightH = 2.6;
  let turbineOmega = 2.2;

  return {
    group,
    kick() {
      rightH = 3.05;
      turbineOmega = 3.5;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const molar = param; // 0.2..1.6 mol/L
      const eqH = 1.15 + molar * 0.92; // hydrostatic equilibrium height h_eq = Π / (ρg)

      if (mode === 'dream') {
        rightH += (3.06 - rightH) * Math.min(1, dt * 2.5);
        turbineOmega += (2.4 - turbineOmega) * Math.min(1, dt * 3);
      } else {
        // Settles strictly to osmotic equilibrium height (below spout!)
        rightH += (eqH - rightH) * Math.min(1, dt * 2.2);
        turbineOmega *= Math.exp(-1.8 * dt);
      }

      waterR.scale.y = Math.max(0.2, rightH / 2.15);
      waterR.position.y = 0.14 + rightH * 0.5;
      turbine.rotation.z += turbineOmega * dt;

      for (const ion of ions) {
        ion.phase += dt * 2.4;
        ion.mesh.position.y += ion.vy * dt;
        if (ion.mesh.position.y > 0.14 + rightH - 0.12) ion.vy = -Math.abs(ion.vy);
        if (ion.mesh.position.y < 0.25) ion.vy = Math.abs(ion.vy);
        ion.mesh.rotation.y += dt * 1.8;
      }

      const spilling = mode === 'dream' && rightH > 2.95;
      for (const d of drops) {
        d.t = (d.t + dt * 1.1) % 1;
        d.mesh.visible = spilling;
        d.mesh.position.set(-0.52 - d.t * 0.12, 2.98 - d.t * 1.45, 0);
      }

      const piBar = (molar * 24.5).toFixed(1);
      const headBar = ((rightH - 1.15) * 26.6).toFixed(1);
      return {
        m1: `${piBar} bar`,
        m2: `${Math.max(0, Number(headBar)).toFixed(1)} bar`,
        m3: mode === 'dream' ? `${molar.toFixed(2)} M` : 'Balanced',
        seriesA: Math.min(1, turbineOmega / 3.0),
        seriesB: Math.min(1, rightH / 3.1),
        energy: Math.min(1, turbineOmega / 2.4)
      };
    }
  };
}

// =========================================================================
// XVIII. CURIE-POINT ISOTHERMAL MAGNETIC WHEEL (1895)
// =========================================================================
function buildCurie(mats) {
  const group = new THREE.Group();
  const hubY = 1.92;

  // Slender observatory brass tripod pillar
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, hubY, 16), mats.agedBronze);
  pillar.position.set(0, hubY * 0.5, -0.28);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.1, 24), mats.brass);
  foot.position.set(0, 0.05, -0.28);
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.58, 16), mats.chrome);
  axle.rotation.x = Math.PI / 2;
  axle.position.set(0, hubY, -0.04);
  group.add(pillar, foot, axle);

  // Delicate brass spoked wheel rimmed with 16 Gadolinium Curie segments
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0, hubY, 0.14);
  group.add(wheelGroup);

  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.025, 10, 48), mats.brass);
  wheelGroup.add(innerRim);
  for (let i = 0; i < 8; i++) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.1, 8), mats.brass);
    sp.rotation.z = (i / 8) * Math.PI;
    wheelGroup.add(sp);
  }

  const SEG_N = 16;
  const segments = [];
  const segGeo = new THREE.BoxGeometry(0.24, 0.14, 0.18);
  for (let i = 0; i < SEG_N; i++) {
    const a = (i / SEG_N) * Math.PI * 2;
    const mat = new THREE.MeshStandardMaterial({ color: 0x46d6f5, emissive: 0x165e99, emissiveIntensity: 0.45, metalness: 0.72, roughness: 0.25 });
    const seg = new THREE.Mesh(segGeo, mat);
    seg.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0);
    seg.rotation.z = a + Math.PI / 2;
    wheelGroup.add(seg);
    segments.push({ baseAngle: a, mesh: seg, mat, temp: 0 });
  }

  // Permanent Horseshoe Magnet positioned at Right-Bottom (angle ≈ -20°)
  const mag = new THREE.Group();
  mag.position.set(1.56, hubY - 0.15, 0.14);
  mag.rotation.z = Math.PI / 2;
  const mArch = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 12, 24, Math.PI), mats.iron);
  mArch.position.y = 0.14;
  const mN = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.18), mats.magnetNorth);
  mN.position.set(-0.24, -0.05, 0);
  const mS = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.18), mats.magnetSouth);
  mS.position.set(0.24, -0.05, 0);
  mag.add(mArch, mN, mS);
  group.add(mag);

  const magStand = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, hubY - 0.2, 12), mats.obsidian);
  magStand.position.set(1.65, (hubY - 0.2) * 0.5, 0.14);
  group.add(magStand);

  // Localized Ruby Heat Lamp just below magnet (illuminates when ΔT slider > 0!)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(1.18, hubY - 1.18, 0.14);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.26, 16), mats.copper);
  lampBase.position.y = -0.25;
  const flameMat = mats.hotEmissive.clone();
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 14), flameMat);
  const lampGlow = createGlowSprite(mats.glowHotTex, 0xff5a2a, 0.95);
  lampGlow.position.y = 0.08;
  lampGroup.add(lampBase, flame, lampGlow);
  group.add(lampGroup);

  const vecGroup = new THREE.Group();
  vecGroup.position.z = 0.42;
  group.add(vecGroup);
  const pullTop = createVectorArrow(0x46d6f5, 0.65);
  pullTop.position.set(1.05, hubY + 0.55, 0);
  pullTop.rotation.z = Math.PI;
  const pullBot = createVectorArrow(0xff6952, 0.65);
  pullBot.position.set(1.05, hubY - 0.85, 0);
  vecGroup.add(pullTop, pullBot);

  let angle = 0;
  let omega = -1.2;
  const coolCol = new THREE.Color(0x46d6f5); // Ferromagnetic (below T_C)
  const hotCol = new THREE.Color(0xff5a36);  // Paramagnetic (above T_C)

  return {
    group,
    kick() {
      omega -= 3.2;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const lampDeltaT = param; // 0..1
      const isRealHeatEngine = mode === 'reality' && lampDeltaT > 0.06;

      // Lamp visibility & glow
      const lampOn = isRealHeatEngine;
      flame.visible = lampOn;
      lampGlow.visible = lampOn;
      lampGlow.scale.setScalar(0.5 + lampDeltaT * 0.95);

      let magTorque = 0;
      const magnetWorldAngle = -0.1;

      for (const s of segments) {
        const wa = ((angle + s.baseAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        // Distance to lamp (around -0.65 rad = 5.63 rad)
        const dLamp = Math.abs(Math.atan2(Math.sin(wa - 5.55), Math.cos(wa - 5.55)));
        const dMag = Math.atan2(Math.sin(wa - magnetWorldAngle), Math.cos(wa - magnetWorldAngle));

        if (mode === 'dream') {
          // Magically demagnetized just below magnet despite ΔT = 0!
          const targetT = (dMag < 0 && dMag > -1.4) ? 1.0 : 0.0;
          s.temp += (targetT - s.temp) * Math.min(1, dt * 6);
        } else if (isRealHeatEngine) {
          // Real localized heating by ruby lamp below the magnet!
          const heatIn = dLamp < 0.55 ? lampDeltaT * 3.8 : 0;
          s.temp += (heatIn - s.temp * 1.45) * dt;
          s.temp = THREE.MathUtils.clamp(s.temp, 0, 1);
        } else {
          // Uniform isothermal bath: all segments have identical susceptibility!
          s.temp += (0.15 - s.temp) * Math.min(1, dt * 3);
        }

        // Color segment: sapphire-cyan = magnetic, crimson-orange = demagnetized (above T_C)
        s.mat.color.copy(coolCol).lerp(hotCol, s.temp);
        s.mat.emissive.copy(coolCol).lerp(hotCol, s.temp);
        s.mat.emissiveIntensity = 0.35 + s.temp * 0.85;

        // Magnetic attraction proportional to (1 - s.temp) pulling toward magnetWorldAngle
        const magnetization = Math.max(0.05, 1.0 - s.temp * 0.92);
        const pull = -Math.sin(dMag) * Math.exp(-dMag * dMag * 4.2) * magnetization;
        magTorque += pull * 2.8;
      }

      if (mode === 'dream') {
        omega += (-1.35 - omega) * Math.min(1, dt * 3);
      } else if (isRealHeatEngine) {
        omega += (magTorque * 1.15 - omega * 0.9) * dt;
      } else {
        // Strictly conservative at uniform T -> oscillates & locks to nearest segment!
        omega += (magTorque * 0.95 - omega * 1.4) * dt;
      }

      angle += omega * dt;
      wheelGroup.rotation.z = angle;

      pullTop.userData.setLength(0.75);
      pullBot.userData.setLength(mode === 'dream' ? 0.2 : (isRealHeatEngine ? 0.75 * (1 - lampDeltaT * 0.7) : 0.75));

      return {
        m1: '293 K (T_C)',
        m2: isRealHeatEngine ? `+${Math.round(lampDeltaT * 80)} K` : '0 K',
        m3: `${(mode === 'dream' ? 1.42 : -magTorque).toFixed(2)} N·m`,
        seriesA: Math.min(1, Math.abs(omega) / 2.0),
        seriesB: isRealHeatEngine ? lampDeltaT : (mode === 'dream' ? 0.82 : 0.05),
        energy: Math.min(1, Math.abs(omega) / 1.5),
        statusOverride: isRealHeatEngine ? 'valid' : null
      };
    }
  };
}

export function createSecondKindMachine(id, mats) {
  switch (id) {
    case 'maxwell': return buildMaxwell(mats);
    case 'feynman': return buildFeynman(mats);
    case 'szilard': return buildSzilard(mats);
    case 'gamgee': return buildGamgee(mats);
    case 'brillouin': return buildBrillouin(mats);
    case 'radiation': return buildRadiation(mats);
    case 'loschmidt': return buildLoschmidt(mats);
    case 'osmotic': return buildOsmotic(mats);
    case 'curie': return buildCurie(mats);
    default: return buildMaxwell(mats);
  }
}
