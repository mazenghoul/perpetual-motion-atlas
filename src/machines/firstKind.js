import * as THREE from 'three';
import {
  createAFrameStand,
  createSpokedWheel,
  createGear,
  createVectorArrow,
  createGlowSprite
} from '../materials.js';

// =========================================================================
// I. BHĀSKARA II'S MERCURY WHEEL (c. 1150)
// =========================================================================
function buildBhaskara(mats) {
  const group = new THREE.Group();
  const hubY = 1.92;

  group.add(createAFrameStand(mats, 1.0, hubY, 0.72));

  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0, hubY, 0);
  group.add(wheelGroup);

  const wheel = createSpokedWheel(mats, 1.32, 0.11, 12, mats.brass, mats.walnut);
  wheelGroup.add(wheel);

  // Ornamental inner mandala brass ring
  const mandala = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.025, 10, 48), mats.copper);
  wheelGroup.add(mandala);

  // 12 tilted curved glass phials with sliding liquid mercury slugs
  const N = 12;
  const phials = [];
  const tilt = 0.62; // ~35 deg oblique tilt
  const tubeLen = 0.78;
  const tubeGeo = new THREE.CylinderGeometry(0.055, 0.055, tubeLen, 14, 1, true);
  const capGeo = new THREE.SphereGeometry(0.055, 12, 10);
  const mercGeo = new THREE.CapsuleGeometry(0.042, 0.22, 8, 12);

  for (let i = 0; i < N; i++) {
    const baseAngle = (i / N) * Math.PI * 2;
    const holder = new THREE.Group();
    const rMid = 0.84;
    holder.position.set(Math.cos(baseAngle) * rMid, Math.sin(baseAngle) * rMid, 0.14 * (i % 2 === 0 ? 1 : -1));
    holder.rotation.z = baseAngle - Math.PI / 2 + tilt;

    const glassTube = new THREE.Mesh(tubeGeo, mats.glassStrong);
    const capTop = new THREE.Mesh(capGeo, mats.brass);
    capTop.position.y = tubeLen * 0.5;
    const capBot = new THREE.Mesh(capGeo, mats.brass);
    capBot.position.y = -tubeLen * 0.5;

    const mercury = new THREE.Mesh(mercGeo, mats.mercury);
    holder.add(glassTube, capTop, capBot, mercury);
    wheelGroup.add(holder);

    phials.push({
      baseAngle,
      holder,
      mercury,
      slide: 0, // -0.22 to +0.22 along local Y
      slideVel: 0
    });
  }

  // Vector overlay: Center of Mass glowing orb + plumb line + torque arrow
  const vecGroup = new THREE.Group();
  vecGroup.position.set(0, hubY, 0.32);
  group.add(vecGroup);

  const comSphere = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), mats.goldEmissive);
  const comGlow = createGlowSprite(mats.glowGoldTex, 0xffcc55, 0.45);
  comSphere.add(comGlow);
  vecGroup.add(comSphere);

  const plumbGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, -1.55, 0)
  ]);
  const plumbLine = new THREE.Line(
    plumbGeo,
    new THREE.LineDashedMaterial({ color: 0xf5a142, dashSize: 0.08, gapSize: 0.05 })
  );
  plumbLine.computeLineDistances();
  vecGroup.add(plumbLine);

  const torqueArrow = createVectorArrow(0x46d6f5, 0.7);
  torqueArrow.position.set(0, -0.35, 0);
  vecGroup.add(torqueArrow);

  let angle = 0;
  let omega = -1.1; // clockwise in XY (negative Z rotation)

  return {
    group,
    kick() {
      omega -= 3.2;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const g = 9.8;
      let sumX = 0;
      let sumY = 0;

      // Update mercury slugs in each tilted tube
      for (const p of phials) {
        const worldTubeAngle = angle + p.baseAngle - Math.PI / 2 + tilt;
        // Local +Y of tube points along (-sin(worldTubeAngle), cos(worldTubeAngle))
        const dirY = Math.cos(worldTubeAngle); // vertical component of local +Y
        const targetAcc = -g * dirY; // gravity pulls toward lower end

        if (mode === 'dream') {
          // Dream exaggerates outward slide on right (+x) and inward on left
          const worldA = angle + p.baseAngle;
          const desired = Math.cos(worldA) > -0.15 ? 0.22 : -0.22;
          p.slide += (desired - p.slide) * Math.min(1, dt * 8);
        } else {
          p.slideVel += targetAcc * dt * 0.45;
          p.slideVel *= Math.exp(-dt * 4.5);
          p.slide += p.slideVel * dt;
          if (p.slide > 0.22) { p.slide = 0.22; p.slideVel *= -0.2; }
          if (p.slide < -0.22) { p.slide = -0.22; p.slideVel *= -0.2; }
        }
        p.mercury.position.y = p.slide;

        // Compute world position of mercury slug relative to hub
        const rMid = 0.84;
        const hx = Math.cos(angle + p.baseAngle) * rMid;
        const hy = Math.sin(angle + p.baseAngle) * rMid;
        const mx = hx - Math.sin(worldTubeAngle) * p.slide;
        const my = hy + Math.cos(worldTubeAngle) * p.slide;
        sumX += mx;
        sumY += my;
      }

      const comX = sumX / N;
      const comY = sumY / N;
      // Gravity torque tau_z = -m * g * comX (clockwise is negative Z)
      let netTorque = -comX * 5.2;

      if (mode === 'dream') {
        const targetOmega = -1.35;
        omega += (targetOmega - omega) * Math.min(1, dt * 3.0);
        netTorque = 1.45; // idealized impossible torque
      } else {
        const damping = 0.25 + param * 2.1;
        omega += (netTorque - damping * omega) * dt;
      }

      angle += omega * dt;
      wheelGroup.rotation.z = angle;

      // Update COM marker & torque arrow
      comSphere.position.set(comX * 2.2, comY * 2.2, 0);
      const tMag = Math.abs(netTorque);
      torqueArrow.visible = showVectors && tMag > 0.04;
      torqueArrow.position.set(comX * 2.2, comY * 2.2, 0.05);
      torqueArrow.rotation.z = netTorque < 0 ? -Math.PI / 2 : Math.PI / 2;
      torqueArrow.userData.setLength(0.25 + Math.min(1.1, tMag * 0.5));

      const ke = 0.5 * omega * omega;
      return {
        m1: `${netTorque >= 0 ? '+' : ''}${netTorque.toFixed(2)} N·m`,
        m2: `${ke.toFixed(2)} J`,
        m3: `${(comX * 100).toFixed(1)} mm`,
        seriesA: Math.min(1, Math.abs(omega) / 2.2),
        seriesB: mode === 'dream' ? 0.78 : Math.min(1, Math.abs(comX) * 2.5),
        energy: Math.min(1, Math.abs(omega) / 1.8)
      };
    }
  };
}

