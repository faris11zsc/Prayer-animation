import * as THREE from 'three';

const CHAIN_ORDER = [
  'Bip01_Pelvis', 'Bip01_Spine', 'Bip01_Spine1', 'Bip01_Spine2', 'Bip01_Neck', 'Bip01_Head',
  'Bip01_L_Thigh', 'Bip01_L_Calf', 'Bip01_L_Foot', 'Bip01_L_Toe0',
  'Bip01_R_Thigh', 'Bip01_R_Calf', 'Bip01_R_Foot', 'Bip01_R_Toe0',
  'Bip01_L_Clavicle', 'Bip01_L_UpperArm', 'Bip01_L_Forearm', 'Bip01_L_Hand',
  'Bip01_R_Clavicle', 'Bip01_R_UpperArm', 'Bip01_R_Forearm', 'Bip01_R_Hand',
];

const FINGER_BONES = [];
for (const side of ['L', 'R']) {
  for (let f = 0; f <= 4; f++) {
    const segs = f === 0 ? ['0', '01', '02'] : [`${f}`, `${f}1`, `${f}2`];
    for (const s of segs) FINGER_BONES.push(`Bip01_${side}_Finger${s}`);
  }
}

const ALL_TRACKED_BONES = [...CHAIN_ORDER, ...FINGER_BONES];

