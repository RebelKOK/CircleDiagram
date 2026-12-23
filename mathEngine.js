/* ==========================================================================
   mathEngine.js — Exact Analytical Geometry Solver for 3-Phase Induction
   Motor Circle Diagrams (B.L. Theraja, Chapter 35)
   Units inside geometry solver:
     - lengths & coordinates: real centimeters (cm), 1 cm = 1 major grid square
     - angles: radians internally, degrees exported for display
     - current scale S_I: A / cm
     - power scale S_P = sqrt(3) * V_L * S_I: W / cm (exact identity!)
   ========================================================================== */
(function (root) {
  'use strict';

  const SQRT3 = Math.sqrt(3);
  const RAD2DEG = 180 / Math.PI;
  const DEG2RAD = Math.PI / 180;

  function round(val, digits = 3) {
    const f = Math.pow(10, digits);
    return Math.round(val * f) / f;
  }

  function dist(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  function midpoint(a, b) {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  function toDMS(deg) {
    const d = Math.floor(deg);
    const mFloat = (deg - d) * 60;
    const m = Math.round(mFloat);
    if (m === 60) return `${d + 1}°0′`;
    return `${d}°${m}′`;
  }

  /**
   * Intersects line y = y0 + m*(x - x0) + offsetY with circle (x - xc)^2 + (y - y0)^2 = R^2.
   * Returns { left, right, disc } or null if no intersection.
   */
  function intersectLineWithCircle(xc, y0, R, x0, m, offsetY) {
    // Let u = x - xc; y - y0 = m*u + b where b = m*(xc - x0) + offsetY
    const b = m * (xc - x0) + offsetY;
    const A = 1 + m * m;
    const disc = A * R * R - b * b;
    if (disc < -1e-9) return null;
    const sq = Math.sqrt(Math.max(0, disc));
    const u1 = (-m * b - sq) / A;
    const u2 = (-m * b + sq) / A;
    const p1 = { x: xc + u1, y: y0 + m * u1 + b };
    const p2 = { x: xc + u2, y: y0 + m * u2 + b };
    return p1.x <= p2.x ? { left: p1, right: p2, disc } : { left: p2, right: p1, disc };
  }

  /**
   * Intersects circle centered at Origin (0,0) with radius r0
   * and semicircle centered at (xc, y0) with radius R. Returns upper root (y >= y0).
   */
  function intersectOriginCircleWithSemicircle(r0, xc, y0, R) {
    const d = Math.hypot(xc, y0);
    if (d > r0 + R || d < Math.abs(r0 - R) || d < 1e-12) return null;
    const a = (r0 * r0 - R * R + d * d) / (2 * d);
    const hSq = r0 * r0 - a * a;
    if (hSq < -1e-9) return null;
    const h = Math.sqrt(Math.max(0, hSq));
    const xm = (a * xc) / d;
    const ym = (a * y0) / d;
    const rx = (-y0 * h) / d;
    const ry = (xc * h) / d;
    const p1 = { x: xm + rx, y: ym + ry };
    const p2 = { x: xm - rx, y: ym - ry };
    return p1.y >= p2.y ? p1 : p2;
  }

  /**
   * Given point P0 on circle (xc, y0, R) and another point E,
   * returns the OTHER intersection of line P0-E with the circle.
   */
  function rayFromCirclePointIntersection(P0, E, xc, y0, R) {
    const dx = E.x - P0.x;
    const dy = E.y - P0.y;
    const denom = dx * dx + dy * dy;
    if (denom < 1e-12) return null;
    const t = (-2 * ((P0.x - xc) * dx + (P0.y - y0) * dy)) / denom;
    return { x: P0.x + t * dx, y: P0.y + t * dy, t };
  }

  /**
   * Computes tangent point on upper semicircle (xc, y0, R) from Origin (0,0).
   */
  function tangentFromOrigin(xc, y0, R) {
    const oc = Math.hypot(xc, y0);
    if (oc <= R) return null;
    const tLen = Math.sqrt(oc * oc - R * R);
    const beta = Math.atan2(y0, xc);
    const gamma = Math.asin(R / oc);
    const theta = beta + gamma; // angle from +x axis
    const pt = { x: tLen * Math.cos(theta), y: tLen * Math.sin(theta) };
    const phiRad = Math.PI / 2 - theta; // angle from +y (voltage) axis
    return { pt, tLen, phiRad, phiDeg: phiRad * RAD2DEG, pf: Math.cos(phiRad) };
  }

  /**
   * Main solver entrypoint. Accepts a problem spec object from problemsData.js.
   */
  function solveProblem(spec) {
    if (spec.construction === 'reverse') {
      return solveReverse(spec);
    }
    return solveStandard(spec);
  }

  function solveStandard(spec) {
    const { electrical: el, scaleI } = spec;
    const VL = el.VL;
    const SP = SQRT3 * VL * scaleI; // Exact W/cm

    // No-load test calculations
    let W0 = el.W0;
    let pf0 = el.pf0;
    if (el.W0_meters) {
      W0 = el.W0_meters[0] + el.W0_meters[1];
    }
    if (pf0 === undefined && W0 !== undefined) {
      pf0 = W0 / (SQRT3 * VL * el.I0);
    }
    if (W0 === undefined && pf0 !== undefined) {
      W0 = SQRT3 * VL * el.I0 * pf0;
    }
    const phi0Rad = Math.acos(Math.min(1, Math.max(-1, pf0)));
    const phi0Deg = phi0Rad * RAD2DEG;

    // Short-circuit / Blocked-rotor test calculations
    const Vs = el.Vs !== undefined ? el.Vs : VL;
    let Ws = el.Ws;
    let pfs = el.pfs;
    if (el.Ws_meters) {
      Ws = el.Ws_meters[0] + el.Ws_meters[1];
    }
    if (pfs === undefined && Ws !== undefined) {
      pfs = Ws / (SQRT3 * Vs * el.Is);
    }
    if (Ws === undefined && pfs !== undefined) {
      Ws = SQRT3 * Vs * el.Is * pfs;
    }
    const phisRad = Math.acos(Math.min(1, Math.max(-1, pfs)));
    const phisDeg = phisRad * RAD2DEG;

    const voltageRatio = VL / Vs;
    const ISN = el.Is * voltageRatio;
    const WSN = Ws * voltageRatio * voltageRatio;
    const WSN_exact = SQRT3 * VL * ISN * pfs; // identical to WSN except rounding of inputs

    // Vector lengths in cm
    const lenI0 = el.I0 / scaleI;
    const lenISN = ISN / scaleI;

    // Exact coordinates in cm
    const O = { x: 0, y: 0 };
    const P0 = { x: lenI0 * Math.sin(phi0Rad), y: lenI0 * Math.cos(phi0Rad) };
    const Ps = { x: lenISN * Math.sin(phisRad), y: lenISN * Math.cos(phisRad) };

    // Semicircle center C(xc, y0) on perpendicular bisector of P0-Ps
    const dx = Ps.x - P0.x;
    const dy = Ps.y - P0.y;
    const xc = (P0.x + Ps.x) / 2 + (dy * dy) / (2 * dx);
    const R = xc - P0.x;
    const C = { x: xc, y: P0.y };
    const D = { x: xc + R, y: P0.y };
    const chordMid = midpoint(P0, Ps);

    // Bisector normal vector pointing down toward C (from chordMid toward C)
    const bisVec = { x: C.x - chordMid.x, y: C.y - chordMid.y };
    const bisLen = Math.hypot(bisVec.x, bisVec.y);
    const bisDir = { x: bisVec.x / bisLen, y: bisVec.y / bisLen };
    // Extension slightly above chord midpoint for clean drafting
    const bisStart = { x: chordMid.x - bisDir.x * Math.min(2.2, R * 0.25), y: chordMid.y - bisDir.y * Math.min(2.2, R * 0.25) };

    // SC vertical line points
    const scFoot = { x: Ps.x, y: 0 };
    const scHoriz = { x: Ps.x, y: P0.y };
    const totalCuCm = Ps.y - P0.y;

    // Cu loss separation ratio (rotorCu / totalCu)
    let cuRatioInfo = {};
    let rotorCuFraction = 0.5;
    if (el.cuSpec.type === 'equal') {
      rotorCuFraction = 0.5;
      cuRatioInfo = { mode: 'equal', ratioText: '1 : 1', rotorFraction: 0.5, statorFraction: 0.5 };
    } else if (el.cuSpec.type === 'rotorToStator') {
      const k = el.cuSpec.value; // rotor / stator
      rotorCuFraction = k / (1 + k);
      cuRatioInfo = { mode: 'rotorToStator', k, rotorFraction: rotorCuFraction, statorFraction: 1 - rotorCuFraction };
    } else if (el.cuSpec.type === 'statorToRotor') {
      const s = el.cuSpec.stator;
      const r = el.cuSpec.rotor;
      rotorCuFraction = r / (s + r);
      cuRatioInfo = { mode: 'statorToRotor', s, r, rotorFraction: rotorCuFraction, statorFraction: s / (s + r) };
    } else if (el.cuSpec.type === 'resistance') {
      const K = el.cuSpec.K !== undefined ? el.cuSpec.K : 1;
      const R1 = el.cuSpec.R1;
      const R2 = el.cuSpec.R2;
      const R2p = K * K * R2;
      const rs = R2p / R1;
      rotorCuFraction = rs / (1 + rs);
      cuRatioInfo = { mode: 'resistance', K, R1, R2, R2p, rs, rotorFraction: rotorCuFraction, statorFraction: 1 - rotorCuFraction };
    } else if (el.cuSpec.type === 'statorTest') {
      // e.g. Tut 35.1 Q6: W_SN - W0 = total Cu loss at normal V; Stator Cu = 3 * ISN^2 * R1
      const R1 = el.cuSpec.R1;
      const totalCuW = WSN - W0;
      const statorCuW = 3 * ISN * ISN * R1; // Star connected: I_ph = I_L
      const rotorCuW = totalCuW - statorCuW;
      rotorCuFraction = rotorCuW / totalCuW;
      cuRatioInfo = {
        mode: 'statorTest',
        R1,
        totalCuW,
        statorCuW,
        rotorCuW,
        rotorFraction: rotorCuFraction,
        statorFraction: statorCuW / totalCuW,
      };
    }

    const Pt = { x: Ps.x, y: P0.y + (1 - rotorCuFraction) * totalCuCm };
    const mOut = (Ps.y - P0.y) / (Ps.x - P0.x);
    const alphaOut = Math.atan(mOut);
    const mTrq = (Pt.y - P0.y) / (Ps.x - P0.x);
    const alphaTrq = Math.atan(mTrq);

    // Synchronous speed if poles and f provided
    const Ns = el.f && el.poles ? (120 * el.f) / el.poles : null;

    // Operating point P (Full-Load)
    let P = null;
    let flData = null;
    let extTop = null;
    if (el.IFL !== undefined) {
      // Located by rated-current arc from origin O of radius IFL / scaleI (Ex 35.8)
      const rFL = el.IFL / scaleI;
      P = intersectOriginCircleWithSemicircle(rFL, xc, P0.y, R);
    } else if (el.Pout !== undefined) {
      const hOut = el.Pout / SP;
      extTop = { x: Ps.x, y: Ps.y + hOut };
      const roots = intersectLineWithCircle(xc, P0.y, R, P0.x, mOut, hOut);
      if (roots) {
        P = roots.left;
      }
    }

    if (P) {
      const flFoot = { x: P.x, y: 0 };
      const flHoriz = { x: P.x, y: P0.y };
      const flOut = { x: P.x, y: P0.y + mOut * (P.x - P0.x) };
      const flTrq = { x: P.x, y: P0.y + mTrq * (P.x - P0.x) };
      const opLen = dist(O, P);
      const plLen = P.y;
      const peLen = P.y - flOut.y;
      const ekLen = flOut.y - flTrq.y;
      const pkLen = P.y - flTrq.y;
      const phiFLRad = Math.atan2(P.x, P.y);
      const I_FL = opLen * scaleI;
      const pf_FL = plLen / opLen;
      const slip_FL = ekLen / pkLen;
      const eff_FL = peLen / plLen;
      const P_in_FL = plLen * SP;
      const P_out_FL = peLen * SP;
      const P_rotor_in_FL = pkLen * SP;
      const T_FL_Nm = Ns ? (9.55 * P_rotor_in_FL) / Ns : null;
      flData = {
        P, flFoot, flHoriz, flOut, flTrq,
        opLen, plLen, peLen, ekLen, pkLen,
        khLen: flTrq.y - P0.y,
        h0Len: P0.y,
        phiFLRad, phiFLDeg: phiFLRad * RAD2DEG,
        I_FL, pf_FL, slip_FL, eff_FL,
        P_in_FL, P_out_FL, P_rotor_in_FL, T_FL_Nm,
        hOutCm: el.Pout !== undefined ? el.Pout / SP : peLen,
      };
    }

    // Starting torque segment
    // Starting torque segment = ROTOR Cu loss at standstill = Ps.y - Pt.y (AH / BT)
    const stTrqCm = Ps.y - Pt.y;
    const stTrqSynchW = stTrqCm * SP;
    const stTrqNm = Ns ? (9.55 * stTrqSynchW) / Ns : null;

    // Maximum Torque point M (CM perp Torque Line)
    const M = {
      x: xc - R * Math.sin(alphaTrq),
      y: P0.y + R * Math.cos(alphaTrq),
    };
    const M_out = { x: M.x, y: P0.y + mOut * (M.x - P0.x) };
    const M_trq = { x: M.x, y: P0.y + mTrq * (M.x - P0.x) };
    const maxTrqCm = M.y - M_trq.y;
    const maxTrqSynchW = maxTrqCm * SP;
    const maxTrqNm = Ns ? (9.55 * maxTrqSynchW) / Ns : null;
    const maxTrqKgm = maxTrqNm !== null ? maxTrqNm / 9.81 : null;
    const slipAtMaxTrq = (M_out.y - M_trq.y) / maxTrqCm;
    const maxTrqRatio = flData ? maxTrqCm / flData.pkLen : null;

    // Maximum Output point L/Y (CL perp Output Line)
    const Lout = {
      x: xc - R * Math.sin(alphaOut),
      y: P0.y + R * Math.cos(alphaOut),
    };
    const Lout_onLine = { x: Lout.x, y: P0.y + mOut * (Lout.x - P0.x) };
    const maxOutCm = Lout.y - Lout_onLine.y;
    const maxOutW = maxOutCm * SP;
    const maxOutHp = maxOutW / 746;

    // Maximum Power Factor (tangent from Origin to semicircle)
    const maxPf = tangentFromOrigin(xc, P0.y, R);

    // Maximum Input (highest point of semicircle)
    const maxInPt = { x: xc, y: P0.y + R };

    // External Rotor Resistance construction (Ex 35.8: k=2; Tut 35.1 Q6: k=1)
    let extData = null;
    if (spec.extTorqueFactor && flData) {
      const k = spec.extTorqueFactor;
      const shiftH = k * flData.pkLen;
      const roots = intersectLineWithCircle(xc, P0.y, R, P0.x, mTrq, shiftH);
      if (roots) {
        const Mext = roots.right; // high-slip / starting intersection
        const Fext = { x: Mext.x, y: 0 };
        const Rext = { x: Mext.x, y: P0.y + mOut * (Mext.x - P0.x) };
        const Next = { x: Mext.x, y: P0.y + mTrq * (Mext.x - P0.x) };
        const shiftTopOnFL = { x: P.x, y: flData.flTrq.y + shiftH };
        const rmCm = Mext.y - Rext.y;
        const P_ext_total = rmCm * SP;
        const P_ext_ph = P_ext_total / 3;
        const I2pCm = dist(P0, Mext);
        const I2p = I2pCm * scaleI;
        const r2p = P_ext_ph / (I2p * I2p);
        const K = el.K || 1;
        const r2 = r2p / (K * K);
        const omCm = dist(O, Mext);
        const Ist_ext = omCm * scaleI;
        const pf_ext = Mext.y / omCm;
        extData = {
          k, shiftH, shiftTopOnFL,
          Mext, Fext, Rext, Next,
          rmCm, nrCm: Rext.y - Next.y, mnCm: Mext.y - Next.y,
          P_ext_total, P_ext_ph,
          I2pCm, I2p, r2p, K, r2,
          omCm, Ist_ext, pf_ext,
          phiExtDeg: Math.acos(Math.min(1, pf_ext)) * RAD2DEG,
        };
      }
    }

    // Bounding box in cm for optimal auto-fit viewport
    const maxY = Math.max(
      P0.y + R,
      extTop ? extTop.y : 0,
      extData ? extData.shiftTopOnFL.y : 0,
      maxPf ? maxPf.pt.y : 0
    );
    const maxX = D.x;

    return {
      construction: 'standard',
      VL, Vs, scaleI, SP, Ns,
      W0, pf0, phi0Rad, phi0Deg, phi0DMS: toDMS(phi0Deg),
      Ws, pfs, phisRad, phisDeg, phisDMS: toDMS(phisDeg),
      voltageRatio, ISN, WSN, WSN_exact,
      lenI0, lenISN,
      O, P0, Ps, C, D, R, diamCm: 2 * R, diamA: 2 * R * scaleI,
      chordMid, bisStart, bisLen,
      scFoot, scHoriz, totalCuCm,
      rotorCuFraction, cuRatioInfo, Pt,
      mOut, alphaOut, mTrq, alphaTrq,
      extTop,
      flData,
      stTrqCm, stTrqSynchW, stTrqNm,
      maxTorque: {
        M, M_out, M_trq,
        cm: maxTrqCm,
        outToTrqCm: M_out.y - M_trq.y,
        synchW: maxTrqSynchW,
        Nm: maxTrqNm,
        kgm: maxTrqKgm,
        slip: slipAtMaxTrq,
        ratioToFL: maxTrqRatio,
      },
      maxOutput: {
        L: Lout, L_onLine: Lout_onLine,
        cm: maxOutCm,
        W: maxOutW,
        kW: maxOutW / 1000,
        hp: maxOutHp,
      },
      maxPf,
      maxInPt,
      extData,
      bounds: { minX: -1.6, maxX: maxX + 2.6, minY: -1.8, maxY: maxY + 2.2 },
    };
  }

  /**
   * Reverse Construction Solver (Tutorial 35.1 Q7)
   * Given No-Load (I0, pf0) and Full-Load (Pout, pfFL, etaFL, N_FL, Ns).
   */
  function solveReverse(spec) {
    const { electrical: el, scaleI } = spec;
    const VL = el.VL;
    const SP = SQRT3 * VL * scaleI;
    const Ns = (120 * el.f) / el.poles;
    const sFL = (Ns - el.N_FL) / Ns;

    // No-load
    const pf0 = el.pf0;
    const phi0Rad = Math.acos(pf0);
    const phi0Deg = phi0Rad * RAD2DEG;
    const W0 = SQRT3 * VL * el.I0 * pf0;
    const lenI0 = el.I0 / scaleI;

    // Full-load
    const Pin = el.Pout / el.etaFL;
    const pfFL = el.pfFL;
    const phiFLRad = Math.acos(pfFL);
    const phiFLDeg = phiFLRad * RAD2DEG;
    const IFL = Pin / (SQRT3 * VL * pfFL);
    const lenIFL = IFL / scaleI;

    const O = { x: 0, y: 0 };
    const P0 = { x: lenI0 * Math.sin(phi0Rad), y: lenI0 * Math.cos(phi0Rad) };
    const P = { x: lenIFL * Math.sin(phiFLRad), y: lenIFL * Math.cos(phiFLRad) };

    // Semicircle center C(xc, y0) on perpendicular bisector of P0-P
    const dx = P.x - P0.x;
    const dy = P.y - P0.y;
    const xc = (P0.x + P.x) / 2 + (dy * dy) / (2 * dx);
    const R = xc - P0.x;
    const C = { x: xc, y: P0.y };
    const D = { x: xc + R, y: P0.y };
    const chordMid = midpoint(P0, P);

    const bisVec = { x: C.x - chordMid.x, y: C.y - chordMid.y };
    const bisLen = Math.hypot(bisVec.x, bisVec.y);
    const bisDir = { x: bisVec.x / bisLen, y: bisVec.y / bisLen };
    const bisStart = { x: chordMid.x - bisDir.x * 2.0, y: chordMid.y - bisDir.y * 2.0 };

    // Vertical PL
    const flFoot = { x: P.x, y: 0 };
    const flHoriz = { x: P.x, y: P0.y };
    const hOutCm = el.Pout / SP;
    const E = { x: P.x, y: P.y - hOutCm }; // Output line intersection on PL

    // Extend ray P0 -> E to intersect semicircle at blocked-rotor point A (Ps)
    const hitA = rayFromCirclePointIntersection(P0, E, xc, P0.y, R);
    const Ps = { x: hitA.x, y: hitA.y };
    const scFoot = { x: Ps.x, y: 0 };
    const scHoriz = { x: Ps.x, y: P0.y };

    // Rotor input at full load: P_rotor_in = P_out / (1 - sFL)
    const ProtorIn = el.Pout / (1 - sFL);
    const pkCm = ProtorIn / SP;
    const Kpt = { x: P.x, y: P.y - pkCm }; // Torque line intersection on PL

    // Extend ray P0 -> K to meet vertical AF at H (Pt)
    const mTrq = (Kpt.y - P0.y) / (Kpt.x - P0.x);
    const alphaTrq = Math.atan(mTrq);
    const mOut = (Ps.y - P0.y) / (Ps.x - P0.x);
    const alphaOut = Math.atan(mOut);
    const Pt = { x: Ps.x, y: P0.y + mTrq * (Ps.x - P0.x) };

    // Starting torque segment = ROTOR Cu loss at standstill = Ps.y - Pt.y (AH / BT)
    const stTrqCm = Ps.y - Pt.y;
    const stTrqSynchW = stTrqCm * SP;
    const stTrqNm = (9.55 * stTrqSynchW) / Ns;

    // Max Torque point M (CM perp P0-H)
    const M = {
      x: xc - R * Math.sin(alphaTrq),
      y: P0.y + R * Math.cos(alphaTrq),
    };
    const M_out = { x: M.x, y: P0.y + mOut * (M.x - P0.x) };
    const M_trq = { x: M.x, y: P0.y + mTrq * (M.x - P0.x) };
    const maxTrqCm = M.y - M_trq.y;
    const maxTrqSynchW = maxTrqCm * SP;
    const maxTrqNm = (9.55 * maxTrqSynchW) / Ns;

    // Max Output point (for completeness)
    const Lout = {
      x: xc - R * Math.sin(alphaOut),
      y: P0.y + R * Math.cos(alphaOut),
    };
    const Lout_onLine = { x: Lout.x, y: P0.y + mOut * (Lout.x - P0.x) };
    const maxOutCm = Lout.y - Lout_onLine.y;
    const maxOutW = maxOutCm * SP;

    const flData = {
      P, flFoot, flHoriz, flOut: E, flTrq: Kpt,
      opLen: lenIFL, plLen: P.y, peLen: hOutCm,
      ekLen: E.y - Kpt.y, pkLen: pkCm,
      khLen: Kpt.y - P0.y, h0Len: P0.y,
      phiFLRad, phiFLDeg,
      I_FL: IFL, pf_FL: pfFL, slip_FL: sFL, eff_FL: el.etaFL,
      P_in_FL: Pin, P_out_FL: el.Pout, P_rotor_in_FL: ProtorIn,
      T_FL_Nm: (9.55 * ProtorIn) / Ns,
      hOutCm,
    };

    return {
      construction: 'reverse',
      VL, Vs: VL, scaleI, SP, Ns, sFL,
      W0, pf0, phi0Rad, phi0Deg, phi0DMS: toDMS(phi0Deg),
      Pin, pfFL, phiFLRad, phiFLDeg, phiFLDMS: toDMS(phiFLDeg),
      IFL, lenI0, lenIFL,
      ISN: dist(O, Ps) * scaleI,
      lenISN: dist(O, Ps),
      WSN: Ps.y * SP,
      ProtorIn,
      O, P0, Ps, C, D, R, diamCm: 2 * R, diamA: 2 * R * scaleI,
      chordMid, bisStart, bisLen,
      scFoot, scHoriz, totalCuCm: Ps.y - P0.y,
      rotorCuFraction: (Ps.y - Pt.y) / (Ps.y - P0.y),
      Pt, mOut, alphaOut, mTrq, alphaTrq,
      flData,
      stTrqCm, stTrqSynchW, stTrqNm,
      maxTorque: {
        M, M_out, M_trq,
        cm: maxTrqCm,
        outToTrqCm: M_out.y - M_trq.y,
        synchW: maxTrqSynchW,
        Nm: maxTrqNm,
        kgm: maxTrqNm / 9.81,
        slip: (M_out.y - M_trq.y) / maxTrqCm,
        ratioToFL: maxTrqCm / pkCm,
        ratioToSt: maxTrqCm / stTrqCm,
      },
      maxOutput: {
        L: Lout, L_onLine: Lout_onLine,
        cm: maxOutCm, W: maxOutW, kW: maxOutW / 1000, hp: maxOutW / 746,
      },
      maxPf: tangentFromOrigin(xc, P0.y, R),
      bounds: { minX: -1.6, maxX: D.x + 2.6, minY: -1.8, maxY: P0.y + R + 2.2 },
    };
  }

  /**
   * Builds the strict atomic step-by-step drafting sequence (one geometric element per step).
   */
  function buildDrawingSteps(spec, sol) {
    const L = spec.labels;
    const steps = [];
    const fmt = (n, d = 2) => Number(n).toFixed(d);
    const pt = (p) => ({ x: p.x, y: p.y });
    const topContentY = Math.max(
      sol.P0.y + sol.R,
      sol.extTop ? sol.extTop.y : 0,
      sol.extData ? sol.extData.shiftTopOnFL.y : 0,
      sol.Ps.y
    );
    const axisTopY = topContentY + 0.9;
    const axisRightX = sol.D.x + 1.35;
    const horizEnd = { x: sol.D.x, y: sol.P0.y };

    // Step 1: Horizontal base axis
    steps.push({
      id: 'axis-x',
      title: `رسم المحور الأفقي المرجعي (${L.origin}${L.baseEnd})`,
      tool: 'ruler',
      action: 'line',
      from: pt(sol.O),
      to: { x: axisRightX, y: 0 },
      style: 'axis',
      arrowEnd: true,
      labels: [
        { text: L.origin, at: pt(sol.O), dx: -0.45, dy: -0.45 },
        ...(L.baseEnd !== L.scFoot ? [{ text: L.baseEnd, at: { x: axisRightX, y: 0 }, dx: 0.2, dy: -0.45 }] : []),
      ],
      metrics: `L = ${fmt(axisRightX)} cm`,
      narration: `نثبّت المسطرة الأكريليك الشفافة على خط الصفر الأفقي، ونرسم المحور ${L.origin}${L.baseEnd} الذي يمثّل المركّبة غير الفعّالة (المغناطيسية) للتيار (Wattless Component I·sin φ).`,
      help: `لماذا نبدأ بالمحور الأفقي؟ لأننا في مخطط الدائرة للمحرك الحثي نضع الجهد V رأسياً للأعلى (زاوية 90° عن المحور الأفقي)، وبما أن التيار يتأخر بزاوية φ عن الجهد، فإن مسقطه الأفقي I·sin φ يقع على المحور ${L.origin}${L.baseEnd}، بينما مسقطه الرأسي I·cos φ يتناسب مباشرةً مع القدرة الفعّالة P!`,
      highlightId: 'axis-x',
    });

    // Step 2: Vertical voltage axis
    steps.push({
      id: 'axis-v',
      title: `رسم محور الجهد الرأسي (${L.origin}${L.voltAxis})`,
      tool: 'setsquare',
      action: 'line',
      from: pt(sol.O),
      to: { x: 0, y: axisTopY },
      style: 'axis',
      arrowEnd: true,
      extraArrow: { from: { x: 0, y: axisTopY * 0.62 }, to: { x: 0, y: axisTopY * 0.85 }, label: 'V' },
      labels: [
        { text: L.voltAxis, at: { x: 0, y: axisTopY }, dx: -0.45, dy: 0.1 },
        ...(L.voltAxis !== 'V' ? [{ text: 'V', at: { x: 0, y: axisTopY * 0.78 }, dx: 0.35, dy: 0 }] : []),
      ],
      metrics: `V_L = ${sol.VL} V  (⊥ ${L.origin}${L.baseEnd})`,
      narration: `نستعمل المثلث القائم (30-60-90 Set-Square) لضمان تعامد تام 90°، ونرسم محور الجهد ${L.origin}${L.voltAxis} رأسياً للأعلى حيث نقيس منه زوايا التأخر φ₀ و φₛ.`,
      help: `جعل محور الجهد ${L.origin}${L.voltAxis} رأسياً هو حيلة هندسية ذكية جداً في مخطط الدائرة: أي ارتفاع رأسي من المحور الأفقي لأي نقطة على الدائرة يصبح فوراً مساوياً للقدرة الفعّالة (P = √3·V·I·cos φ) بمقياس قدرة ثابت S_P = √3·V_L·S_I!`,
      highlightId: 'axis-v',
    });

    // Step 3: Protractor measure phi_0 + mark dot
    steps.push({
      id: 'angle-phi0',
      title: `قياس زاوية اللاحمل φ₀ = ${fmt(sol.phi0Deg, 1)}° بالمنقلة`,
      tool: 'protractor',
      action: 'angle',
      center: pt(sol.O),
      angleDeg: sol.phi0Deg,
      arcRadius: Math.max(1.2, Math.min(2.6, sol.lenI0 * 0.85)),
      tickAt: { x: Math.max(1.2, Math.min(2.6, sol.lenI0 * 0.85)) * Math.sin(sol.phi0Rad), y: Math.max(1.2, Math.min(2.6, sol.lenI0 * 0.85)) * Math.cos(sol.phi0Rad) },
      labelText: `φ₀ = ${fmt(sol.phi0Deg, 1)}°`,
      color: '#dc2626',
      metrics: `cos φ₀ = ${fmt(sol.pf0, 4)}  |  φ₀ = ${fmt(sol.phi0Deg, 2)}°`,
      narration: `نضع مركز المنقلة الشفافة فوق نقطة الأصل ${L.origin} ونطابق خط الصفر (0°) مع محور الجهد الرأسي ${L.origin}${L.voltAxis}، ثم نعدّ ${fmt(sol.phi0Deg, 1)}° باتجاه عقارب الساعة (تأخر lagging) ونضع نقطة علامة.`,
      help: `في حالة اللاحمل (No-Load)، يسحب المحرك تيار مغنطة كبير نسبياً وقدرة فعالة صغيرة جداً (مفقودات الحديد والاحتكاك)، لذا يكون معامل القدرة منخفضاً (عادةً 0.08–0.22) وتكون الزاوية φ₀ كبيرة قريبة من 80°–85° متأخرة عن الجهد V.`,
      highlightId: 'angle-phi0',
    });

    // Step 4: No-Load current vector O -> P0
    steps.push({
      id: 'vec-i0',
      title: `رسم متجه تيار اللاحمل (${L.origin}${L.nl})`,
      tool: 'ruler',
      action: 'line',
      from: pt(sol.O),
      to: pt(sol.P0),
      style: 'vector-nl',
      arrowEnd: true,
      dotEnd: true,
      labels: [
        { text: L.nl, at: pt(sol.P0), dx: -0.05, dy: -0.52 },
      ],
      metrics: `I₀ = ${spec.electrical.I0} A  →  ${fmt(sol.lenI0, 2)} cm  @ ${fmt(sol.phi0Deg, 1)}°`,
      narration: `نحاذي المسطرة بين ${L.origin} وعلامة الزاوية ${fmt(sol.phi0Deg, 1)}°، ونرسم متجه تيار اللاحمل ${L.origin}${L.nl} بطول دقيق يساوي ${fmt(sol.lenI0, 2)} cm (بمقياس ${sol.scaleI} A/cm) لتحديد النقطة ${L.nl}.`,
      help: `النقطة ${L.nl} هي «نقطة البداية» لنصف الدائرة (حالة Slip ≈ 0)! كما أن ارتفاعها الرأسي فوق المحور الأفقي (${fmt(sol.P0.y, 2)} cm × ${fmt(sol.SP, 0)} W/cm = ${fmt(sol.W0, 0)} W) يمثّل بالضبط المفقودات الثابتة W₀ (الحديد + الاحتكاك + التهوية) على طول المخطط.`,
      highlightId: 'vec-i0',
    });

    // Step 5: Horizontal diameter reference line O' -> D (ends precisely at right semicircle end D!)
    steps.push({
      id: 'line-horiz-ref',
      title: `رسم خط القطر الأفقي الموازي (${L.nl}${L.horizEnd})`,
      tool: 'ruler',
      action: 'line',
      from: pt(sol.P0),
      to: horizEnd,
      style: 'construction-thin',
      dotEnd: true,
      labels: [
        { text: L.horizEnd, at: horizEnd, dx: 0.38, dy: 0.28 },
      ],
      metrics: `y₀ = ${fmt(sol.P0.y, 2)} cm  (W₀ ≈ ${fmt(sol.W0, 0)} W)`,
      narration: `من النقطة ${L.nl} نرسم خطاً أفقياً موازياً للمحور ${L.origin}${L.baseEnd}. هذا الخط هو «خط المفقودات الثابتة» وسيقع عليه مركز نصف الدائرة ${L.center} وقطرها بالكامل.`,
      help: `لماذا يجب أن يقع مركز الدائرة على الخط الأفقي المار بـ ${L.nl}؟ لأن الدائرة تمثّل نهاية متجه تيار العضو الدوار I₂' في دائرة مكافئة ذات ممانعة تسرب ثابتة X₀₁ ومقاومة متغيرة، فيكون قطرها V/X₀₁ متعامداً على الجهد V (أي أفقياً تماماً)!`,
      highlightId: 'line-horiz-ref',
    });

    if (spec.construction === 'standard') {
      // Step 6: Measure phi_s
      const rArcS = Math.max(1.8, Math.min(3.4, sol.lenI0 * 1.18 + 0.4));
      steps.push({
        id: 'angle-phis',
        title: `قياس زاوية القصر φₛ = ${fmt(sol.phisDeg, 1)}° بالمنقلة`,
        tool: 'protractor',
        action: 'angle',
        center: pt(sol.O),
        angleDeg: sol.phisDeg,
        arcRadius: rArcS,
        tickAt: { x: rArcS * Math.sin(sol.phisRad), y: rArcS * Math.cos(sol.phisRad) },
        labelText: `φₛ = ${fmt(sol.phisDeg, 1)}°`,
        color: '#2563eb',
        metrics: `cos φₛ = ${fmt(sol.pfs, 4)}  |  φₛ = ${fmt(sol.phisDeg, 2)}°`,
        narration: `نعيد وضع المنقلة عند ${L.origin} منطبقة مع محور الجهد الرأسي، ونقيس زاوية اختبار القصر φₛ = ${fmt(sol.phisDeg, 1)}° متأخرة عن الجهد V.`,
        help: `اختبار حجز الدوار (Blocked-Rotor / Short-Circuit Test) يجرى عند جهد مخفض لحماية الملفات، لكن معامل القدرة cos φₛ وزاوية φₛ تبقيان ثابتتين عند رفع الجهد للجهد الاسمي لأن الممانعة Z₀₁ ثابتة تقريباً.`,
        highlightId: 'angle-phis',
      });

      // Step 7: Short-circuit vector O -> Ps
      steps.push({
        id: 'vec-isn',
        title: `رسم متجه تيار القصر المكافئ (${L.origin}${L.sc})`,
        tool: 'ruler',
        action: 'line',
        from: pt(sol.O),
        to: pt(sol.Ps),
        style: 'vector-sc',
        arrowEnd: true,
        dotEnd: true,
        labels: [
          { text: L.sc, at: pt(sol.Ps), dx: 0.25, dy: 0.16 },
        ],
        metrics: `I_SN = ${fmt(sol.ISN, 2)} A  →  ${fmt(sol.lenISN, 2)} cm  @ ${fmt(sol.phisDeg, 1)}°`,
        narration: `نرسم من ${L.origin} متجه تيار القصر عند الجهد الاسمي ${L.origin}${L.sc} بطول ${fmt(sol.lenISN, 2)} cm وبزاوية ${fmt(sol.phisDeg, 1)}° لتحديد النقطة الثانية ${L.sc} الواقعة على محيط الدائرة.`,
        help: `هذا المتجه يمثل التيار الذي سيسحبه المحرك عند لحظة البدء (انزلاق s = 1) لو وُصّل مباشرة بالجهد الكامل V_L = ${sol.VL} V. نحتاج إلى نقطتين فقط على الدائرة (${L.nl} و ${L.sc}) مع الخط الأفقي لتعيين نصف الدائرة بدقة وحيدة 100%!`,
        highlightId: 'vec-isn',
      });

      // Step 8: Output Line chord P0 -> Ps
      steps.push({
        id: 'line-output',
        title: `توصيل خط الخرج / الوتر (${L.nl}${L.sc})`,
        tool: 'ruler',
        action: 'line',
        from: pt(sol.P0),
        to: pt(sol.Ps),
        style: 'output',
        labels: [],
        metrics: `Chord = ${fmt(dist(sol.P0, sol.Ps), 2)} cm  |  slope = ${fmt(sol.mOut, 3)}`,
        narration: `نصل النقطة ${L.nl} (اللاحمل، الخرج = 0) بالنقطة ${L.sc} (حجز الدوار، السرعة = 0 فالخرج = 0) بخط مستقيم أخضر يسمّى «خط القدرة الخارجة» (Output Line).`,
        help: `لماذا يسمّى هذا الخط «خط الخرج»؟ لأنه عند اللاحمل الخرج الميكانيكي صفر، وعند حجز الدوار السرعة صفر فالخرج الميكانيكي صفر أيضاً! إذن أي مسافة رأسية محصورة بين محيط الدائرة من الأعلى وخط ${L.nl}${L.sc} من الأسفل تمثّل بالضبط قدرة الخرج الميكانيكية P_out!`,
        highlightId: 'line-output',
      });

      // Step 9: Compass perpendicular bisector arcs
      const arcR = Math.min(dist(sol.P0, sol.Ps) * 0.62, sol.R * 1.15);
      steps.push({
        id: 'bisector-arcs',
        title: `رسم أقواس التنصيف بالفرجار على طرفي الوتر ${L.nl}${L.sc}`,
        tool: 'compass',
        action: 'bisectorArcs',
        p1: pt(sol.P0),
        p2: pt(sol.Ps),
        arcR: arcR,
        metrics: `r_arc ≈ ${fmt(arcR, 2)} cm (> ½ chord)`,
        narration: `نركّز سنّ الفرجار المعدني عند ${L.nl} ثم عند ${L.sc} بفتحة أكبر من منتصف الوتر، ونرسم قوسين متقاطعين أعلى وأسفل الوتر ${L.nl}${L.sc} لتعيين العمود المنصّف هندسياً.`,
        help: `من خصائص الدائرة الأساسية أن العمود المنصّف لأي وتر يمر حتماً بمركز الدائرة! نرسم هذه الأقواس بالفرجار بدقة تماماً كما يُطلب في امتحان الرسم الهندسي.`,
        highlightId: 'bisector-arcs',
      });

      // Step 10: Dashed perpendicular bisector & mark Center C
      steps.push({
        id: 'bisector-line',
        title: `رسم العمود المنصّف وتحديد المركز ${L.center}`,
        tool: 'setsquare',
        action: 'line',
        from: pt(sol.bisStart),
        to: pt(sol.C),
        style: 'bisector',
        rightAngle: { vertex: pt(sol.chordMid), p1: pt(sol.Ps), p2: pt(sol.C), size: 0.42 },
        dotEnd: true,
        labels: [
          ...(L.bisMid ? [{ text: L.bisMid, at: pt(sol.chordMid), dx: -0.35, dy: 0.25 }] : []),
          { text: L.center, at: pt(sol.C), dx: 0.08, dy: -0.5 },
        ],
        metrics: `x_C = ${fmt(sol.C.x, 2)} cm  |  y_C = ${fmt(sol.C.y, 2)} cm  |  R = ${fmt(sol.R, 2)} cm`,
        narration: `نرسم المستقيم المتقطع المتعامد مع منتصف الوتر ${L.nl}${L.sc} (ونضع علامة الزاوية القائمة ∟) حتى يتقاطع مع الخط الأفقي ${L.nl}${L.horizEnd} في نقطة المركز ${L.center}.`,
        help: `تحقق جبري سريع: حسب الهندسة التحليلية فإن x_C = (x₀+xₛ)/2 + (yₛ−y₀)² / [2(xₛ−x₀)] = ${fmt(sol.C.x, 3)} cm، ونصف القطر R = x_C − x₀ = ${fmt(sol.R, 3)} cm!`,
        highlightId: 'bisector-line',
      });

      // Step 11: Draw Semicircle with Compass3D (D is already labeled once cleanly on O'D!)
      steps.push({
        id: 'semicircle',
        title: `رسم نصف الدائرة بالفرجار من المركز ${L.center}`,
        tool: 'compass',
        action: 'semicircle',
        center: pt(sol.C),
        radius: sol.R,
        startAngle: Math.PI,
        endAngle: 0,
        labels: [],
        metrics: `C(${fmt(sol.C.x, 2)}, ${fmt(sol.C.y, 2)})  |  R = ${fmt(sol.R, 2)} cm  |  Ø = ${fmt(sol.diamCm, 2)} cm (${fmt(sol.diamA, 1)} A)`,
        narration: `نثبت سنّ الفرجار الصلب في المركز ${L.center}، ونفتح الساقين بدقة على نصف القطر R = ${fmt(sol.R, 2)} cm، ثم ندور 180° لرسم نصف الدائرة ماراً بالنقطتين ${L.nl} و ${L.sc} بتطابق تام!`,
        help: `نصف الدائرة هذا هو «المحل الهندسي» (Locus) لنهاية متجه تيار العضو الثابت I₁ لجميع حالات التحميل من اللاحمل (عند ${L.nl}) وحتى حجز الدوار (عند ${L.sc}). إذا مرّ القوس بالنقطتين ${L.nl} و ${L.sc} معاً فاعلم أن رسمك دقيق 100%!`,
        highlightId: 'semicircle',
      });

      // Step 12: Vertical drop from SC point Ps -> B -> F
      steps.push({
        id: 'sc-vertical',
        title: `إسقاط العمود الرأسي لقدرة القصر (${L.sc}${L.scFoot})`,
        tool: 'setsquare',
        action: 'line',
        from: pt(sol.Ps),
        to: pt(sol.scFoot),
        style: 'power-drop',
        rightAngle: { vertex: pt(sol.scFoot), p1: pt(sol.O), p2: pt(sol.Ps), size: 0.38 },
        dotPoints: [pt(sol.scHoriz)],
        labels: [
          { text: L.scHoriz, at: pt(sol.scHoriz), dx: -0.42, dy: -0.36 },
          { text: L.scFoot, at: pt(sol.scFoot), dx: -0.05, dy: -0.48 },
        ],
        metrics: `${L.sc}${L.scFoot} = ${fmt(sol.Ps.y, 2)} cm (${fmt(sol.WSN, 0)} W)  |  ${L.sc}${L.scHoriz} = ${fmt(sol.totalCuCm, 2)} cm (Total Cu)`,
        narration: `نسقط عموداً رأسياً بالمثلث القائم من ${L.sc} على المحور الأفقي فيقطع ${L.nl}${L.horizEnd} عند ${L.scHoriz} والمحور عند ${L.scFoot}. الجزء السفلي ${L.scHoriz}${L.scFoot} هو المفقودات الثابتة، والجزء العلوي ${L.sc}${L.scHoriz} هو مجموع المفقودات النحاسية!`,
        help: `بفضل مقياس القدرة الدقيق S_P = √3·V_L·S_I = ${fmt(sol.SP, 1)} W/cm، فإن ارتفاع ${L.sc}${L.scFoot} (${fmt(sol.Ps.y, 2)} cm) × ${fmt(sol.SP, 1)} يساوي تماماً W_SN = ${fmt(sol.WSN, 0)} W! وبما أن الدوار ساكن (الخرج = 0)، فكل هذه القدرة تتحوّل لمفقودات ثابتة + نحاسية (ثابت ودوار).`,
        highlightId: 'sc-vertical',
      });

      // Step 13: Torque division point Pt & Torque Line P0 -> Pt
      steps.push({
        id: 'line-torque',
        title: `تحديد نقطة التقسيم ${L.trqPt} ورسم خط العزم (${L.nl}${L.trqPt})`,
        tool: 'ruler',
        action: 'line',
        from: pt(sol.P0),
        to: pt(sol.Pt),
        style: 'torque',
        dotEnd: true,
        labels: [
          { text: L.trqPt, at: pt(sol.Pt), dx: 0.25, dy: -0.08 },
        ],
        metrics: `${L.sc}${L.trqPt}/${L.sc}${L.scHoriz} = ${fmt(sol.rotorCuFraction, 4)}  |  ${L.sc}${L.trqPt} = ${fmt(sol.Ps.y - sol.Pt.y, 2)} cm  |  ${L.trqPt}${L.scHoriz} = ${fmt(sol.Pt.y - sol.P0.y, 2)} cm`,
        narration: `نقسّم قطعة المفقودات النحاسية ${L.sc}${L.scHoriz} عند النقطة ${L.trqPt} بحيث تكون نسبة ${L.sc}${L.trqPt} (نحاس الدوار) إلى ${L.trqPt}${L.scHoriz} (نحاس الثابت) مطابقة لنسبة المسألة، ثم نصل ${L.nl}${L.trqPt} باللون البرتقالي ليصبح «خط العزم» (Torque Line).`,
        help: `خط العزم ${L.nl}${L.trqPt} هو الفاصل بين مفقودات النحاس في الثابت (أسفله) ومفقودات النحاس في الدوار (فوقه بينه وبين خط الخرج). لذلك فإن المسافة الرأسية من أي نقطة على الدائرة حتى خط العزم تمثّل «دخل الدوار» P₂ الذي يتناسب طردياً مع العزم الكهرومغناطيسي (T في الـ Synchronous Watts)!`,
        highlightId: 'line-torque',
      });

      // Step 14+: Full-Load Point location
      if (spec.electrical.IFL !== undefined && sol.flData) {
        // Ex 35.8: locate P by arc of radius IFL / scaleI from O
        steps.push({
          id: 'fl-arc',
          title: `تعيين نقطة الحمل الكامل ${L.fl} بقوس نصف قطره I_FL = ${spec.electrical.IFL} A`,
          tool: 'compass',
          action: 'arc',
          center: pt(sol.O),
          radius: sol.flData.opLen,
          startAngle: Math.max(0.05, Math.PI / 2 - sol.flData.phiFLRad - 0.25),
          endAngle: Math.min(Math.PI / 2 - 0.02, Math.PI / 2 - sol.flData.phiFLRad + 0.25),
          style: 'construction-arc',
          dotEnd: false,
          markPoint: pt(sol.flData.P),
          labels: [
            { text: L.fl, at: pt(sol.flData.P), dx: -0.45, dy: 0.2 },
          ],
          metrics: `r_FL = ${spec.electrical.IFL} / ${sol.scaleI} = ${fmt(sol.flData.opLen, 2)} cm`,
          narration: `نثبت الفرجار عند نقطة الأصل ${L.origin} بفتحة تساوي تيار الحمل الكامل (${fmt(sol.flData.opLen, 2)} cm)، ونقطع نصف الدائرة في منطقة العمل المستقر لتحديد النقطة ${L.fl}.`,
          help: `هنا أعطانا السؤال تيار الحمل الكامل I_FL = ${spec.electrical.IFL} A مباشرةً بدلاً من قدرة الخرج، لذا نستخدم الفرجار من ${L.origin} لتحديد النقطة على الدائرة التي تبعد بالضبط ${fmt(sol.flData.opLen, 2)} cm عن الأصل!`,
          highlightId: 'fl-arc',
        });
      } else if (sol.extTop && sol.flData) {
        // Standard: extend AF/BD vertically to extTop by hOut = Pout/SP
        steps.push({
          id: 'fl-ext',
          title: `مدّ العمود الرأسي بمقدار الخرج الاسمي (${L.sc}${L.extTop})`,
          tool: 'setsquare',
          action: 'line',
          from: pt(sol.Ps),
          to: pt(sol.extTop),
          style: 'extension',
          dotEnd: true,
          labels: [
            { text: L.extTop, at: pt(sol.extTop), dx: 0.22, dy: 0.1 },
          ],
          metrics: `${L.sc}${L.extTop} = ${spec.electrical.Pout} / ${fmt(sol.SP, 1)} = ${fmt(sol.flData.hOutCm, 2)} cm`,
          narration: `نمدّ الخط الرأسي ${L.scFoot}${L.sc} للأعلى مسافة ${L.sc}${L.extTop} = ${fmt(sol.flData.hOutCm, 2)} cm التي تمثّل قدرة الخرج المطلوبة (${fmt(spec.electrical.Pout / 1000, 2)} kW).`,
          help: `هذه أذكى خطوة عملية في رسم الدائرة! بدل أن نجرب بمسطرة عشوائياً أين يصبح الارتفاع بين الدائرة وخط الخرج مساوياً لـ ${fmt(sol.flData.hOutCm, 2)} cm، نرفع قطعة طولها ${fmt(sol.flData.hOutCm, 2)} cm فوق ${L.sc} ثم نسحب خطاً موازياً لخط الخرج ليقطع الدائرة فوراً عند النقطة الصحيحة تماماً!`,
          highlightId: 'fl-ext',
        });

        steps.push({
          id: 'fl-parallel',
          title: `رسم الموازي لخط الخرج (${L.extTop}${L.fl}) وتحديد ${L.fl}`,
          tool: 'ruler',
          action: 'line',
          from: pt(sol.extTop),
          to: pt(sol.flData.P),
          style: 'parallel',
          dotEnd: true,
          labels: [
            { text: L.fl, at: pt(sol.flData.P), dx: -0.46, dy: 0.18 },
          ],
          metrics: `∥ ${L.nl}${L.sc}  |  ${L.fl}(${fmt(sol.flData.P.x, 2)}, ${fmt(sol.flData.P.y, 2)})`,
          narration: `ننقل ميل خط الخرج ${L.nl}${L.sc} بمحاذاة المسطرة حتى تمر بـ ${L.extTop}، ثم نرسم الخط المتقطع ${L.extTop}${L.fl} حتى يقطع القوس الأيسر (منطقة التشغيل المستقر) عند نقطة الحمل الكامل ${L.fl}.`,
          help: `المستقيم الموازي يقطع الدائرة عادةً في نقطتين: واحدة على اليسار (التشغيل المستقر الطبيعي حيث الانزلاق صغير والتيار مقبول) وهي ${L.fl}، وأخرى على اليمين (منطقة عدم الاستقرار ذات تيار وانزلاق عالٍ جداً). نأخذ اليسرى دائماً!`,
          highlightId: 'fl-parallel',
        });
      }

      if (sol.flData) {
        const showJ = Boolean(L.flHoriz && sol.flData.flTrq.y - sol.P0.y > 0.55);
        steps.push({
          id: 'vec-op',
          title: `رسم متجه تيار الحمل الكامل (${L.origin}${L.fl})`,
          tool: 'ruler',
          action: 'line',
          from: pt(sol.O),
          to: pt(sol.flData.P),
          style: 'vector-fl',
          arrowEnd: true,
          labels: [],
          metrics: `${L.origin}${L.fl} = ${fmt(sol.flData.opLen, 2)} cm  →  I_FL = ${fmt(sol.flData.I_FL, 2)} A  (φ = ${fmt(sol.flData.phiFLDeg, 1)}°)`,
          narration: `نصل نقطة الأصل ${L.origin} بنقطة التشغيل ${L.fl}. طول هذا المتجه مضروباً في مقياس التيار (${sol.scaleI} A/cm) يعطي تيار الحمل الكامل مباشرةً!`,
          help: `يمثل المتجه ${L.origin}${L.fl} تيار خط العضو الثابت I₁ الكلي عند الحمل الكامل مقداراً وزاويةً: cos φ = ${L.fl}${L.flFoot} / ${L.origin}${L.fl} = ${fmt(sol.flData.pf_FL, 3)}.`,
          highlightId: 'vec-op',
        });

        steps.push({
          id: 'fl-vertical',
          title: `إسقاط العمود الرأسي من ${L.fl} إلى المحور (${L.fl}${L.flFoot})`,
          tool: 'setsquare',
          action: 'line',
          from: pt(sol.flData.P),
          to: pt(sol.flData.flFoot),
          style: 'power-drop',
          rightAngle: { vertex: pt(sol.flData.flFoot), p1: pt(sol.O), p2: pt(sol.flData.P), size: 0.34 },
          dotPoints: [pt(sol.flData.flOut), pt(sol.flData.flTrq), ...(showJ ? [pt(sol.flData.flHoriz)] : [])],
          labels: [
            { text: L.flOut, at: pt(sol.flData.flOut), dx: -0.4, dy: 0.16 },
            { text: L.flTrq, at: pt(sol.flData.flTrq), dx: 0.24, dy: -0.22 },
            ...(showJ ? [{ text: L.flHoriz, at: pt(sol.flData.flHoriz), dx: -0.36, dy: -0.22, subtle: true }] : []),
            { text: L.flFoot, at: pt(sol.flData.flFoot), dx: -0.04, dy: -0.48 },
          ],
          metrics: `${L.fl}${L.flOut} = ${fmt(sol.flData.peLen, 2)} cm (P_out)  |  ${L.flOut}${L.flTrq} = ${fmt(sol.flData.ekLen, 2)} cm (P_cu2)  |  ${L.fl}${L.flFoot} = ${fmt(sol.flData.plLen, 2)} cm (P_in)`,
          narration: `نسقط العمود ${L.fl}${L.flFoot} على المحور الأفقي. نقاط التقاطع تقسّم العمود إلى كل قدرات ومفقودات المحرك عند الحمل الكامل بدقة بصرية فورية!`,
          help: `اقرأ العمود ${L.fl}${L.flFoot} من الأعلى للأسفل: ${L.fl}${L.flOut} = الخرج الميكانيكي P_out، ${L.flOut}${L.flTrq} = مفقودات نحاس الدوار P_cu2، ${L.fl}${L.flTrq} = دخل الدوار (العزم) P₂، ${L.flTrq} إلى خط اللاحمل ${L.flHoriz || "O'D"} = مفقودات نحاس الثابت P_cu1، والجزء الأسفل حتى المحور = المفقودات الثابتة W₀!`,
          highlightId: 'fl-vertical',
        });
      }
    } else {
      // ================================================================
      // REVERSE CONSTRUCTION (Tutorial 35.1 Q7)
      // ================================================================
      steps.push({
        id: 'angle-phifl',
        title: `قياس زاوية الحمل الكامل φ_FL = ${fmt(sol.phiFLDeg, 1)}° بالمنقلة`,
        tool: 'protractor',
        action: 'angle',
        center: pt(sol.O),
        angleDeg: sol.phiFLDeg,
        arcRadius: 2.8,
        tickAt: { x: 2.8 * Math.sin(sol.phiFLRad), y: 2.8 * Math.cos(sol.phiFLRad) },
        labelText: `φ_FL = ${fmt(sol.phiFLDeg, 1)}°`,
        color: '#2563eb',
        metrics: `cos φ_FL = ${sol.pfFL}  |  φ_FL = ${fmt(sol.phiFLDeg, 2)}°`,
        narration: `في الإنشاء العكسي لا نملك بيانات اختبار القصر، لذا نقيس زاوية الحمل الكامل φ_FL = ${fmt(sol.phiFLDeg, 1)}° من محور الجهد الرأسي باستخدام المنقلة.`,
        help: `لأننا نعرف القدرة الخارجة (18.65 kW) والكفاءة (85%) ومعامل القدرة (0.83) عند الحمل الكامل، حسبنا I_FL = ${fmt(sol.IFL, 2)} A، وبالتالي يمكننا رسم نقطة الحمل الكامل ${L.fl} مباشرةً!`,
        highlightId: 'angle-phifl',
      });

      steps.push({
        id: 'vec-op',
        title: `رسم متجه تيار الحمل الكامل (${L.origin}${L.fl})`,
        tool: 'ruler',
        action: 'line',
        from: pt(sol.O),
        to: pt(sol.flData.P),
        style: 'vector-fl',
        arrowEnd: true,
        dotEnd: true,
        labels: [
          { text: L.fl, at: pt(sol.flData.P), dx: -0.45, dy: 0.22 },
        ],
        metrics: `I_FL = ${fmt(sol.IFL, 2)} A  →  ${fmt(sol.lenIFL, 2)} cm  @ ${fmt(sol.phiFLDeg, 1)}°`,
        narration: `نرسم متجه الحمل الكامل ${L.origin}${L.fl} بطول ${fmt(sol.lenIFL, 2)} cm وزاوية ${fmt(sol.phiFLDeg, 1)}° لتحديد النقطة الثانية ${L.fl} على نصف الدائرة.`,
        help: `صارت لدينا الآن نقطتان معلومتان على نصف الدائرة: ${L.nl} (من اللاحمل) و ${L.fl} (من الحمل الكامل)، وهذا يكفي تماماً لتعيين المركز ${L.center}!`,
        highlightId: 'vec-op',
      });

      steps.push({
        id: 'chord-p0p',
        title: `رسم الوتر المؤقت (${L.nl}${L.fl})`,
        tool: 'ruler',
        action: 'line',
        from: pt(sol.P0),
        to: pt(sol.flData.P),
        style: 'construction-thin',
        metrics: `Chord ${L.nl}${L.fl} = ${fmt(dist(sol.P0, sol.flData.P), 2)} cm`,
        narration: `نصل النقطتين ${L.nl} و ${L.fl} بوتر إنشائي خفيف تمهيداً لتنصيفه عمودياً وإيجاد مركز الدائرة.`,
        help: `انتبه: هذا الوتر ليس خط الخرج! إنه مجرد وتر مساعد على الدائرة لأن ${L.fl} تقع عند الحمل الكامل وليس عند حجز الدوار.`,
        highlightId: 'chord-p0p',
      });

      const arcR = Math.min(dist(sol.P0, sol.flData.P) * 0.6, sol.R * 0.9);
      steps.push({
        id: 'bisector-arcs',
        title: `رسم أقواس التنصيف بالفرجار على الوتر ${L.nl}${L.fl}`,
        tool: 'compass',
        action: 'bisectorArcs',
        p1: pt(sol.P0),
        p2: pt(sol.flData.P),
        arcR,
        metrics: `r_arc = ${fmt(arcR, 2)} cm (> ½ chord)`,
        narration: `نفتح الفرجار فتحة أكبر من منتصف ${L.nl}${L.fl} ونرسم قوسي التنصيف من الطرفين.`,
        help: `بنفس قاعدة الهندسة: العمود المنصف للوتر ${L.nl}${L.fl} يتقاطع مع الخط الأفقي ${L.nl}${L.horizEnd} في المركز الوحيد للدائرة ${L.center}.`,
        highlightId: 'bisector-arcs',
      });

      steps.push({
        id: 'bisector-line',
        title: `رسم العمود المنصّف وتحديد المركز ${L.center}`,
        tool: 'setsquare',
        action: 'line',
        from: pt(sol.bisStart),
        to: pt(sol.C),
        style: 'bisector',
        rightAngle: { vertex: pt(sol.chordMid), p1: pt(sol.flData.P), p2: pt(sol.C), size: 0.42 },
        dotEnd: true,
        labels: [
          { text: L.bisMid, at: pt(sol.chordMid), dx: -0.35, dy: 0.25 },
          { text: L.center, at: pt(sol.C), dx: 0.08, dy: -0.5 },
        ],
        metrics: `x_C = ${fmt(sol.C.x, 2)} cm  |  R = ${fmt(sol.R, 2)} cm`,
        narration: `نرسم العمود المنصّف مع رمز القائمة (∟) حتى يقطع خط القطر الأفقي في ${L.center}.`,
        help: `الآن صار مركز الدائرة ${L.center} ونصف قطرها R = ${fmt(sol.R, 2)} cm معروفين بدقة تحليلية تامة!`,
        highlightId: 'bisector-line',
      });

      steps.push({
        id: 'semicircle',
        title: `رسم نصف الدائرة بالفرجار من المركز ${L.center}`,
        tool: 'compass',
        action: 'semicircle',
        center: pt(sol.C),
        radius: sol.R,
        startAngle: Math.PI,
        endAngle: 0,
        labels: [],
        metrics: `C(${fmt(sol.C.x, 2)}, ${fmt(sol.C.y, 2)})  |  R = ${fmt(sol.R, 2)} cm  |  Ø = ${fmt(sol.diamCm, 2)} cm`,
        narration: `نثبت الفرجار عند ${L.center} ونرسم نصف الدائرة ماراً بالنقطتين ${L.nl} و ${L.fl} معاً.`,
        help: `لأن لدينا الآن كامل نصف الدائرة، سنتمكن من «اكتشاف» نقطة القصر ${L.sc} دون أن نُعطى اختبار قصر في السؤال!`,
        highlightId: 'semicircle',
      });

      steps.push({
        id: 'fl-vertical',
        title: `إسقاط العمود الرأسي ${L.fl}${L.flFoot} وتحديد نقطتي الخرج ${L.flOut} والعزم ${L.flTrq}`,
        tool: 'setsquare',
        action: 'line',
        from: pt(sol.flData.P),
        to: pt(sol.flData.flFoot),
        style: 'power-drop',
        rightAngle: { vertex: pt(sol.flData.flFoot), p1: pt(sol.O), p2: pt(sol.flData.P), size: 0.36 },
        dotPoints: [pt(sol.flData.flOut), pt(sol.flData.flTrq)],
        labels: [
          { text: L.flOut, at: pt(sol.flData.flOut), dx: -0.42, dy: 0.05 },
          { text: L.flTrq, at: pt(sol.flData.flTrq), dx: -0.42, dy: -0.18 },
          { text: L.flFoot, at: pt(sol.flData.flFoot), dx: -0.04, dy: -0.48 },
        ],
        metrics: `${L.fl}${L.flOut} = ${fmt(sol.flData.peLen, 2)} cm (18.65 kW)  |  ${L.fl}${L.flTrq} = ${fmt(sol.flData.pkLen, 2)} cm (19.43 kW)`,
        narration: `نسقط العمود ${L.fl}${L.flFoot}. ننزل من ${L.fl} مقدار الخرج (${fmt(sol.flData.peLen, 2)} cm) لتحديد ${L.flOut}، ثم ننزل من ${L.fl} مقدار دخل الدوار (${fmt(sol.flData.pkLen, 2)} cm) لتحديد ${L.flTrq}!`,
        help: `لأن الانزلاق عند الحمل الكامل s_FL = (750−720)/750 = 0.04، فإن دخل الدوار P₂ = P_out / (1 − s_FL) = 18650 / 0.96 = 19,427 W، أي أن المسافة ${L.fl}${L.flTrq} = ${fmt(sol.flData.pkLen, 2)} cm على العمود ${L.fl}${L.flFoot}.`,
        highlightId: 'fl-vertical',
      });

      steps.push({
        id: 'line-output',
        title: `مدّ شعاع ${L.nl}${L.flOut} لإيجاد نقطة القصر ${L.sc} (خط الخرج)`,
        tool: 'ruler',
        action: 'line',
        from: pt(sol.P0),
        to: pt(sol.Ps),
        style: 'output',
        dotEnd: true,
        labels: [{ text: L.sc, at: pt(sol.Ps), dx: 0.22, dy: 0.14 }],
        metrics: `${L.sc}(${fmt(sol.Ps.x, 2)}, ${fmt(sol.Ps.y, 2)})  |  I_SN ≈ ${fmt(sol.ISN, 1)} A`,
        narration: `نصل ${L.nl} بالنقطة ${L.flOut} ونمدّه حتى يقطع الدائرة من الجهة اليمنى عند نقطة القصر ${L.sc}!`,
        help: `هكذا استنتجنا خط الخرج ${L.nl}${L.sc} ونقطة القصر ${L.sc} عكسياً من نقطة التشغيل الكامل!`,
        highlightId: 'line-output',
      });

      steps.push({
        id: 'sc-vertical',
        title: `إسقاط العمود الرأسي من ${L.sc} (${L.sc}${L.scFoot})`,
        tool: 'setsquare',
        action: 'line',
        from: pt(sol.Ps),
        to: pt(sol.scFoot),
        style: 'power-drop',
        rightAngle: { vertex: pt(sol.scFoot), p1: pt(sol.O), p2: pt(sol.Ps), size: 0.36 },
        dotPoints: [pt(sol.scHoriz)],
        labels: [
          { text: L.scHoriz, at: pt(sol.scHoriz), dx: -0.4, dy: -0.35 },
          { text: L.scFoot, at: pt(sol.scFoot), dx: -0.05, dy: -0.48 },
        ],
        metrics: `${L.sc}${L.scFoot} = ${fmt(sol.Ps.y, 2)} cm`,
        narration: `نسقط العمود ${L.sc}${L.scFoot} من نقطة القصر المستنتجة ${L.sc} لكي نستطيع قطع خط العزم عند النقطة ${L.trqPt} وقراءة عزم البدء.`,
        help: `تقاطع خط العزم مع هذا العمود الرأسي يعطي قطعة ${L.sc}${L.trqPt} (من ${L.sc} نزولاً لخط العزم ${L.trqPt}) التي تمثّل عزم البدء (Starting Torque)!`,
        highlightId: 'sc-vertical',
      });

      steps.push({
        id: 'line-torque',
        title: `مدّ شعاع ${L.nl}${L.flTrq} حتى ${L.trqPt} (خط العزم)`,
        tool: 'ruler',
        action: 'line',
        from: pt(sol.P0),
        to: pt(sol.Pt),
        style: 'torque',
        dotEnd: true,
        labels: [{ text: L.trqPt, at: pt(sol.Pt), dx: 0.24, dy: -0.08 }],
        metrics: `T_st = ${L.sc}${L.trqPt} = ${fmt(sol.stTrqCm, 2)} cm (${fmt(sol.stTrqSynchW, 0)} synch. W)`,
        narration: `نصل ${L.nl} بـ ${L.flTrq} ونمدّه حتى يلاقي العمود ${L.sc}${L.scFoot} في النقطة ${L.trqPt}. هذا هو خط العزم ${L.nl}${L.trqPt}!`,
        help: `لاحظ الفرق الهائل بين ارتفاع ${L.fl}${L.flTrq} (عزم الحمل الكامل = ${fmt(sol.flData.pkLen, 2)} cm) وارتفاع ${L.sc}${L.trqPt} (عزم البدء بين الدائرة وخط العزم = ${fmt(sol.stTrqCm, 2)} cm). سنقارن أقصى عزم بكليهما في الخطوة التالية!`,
        highlightId: 'line-torque',
      });
    }

    // Optional: Maximum Torque Construction (CM perp Torque Line)
    if (spec.features.maxTorque) {
      const mt = sol.maxTorque;
      steps.push({
        id: 'perp-cm',
        title: `رسم العمود من المركز ${L.center} على خط العزم (${L.center}${L.maxTrqPt})`,
        tool: 'setsquare',
        action: 'line',
        from: pt(sol.C),
        to: pt(mt.M),
        style: 'normal-trq',
        rightAngle: {
          vertex: { x: sol.C.x + ((sol.Pt.y - sol.P0.y) * ((sol.P0.x - sol.C.x) * (sol.Pt.y - sol.P0.y) - (sol.P0.y - sol.C.y) * (sol.Pt.x - sol.P0.x))) / Math.hypot(sol.Pt.x - sol.P0.x, sol.Pt.y - sol.P0.y) ** 2, y: 0 },
          exactPerp: { center: sol.C, lineA: sol.P0, lineB: sol.Pt, target: mt.M, size: 0.36 },
        },
        dotEnd: true,
        labels: [{ text: L.maxTrqPt, at: pt(mt.M), dx: -0.05, dy: 0.34 }],
        metrics: `${L.center}${L.maxTrqPt} = R = ${fmt(sol.R, 2)} cm  ⊥  ${L.nl}${L.trqPt}`,
        narration: `نضع ضلع المثلث القائم منطبقاً تماماً على خط العزم ${L.nl}${L.trqPt} ونزحلقه حتى يمر بالمركز ${L.center}، ثم نرسم العمود ${L.center}${L.maxTrqPt} ليحدد نقطة أقصى عزم ${L.maxTrqPt}!`,
        help: `هندسياً: المماس للدائرة عند ${L.maxTrqPt} يكون عمودياً على نصف القطر ${L.center}${L.maxTrqPt}، وبالتالي يكون موازياً تماماً لخط العزم ${L.nl}${L.trqPt}؛ وهذه هي أبعد نقطة رأسياً عن خط العزم (أقصى عزم T_max / Pull-out Torque)!`,
        highlightId: 'perp-cm',
      });

      const dotPts = spec.features.maxTrqShowOut ? [pt(mt.M_out)] : [];
      const dropLabels = [{ text: L.maxTrqFoot, at: pt(mt.M_trq), dx: 0.14, dy: -0.34 }];
      if (spec.features.maxTrqShowOut && L.maxTrqOut) {
        dropLabels.push({ text: L.maxTrqOut, at: pt(mt.M_out), dx: 0.16, dy: 0.08 });
      }
      steps.push({
        id: 'max-trq-drop',
        title: `إسقاط العمود الرأسي لأقصى عزم (${L.maxTrqPt}${L.maxTrqFoot})`,
        tool: 'setsquare',
        action: 'line',
        from: pt(mt.M),
        to: pt(mt.M_trq),
        style: 'measure-trq',
        dotPoints: dotPts,
        labels: dropLabels,
        metrics: `${L.maxTrqPt}${L.maxTrqFoot} = ${fmt(mt.cm, 2)} cm  →  T_max = ${fmt(mt.synchW, 0)} synch. W`,
        narration: `نسقط خطاً رأسياً من ${L.maxTrqPt} حتى خط العزم عند ${L.maxTrqFoot}. طول القطعة ${L.maxTrqPt}${L.maxTrqFoot} = ${fmt(mt.cm, 2)} cm يمثّل أقصى عزم يمكن للمحرك تحمله قبل أن ينهار ويتوقف (Stall)!`,
        help: `إذا زاد عزم الحمل الميكانيكي عن هذه القيمة (${fmt(mt.synchW, 0)} synch. W)، فإن المحرك يفقد استقراره وتتوقف سرعته فوراً!`,
        highlightId: 'max-trq-drop',
      });
    }

    // Optional: Maximum Output Construction (CL perp Output Line)
    if (spec.features.maxOutput) {
      const mo = sol.maxOutput;
      steps.push({
        id: 'perp-cl',
        title: `رسم العمود من المركز ${L.center} على خط الخرج (${L.center}${L.maxOutPt})`,
        tool: 'setsquare',
        action: 'line',
        from: pt(sol.C),
        to: pt(mo.L),
        style: 'normal-out',
        rightAngle: {
          exactPerp: { center: sol.C, lineA: sol.P0, lineB: sol.Ps, target: mo.L, size: 0.36 },
        },
        dotEnd: true,
        labels: [{ text: L.maxOutPt, at: pt(mo.L), dx: -0.35, dy: 0.25 }],
        metrics: `${L.center}${L.maxOutPt} = R = ${fmt(sol.R, 2)} cm  ⊥  ${L.nl}${L.sc}`,
        narration: `نطبق نفس المبدأ مع خط الخرج ${L.nl}${L.sc}: نرسم عموداً من المركز ${L.center} على خط الخرج لتحديد نقطة أقصى قدرة خارجة ${L.maxOutPt}.`,
        help: `نقطة أقصى خرج ${L.maxOutPt} تقع دائماً إلى اليسار قليلاً من نقطة أقصى عزم ${L.maxTrqPt} لأن خط الخرج أكثر انحداراً (أكبر ميلاً) من خط العزم!`,
        highlightId: 'perp-cl',
      });

      steps.push({
        id: 'max-out-drop',
        title: `إسقاط العمود الرأسي لأقصى خرج (${L.maxOutPt}${L.maxOutFoot})`,
        tool: 'setsquare',
        action: 'line',
        from: pt(mo.L),
        to: pt(mo.L_onLine),
        style: 'measure-out',
        dotEnd: true,
        labels: [{ text: L.maxOutFoot, at: pt(mo.L_onLine), dx: 0.16, dy: -0.3 }],
        metrics: `${L.maxOutPt}${L.maxOutFoot} = ${fmt(mo.cm, 2)} cm  →  P_out,max = ${fmt(mo.kW, 2)} kW (${fmt(mo.hp, 1)} h.p.)`,
        narration: `نسقط عموداً رأسياً من ${L.maxOutPt} حتى يلاقي خط الخرج في ${L.maxOutFoot}. هذا الطول (${fmt(mo.cm, 2)} cm) مضروباً في مقياس القدرة يعطي أقصى قدرة خارجة للمحرك.`,
        help: `أقصى قدرة خارجة تُقاس إلى خط الخرج ${L.nl}${L.sc} (وليس إلى خط العزم أو المحور الأفقي)، لأن الخرج = الدخل − كل المفقودات.`,
        highlightId: 'max-out-drop',
      });
    }

    // Optional: Maximum Power Factor Tangent (Ex 35.9)
    if (spec.features.maxPF && sol.maxPf) {
      const mp = sol.maxPf;
      steps.push({
        id: 'max-pf-tangent',
        title: `رسم المماس من الأصل ${L.origin} لتحديد أقصى معامل قدرة (${L.origin}${L.maxPfPt})`,
        tool: 'ruler',
        action: 'line',
        from: pt(sol.O),
        to: pt(mp.pt),
        style: 'vector-pf',
        dotEnd: true,
        arrowEnd: true,
        labels: [{ text: L.maxPfPt, at: pt(mp.pt), dx: -0.42, dy: 0.22 }],
        metrics: `∠${L.maxPfPt}${L.origin}${L.voltAxis} = ${fmt(mp.phiDeg, 1)}°  →  cos φ_max = ${fmt(mp.pf, 3)}`,
        narration: `نرسم من نقطة الأصل ${L.origin} مماساً يمس نصف الدائرة عند ${L.maxPfPt} (بحيث تكون الزاوية مع محور الجهد أصغر ما يمكن!).`,
        help: `كلما صغرت الزاوية φ بين متجه التيار ومحور الجهد الرأسي، كلما كبر معامل القدرة cos φ. وأصغر زاوية ممكنة لأي نقطة على الدائرة هي بالضبط زاوية المماس من الأصل ${L.origin}!`,
        highlightId: 'max-pf-tangent',
      });
    }

    // Optional: External Rotor Resistance Construction (Ex 35.8 & Tut 35.1 Q6)
    if (spec.features.extRotor && sol.extData) {
      const ed = sol.extData;
      if (ed.k > 1) {
        steps.push({
          id: 'ext-shift-up',
          title: `مدّ ${L.flTrq}${L.fl} إلى ${L.extShiftTop} بحيث ${L.fl}${L.extShiftTop} = ${L.fl}${L.flTrq} (200% عزم)`,
          tool: 'setsquare',
          action: 'line',
          from: pt(sol.flData.P),
          to: pt(ed.shiftTopOnFL),
          style: 'extension',
          dotEnd: true,
          labels: [{ text: L.extShiftTop, at: pt(ed.shiftTopOnFL), dx: -0.42, dy: 0.1 }],
          metrics: `${L.fl}${L.extShiftTop} = ${fmt(sol.flData.pkLen, 2)} cm  |  ${L.extShiftTop}${L.flTrq} = ${fmt(ed.shiftH, 2)} cm (2 × T_FL)`,
          narration: `نريد عزم بدء يساوي 200% (ضعف) عزم الحمل الكامل ${L.fl}${L.flTrq}، لذا نمدّ القطعة ${L.flTrq}${L.fl} للأعلى بنفس الطول إلى ${L.extShiftTop} ليصبح الطول الكلي ${L.extShiftTop}${L.flTrq} ضعف عزم الحمل الكامل.`,
          help: `إضافة مقاومة خارجية في دائرة الدوار (لمحرك حلقات الانزلاق Slip-Ring) تحرّك نقطة التشغيل عند البدء (s = 1) على نفس الدائرة لتعطينا عزم بدء أعلى وتيار بدء أقل!`,
          highlightId: 'ext-shift-up',
        });
      }

      const startPt = ed.k > 1 ? ed.shiftTopOnFL : sol.flData.P;
      const startLabel = ed.k > 1 ? L.extShiftTop : L.fl;
      steps.push({
        id: 'ext-parallel',
        title: `رسم خط موازٍ لخط العزم (${startLabel}${L.extPt}) وتعيين ${L.extPt}`,
        tool: 'ruler',
        action: 'line',
        from: pt(startPt),
        to: pt(ed.Mext),
        style: 'parallel-trq',
        dotEnd: true,
        labels: [{ text: L.extPt, at: pt(ed.Mext), dx: 0.08, dy: 0.34 }],
        metrics: `∥ ${L.nl}${L.trqPt}  |  ${L.extPt} @ ${fmt(ed.k * 100, 0)}% T_FL`,
        narration: `نرسم من ${startLabel} مستقيماً موازياً لخط العزم ${L.nl}${L.trqPt} حتى يقطع الجانب الأيمن (منطقة الانزلاق العالي/البدء) من نصف الدائرة عند النقطة ${L.extPt}.`,
        help: `لماذا نختار التقاطع الأيمن وليس الأيسر؟ لأننا عند البدء (s = 1) نريد زيادة المقاومة الكلية للدوار (زيادة الفقد النحاسي في المقاومة الخارجية)، والنقطة اليمنى ${L.extPt} هي التي تقع عند قيمة عزم ${fmt(ed.k * 100, 0)}% T_FL مع فقد نحاسي خارجي ${L.extOut}${L.extPt}!`,
        highlightId: 'ext-parallel',
      });

      steps.push({
        id: 'ext-drop',
        title: `إسقاط العمود الرأسي (${L.extPt}${L.extFoot}) لقراءة مفقودات المقاومة الخارجية`,
        tool: 'setsquare',
        action: 'line',
        from: pt(ed.Mext),
        to: pt(ed.Fext),
        style: 'power-drop',
        rightAngle: { vertex: pt(ed.Fext), p1: pt(sol.O), p2: pt(ed.Mext), size: 0.34 },
        dotPoints: [pt(ed.Rext), pt(ed.Next)],
        labels: [
          { text: L.extOut, at: pt(ed.Rext), dx: -0.48, dy: 0.18 },
          { text: L.extTrq, at: pt(ed.Next), dx: -0.48, dy: -0.22 },
          { text: L.extFoot, at: pt(ed.Fext), dx: -0.05, dy: -0.48 },
        ],
        metrics: `${L.extPt} ${L.extOut} = ${fmt(ed.rmCm, 2)} cm  →  P_ext = ${fmt(ed.P_ext_total, 0)} W (${fmt(ed.P_ext_ph, 0)} W/ph)`,
        narration: `نسقط العمود ${L.extPt} ${L.extFoot}. عند السكون (الخرج = 0)، القطعة ${L.extOut} ${L.extTrq} تمثّل نحاس الدوار الداخلي، والقطعة ${L.extPt} ${L.extOut} تمثّل القدرة المبدّدة في المقاومة الخارجية المضافة!`,
        help: `المسافة الكلية ${L.extPt} ${L.extTrq} هي دخل الدوار (عزم البدء)، وكلها تضيع كحرارة في المقاومات عند لحظة البدء (s = 1). جزء منها (${L.extOut} ${L.extTrq}) في مقاومة الدوار الأصلية r₂، والباقي (${L.extPt} ${L.extOut}) في المقاومة الخارجية المضافة r₂′!`,
        highlightId: 'ext-drop',
      });

      steps.push({
        id: 'ext-vectors',
        title: `رسم وتري التيار (${L.nl}${L.extPt} للـ I₂′ و ${L.origin}${L.extPt} للـ I_st)`,
        tool: 'ruler',
        action: 'line',
        from: pt(sol.P0),
        to: pt(ed.Mext),
        style: 'vector-rotor',
        extraSegment: { from: pt(sol.O), to: pt(ed.Mext), style: 'vector-ext-stator', arrowEnd: true },
        arrowEnd: true,
        labels: [],
        metrics: `I₂′ = ${L.nl}${L.extPt}×${sol.scaleI} = ${fmt(ed.I2p, 2)} A  |  I_st = ${L.origin}${L.extPt}×${sol.scaleI} = ${fmt(ed.Ist_ext, 2)} A  |  cos φ = ${fmt(ed.pf_ext, 3)}`,
        narration: `نصل ${L.nl}${L.extPt} لإيجاد تيار الدوار المنسوب للثابت I₂′ (اللازم لحساب r₂′ = P_ext,ph / I₂′²)، ونصل ${L.origin}${L.extPt} لإيجاد تيار البدء الكلي ومعامل قدرته!`,
        help: `قانون المقاومة المضافة: نحسب أولاً القدرة للطور الواحد (P_ext / 3)، ثم نقسمها على مربع تيار الدوار المنسوب (I₂′)² لنحصل على r₂′، ثم نقسم على مربع نسبة التحويل K² لنحصل على المقاومة الحقيقية لكل طور في الدوار r₂ = r₂′ / K²!`,
        highlightId: 'ext-vectors',
      });
    }

    return steps;
  }

  /**
   * Builds a map of highlightable geometric segments (id -> geometry + color + label)
   * so hovering a formula badge in Section D glows that exact segment on the graph!
   */
  function buildSegmentMap(spec, sol) {
    const L = spec.labels;
    const map = {};
    const add = (key, a, b, label, color = '#f59e0b') => {
      if (a && b) map[key] = { from: a, to: b, label, color };
    };
    add('OOp', sol.O, sol.P0, `${L.origin}${L.nl}`);
    add('OP', sol.flData ? sol.flData.P && sol.O : null, sol.flData ? sol.flData.P : null, `${L.origin}${L.fl}`, '#06b6d4');
    add('PL', sol.flData ? sol.flData.P : null, sol.flData ? sol.flData.flFoot : null, `${L.fl}${L.flFoot}`, '#10b981');
    add('PE', sol.flData ? sol.flData.P : null, sol.flData ? sol.flData.flOut : null, `${L.fl}${L.flOut}`, '#10b981');
    add('EK', sol.flData ? sol.flData.flOut : null, sol.flData ? sol.flData.flTrq : null, `${L.flOut}${L.flTrq}`, '#ef4444');
    add('PK', sol.flData ? sol.flData.P : null, sol.flData ? sol.flData.flTrq : null, `${L.fl}${L.flTrq}`, '#f97316');
    add('AF', sol.Ps, sol.scFoot, `${L.sc}${L.scFoot}`, '#3b82f6');
    add('AB', sol.Ps, sol.scHoriz, `${L.sc}${L.scHoriz}`, '#8b5cf6');
    add('AH', sol.Ps, sol.Pt, `${L.sc}${L.trqPt}`, '#f97316');
    add('HB', sol.Pt, sol.scHoriz, `${L.trqPt}${L.scHoriz}`, '#8b5cf6');
    add('AS', sol.Ps, sol.extTop, `${L.sc}${L.extTop}`, '#10b981');
    add('P0Ps', sol.P0, sol.Ps, `${L.nl}${L.sc}`, '#10b981');
    add('P0Pt', sol.P0, sol.Pt, `${L.nl}${L.trqPt}`, '#f97316');
    add('MT', sol.maxTorque.M, sol.maxTorque.M_trq, `${L.maxTrqPt}${L.maxTrqFoot}`, '#f59e0b');
    add('QT', sol.maxTorque.M_out, sol.maxTorque.M_trq, `${L.maxTrqOut}${L.maxTrqFoot}`, '#ef4444');
    add('GU', sol.maxOutput.L, sol.maxOutput.L_onLine, `${L.maxOutPt}${L.maxOutFoot}`, '#10b981');
    add('OW', sol.O, sol.maxPf ? sol.maxPf.pt : null, `${L.origin}${L.maxPfPt}`, '#a855f7');
    if (sol.extData) {
      add('RR1', sol.extData.Mext, sol.extData.Rext, `${L.extPt} ${L.extOut}`, '#ef4444');
      add('OR', sol.O, sol.extData.Mext, `${L.origin}${L.extPt}`, '#06b6d4');
      add('OpR', sol.P0, sol.extData.Mext, `${L.nl}${L.extPt}`, '#ec4899');
      add('RR0', sol.extData.Mext, sol.extData.Fext, `${L.extPt} ${L.extFoot}`, '#f59e0b');
      add('RR2', sol.extData.Mext, sol.extData.Next, `${L.extPt} ${L.extTrq}`, '#f97316');
    }
    return map;
  }

  const MathEngine = {
    SQRT3,
    RAD2DEG,
    DEG2RAD,
    round,
    dist,
    toDMS,
    solveProblem,
    buildDrawingSteps,
    buildSegmentMap,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MathEngine;
  }
  if (root) {
    root.MathEngine = MathEngine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