// =========================================================================
// II. VILLARD DE HONNECOURT'S HAMMER WHEEL (c. 1235)
// =========================================================================
function buildVillard(mats) {
  const group = new THREE.Group();
  const hubY = 1.98;
  group.add(createAFrameStand(mats, 1.05, hubY, 0.74));

  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0, hubY, 0);
  group.add(wheelGroup);

  const wheel = createSpokedWheel(mats, 1.12, 0.12, 7, mats.darkOak, mats.walnut);
  wheelGroup.add(wheel);

  // Brass reinforcement band
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.025, 10, 56), mats.brass);
  wheelGroup.add(band);

  // 7 hinged Gothic mallets
  const N = 7;
  const hammers = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0.09);

    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 12), mats.brass);
    pin.rotation.x = Math.PI / 2;
    pivot.add(pin);

    const arm = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.56, 10), mats.walnut);
    shaft.position.y = -0.28;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.26, 14), mats.agedBronze);
    head.rotation.z = Math.PI / 2;
    head.position.y = -0.56;
    const cap1 = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.015, 8, 16), mats.brass);
    cap1.rotation.y = Math.PI / 2;
    cap1.position.set(0.09, -0.56, 0);
    const cap2 = cap1.clone();
    cap2.position.x = -0.09;

    arm.add(shaft, head, cap1, cap2);
    pivot.add(arm);
    wheelGroup.add(pivot);

    hammers.push({ baseAngle: a, pivot, arm, localSwing: 0, swingVel: 0 });
  }

  // Vector overlay: COM + gravity arrows on hammers
  const vecGroup = new THREE.Group();
  vecGroup.position.set(0, hubY, 0.3);
  group.add(vecGroup);
  const comDot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), mats.goldEmissive);
  comDot.add(createGlowSprite(mats.glowGoldTex, 0xffaa44, 0.45));
  vecGroup.add(comDot);

  let angle = 0;
  let omega = -1.0;
  let heatLost = 0;

  return {
    group,
    kick() {
      omega -= 3.4;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      let sumX = 0, sumY = 0;

      for (const h of hammers) {
        const worldPinAngle = angle + h.baseAngle;
        const px = Math.cos(worldPinAngle) * 1.18;
        const py = Math.sin(worldPinAngle) * 1.18;

        // World angle of hanging straight down corresponds to arm.rotation.z = -angle
        // In rim-local coordinates, hammer can swing between resting inward vs outward
        let desiredWorldAngle;
        if (mode === 'dream') {
          // On right side (px > 0), swing outward radially; on left side, hang straight down
          desiredWorldAngle = px > 0 ? worldPinAngle + Math.PI / 2 - 0.3 : 0;
          const targetLocal = desiredWorldAngle - angle;
          // Shortest angular lerp
          let diff = ((targetLocal - h.localSwing + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          h.localSwing += diff * Math.min(1, dt * 7);
        } else {
          // Real pendulum hanging under gravity, constrained against rim
          const targetWorld = 0; // straight down
          let err = ((targetWorld - (angle + h.localSwing) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          h.swingVel += (err * 16.0 - h.swingVel * (2.5 + param * 4.5)) * dt;
          h.localSwing += h.swingVel * dt;
          // Rim stop bounce (approximate clack)
          const relRim = ((h.localSwing - (h.baseAngle - Math.PI / 2) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          if (Math.abs(relRim) > 1.45) {
            heatLost += Math.abs(h.swingVel) * 0.04;
            h.swingVel *= -0.25;
          }
        }
        h.arm.rotation.z = h.localSwing;

        const worldArm = angle + h.localSwing;
        const hx = px + Math.sin(worldArm) * 0.56;
        const hy = py - Math.cos(worldArm) * 0.56;
        sumX += hx;
        sumY += hy;
      }

      const comX = sumX / N;
      const comY = sumY / N;
      let torque = -comX * 4.8;

      if (mode === 'dream') {
        omega += (-1.25 - omega) * Math.min(1, dt * 3);
        torque = 1.62;
        heatLost = 0;
      } else {
        const damp = 0.25 + param * 2.2;
        omega += (torque - damp * omega) * dt;
        heatLost = Math.min(99, heatLost + Math.abs(omega) * damp * dt * 0.8);
      }

      angle += omega * dt;
      wheelGroup.rotation.z = angle;
      comDot.position.set(comX * 1.4, comY * 1.4, 0);

      return {
        m1: `${torque >= 0 ? '+' : ''}${torque.toFixed(2)} N·m`,
        m2: `${Math.abs(omega).toFixed(2)} rad/s`,
        m3: `${heatLost.toFixed(1)} J`,
        seriesA: Math.min(1, Math.abs(omega) / 2.2),
        seriesB: mode === 'dream' ? 0.82 : Math.min(1, Math.abs(comX) * 1.8),
        energy: Math.min(1, Math.abs(omega) / 1.8)
      };
    }
  };
}

// =========================================================================
// III. LEONARDO DA VINCI'S ROLLING-BALL WHEEL (c. 1494)
// =========================================================================
function buildLeonardo(mats) {
  const group = new THREE.Group();
  const hubY = 1.92;
  group.add(createAFrameStand(mats, 0.92, hubY, 0.72));

  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0, hubY, 0);
  group.add(wheelGroup);

  // Wooden drum backplate + brass outer rim + cutaway crystal front plate
  const backDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.06, 48), mats.walnut);
  backDisc.rotation.x = Math.PI / 2;
  backDisc.position.z = -0.14;
  wheelGroup.add(backDisc);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.33, 0.08, 16, 64), mats.brass);
  wheelGroup.add(rim);

  const frontGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.02, 48), mats.glass);
  frontGlass.rotation.x = Math.PI / 2;
  frontGlass.position.z = 0.14;
  wheelGroup.add(frontGlass);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.34, 24), mats.brass);
  hub.rotation.x = Math.PI / 2;
  wheelGroup.add(hub);

  // 10 curved Renaissance spiral chutes with rolling bronze balls
  const N = 10;
  const chutes = [];
  const ballGeo = new THREE.SphereGeometry(0.1, 18, 16);

  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2;
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      const r = 0.35 + t * 0.86;
      const ang = a0 + t * 0.62;
      pts.push(new THREE.Vector3(Math.cos(ang) * r, Math.sin(ang) * r, 0));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const wall = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.024, 8, false), mats.agedBronze);
    wall.position.z = 0;
    wheelGroup.add(wall);

    const ball = new THREE.Mesh(ballGeo, mats.copper);
    wheelGroup.add(ball);

    chutes.push({ curve, ball, t: 0.5, v: 0 });
  }

  const vecGroup = new THREE.Group();
  vecGroup.position.set(0, hubY, 0.32);
  group.add(vecGroup);
  const comDot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), mats.goldEmissive);
  comDot.add(createGlowSprite(mats.glowGoldTex, 0xffcc44, 0.48));
  vecGroup.add(comDot);

  let angle = 0;
  let omega = -1.15;

  return {
    group,
    kick() {
      omega -= 3.5;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      let sumX = 0, sumY = 0;

      for (const c of chutes) {
        const pLocal = c.curve.getPoint(c.t);
        const tanLocal = c.curve.getTangent(c.t);
        // Rotate tangent into world space
        const cosA = Math.cos(angle), sinA = Math.sin(angle);
        const tanWorldY = tanLocal.x * sinA + tanLocal.y * cosA;

        if (mode === 'dream') {
          const wx = pLocal.x * cosA - pLocal.y * sinA;
          const desiredT = wx > -0.1 ? 0.92 : 0.12;
          c.t += (desiredT - c.t) * Math.min(1, dt * 6);
        } else {
          // Gravity accelerates ball down the curve slope
          c.v += (-tanWorldY * 3.8 - c.v * (2.2 + param * 3.5)) * dt;
          c.t += c.v * dt;
          if (c.t > 0.94) { c.t = 0.94; c.v *= -0.2; }
          if (c.t < 0.08) { c.t = 0.08; c.v *= -0.2; }
        }

        const pos = c.curve.getPoint(c.t);
        c.ball.position.set(pos.x, pos.y, 0.01);

        const wx = pos.x * cosA - pos.y * sinA;
        const wy = pos.x * sinA + pos.y * cosA;
        sumX += wx;
        sumY += wy;
      }

      const comX = sumX / N;
      const comY = sumY / N;
      let torque = -comX * 5.0;

      if (mode === 'dream') {
        omega += (-1.25 - omega) * Math.min(1, dt * 3);
        torque = 1.54;
      } else {
        const damp = 0.22 + param * 2.0;
        omega += (torque - damp * omega) * dt;
      }

      angle += omega * dt;
      wheelGroup.rotation.z = angle;
      comDot.position.set(comX * 2.0, comY * 2.0, 0);

      const comAng = Math.atan2(comX, -comY) * (180 / Math.PI);
      return {
        m1: `${torque >= 0 ? '+' : ''}${torque.toFixed(2)} N·m`,
        m2: `${(Math.abs(omega) * 1.1).toFixed(2)} m/s`,
        m3: `${comAng.toFixed(1)}°`,
        seriesA: Math.min(1, Math.abs(omega) / 2.2),
        seriesB: mode === 'dream' ? 0.8 : Math.min(1, Math.abs(comX) * 2.4),
        energy: Math.min(1, Math.abs(omega) / 1.8)
      };
    }
  };
}