function basisQuat(e1, e2Hint) {
  const x = e1.clone().normalize();
  const z = x.clone().cross(e2Hint).normalize();
  if (z.lengthSq() < 1e-6) {
    const alt = Math.abs(x.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    z.copy(x).cross(alt).normalize();
  }
  const y = z.clone().cross(x).normalize();
  const m = new THREE.Matrix4().makeBasis(x, y, z);
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

export class PrayerRig {
  constructor(modelWrap) {
    this.root = modelWrap;
    this.bones = {};
    this.restQ = {};
    this.restWorldQ = {};
    this.restPos = {};

    this.root.updateMatrixWorld(true);
    this.root.traverse((obj) => {
      if (obj.isBone) {
        this.bones[obj.name] = obj;
        this.restQ[obj.name] = obj.quaternion.clone();
        const wq = new THREE.Quaternion();
        obj.getWorldQuaternion(wq);
        this.restWorldQ[obj.name] = wq;
        const wp = new THREE.Vector3();
        obj.getWorldPosition(wp);
        this.restPos[obj.name] = wp;
      }
    });

    // Reference vectors in world rest pose
    this.lPalmRestW = this.restPos['Bip01_L_Finger22'].clone().sub(this.restPos['Bip01_L_Hand']).normalize()
      .cross(this.restPos['Bip01_L_Finger1'].clone().sub(this.restPos['Bip01_L_Finger4']).normalize()).normalize();
    this.lFingerRestW = this.restPos['Bip01_L_Finger2'].clone().sub(this.restPos['Bip01_L_Hand']).normalize();

    this.rPalmRestW = this.restPos['Bip01_R_Finger1'].clone().sub(this.restPos['Bip01_R_Finger4']).normalize()
      .cross(this.restPos['Bip01_R_Finger22'].clone().sub(this.restPos['Bip01_R_Hand']).normalize()).normalize();
    this.rFingerRestW = this.restPos['Bip01_R_Finger2'].clone().sub(this.restPos['Bip01_R_Hand']).normalize();

    this.lFootDirRestW = this.restPos['Bip01_L_Toe0'].clone().sub(this.restPos['Bip01_L_Foot']).normalize();
    this.rFootDirRestW = this.restPos['Bip01_R_Toe0'].clone().sub(this.restPos['Bip01_R_Foot']).normalize();

    this.lArmDir1 = this.restPos['Bip01_L_Forearm'].clone().sub(this.restPos['Bip01_L_UpperArm']).normalize();
    this.lArmDir2 = this.restPos['Bip01_L_Hand'].clone().sub(this.restPos['Bip01_L_Forearm']).normalize();
    this.lArmHinge = this.lArmDir1.clone().cross(this.lArmDir2).normalize();

    this.rArmDir1 = this.restPos['Bip01_R_Forearm'].clone().sub(this.restPos['Bip01_R_UpperArm']).normalize();
    this.rArmDir2 = this.restPos['Bip01_R_Hand'].clone().sub(this.restPos['Bip01_R_Forearm']).normalize();
    this.rArmHinge = this.rArmDir1.clone().cross(this.rArmDir2).normalize();

    this.lLegDir1 = this.restPos['Bip01_L_Calf'].clone().sub(this.restPos['Bip01_L_Thigh']).normalize();
    this.lLegDir2 = this.restPos['Bip01_L_Foot'].clone().sub(this.restPos['Bip01_L_Calf']).normalize();
    this.rLegDir1 = this.restPos['Bip01_R_Calf'].clone().sub(this.restPos['Bip01_R_Thigh']).normalize();
    this.rLegDir2 = this.restPos['Bip01_R_Foot'].clone().sub(this.restPos['Bip01_R_Calf']).normalize();

    this.poses = {};
    this.bakeAllPoses();
  }

  jpos(name) {
    const v = new THREE.Vector3();
    this.bones[name]?.getWorldPosition(v);
    return v;
  }

  resetAll() {
    this.root.position.set(0, 0, 0);
    for (const [name, b] of Object.entries(this.bones)) {
      b.quaternion.copy(this.restQ[name]);
    }
    this.root.updateMatrixWorld(true);
  }

  rotChar(name, rxDeg, ryDeg, rzDeg) {
    const b = this.bones[name];
    if (!b) return;
    const e = new THREE.Euler(
      THREE.MathUtils.degToRad(rxDeg),
      THREE.MathUtils.degToRad(ryDeg),
      THREE.MathUtils.degToRad(rzDeg),
      'XYZ'
    );
    const qChar = new THREE.Quaternion().setFromEuler(e);
    const rw = this.restWorldQ[name];
    const qLocal = rw.clone().invert().multiply(qChar).multiply(rw);
    b.quaternion.copy(this.restQ[name]).multiply(qLocal);
    b.updateMatrixWorld(true);
  }

  alignBoneWorld(name, restA, restB, targetA, targetB) {
    const b = this.bones[name];
    b.parent.updateWorldMatrix(true, false);
    const parentWQ = new THREE.Quaternion();
    b.parent.getWorldQuaternion(parentWQ);
    const qRestBasis = basisQuat(restA, restB);
    const qTargetBasis = basisQuat(targetA, targetB);
    const deltaWorldQ = qTargetBasis.multiply(qRestBasis.invert());
    const targetWQ = deltaWorldQ.multiply(this.restWorldQ[name]);
    b.quaternion.copy(parentWQ).invert().multiply(targetWQ);
    b.updateMatrixWorld(true);
  }

  solveArm(side, wristTarget, elbowPole, palmTargetDir, fingerTargetDir, clavLiftDeg = 0) {
    const isL = side === 'L';
    const d1 = isL ? this.lArmDir1 : this.rArmDir1;
    const d2 = isL ? this.lArmDir2 : this.rArmDir2;
    const h = isL ? this.lArmHinge : this.rArmHinge;

    if (clavLiftDeg !== 0) {
      this.rotChar(`Bip01_${side}_Clavicle`, 0, 0, isL ? clavLiftDeg : -clavLiftDeg);
    }

    const pA = this.jpos(`Bip01_${side}_UpperArm`);
    const L1 = this.restPos[`Bip01_${side}_Forearm`].distanceTo(this.restPos[`Bip01_${side}_UpperArm`]);
    const L2 = this.restPos[`Bip01_${side}_Hand`].distanceTo(this.restPos[`Bip01_${side}_Forearm`]);

    const toC = wristTarget.clone().sub(pA);
    const dist = THREE.MathUtils.clamp(toC.length(), Math.abs(L1 - L2) + 0.02, (L1 + L2) * 0.996);
    const dirAC = toC.normalize();
    const cosA = THREE.MathUtils.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const poleOrth = elbowPole.clone().addScaledVector(dirAC, -elbowPole.dot(dirAC)).normalize();
    const pB = pA.clone().addScaledVector(dirAC, L1 * cosA).addScaledVector(poleOrth, L1 * sinA);

    const w1 = pB.clone().sub(pA).normalize();
    const w2 = wristTarget.clone().sub(pB).normalize();

    let nTarget = w1.clone().cross(w2);
    const expected = poleOrth.clone().cross(w1);
    if (nTarget.lengthSq() < 1e-5) nTarget.copy(expected);
    nTarget.normalize();
    if (nTarget.dot(expected) < 0) nTarget.negate();

    this.alignBoneWorld(`Bip01_${side}_UpperArm`, d1, h, w1, nTarget);
    this.alignBoneWorld(`Bip01_${side}_Forearm`, d2, h, w2, nTarget);

    const fRest = isL ? this.lFingerRestW : this.rFingerRestW;
    const pRest = isL ? this.lPalmRestW : this.rPalmRestW;
    const forearmBone = this.bones[`Bip01_${side}_Forearm`];
    const forearmWQ = new THREE.Quaternion();
    forearmBone.getWorldQuaternion(forearmWQ);
    const handRestWQ = this.restWorldQ[`Bip01_${side}_Hand`];
    const forearmRestWQ = this.restWorldQ[`Bip01_${side}_Forearm`];
    const handNeutralWQ = forearmWQ.clone().multiply(forearmRestWQ.clone().invert()).multiply(handRestWQ);
    const currentPalmApprox = pRest.clone().applyQuaternion(handNeutralWQ.clone().multiply(handRestWQ.clone().invert()));
    const cP = currentPalmApprox.clone().addScaledVector(w2, -currentPalmApprox.dot(w2));
    const tP = palmTargetDir.clone().normalize().addScaledVector(w2, -palmTargetDir.clone().normalize().dot(w2));
    if (cP.lengthSq() > 1e-4 && tP.lengthSq() > 1e-4) {
      cP.normalize();
      tP.normalize();
      const roll = Math.atan2(w2.dot(cP.clone().cross(tP)), THREE.MathUtils.clamp(cP.dot(tP), -1, 1));
      const forearmRoll = THREE.MathUtils.clamp(roll * 0.35, -0.35, 0.35);
      const qRoll = new THREE.Quaternion().setFromAxisAngle(w2, forearmRoll);
      const newForearmWQ = qRoll.multiply(forearmWQ);
      const pWQ = new THREE.Quaternion();
      forearmBone.parent.getWorldQuaternion(pWQ);
      forearmBone.quaternion.copy(pWQ).invert().multiply(newForearmWQ);
      forearmBone.updateMatrixWorld(true);
    }

    this.alignBoneWorld(`Bip01_${side}_Hand`, fRest, pRest, fingerTargetDir.clone().normalize(), palmTargetDir.clone().normalize());
  }

  solveLeg(side, ankleTarget, kneePole, footForwardDir, footUpDir) {
    const isL = side === 'L';
    const d1 = isL ? this.lLegDir1 : this.rLegDir1;
    const d2 = isL ? this.lLegDir2 : this.rLegDir2;
    const pA = this.jpos(`Bip01_${side}_Thigh`);
    const L1 = this.restPos[`Bip01_${side}_Calf`].distanceTo(this.restPos[`Bip01_${side}_Thigh`]);
    const L2 = this.restPos[`Bip01_${side}_Foot`].distanceTo(this.restPos[`Bip01_${side}_Calf`]);

    const toC = ankleTarget.clone().sub(pA);
    const dist = THREE.MathUtils.clamp(toC.length(), Math.abs(L1 - L2) + 0.01, (L1 + L2) * 0.997);
    const dirAC = toC.normalize();
    const cosA = THREE.MathUtils.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const poleOrth = kneePole.clone().addScaledVector(dirAC, -kneePole.dot(dirAC)).normalize();
    const pB = pA.clone().addScaledVector(dirAC, L1 * cosA).addScaledVector(poleOrth, L1 * sinA);

    const w1 = pB.clone().sub(pA).normalize();
    const w2 = ankleTarget.clone().sub(pB).normalize();
    const nRest = new THREE.Vector3(-1, 0, 0);
    const nTarget = w1.clone().cross(poleOrth).normalize();

    this.alignBoneWorld(`Bip01_${side}_Thigh`, d1, nRest, w1, nTarget);
    this.alignBoneWorld(`Bip01_${side}_Calf`, d2, nRest, w2, nTarget);

    const fRest = isL ? this.lFootDirRestW : this.rFootDirRestW;
    this.alignBoneWorld(`Bip01_${side}_Foot`, fRest, new THREE.Vector3(0, 1, 0), footForwardDir.clone().normalize(), footUpDir.clone().normalize());
  }

  applyFingers(side, mode = 'relaxed', indexCurlDeg = -4) {
    const prefix = `Bip01_${side}_Finger`;
    const palmL = (side === 'L' ? this.lPalmRestW : this.rPalmRestW)
      .clone()
      .applyQuaternion(this.restWorldQ[`Bip01_${side}_Hand`].clone().invert())
      .normalize();

    for (let f = 0; f <= 4; f++) {
      const segs = f === 0 ? ['0', '01', '02'] : [`${f}`, `${f}1`, `${f}2`];
      let curlDeg = 12;
      if (mode === 'flat') curlDeg = 2;
      else if (mode === 'relaxed') curlDeg = f === 0 ? 10 : 15;
      else if (mode === 'grasp') curlDeg = f === 0 ? 14 : 28;
      else if (mode === 'tashahhud_point') {
        if (f === 1) curlDeg = indexCurlDeg;
        else if (f === 0) curlDeg = 38;
        else if (f === 2) curlDeg = 68;
        else curlDeg = 76;
      }
      for (const s of segs) {
        const b = this.bones[prefix + s];
        if (!b) continue;
        const axis = new THREE.Vector3(1, 0, 0).cross(palmL).normalize();
        const q = new THREE.Quaternion().setFromAxisAngle(axis, THREE.MathUtils.degToRad(curlDeg));
        b.quaternion.copy(this.restQ[prefix + s]).multiply(q);
      }
    }
  }

  /**
   * Keeps both clavicles anchored to the ribcage orientation so rotating
   * Bip01_Neck on this Biped rig never swings shoulders or lap hands sideways.
   */
  stabilizeClaviclesToChest() {
    const chestBone = this.bones['Bip01_Spine2'];
    if (!chestBone || !this.restWorldQ['Bip01_Spine2']) return;
    chestBone.updateWorldMatrix(true, false);
    const chestWQ = new THREE.Quaternion();
    chestBone.getWorldQuaternion(chestWQ);
    const chestDelta = chestWQ.multiply(this.restWorldQ['Bip01_Spine2'].clone().invert());

    for (const cName of ['Bip01_L_Clavicle', 'Bip01_R_Clavicle']) {
      const cb = this.bones[cName];
      if (!cb || !cb.parent || !this.restWorldQ[cName]) continue;
      cb.parent.updateWorldMatrix(true, false);
      const pWQ = new THREE.Quaternion();
      cb.parent.getWorldQuaternion(pWQ);
      const targetWQ = chestDelta.clone().multiply(this.restWorldQ[cName]);
      cb.quaternion.copy(pWQ).invert().multiply(targetWQ);
      cb.updateMatrixWorld(true);
    }
  }

  /**
   * Shared builder for Jalsa, Iftirash, Tawarruk, Iq'a', and Taslim sitting poses.
   */
  buildSittingPose({
    footStyle = 'iftirash', // 'iftirash' | 'tawarruk' | 'iqaa'
    slouch = false,
    rHandMode = 'relaxed',
    neckYawDeg = 0,
    headYawDeg = 0,
    spine2YawDeg = 0
  } = {}) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z);

    if (footStyle === 'tawarruk') {
      // Left hip seated cleanly onto the mat; gentle pelvic roll to left seat
      this.root.position.set(0.04, -0.685, -0.12);
      this.rotChar('Bip01_Pelvis', -3, 0, 4);
      this.rotChar('Bip01_Spine', 7, 0, -2);
      this.rotChar('Bip01_Spine1', 3, 0, -2);
    } else if (footStyle === 'iqaa') {
      // Iq'a': both heels upright symmetrically side-by-side, buttocks settled neatly onto both heels
      this.root.position.set(0, -0.618, -0.145);
      this.rotChar('Bip01_Pelvis', -1, 0, 0);
      this.rotChar('Bip01_Spine', 6, 0, 0);
      this.rotChar('Bip01_Spine1', 3, 0, 0);
    } else {
      this.root.position.set(0, slouch ? -0.68 : -0.665, -0.12);
      this.rotChar('Bip01_Pelvis', slouch ? -14 : -2, 0, 0);
      this.rotChar('Bip01_Spine', slouch ? 20 : 6, 0, 0);
      this.rotChar('Bip01_Spine1', slouch ? 14 : 3, 0, 0);
    }

    this.rotChar('Bip01_Spine2', slouch ? 6 : 1, spine2YawDeg, 0);
    const lookPitch = slouch ? 14 : 9 + Math.abs(headYawDeg) * 0.04;
    this.rotChar('Bip01_Neck', lookPitch, neckYawDeg, 0);
    this.rotChar('Bip01_Head', slouch ? 16 : 9, headYawDeg, 0);
    this.root.updateMatrixWorld(true);

    // Crucial: anchor clavicles to chest BEFORE solving legs/arms
    this.stabilizeClaviclesToChest();

    if (footStyle === 'tawarruk') {
      // Tawarruk: left knee rests smoothly, socked left foot crosses cleanly under right shin and rests gently out to right (-X)
      this.solveLeg('L', V(-0.245, 0.056, -0.06), V(0.28, -0.24, 1), V(-0.90, -0.18, 0.36), V(0.18, 0.96, 0.10));
      this.solveLeg('R', V(-0.14, 0.162, -0.18), V(-0.14, -0.22, 1), V(0, -0.96, -0.28), V(0, -0.28, 0.96));
      this.rotChar('Bip01_R_Toe0', -68, 0, 0);
    } else if (footStyle === 'iqaa') {
      // Iq'a': both feet planted vertically on bent toes facing Qiblah (+Z), heels upright symmetrically behind buttocks
      this.solveLeg('L', V(0.115, 0.162, -0.175), V(0.14, -0.20, 1), V(0, -0.96, -0.28), V(0, -0.28, 0.96));
      this.solveLeg('R', V(-0.115, 0.162, -0.175), V(-0.14, -0.20, 1), V(0, -0.96, -0.28), V(0, -0.28, 0.96));
      this.rotChar('Bip01_L_Toe0', -68, 0, 0);
      this.rotChar('Bip01_R_Toe0', -68, 0, 0);
    } else {
      // Iftirash: left foot laid flat sideways beneath seat, right foot upright with bent toes pointing forward (+Z)
      this.solveLeg('L', V(0.03, 0.056, -0.19), V(0.14, -0.18, 1), V(-0.92, -0.18, -0.35), V(0.18, 1, 0));
      this.solveLeg('R', V(-0.14, 0.162, -0.175), V(-0.14, -0.22, 1), V(0, -0.96, -0.28), V(0, -0.28, 0.96));
      this.rotChar('Bip01_R_Toe0', -68, 0, 0);
    }

    const lk = this.jpos('Bip01_L_Calf');
    const rk = this.jpos('Bip01_R_Calf');

    // Left hand rests squarely palm-flat forward on top of the left thigh/knee curve
    // Note: clavLiftDeg MUST be 0 so solveArm preserves stabilizeClaviclesToChest()!
    this.solveArm(
      'L',
      V(lk.x + 0.005, lk.y + 0.105, lk.z - 0.048),
      V(0.24, -0.32, -0.78),
      V(0, -1, -0.18),
      V(0, -0.32, 1),
      0
    );

    const isPoint = rHandMode === 'tashahhud';
    // Right hand either settles completely flat on right thigh/knee (Jalsa/Taslim)
    // or rests wrist-grounded on right knee with gentle inward thumb-ring tilt (Tashahhud)
    this.solveArm(
      'R',
      V(rk.x - 0.005, rk.y + (isPoint ? 0.112 : 0.105), rk.z - 0.048),
      V(-0.24, -0.32, -0.78),
      isPoint ? V(0.24, -0.95, -0.05) : V(0, -1, -0.18),
      isPoint ? V(-0.08, 0.16, 1) : V(0, -0.32, 1),
      0
    );

    this.applyFingers('L', 'relaxed');
    this.applyFingers('R', isPoint ? 'tashahhud_point' : 'relaxed', -5);
  }

  // Pre-allocated scratch helpers to avoid GC churn inside 60fps loops
  getBoneWorldPos(name, out) {
    const b = this.bones[name];
    if (!b) return null;
    b.getWorldPosition(out);
    return out;
  }

  captureSnapshot() {
    const quats = {};
    for (const name of ALL_TRACKED_BONES) {
      if (this.bones[name]) {
        quats[name] = this.bones[name].quaternion.clone();
      }
    }
    return {
      rootPos: this.root.position.clone(),
      quats
    };
  }

  buildAndCapture(name) {
    this.resetAll();
    const V = (x, y, z) => new THREE.Vector3(x, y, z);

    switch (name) {
      case 'stand':
      case 'qawmah':
      case 'qiyam_sadl': {
        this.rotChar('Bip01_Spine', 2, 0, 0);
        this.rotChar('Bip01_Neck', 8, 0, 0);
        this.rotChar('Bip01_Head', 9, 0, 0);
        this.solveLeg('L', V(0.115, 0.103, -0.015), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveLeg('R', V(-0.115, 0.103, -0.015), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveArm('L', V(0.24, 0.88, 0.05), V(0.4, -0.2, -0.15), V(-1, 0, 0.15), V(0, -1, 0.15), 0);
        this.solveArm('R', V(-0.24, 0.88, 0.05), V(-0.4, -0.2, -0.15), V(1, 0, 0.15), V(0, -1, 0.15), 0);
        this.applyFingers('L', 'relaxed');
        this.applyFingers('R', 'relaxed');
        break;
      }
      case 'qawmah_mistake': {
        this.rotChar('Bip01_Pelvis', 18, 0, 0);
        this.rotChar('Bip01_Spine', 14, 0, 0);
        this.rotChar('Bip01_Neck', -4, 0, 0);
        this.rotChar('Bip01_Head', -6, 0, 0);
        this.solveLeg('L', V(0.115, 0.103, -0.015), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveLeg('R', V(-0.115, 0.103, -0.015), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveArm('L', V(0.24, 0.84, 0.14), V(0.4, -0.2, -0.2), V(-1, 0, 0.15), V(0, -1, 0.15), 0);
        this.solveArm('R', V(-0.24, 0.84, 0.14), V(-0.4, -0.2, -0.2), V(1, 0, 0.15), V(0, -1, 0.15), 0);
        this.applyFingers('L', 'relaxed');
        this.applyFingers('R', 'relaxed');
        break;
      }
      case 'takbir':
      case 'raf_mid': {
        this.rotChar('Bip01_Spine', 2, 0, 0);
        this.rotChar('Bip01_Neck', 8, 0, 0);
        this.rotChar('Bip01_Head', 8, 0, 0);
        this.solveLeg('L', V(0.115, 0.103, -0.015), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveLeg('R', V(-0.115, 0.103, -0.015), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveArm('L', V(0.20, 1.54, 0.16), V(0.45, -0.45, 0.25), V(-0.15, 0, 1), V(-0.1, 1, 0.1), 10);
        this.solveArm('R', V(-0.20, 1.54, 0.16), V(-0.45, -0.45, 0.25), V(0.15, 0, 1), V(0.1, 1, 0.1), 10);
        this.applyFingers('L', 'flat');
        this.applyFingers('R', 'flat');
        break;
      }
      case 'qiyam_low': {
        this.rotChar('Bip01_Spine', 2, 0, 0);
        this.rotChar('Bip01_Neck', 10, 0, 0);
        this.rotChar('Bip01_Head', 10, 0, 0);
        this.solveLeg('L', V(0.115, 0.103, -0.015), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveLeg('R', V(-0.115, 0.103, -0.015), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveArm('L', V(0.04, 0.96, 0.185), V(0.45, -0.35, 0.2), V(0, -0.2, -1), V(-1, -0.1, 0), -3);
        this.solveArm('R', V(0.01, 0.975, 0.215), V(-0.45, -0.35, 0.2), V(0, -0.2, -1), V(1, -0.1, 0), -3);
        this.applyFingers('L', 'relaxed');
        this.applyFingers('R', 'relaxed');
        break;
      }
      case 'qiyam_high': {
        this.rotChar('Bip01_Spine', 2, 0, 0);
        this.rotChar('Bip01_Neck', 10, 0, 0);
        this.rotChar('Bip01_Head', 10, 0, 0);
        this.solveLeg('L', V(0.115, 0.103, -0.015), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveLeg('R', V(-0.115, 0.103, -0.015), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveArm('L', V(0.04, 1.15, 0.19), V(0.42, -0.45, 0.15), V(0, -0.15, -1), V(-1, 0.05, 0), -3);
        this.solveArm('R', V(0.01, 1.165, 0.22), V(-0.42, -0.45, 0.15), V(0, -0.15, -1), V(1, 0.05, 0), -3);
        this.applyFingers('L', 'relaxed');
        this.applyFingers('R', 'relaxed');
        break;
      }
      case 'ruku': {
        this.rotChar('Bip01_Pelvis', 68, 0, 0);
        this.rotChar('Bip01_Spine', 14, 0, 0);
        this.rotChar('Bip01_Spine1', 6, 0, 0);
        this.rotChar('Bip01_Spine2', 2, 0, 0);
        this.rotChar('Bip01_Neck', -8, 0, 0);
        this.rotChar('Bip01_Head', -8, 0, 0);
        this.root.position.set(0, 0, -0.02);
        this.root.updateMatrixWorld(true);
        this.solveLeg('L', V(0.115, 0.103, -0.035), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveLeg('R', V(-0.115, 0.103, -0.035), V(0, 0, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        const lk = this.jpos('Bip01_L_Calf');
        const rk = this.jpos('Bip01_R_Calf');
        this.solveArm('L', V(lk.x + 0.02, lk.y + 0.035, lk.z + 0.068), V(0.3, -0.2, -0.7), V(0, -0.35, -1), V(0, -1, 0), 0);
        this.solveArm('R', V(rk.x - 0.02, rk.y + 0.035, rk.z + 0.068), V(-0.3, -0.2, -0.7), V(0, -0.35, -1), V(0, -1, 0), 0);
        this.applyFingers('L', 'grasp');
        this.applyFingers('R', 'grasp');
        break;
      }
      case 'ruku_mistake': {
        // Hunched upper back, dropped head, over-bent knees!
        this.root.position.set(0, -0.06, -0.04);
        this.rotChar('Bip01_Pelvis', 38, 0, 0);
        this.rotChar('Bip01_Spine', 22, 0, 0);
        this.rotChar('Bip01_Spine1', 26, 0, 0);
        this.rotChar('Bip01_Spine2', 24, 0, 0);
        this.rotChar('Bip01_Neck', 18, 0, 0);
        this.rotChar('Bip01_Head', 20, 0, 0);
        this.root.updateMatrixWorld(true);
        this.solveLeg('L', V(0.115, 0.103, -0.035), V(0, 0.2, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        this.solveLeg('R', V(-0.115, 0.103, -0.035), V(0, 0.2, 1), V(0, -0.6, 0.8), V(0, 1, 0));
        const lk = this.jpos('Bip01_L_Calf');
        const rk = this.jpos('Bip01_R_Calf');
        this.solveArm('L', V(lk.x + 0.02, lk.y + 0.08, lk.z + 0.04), V(0.3, -0.2, -0.7), V(0, -0.3, -1), V(0, -1, 0), 0);
        this.solveArm('R', V(rk.x - 0.02, rk.y + 0.08, rk.z + 0.04), V(-0.3, -0.2, -0.7), V(0, -0.3, -1), V(0, -1, 0), 0);
        this.applyFingers('L', 'relaxed');
        this.applyFingers('R', 'relaxed');
        break;
      }
      case 'descend_knees': {
        // Jumhur knees-first descent waypoint: torso still mostly upright, knees dropping first!
        this.root.position.set(0, -0.38, -0.10);
        this.rotChar('Bip01_Pelvis', 18, 0, 0);
        this.rotChar('Bip01_Spine', 12, 0, 0);
        this.rotChar('Bip01_Spine1', 8, 0, 0);
        this.rotChar('Bip01_Neck', 6, 0, 0);
        this.rotChar('Bip01_Head', 8, 0, 0);
        this.root.updateMatrixWorld(true);
        this.solveLeg('L', V(0.115, 0.155, -0.24), V(0, 0.15, 1), V(0, -0.96, -0.24), V(0, -0.24, 0.96));
        this.solveLeg('R', V(-0.115, 0.155, -0.24), V(0, 0.15, 1), V(0, -0.96, -0.24), V(0, -0.24, 0.96));
        this.rotChar('Bip01_L_Toe0', -62, 0, 0);
        this.rotChar('Bip01_R_Toe0', -62, 0, 0);
        this.solveArm('L', V(0.22, 0.34, 0.18), V(0.4, 0.1, -0.5), V(0, -0.7, -0.5), V(0, -0.4, 0.8), 0);
        this.solveArm('R', V(-0.22, 0.34, 0.18), V(-0.4, 0.1, -0.5), V(0, -0.7, -0.5), V(0, -0.4, 0.8), 0);
        this.applyFingers('L', 'relaxed');
        this.applyFingers('R', 'relaxed');
        break;
      }
      case 'descend_hands_maliki': {
        // Maliki hands-first descent waypoint: torso folds down first as hands reach toward mat!
        this.root.position.set(0, -0.28, -0.12);
        this.rotChar('Bip01_Pelvis', 76, 0, 0);
        this.rotChar('Bip01_Spine', 18, 0, 0);
        this.rotChar('Bip01_Spine1', 10, 0, 0);
        this.rotChar('Bip01_Neck', -12, 0, 0);
        this.rotChar('Bip01_Head', -14, 0, 0);
        this.root.updateMatrixWorld(true);
        this.solveLeg('L', V(0.115, 0.125, -0.22), V(0, 0.15, 1), V(0, -0.94, -0.20), V(0, -0.20, 0.94));
        this.solveLeg('R', V(-0.115, 0.125, -0.22), V(0, 0.15, 1), V(0, -0.94, -0.20), V(0, -0.20, 0.94));
        this.rotChar('Bip01_L_Toe0', -48, 0, 0);
        this.rotChar('Bip01_R_Toe0', -48, 0, 0);
        this.solveArm('L', V(0.20, 0.08, 0.36), V(0.45, 0.5, -0.3), V(0, -1, 0), V(0, 0, 1), 6);
        this.solveArm('R', V(-0.20, 0.08, 0.36), V(-0.45, 0.5, -0.3), V(0, -1, 0), V(0, 0, 1), 6);
        this.applyFingers('L', 'flat');
        this.applyFingers('R', 'flat');
        break;
      }
      case 'sujud_approach': {
        // Mid-lift / descent waypoint just above mat so head never drags!
        this.root.position.set(0, -0.48, -0.14);
        this.rotChar('Bip01_Pelvis', 60, 0, 0);
        this.rotChar('Bip01_Spine', 14, 0, 0);
        this.rotChar('Bip01_Spine1', 8, 0, 0);
        this.rotChar('Bip01_Neck', -6, 0, 0);
        this.rotChar('Bip01_Head', -8, 0, 0);
        this.root.updateMatrixWorld(true);
        this.solveLeg('L', V(0.115, 0.165, -0.37), V(0, 0.2, 1), V(0, -0.96, -0.28), V(0, -0.28, 0.96));
        this.solveLeg('R', V(-0.115, 0.165, -0.37), V(0, 0.2, 1), V(0, -0.96, -0.28), V(0, -0.28, 0.96));
        this.rotChar('Bip01_L_Toe0', -68, 0, 0);
        this.rotChar('Bip01_R_Toe0', -68, 0, 0);
        this.solveArm('L', V(0.21, 0.03, 0.36), V(0.55, 0.65, -0.3), V(0, -1, 0), V(0, 0, 1), 6);
        this.solveArm('R', V(-0.21, 0.03, 0.36), V(-0.55, 0.65, -0.3), V(0, -1, 0), V(0, 0, 1), 6);
        this.applyFingers('L', 'flat');
        this.applyFingers('R', 'flat');
        break;
      }
      case 'sujud': {
        this.root.position.set(0, -0.45, -0.14);
        this.rotChar('Bip01_Pelvis', 92, 0, 0);
        this.rotChar('Bip01_Spine', 18, 0, 0);
        this.rotChar('Bip01_Spine1', 10, 0, 0);
        this.rotChar('Bip01_Spine2', 6, 0, 0);
        this.rotChar('Bip01_Neck', -18, 0, 0);
        this.rotChar('Bip01_Head', -24, 0, 0);
        this.root.updateMatrixWorld(true);
        // Toes bend forward (+Z) onto mat while heels & soles face straight backward (-Z)!
        this.solveLeg('L', V(0.115, 0.165, -0.39), V(0, 0.2, 1), V(0, -0.96, -0.28), V(0, -0.28, 0.96));
        this.solveLeg('R', V(-0.115, 0.165, -0.39), V(0, 0.2, 1), V(0, -0.96, -0.28), V(0, -0.28, 0.96));
        this.rotChar('Bip01_L_Toe0', -68, 0, 0);
        this.rotChar('Bip01_R_Toe0', -68, 0, 0);
        const headP = this.jpos('Bip01_Head');
        this.solveArm('L', V(0.21, 0.024, headP.z + 0.02), V(0.65, 1.0, -0.2), V(0, -1, 0), V(0, 0, 1), 8);
        this.solveArm('R', V(-0.21, 0.024, headP.z + 0.02), V(-0.65, 1.0, -0.2), V(0, -1, 0), V(0, 0, 1), 8);
        this.applyFingers('L', 'flat');
        this.applyFingers('R', 'flat');
        break;
      }
      case 'sujud_mistake': {
        // Forearms collapsed flat on mat + feet laid flat behind (heels dropped, toes pointing back instead of upright)!
        this.root.position.set(0, -0.49, -0.14);
        this.rotChar('Bip01_Pelvis', 96, 0, 0);
        this.rotChar('Bip01_Spine', 18, 0, 0);
        this.rotChar('Bip01_Spine1', 10, 0, 0);
        this.rotChar('Bip01_Spine2', 6, 0, 0);
        this.rotChar('Bip01_Neck', -18, 0, 0);
        this.rotChar('Bip01_Head', -24, 0, 0);
        this.root.updateMatrixWorld(true);
        // Mistake: feet pointing straight backward/floating off mat instead of braced upright on toes!
        this.solveLeg('L', V(0.115, 0.075, -0.39), V(0, 0.2, 1), V(0, 0.05, -0.98), V(0, -0.98, 0.05));
        this.solveLeg('R', V(-0.115, 0.075, -0.39), V(0, 0.2, 1), V(0, 0.05, -0.98), V(0, -0.98, 0.05));
        const headP = this.jpos('Bip01_Head');
        // Elbows dropped to ground (elbowPole y = -1.0)!
        this.solveArm('L', V(0.19, 0.02, headP.z + 0.06), V(0.15, -1.0, -0.2), V(0, -1, 0), V(0, 0, 1), 4);
        this.solveArm('R', V(-0.19, 0.02, headP.z + 0.06), V(-0.15, -1.0, -0.2), V(0, -1, 0), V(0, 0, 1), 4);
        this.applyFingers('L', 'flat');
        this.applyFingers('R', 'flat');
        break;
      }
      case 'jalsa_iftirash':
        this.buildSittingPose({ footStyle: 'iftirash', rHandMode: 'relaxed' });
        break;
      case 'jalsa_tawarruk':
        this.buildSittingPose({ footStyle: 'tawarruk', rHandMode: 'relaxed' });
        break;
      case 'jalsa_iqaa':
        this.buildSittingPose({ footStyle: 'iqaa', rHandMode: 'relaxed' });
        break;
      case 'tashahhud_iftirash':
        this.buildSittingPose({ footStyle: 'iftirash', rHandMode: 'tashahhud' });
        break;
      case 'jalsa_mistake':
        this.buildSittingPose({ footStyle: 'iftirash', slouch: true, rHandMode: 'relaxed' });
        break;
      case 'tashahhud_tawarruk':
        this.buildSittingPose({ footStyle: 'tawarruk', rHandMode: 'tashahhud' });
        break;
      case 'tashahhud_iqaa':
        this.buildSittingPose({ footStyle: 'iqaa', rHandMode: 'tashahhud' });
        break;
      case 'salam_iftirash_center':
        this.buildSittingPose({ footStyle: 'iftirash', rHandMode: 'relaxed' });
        break;
      case 'salam_tawarruk_center':
        this.buildSittingPose({ footStyle: 'tawarruk', rHandMode: 'relaxed' });
        break;
      case 'salam_iftirash_right':
      case 'salam_iftirash_left':
      case 'salam_tawarruk_right':
      case 'salam_tawarruk_left':
      case 'salam_maliki': {
        const isTaw = name.includes('tawarruk') || name === 'salam_maliki';
        const isMaliki = name === 'salam_maliki';
        const isRight = isMaliki || name.endsWith('right');
        // Keep yaw almost purely on Head (and <= 6 deg Neck / 2 deg chest) so shoulders never orbit back on Biped!
        const spineYaw = isMaliki ? -1 : (isRight ? -2 : 2);
        const neckYaw = isMaliki ? -3 : (isRight ? -6 : 6);
        const headYaw = isMaliki ? -22 : (isRight ? -46 : 46);
        this.buildSittingPose({
          footStyle: isTaw ? 'tawarruk' : 'iftirash',
          rHandMode: 'relaxed',
          spine2YawDeg: spineYaw,
          neckYawDeg: neckYaw,
          headYawDeg: headYaw
        });
        break;
      }
    }
    this.root.updateMatrixWorld(true);
    return this.captureSnapshot();
  }

  bakeAllPoses() {
    const names = [
      'stand', 'takbir', 'qiyam_low', 'qiyam_high', 'qiyam_sadl',
      'raf_mid', 'ruku', 'ruku_mistake', 'qawmah', 'qawmah_mistake',
      'descend_knees', 'descend_hands_maliki', 'sujud_approach', 'sujud', 'sujud_mistake',
      'jalsa_iftirash', 'jalsa_tawarruk', 'jalsa_iqaa', 'jalsa_mistake',
      'tashahhud_iftirash', 'tashahhud_tawarruk', 'tashahhud_iqaa',
      'salam_iftirash_center', 'salam_tawarruk_center',
      'salam_iftirash_right', 'salam_iftirash_left',
      'salam_tawarruk_right', 'salam_tawarruk_left', 'salam_maliki'
    ];
    for (const n of names) {
      this.poses[n] = this.buildAndCapture(n);
    }
  }

  applyBlendedPose(poseA, poseB, alpha, timeSec = 0, options = {}) {
    const a = typeof poseA === 'string' ? (this.poses[poseA] || this.poses.stand) : (poseA || this.poses.stand);
    const b = typeof poseB === 'string' ? (this.poses[poseB] || a) : (poseB || a);
    const v = options.viaPose
      ? (typeof options.viaPose === 'string' ? this.poses[options.viaPose] : options.viaPose)
      : null;
    const t = THREE.MathUtils.clamp(alpha, 0, 1);

    if (v) {
      const omt = 1 - t;
      this.root.position.set(
        omt * omt * a.rootPos.x + 2 * omt * t * v.rootPos.x + t * t * b.rootPos.x,
        omt * omt * a.rootPos.y + 2 * omt * t * v.rootPos.y + t * t * b.rootPos.y,
        omt * omt * a.rootPos.z + 2 * omt * t * v.rootPos.z + t * t * b.rootPos.z
      );
      const qAV = new THREE.Quaternion();
      const qVB = new THREE.Quaternion();
      for (const name of ALL_TRACKED_BONES) {
        const bone = this.bones[name];
        if (!bone) continue;
        const qa = a.quats[name];
        const qv = v.quats[name];
        const qb = b.quats[name];
        if (qa && qv && qb) {
          qAV.slerpQuaternions(qa, qv, t);
          qVB.slerpQuaternions(qv, qb, t);
          bone.quaternion.slerpQuaternions(qAV, qVB, t);
        } else if (qa && qb) {
          bone.quaternion.slerpQuaternions(qa, qb, t);
        }
      }
    } else {
      this.root.position.lerpVectors(a.rootPos, b.rootPos, t);

      for (const name of ALL_TRACKED_BONES) {
        const bone = this.bones[name];
        if (!bone) continue;
        const qa = a.quats[name];
        const qb = b.quats[name];
        if (qa && qb) {
          bone.quaternion.slerpQuaternions(qa, qb, t);
        }
      }
    }

    // Subtle living chest breathing & eyelid blink so the man feels alive!
    const breath = Math.sin(timeSec * 1.45);
    if (this.bones['Bip01_Spine2']) {
      const bq = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), breath * 0.008);
      this.bones['Bip01_Spine2'].quaternion.multiply(bq);
    }

    // Periodic gentle blink every ~4.5s
    const blinkCycle = timeSec % 4.6;
    const blinkAmt = blinkCycle > 4.44 ? Math.sin(((blinkCycle - 4.44) / 0.16) * Math.PI) : 0;
    for (const lid of ['Bip01_LEyeBlinkTop', 'Bip01_REyeBlinkTop']) {
      const lb = this.bones[lid];
      if (lb && this.restQ[lid]) {
        const qBlink = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), blinkAmt * 0.28);
        lb.quaternion.copy(this.restQ[lid]).multiply(qBlink);
      }
    }

    // Live school-specific Tashahhud right index finger animation!
    if (options.fingerMode && options.fingerMode !== 'static') {
      const idxBase = this.bones['Bip01_R_Finger1'];
      const idxMid = this.bones['Bip01_R_Finger11'];
      if (idxBase && idxMid) {
        let liftRad = 0;
        let swayRad = 0;
        const cyc = (timeSec % 3.6) / 3.6; // 3.6s teaching loop
        if (options.fingerMode === 'hanafi') {
          // Raise during 'la ilaha' (0.15..0.48), lower at 'illallah' (0.48..0.82)
          const raise = cyc < 0.5 ? Math.sin(Math.min(1, cyc / 0.35) * Math.PI * 0.5) : Math.max(0, 1 - (cyc - 0.5) / 0.25);
          liftRad = (1 - raise) * 0.38;
        } else if (options.fingerMode === 'maliki') {
          // Gentle continuous side-to-side motion
          swayRad = Math.sin(timeSec * 4.2) * 0.16;
        } else if (options.fingerMode === 'shafii') {
          // Raise sharply and hold steady
          liftRad = cyc < 0.2 ? (1 - cyc / 0.2) * 0.25 : -0.05;
        } else if (options.fingerMode === 'hanbali') {
          // Subtle rhythmic point pulse when mentioning Allah
          const pulse = Math.pow(Math.max(0, Math.sin(timeSec * 2.2)), 4);
          liftRad = -pulse * 0.14;
        }
        const qMod = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, swayRad, liftRad));
        idxBase.quaternion.multiply(qMod);
      }
    }

    this.root.updateMatrixWorld(true);
  }
}

export function resolvePoseForStep(stepId, school, showMistake = false, sittingOverride = 'auto') {
  const applySittingStyle = (basePrefix, defaultPose) => {
    if (sittingOverride && sittingOverride !== 'auto') {
      return `${basePrefix}_${sittingOverride}`;
    }
    return defaultPose;
  };
  switch (stepId) {
    case 'niyyah': return 'stand';
    case 'takbir': return 'takbir';
    case 'qiyam': return school.qiyamPose;
    case 'ruku': return showMistake ? 'ruku_mistake' : 'ruku';
    case 'qawmah': return showMistake ? 'qawmah_mistake' : 'qawmah';
    case 'sujud1':
    case 'sujud2': return showMistake ? 'sujud_mistake' : 'sujud';
    case 'jalsa':
      return showMistake ? 'jalsa_mistake' : applySittingStyle('jalsa', 'jalsa_iftirash');
    case 'tashahhud1':
      return applySittingStyle('tashahhud', school.firstSittingPose);
    case 'tashahhud2':
      return applySittingStyle('tashahhud', school.finalSittingPose);
    case 'salam':
      if (school.salamMode === 'one') return 'salam_maliki';
      return school.finalSittingPose.includes('tawarruk') ? 'salam_tawarruk_right' : 'salam_iftirash_right';
    default: return 'stand';
  }
}

export function buildTransitionSequence(fromStepId, toStepId, school, showMistake = false, sittingOverride = 'auto') {
  const endPose = resolvePoseForStep(toStepId, school, showMistake, sittingOverride);

  if (fromStepId === toStepId) {
    return [{ pose: endPose, duration: 0.55 }];
  }

  // Forward prayer choreography with biomechanically grounded waypoints!
  if (fromStepId === 'qiyam' && toStepId === 'ruku') {
    return school.rafBeforeRuku
      ? [{ pose: 'raf_mid', duration: 0.72 }, { pose: endPose, duration: 0.95 }]
      : [{ pose: endPose, duration: 1.05 }];
  }
  if (fromStepId === 'ruku' && toStepId === 'qawmah') {
    return school.rafAfterRuku
      ? [{ pose: 'raf_mid', duration: 0.80 }, { pose: endPose, duration: 0.65 }]
      : [{ pose: endPose, duration: 0.95 }];
  }
  if ((fromStepId === 'qawmah' || fromStepId === 'qiyam' || fromStepId === 'niyyah') && (toStepId === 'sujud1' || toStepId === 'sujud2')) {
    const mid = school.nuzulMode === 'hands' ? 'descend_hands_maliki' : 'descend_knees';
    return [
      { pose: mid, duration: 0.85 },
      { pose: 'sujud_approach', duration: 0.55 },
      { pose: endPose, duration: 0.55 }
    ];
  }
  if ((fromStepId === 'sujud1' || fromStepId === 'sujud2') && (toStepId === 'jalsa' || toStepId === 'tashahhud1' || toStepId === 'tashahhud2')) {
    return [
      { pose: 'sujud_approach', duration: 0.42 },
      { pose: endPose, duration: 0.82 }
    ];
  }
  if (fromStepId === 'jalsa' && toStepId === 'sujud2') {
    return [
      { pose: 'sujud_approach', duration: 0.52 },
      { pose: endPose, duration: 0.58 }
    ];
  }
  if (toStepId === 'salam') {
    const isTaw = school.salamMode === 'one' || school.finalSittingPose.includes('tawarruk');
    const center = isTaw ? 'salam_tawarruk_center' : 'salam_iftirash_center';
    if (school.salamMode === 'one') {
      return [
        { pose: center, duration: 0.36 },
        { pose: 'salam_maliki', duration: 0.85 }
      ];
    }
    const right = isTaw ? 'salam_tawarruk_right' : 'salam_iftirash_right';
    const left = isTaw ? 'salam_tawarruk_left' : 'salam_iftirash_left';
    return [
      { pose: center, duration: 0.38 },
      { pose: right, duration: 0.90 },
      { pose: right, duration: 0.40 },
      { pose: left, viaPose: center, duration: 1.42 }
    ];
  }
  if ((fromStepId === 'sujud1' || fromStepId === 'sujud2' || fromStepId === 'jalsa' || fromStepId === 'tashahhud1' || fromStepId === 'tashahhud2' || fromStepId === 'salam') &&
      (toStepId === 'niyyah' || toStepId === 'takbir' || toStepId === 'qiyam' || toStepId === 'qawmah')) {
    if ((fromStepId === 'sujud2' || fromStepId === 'sujud1') && toStepId === 'qiyam' && school.jalsatIstirahah) {
      return [
        { pose: 'sujud_approach', duration: 0.38 },
        { pose: 'jalsa_iftirash', duration: 0.62 },
        { pose: 'descend_knees', duration: 0.62 },
        { pose: endPose, duration: 0.80 }
      ];
    }
    return [
      { pose: 'descend_knees', duration: 0.72 },
      { pose: endPose, duration: 0.85 }
    ];
  }
  return [{ pose: endPose, duration: 0.9 }];
}