// =========================================================================
// IV. SIMON STEVIN'S CLOOTCRANS — WREATH OF SPHERES (1586)
// =========================================================================
function buildStevin(mats) {
  const group = new THREE.Group();

  // Asymmetric triangular prism: apex at (0.6, 2.75), left base (-1.35, 1.5), right base (1.35, 1.5)
  const A = new THREE.Vector2(-1.35, 1.48); // left corner
  const B = new THREE.Vector2(0.55, 2.78);  // apex (long left slope, short steep right slope)
  const C = new THREE.Vector2(1.35, 1.48);  // right corner

  // Support pedestals under prism
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 1.48, 14), mats.agedBronze);
  legL.position.set(-1.12, 0.74, 0);
  const legR = legL.clone();
  legR.position.set(1.12, 0.74, 0);
  group.add(legL, legR);

  // Extruded walnut & brass prism
  const shape = new THREE.Shape();
  shape.moveTo(A.x, A.y);
  shape.lineTo(B.x, B.y);
  shape.lineTo(C.x, C.y);
  shape.closePath();

  const prism = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 }),
    mats.darkOak
  );
  prism.position.z = -0.21;
  group.add(prism);

  // Brass trim edges on triangle
  const trimPts = [
    new THREE.Vector3(A.x, A.y, 0.24),
    new THREE.Vector3(B.x, B.y, 0.24),
    new THREE.Vector3(C.x, C.y, 0.24),
    new THREE.Vector3(A.x, A.y, 0.24)
  ];
  const trim = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trimPts, false, 'catmullrom', 0.02), 64, 0.025, 8, false),
    mats.brass
  );
  group.add(trim);

  // Build closed smooth wreath path: A -> B -> C -> catenary bottom back to A
  const wreathPts = [];
  const addLine = (p1, p2, steps, off = 0.16) => {
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      wreathPts.push(new THREE.Vector3(p1.x + dx * t + nx * off, p1.y + dy * t + ny * off, 0));
    }
  };
  addLine(A, B, 14, 0.17);
  addLine(B, C, 9, 0.17);
  // Hanging symmetric catenary below A and C
  for (let i = 0; i < 18; i++) {
    const t = i / 18;
    const x = THREE.MathUtils.lerp(C.x + 0.12, A.x - 0.12, t);
    const sag = Math.sin(t * Math.PI) * 1.12;
    wreathPts.push(new THREE.Vector3(x, 1.42 - sag, 0));
  }

  const loopCurve = new THREE.CatmullRomCurve3(wreathPts, true);
  const chainMesh = new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 120, 0.022, 8, true), mats.agedBronze);
  group.add(chainMesh);

  // 14 polished golden brass spheres riding the wreath
  const N = 14;
  const spheres = [];
  const spGeo = new THREE.SphereGeometry(0.145, 20, 18);
  for (let i = 0; i < N; i++) {
    const sp = new THREE.Mesh(spGeo, mats.brass);
    group.add(sp);
    spheres.push(sp);
  }

  // Force Vector arrows along both inclines
  const vecGroup = new THREE.Group();
  vecGroup.position.z = 0.34;
  group.add(vecGroup);
  const arrowLeft = createVectorArrow(0xf5a142, 0.95);
  arrowLeft.position.set(-0.35, 2.25, 0);
  arrowLeft.rotation.z = Math.atan2(A.y - B.y, A.x - B.x) - Math.PI / 2;

  const arrowRight = createVectorArrow(0x46d6f5, 0.95);
  arrowRight.position.set(1.02, 2.25, 0);
  arrowRight.rotation.z = Math.atan2(C.y - B.y, C.x - B.x) - Math.PI / 2;
  vecGroup.add(arrowLeft, arrowRight);

  let phase = 0;
  let speed = 0.22;

  return {
    group,
    kick() {
      speed -= 0.75;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      if (mode === 'dream') {
        speed += (-0.22 - speed) * Math.min(1, dt * 3);
      } else {
        // Net tangential force is strictly ZERO (4*sin(34.4°) == 2.6*sin(58.4°))
        const damp = 0.4 + param * 2.5;
        speed *= Math.exp(-damp * dt);
      }
      phase = (phase + speed * dt + 100) % 1;

      for (let i = 0; i < N; i++) {
        const u = (phase + i / N) % 1;
        const p = loopCurve.getPointAt(u);
        spheres[i].position.copy(p);
      }

      const fSlope = 19.6; // N
      const netF = mode === 'dream' ? -4.8 : 0.0;
      arrowLeft.userData.setLength(mode === 'dream' ? 1.2 : 0.9);
      arrowRight.userData.setLength(0.9);

      return {
        m1: `${fSlope.toFixed(1)} N`,
        m2: `${fSlope.toFixed(1)} N`,
        m3: `${netF.toFixed(2)} N`,
        seriesA: Math.min(1, Math.abs(speed) * 2.8),
        seriesB: mode === 'dream' ? 0.72 : 0.0,
        energy: Math.min(1, Math.abs(speed) * 2.5)
      };
    }
  };
}

// =========================================================================
// V. ROBERT FLUDD'S CLOSED-CYCLE WATERMILL (1618)
// =========================================================================
function buildFludd(mats) {
  const group = new THREE.Group();

  // Timber trestle frame
  const baseTank = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.36, 1.3), mats.darkOak);
  baseTank.position.set(0, 0.18, 0);
  group.add(baseTank);

  const sumpWater = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.26, 1.12), mats.water);
  sumpWater.position.set(0, 0.24, 0);
  group.add(sumpWater);

  // Tower pillars supporting upper cistern
  [[-1.1, -0.45], [-1.1, 0.45], [-0.15, -0.45], [-0.15, 0.45]].forEach(([x, z]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.75, 10), mats.walnut);
    post.position.set(x, 1.55, z);
    group.add(post);
  });

  // Upper copper cistern
  const cistern = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.56, 0.92), mats.copper);
  cistern.position.set(-0.62, 2.95, 0);
  group.add(cistern);

  const upperWater = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.42, 0.82), mats.water);
  upperWater.position.set(-0.62, 3.04, 0);
  group.add(upperWater);

  // Sluice chute pouring onto overshot wheel
  const chute = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.28), mats.brass);
  chute.position.set(0.18, 2.72, 0);
  chute.rotation.z = -0.18;
  group.add(chute);

  // Overshot Paddle Wheel
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0.55, 1.48, 0);
  group.add(wheelGroup);
  const rim1 = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.05, 12, 40), mats.walnut);
  rim1.position.z = 0.22;
  const rim2 = rim1.clone();
  rim2.position.z = -0.22;
  wheelGroup.add(rim1, rim2);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.46), mats.brass);
    blade.position.set(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0);
    blade.rotation.z = a + 0.35;
    wheelGroup.add(blade);
  }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.15, 14), mats.chrome);
  axle.rotation.x = Math.PI / 2;
  wheelGroup.add(axle);

  // Drive gears connecting wheel to Archimedes screw
  const gear1 = createGear(mats, 0.34, 14, 0.07, mats.brass);
  gear1.position.set(0, 0, -0.42);
  wheelGroup.add(gear1);

  const gear2 = createGear(mats, 0.24, 10, 0.07, mats.copper);
  gear2.position.set(-0.08, 1.2, -0.42);
  group.add(gear2);

  // Inclined glass Archimedes Screw lifting from sump to cistern
  const screwGroup = new THREE.Group();
  screwGroup.position.set(-0.55, 1.62, -0.15);
  screwGroup.rotation.z = -0.34;
  group.add(screwGroup);

  const screwGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.75, 22, 1, true), mats.glassStrong);
  screwGroup.add(screwGlass);

  const helixRotor = new THREE.Group();
  const coreShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.82, 12), mats.brass);
  helixRotor.add(coreShaft);

  // Helical brass auger tube
  const hPts = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const a = t * Math.PI * 10;
    hPts.push(new THREE.Vector3(Math.cos(a) * 0.19, -1.3 + t * 2.6, Math.sin(a) * 0.19));
  }
  const helix = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hPts), 90, 0.032, 8, false),
    mats.brass
  );
  helixRotor.add(helix);
  screwGroup.add(helixRotor);

  // Animated water droplets (falling + rising in screw)
  const dropsFall = [];
  const dropsRise = [];
  const dropGeo = new THREE.SphereGeometry(0.055, 10, 10);
  for (let i = 0; i < 16; i++) {
    const d = new THREE.Mesh(dropGeo, mats.water);
    group.add(d);
    dropsFall.push({ mesh: d, t: i / 16 });
  }
  for (let i = 0; i < 18; i++) {
    const d = new THREE.Mesh(dropGeo, mats.coldEmissive);
    screwGroup.add(d);
    dropsRise.push({ mesh: d, t: i / 18 });
  }

  // Energy flux vector arrows
  const vecGroup = new THREE.Group();
  group.add(vecGroup);
  const fallArrow = createVectorArrow(0x46d6f5, 0.9);
  fallArrow.position.set(1.25, 2.4, 0.4);
  fallArrow.rotation.z = Math.PI;
  const liftArrow = createVectorArrow(0xff6952, 1.25);
  liftArrow.position.set(-1.35, 1.0, 0.4);
  vecGroup.add(fallArrow, liftArrow);

  let omega = -1.6;
  let cisternHead = 1.0;

  return {
    group,
    kick() {
      omega = -2.4;
      cisternHead = 1.0;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      if (mode === 'dream') {
        cisternHead += (1.0 - cisternHead) * Math.min(1, dt * 2.5);
        omega += (-1.85 - omega) * Math.min(1, dt * 3);
      } else {
        // Efficiency deficit: pump requires more power than falling water supplies
        const loss = 0.25 + param * 0.75;
        cisternHead = Math.max(0.08, cisternHead - Math.abs(omega) * loss * 0.16 * dt);
        const drive = cisternHead > 0.12 ? -cisternHead * 1.4 : 0;
        omega += (drive - omega * (1.2 + param * 1.8)) * dt;
      }

      wheelGroup.rotation.z += omega * dt;
      gear2.rotation.z -= omega * 1.4 * dt;
      helixRotor.rotation.y -= omega * 3.8 * dt;

      upperWater.scale.y = Math.max(0.1, cisternHead);
      upperWater.position.y = 2.83 + upperWater.scale.y * 0.21;

      const flowRate = Math.abs(omega);
      for (const d of dropsFall) {
        d.t = (d.t + dt * (0.25 + flowRate * 0.65)) % 1;
        d.mesh.visible = cisternHead > 0.14 && flowRate > 0.08;
        const x = 0.52 + Math.sin(d.t * Math.PI * 0.6) * 0.48;
        const y = 2.66 - d.t * 2.25;
        d.mesh.position.set(x, y, 0);
      }
      for (const d of dropsRise) {
        d.t = (d.t + dt * flowRate * 0.42) % 1;
        // In reality mode, water column inside screw only climbs partway
        const maxH = mode === 'dream' ? 1.0 : Math.min(0.68, 0.2 + flowRate * 0.28);
        const effT = d.t * maxH;
        const a = effT * Math.PI * 10 - helixRotor.rotation.y;
        d.mesh.position.set(Math.cos(a) * 0.14, -1.25 + effT * 2.5, Math.sin(a) * 0.14);
        d.mesh.visible = flowRate > 0.05;
      }

      const pOut = flowRate * cisternHead * 12.4;
      const pNeed = pOut * (1.28 + param * 0.6);
      return {
        m1: `${pOut.toFixed(1)} W`,
        m2: `${pNeed.toFixed(1)} W`,
        m3: `${(cisternHead * 100).toFixed(0)}%`,
        seriesA: Math.min(1, flowRate / 2.2),
        seriesB: cisternHead,
        energy: Math.min(1, flowRate / 1.8)
      };
    }
  };
}

// =========================================================================
// VI. BISHOP JOHN WILKINS' MAGNETIC RAMP (1648)
// =========================================================================
function buildWilkins(mats) {
  const group = new THREE.Group();

  // Classical pedestal column holding the lodestone at top-right
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.35, 20), mats.obsidian);
  column.position.set(1.1, 1.18, 0);
  const colCap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.14, 20), mats.brass);
  colCap.position.set(1.1, 2.38, 0);
  group.add(column, colCap);

  // Glowing horseshoe lodestone (North red / South blue)
  const magGroup = new THREE.Group();
  magGroup.position.set(1.1, 2.75, 0);
  magGroup.rotation.z = 0.45;
  group.add(magGroup);

  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.085, 14, 24, Math.PI), mats.iron);
  arch.position.y = 0.12;
  const poleN = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.36, 0.17), mats.magnetNorth);
  poleN.position.set(-0.28, -0.06, 0);
  const poleS = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.36, 0.17), mats.magnetSouth);
  poleS.position.set(0.28, -0.06, 0);
  magGroup.add(arch, poleN, poleS);

  const magGlow = createGlowSprite(mats.glowHotTex, 0xff5a4a, 0.85);
  magGlow.position.set(0.95, 2.6, 0);
  group.add(magGlow);

  // Upper straight inclined ramp (left-bottom to right-top near magnet, with trapdoor hole)
  const rampStart = new THREE.Vector3(-1.35, 0.95, 0);
  const rampEnd = new THREE.Vector3(0.76, 2.38, 0);
  const rampLen = rampStart.distanceTo(rampEnd);
  const rampAngle = Math.atan2(rampEnd.y - rampStart.y, rampEnd.x - rampStart.x);

  // Twin brass rails for upper ramp
  [-0.12, 0.12].forEach((zOff) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.055, 0.045), mats.brass);
    rail.position.copy(rampStart).lerp(rampEnd, 0.5);
    rail.position.z = zOff;
    rail.rotation.z = rampAngle;
    group.add(rail);
  });

  // Glowing trapdoor ring near top of ramp
  const holeRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 10, 24), mats.copper);
  holeRing.position.set(0.55, 2.18, 0);
  holeRing.rotation.x = Math.PI / 2;
  group.add(holeRing);

  // Support post on left
  const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.95, 12), mats.agedBronze);
  leftPost.position.set(-1.35, 0.48, 0);
  group.add(leftPost);

  // Curved lower gravity return chute
  const returnCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.55, 2.15, 0),
    new THREE.Vector3(0.45, 1.15, 0),
    new THREE.Vector3(-0.35, 0.55, 0),
    new THREE.Vector3(-1.25, 0.65, 0),
    new THREE.Vector3(-1.35, 0.98, 0)
  ]);
  [-0.11, 0.11].forEach((zOff) => {
    const rTube = new THREE.Mesh(new THREE.TubeGeometry(returnCurve, 36, 0.02, 8, false), mats.agedBronze);
    rTube.position.z = zOff;
    group.add(rTube);
  });

  // Polished steel sphere
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.135, 22, 20), mats.chrome);
  group.add(ball);

  // 3D Magnetic Field Lines overlay
  const vecGroup = new THREE.Group();
  group.add(vecGroup);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const rLoop = 0.55 + (i % 2) * 0.35;
    const fPts = [];
    for (let k = 0; k <= 20; k++) {
      const t = (k / 20) * Math.PI;
      const fx = 0.95 - Math.sin(t) * rLoop * 1.4;
      const fy = 2.6 + Math.cos(t) * rLoop * 0.75;
      const fz = Math.sin(t) * Math.sin(ang) * 0.45;
      fPts.push(new THREE.Vector3(fx, fy, fz));
    }
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(fPts),
      new THREE.LineBasicMaterial({ color: 0xff6b52, transparent: true, opacity: 0.45 })
    );
    vecGroup.add(line);
  }
  const fMagArrow = createVectorArrow(0xff6952, 0.6);
  vecGroup.add(fMagArrow);

  let dreamPhase = 0;
  let s = 0.25; // position along upper ramp 0..1.08 (1.08 = stuck to magnet!)
  let v = 0;

  return {
    group,
    kick() {
      s = 0.15;
      v = 0.6;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const B = param; // 0.2..1.5 T
      magGlow.scale.setScalar(0.55 + B * 0.45);

      let fMag = 0;
      const fGrav = 0.62;
      let potU = 0;

      if (mode === 'dream') {
        dreamPhase = ((dreamPhase + dt * 0.38) % 1 + 1) % 1;
        if (dreamPhase < 0.52) {
          const u = THREE.MathUtils.clamp(dreamPhase / 0.52, 0, 1);
          ball.position.copy(rampStart).lerp(rampEnd, u * 0.9);
          ball.position.y += 0.14;
          fMag = B * (0.4 + u * 1.8);
          potU = -fMag * 0.5;
        } else {
          const u = THREE.MathUtils.clamp((dreamPhase - 0.52) / 0.48, 0, 1);
          const p = returnCurve.getPointAt(u);
          ball.position.copy(p);
          fMag = 0.08;
          potU = p.y * 0.3;
        }
      } else {
        // Real conservative magnetic potential well + gravity along ramp
        const dist = Math.max(0.18, 1.15 - s);
        fMag = (B * B * 0.34) / (dist * dist);
        const netA = (fMag - fGrav) * 2.2 - v * 1.4;
        v += netA * dt;
        s += v * dt;
        if (s > 1.04) {
          // Trapped right against the magnet pole!
          s = 1.04;
          v *= -0.18;
        }
        if (s < 0.02) {
          s = 0.02;
          v *= -0.3;
        }
        ball.position.copy(rampStart).lerp(rampEnd, Math.min(1.06, s));
        ball.position.y += 0.14;
        potU = s * fGrav - (B * B * 0.34) / dist;
      }

      fMagArrow.position.copy(ball.position);
      fMagArrow.rotation.z = rampAngle - Math.PI / 2;
      fMagArrow.userData.setLength(0.25 + Math.min(1.1, fMag * 0.38));

      return {
        m1: `${fMag.toFixed(2)} N`,
        m2: `${fGrav.toFixed(2)} N`,
        m3: `${potU.toFixed(2)} J`,
        seriesA: Math.min(1, Math.abs(mode === 'dream' ? 0.72 : v)),
        seriesB: Math.min(1, fMag / 3.5),
        energy: mode === 'dream' ? 0.7 : Math.min(1, Math.abs(v))
      };
    }
  };
}

// =========================================================================
// VII. ROBERT BOYLE'S PERPETUAL FLASK (c. 1675)
// =========================================================================
function buildBoyle(mats) {
  const group = new THREE.Group();

  // Ornate brass tripod stand
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.04, 12, 32), mats.brass);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.85;
  group.add(ring);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.92, 10), mats.agedBronze);
    leg.position.set(Math.cos(a) * 0.56, 0.44, Math.sin(a) * 0.56);
    leg.rotation.z = -Math.cos(a) * 0.18;
    leg.rotation.x = Math.sin(a) * 0.18;
    group.add(leg);
  }

  // Blown-glass goblet bowl (LatheGeometry)
  const lathePts = [
    new THREE.Vector2(0.08, 0.62),
    new THREE.Vector2(0.18, 0.76),
    new THREE.Vector2(0.66, 1.15),
    new THREE.Vector2(0.84, 1.85),
    new THREE.Vector2(0.88, 2.38),
    new THREE.Vector2(0.95, 2.48)
  ];
  const goblet = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 40), mats.glassStrong);
  group.add(goblet);

  // Sapphire liquid volume inside bowl
  const liqPts = [
    new THREE.Vector2(0.06, 0.66),
    new THREE.Vector2(0.16, 0.78),
    new THREE.Vector2(0.62, 1.16),
    new THREE.Vector2(0.79, 1.85),
    new THREE.Vector2(0.82, 2.02),
    new THREE.Vector2(0.001, 2.02)
  ];
  const bowlLiquid = new THREE.Mesh(new THREE.LatheGeometry(liqPts, 36), mats.water);
  group.add(bowlLiquid);

  // Sweeping gooseneck siphon tube from bottom of goblet curving over top rim
  const siphonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.66, 0),
    new THREE.Vector3(0.0, 0.35, 0),
    new THREE.Vector3(0.72, 0.38, 0),
    new THREE.Vector3(1.28, 1.05, 0),
    new THREE.Vector3(1.22, 2.15, 0),
    new THREE.Vector3(0.92, 2.86, 0),
    new THREE.Vector3(0.42, 2.84, 0),
    new THREE.Vector3(0.28, 2.52, 0)
  ]);

  const glassTube = new THREE.Mesh(new THREE.TubeGeometry(siphonCurve, 64, 0.085, 14, false), mats.glassStrong);
  group.add(glassTube);

  // Liquid beads inside tube to clearly show flow vs equilibrium height!
  const tubeBeads = [];
  const beadGeo = new THREE.SphereGeometry(0.062, 10, 10);
  for (let i = 0; i < 34; i++) {
    const b = new THREE.Mesh(beadGeo, mats.water);
    group.add(b);
    tubeBeads.push(b);
  }

  // Falling stream drops from spout back into goblet (Dream mode only)
  const spoutDrops = [];
  for (let i = 0; i < 8; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), mats.coldEmissive);
    group.add(d);
    spoutDrops.push({ mesh: d, t: i / 8 });
  }

  // Hydrostatic equilibrium datum plane (Vector overlay)
  const vecGroup = new THREE.Group();
  group.add(vecGroup);
  const datumRing = new THREE.Mesh(
    new THREE.RingGeometry(0.05, 1.48, 48),
    new THREE.MeshBasicMaterial({ color: 0x46d6f5, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  datumRing.rotation.x = -Math.PI / 2;
  datumRing.position.set(0.25, 2.02, 0);
  vecGroup.add(datumRing);

  const pArrow1 = createVectorArrow(0xf5a142, 0.55);
  pArrow1.position.set(0, 1.35, 0.3);
  pArrow1.rotation.z = Math.PI;
  const pArrow2 = createVectorArrow(0x46d6f5, 0.55);
  pArrow2.position.set(1.25, 1.35, 0.2);
  pArrow2.rotation.z = Math.PI;
  vecGroup.add(pArrow1, pArrow2);

  let meniscusU = 0.62; // u along siphonCurve where y ≈ 2.02
  let meniscusVel = 0;
  let flowPhase = 0;

  return {
    group,
    kick() {
      meniscusVel = 0.85;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const eqU = 0.61; // corresponds to y = 2.02 (exact level of goblet liquid)

      if (mode === 'dream') {
        meniscusU += (1.0 - meniscusU) * Math.min(1, dt * 3.5);
        flowPhase = ((flowPhase + dt * 0.65) % 1 + 1) % 1;
      } else {
        // Real hydrostatic spring oscillation around exact Pascal equilibrium height
        const k = 12.0;
        const c = 1.4 + param * 2.2;
        meniscusVel += (-k * (meniscusU - eqU) - c * meniscusVel) * dt;
        meniscusU = THREE.MathUtils.clamp(meniscusU + meniscusVel * dt, 0.35, 0.92);
      }

      // Place liquid beads along tube up to meniscusU
      for (let i = 0; i < tubeBeads.length; i++) {
        const baseU = (i / tubeBeads.length);
        const rawU = mode === 'dream' ? ((baseU + flowPhase) % 1 + 1) % 1 : baseU * meniscusU;
        const u = THREE.MathUtils.clamp(rawU, 0, 0.999);
        const p = siphonCurve.getPointAt(u);
        tubeBeads[i].position.copy(p);
        tubeBeads[i].visible = u <= meniscusU;
      }

      // Spout drops visible only when dream mode overflows
      for (const d of spoutDrops) {
        d.t = (d.t + dt * 1.4) % 1;
        d.mesh.visible = mode === 'dream' && meniscusU > 0.92;
        d.mesh.position.set(0.28 - d.t * 0.08, 2.52 - d.t * 0.52, 0);
      }

      const tipPt = siphonCurve.getPointAt(Math.min(0.99, meniscusU));
      const dh = (tipPt.y - 2.02) * 10; // cm
      const pBase = param * 9.81 * 1.36;

      return {
        m1: `${pBase.toFixed(1)} kPa`,
        m2: `${(pBase + (mode === 'dream' ? 0 : dh * 0.098)).toFixed(1)} kPa`,
        m3: `${dh >= 0 ? '+' : ''}${dh.toFixed(1)} cm`,
        seriesA: mode === 'dream' ? 0.85 : Math.min(1, Math.abs(meniscusVel) * 1.8),
        seriesB: Math.min(1, Math.abs(dh) / 8),
        energy: mode === 'dream' ? 0.72 : Math.min(1, Math.abs(meniscusVel) * 1.6)
      };
    }
  };
}

// =========================================================================
// VIII. SUBMERGED BUOYANCY BELLOWS WHEEL (c. 1760)
// =========================================================================
function buildBuoyancy(mats) {
  const group = new THREE.Group();

  // Tall crystal aquarium tank with brass base & crown rings
  const tankBase = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 0.14, 40), mats.brass);
  tankBase.position.y = 0.07;
  const tankCrown = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.04, 12, 48), mats.brass);
  tankCrown.rotation.x = Math.PI / 2;
  tankCrown.position.y = 3.25;
  group.add(tankBase, tankCrown);

  const glassWall = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 3.16, 40, 1, true), mats.glass);
  glassWall.position.y = 1.68;
  group.add(glassWall);

  const waterFill = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.36, 2.95, 36), mats.water);
  waterFill.position.y = 1.58;
  waterFill.renderOrder = 2;
  group.add(waterFill);

  // Submerged wheel with 8 expanding/contracting brass accordion bellows
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0, 1.68, 0);
  group.add(wheelGroup);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.045, 12, 48), mats.agedBronze);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.4, 16), mats.brass);
  hub.rotation.x = Math.PI / 2;
  wheelGroup.add(rim, hub);

  const N = 8;
  const bellows = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const unit = new THREE.Group();
    unit.position.set(Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0);

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.24, 16), mats.copper);
    const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 16), mats.iron);
    weight.position.y = 0.15;
    unit.add(body, weight);
    wheelGroup.add(unit);
    bellows.push({ baseAngle: a, unit, body, weight, expansion: 1.0 });
  }

  // Rising micro-bubbles for underwater atmosphere
  const bubbles = [];
  const bubGeo = new THREE.SphereGeometry(0.03, 8, 8);
  for (let i = 0; i < 18; i++) {
    const b = new THREE.Mesh(bubGeo, mats.glassStrong);
    const r = 0.3 + Math.random() * 0.95;
    const ang = Math.random() * Math.PI * 2;
    b.position.set(Math.cos(ang) * r, 0.2 + Math.random() * 2.7, Math.sin(ang) * r);
    group.add(b);
    bubbles.push({ mesh: b, speed: 0.25 + Math.random() * 0.4 });
  }

  // Pressure gradient vector overlay
  const vecGroup = new THREE.Group();
  vecGroup.position.z = 0.45;
  group.add(vecGroup);
  const buoyArrow = createVectorArrow(0x46d6f5, 0.95);
  buoyArrow.position.set(-1.05, 1.35, 0);
  const crushArrow = createVectorArrow(0xff6952, 0.95);
  crushArrow.position.set(0, 0.45, 0);
  crushArrow.rotation.z = Math.PI;
  vecGroup.add(buoyArrow, crushArrow);

  let angle = 0;
  let omega = -1.05;

  return {
    group,
    kick() {
      omega -= 2.8;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const rho = param; // fluid density multiplier

      let buoyTorque = 0;
      for (const b of bellows) {
        const wa = angle + b.baseAngle;
        const wx = Math.cos(wa);
        const wy = Math.sin(wa);
        // Keep bellows upright in world space
        b.unit.rotation.z = -angle;

        let targetExp;
        if (mode === 'dream') {
          // Left side (rising, wx < 0) expanded; right side (descending, wx > 0) compressed
          targetExp = wx < 0 ? 1.55 : 0.48;
        } else {
          // Hydrostatic pressure P = P0 + rho*g*depth compresses deeper bellows symmetrically!
          const depth = (1.2 - wy) * 0.5; // 0 at top, 1 at bottom
          targetExp = Math.max(0.42, 1.35 - depth * 0.58 * rho);
        }
        b.expansion += (targetExp - b.expansion) * Math.min(1, dt * 6);
        b.body.scale.y = b.expansion;
        b.weight.position.y = (wx < 0 && mode === 'dream' ? -1 : 1) * (0.12 * b.expansion + 0.04);

        // Buoyant torque = -x * Volume * rho
        buoyTorque += -wx * b.expansion * rho;
      }

      if (mode === 'dream') {
        omega += (-1.15 - omega) * Math.min(1, dt * 3);
      } else {
        // Real drag + hydrostatic equilibrium
        omega += (buoyTorque * 0.5 - omega * (1.2 + rho * 0.9)) * dt;
      }

      angle += omega * dt;
      wheelGroup.rotation.z = angle;

      for (const bub of bubbles) {
        bub.mesh.position.y += bub.speed * dt;
        if (bub.mesh.position.y > 2.98) bub.mesh.position.y = 0.2;
      }

      const pBottom = (101.3 + rho * 9.81 * 2.8).toFixed(1);
      return {
        m1: `${(mode === 'dream' ? 1.85 * rho : buoyTorque * 0.2).toFixed(2)} N·m`,
        m2: `${pBottom} kPa`,
        m3: `${mode === 'dream' ? '+4.2 W' : '0.0 W'}`,
        seriesA: Math.min(1, Math.abs(omega) / 1.8),
        seriesB: mode === 'dream' ? 0.78 : Math.min(1, rho * 0.45),
        energy: Math.min(1, Math.abs(omega) / 1.5)
      };
    }
  };
}

// =========================================================================
// IX. SIR WILLIAM CONGREVE'S CAPILLARY SPONGE BELT (1827)
// =========================================================================
function buildCongreve(mats) {
  const group = new THREE.Group();

  // Glass water basin at base
  const basinGlass = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.55, 1.15), mats.glassStrong);
  basinGlass.position.set(0, 0.28, 0);
  const basinRim = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.06, 1.22), mats.brass);
  basinRim.position.set(0, 0.03, 0);
  const basinWater = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.36, 1.04), mats.water);
  basinWater.position.set(0, 0.22, 0);
  group.add(basinGlass, basinRim, basinWater);

  // Three brass rollers forming a right-angled triangle dipping into the water
  const rPos = [
    new THREE.Vector3(-0.78, 0.55, 0), // bottom-left (dipped)
    new THREE.Vector3(-0.78, 2.52, 0), // top-left (vertical capillary face)
    new THREE.Vector3(0.88, 0.55, 0)   // bottom-right (inclined dry face)
  ];
  const rollers = [];
  rPos.forEach((pos) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.62, 20), mats.brass);
    r.rotation.x = Math.PI / 2;
    r.position.copy(pos);
    group.add(r);
    rollers.push(r);
  });

  // Support frame struts
  const vStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.1, 10), mats.agedBronze);
  vStrut.position.set(-0.78, 1.55, -0.35);
  const hStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.75, 10), mats.agedBronze);
  hStrut.rotation.z = Math.PI / 2;
  hStrut.position.set(0.05, 0.55, -0.35);
  group.add(vStrut, hStrut);

  // Endless sponge belt segments + articulated weighted brass chain links
  const beltPts = [];
  const addSeg = (p1, p2, n) => {
    for (let i = 0; i < n; i++) beltPts.push(new THREE.Vector3().lerpVectors(p1, p2, i / n));
  };
  addSeg(new THREE.Vector3(-0.95, 0.55, 0), new THREE.Vector3(-0.95, 2.55, 0), 14);
  beltPts.push(new THREE.Vector3(-0.78, 2.71, 0));
  addSeg(new THREE.Vector3(-0.64, 2.6, 0), new THREE.Vector3(0.98, 0.65, 0), 18);
  beltPts.push(new THREE.Vector3(0.95, 0.38, 0));
  addSeg(new THREE.Vector3(0.85, 0.38, 0), new THREE.Vector3(-0.82, 0.38, 0), 12);

  const beltCurve = new THREE.CatmullRomCurve3(beltPts, true);

  const SEG_COUNT = 42;
  const spongeBlocks = [];
  const chainPlates = [];
  const blockGeo = new THREE.BoxGeometry(0.13, 0.08, 0.48);
  const plateGeo = new THREE.BoxGeometry(0.11, 0.035, 0.54);

  for (let i = 0; i < SEG_COUNT; i++) {
    const mat = mats.spongeDry.clone();
    const blk = new THREE.Mesh(blockGeo, mat);
    const plt = new THREE.Mesh(plateGeo, mats.brass);
    group.add(blk, plt);
    spongeBlocks.push({ mesh: blk, mat });
    chainPlates.push(plt);
  }

  // Capillary surface tension vector arrows
  const vecGroup = new THREE.Group();
  vecGroup.position.z = 0.42;
  group.add(vecGroup);
  const capUp = createVectorArrow(0x46d6f5, 0.7);
  capUp.position.set(-1.25, 1.1, 0);
  const adhLock = createVectorArrow(0xff6952, 0.7);
  adhLock.position.set(-1.25, 2.25, 0);
  adhLock.rotation.z = Math.PI;
  vecGroup.add(capUp, adhLock);

  let phase = 0;
  let vel = 0.16;
  const dryColor = new THREE.Color(0xd4a44a);
  const wetColor = new THREE.Color(0x2878c8);

  return {
    group,
    kick() {
      vel = 0.45;
    },
    update(dt, mode, param, showVectors) {
      vecGroup.visible = showVectors;
      const capHeight = 0.55 + param * 1.45; // meniscus height in world Y

      if (mode === 'dream') {
        vel += (0.16 - vel) * Math.min(1, dt * 3);
      } else {
        // Capillary adhesion holds meniscus symmetrically—belt brakes to halt
        vel *= Math.exp(-(1.6 + param * 2.2) * dt);
      }

      phase = (phase + vel * dt + 10) % 1;
      rollers.forEach((r) => { r.rotation.z -= vel * dt * 8; });

      for (let i = 0; i < SEG_COUNT; i++) {
        const u = (phase + i / SEG_COUNT) % 1;
        const p = beltCurve.getPointAt(u);
        const tan = beltCurve.getTangentAt(u);
        const ang = Math.atan2(tan.y, tan.x);

        spongeBlocks[i].mesh.position.copy(p);
        spongeBlocks[i].mesh.rotation.z = ang;

        // Outer weighted chain sits slightly outside normal
        const nx = -tan.y * 0.065;
        const ny = tan.x * 0.065;
        chainPlates[i].position.set(p.x + nx, p.y + ny, 0);
        chainPlates[i].rotation.z = ang;

        // Wetness coloring: vertical side wicked up to capHeight
        let wet = 0;
        if (p.y < 0.5) wet = 1;
        else if (mode === 'dream' && p.x < -0.5) wet = 1;
        else if (p.y < capHeight) wet = THREE.MathUtils.clamp((capHeight - p.y) * 1.6, 0, 1);

        spongeBlocks[i].mat.color.copy(dryColor).lerp(wetColor, wet);
      }

      capUp.userData.setLength(0.35 + param * 0.55);
      adhLock.userData.setLength(mode === 'dream' ? 0.2 : 0.35 + param * 0.55);

      return {
        m1: `${(capHeight * 12).toFixed(1)} cm`,
        m2: `${(param * 100).toFixed(0)}%`,
        m3: `${(vel * 45).toFixed(1)} cm/s`,
        seriesA: Math.min(1, vel * 3.5),
        seriesB: Math.min(1, param * 0.75),
        energy: Math.min(1, vel * 3.2)
      };
    }
  };
}

export function createFirstKindMachine(id, mats) {
  switch (id) {
    case 'bhaskara': return buildBhaskara(mats);
    case 'villard': return buildVillard(mats);
    case 'leonardo': return buildLeonardo(mats);
    case 'stevin': return buildStevin(mats);
    case 'fludd': return buildFludd(mats);
    case 'wilkins': return buildWilkins(mats);
    case 'boyle': return buildBoyle(mats);
    case 'buoyancy': return buildBuoyancy(mats);
    case 'congreve': return buildCongreve(mats);
    default: return buildBhaskara(mats);
  }
}
