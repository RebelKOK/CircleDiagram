/* ==========================================================================
   problemsData.js — Complete Dataset for All 17 Induction Motor Circle
   Diagram Problems (B.L. Theraja, Chapter 35)
   Group 1: Worked Examples 35.3 – 35.9 (7 tabs, exact textbook lettering)
   Group 2: Tutorial Problems 35.1 (Q1–Q9) & 35.3 (Q7) (10 tabs)
   ========================================================================== */
(function (root) {
  'use strict';

  /* ==========================================================================
     SINGLE UNIFIED LETTERING SYSTEM (based directly on Example 35.3)
     Identical across ALL 17 problems — zero letter collisions!
     ========================================================================== */
  const UNIFIED_LABELS = {
    origin: 'O',
    baseEnd: 'X',
    voltAxis: 'Y',
    nl: "O'",
    horizEnd: 'D',
    sc: 'A',
    bisMid: 'N',
    center: 'C',
    scFoot: 'F',
    scHoriz: 'B',
    trqPt: 'H',
    extTop: 'S',
    fl: 'P',
    flFoot: 'L',
    flOut: 'E',
    flTrq: 'K',
    flHoriz: 'J',
    // Extra letters ONLY when required by a problem:
    maxTrqPt: 'M',
    maxTrqFoot: 'T',
    maxTrqOut: 'Q',
    maxOutPt: 'G',
    maxOutFoot: 'U',
    maxPfPt: 'W',
    extShiftTop: 'Z',
    extPt: 'R',
    extFoot: 'R₀',
    extOut: 'R₁',
    extTrq: 'R₂',
  };

  const PROBLEMS = [
    /* ===================== GROUP 1: WORKED EXAMPLES ===================== */
    {
      id: 'ex-35-3',
      group: 'example',
      shortLabel: 'Ex 35.3',
      navSub: 'ملخص الشيت + المصدر',
      title: 'Example 35.3 — Circle Diagram (Fig. 35.11)',
      source: 'B.L. Theraja, Ch. 35, p. 1320 (Gujarat Univ. 1985)',
      badges: [{ text: 'ملخص الشيت + المصدر', type: 'highlight' }, { text: 'Fig. 35.11', type: 'info' }],
      construction: 'standard',
      scaleI: 5,
      bookRef: 'I_FL = 30 A  |  p.f. = 0.865–0.886  |  s = 6.7%',
      statement:
        'A 3-ph, 400-V induction motor gave the following test readings: No-load: 400 V, 1250 W, 9 A; Short-circuit: 150 V, 4 kW, 38 A. Draw the circle diagram. If the normal rating is 14.9 kW, find from the circle diagram, the full-load value of current, p.f. and slip.',
      givens: {
        motorRating: ['3-Phase Induction Motor', 'V_L = 400 V', 'P_out = 14.9 kW = 14,900 W'],
        noLoad: ['V₀ = 400 V', 'W₀ = 1,250 W', 'I₀ = 9 A'],
        shortCircuit: ['V_s = 150 V', 'W_s = 4 kW = 4,000 W', 'I_s = 38 A'],
        special: ['Cu loss ratio: Stator : Rotor = 1 : 1 (equal assumed)', 'Current scale S_I = 5 A/cm (1 cm = 5 A)'],
      },
      requireds: [
        'Full-load line current I_FL (من المتجه OP)',
        'Full-load power factor cos φ (من PL / OP)',
        'Full-load slip s (من EK / PK)',
      ],
      electrical: {
        VL: 400, Pout: 14900, I0: 9, W0: 1250,
        Vs: 150, Is: 38, Ws: 4000,
        cuSpec: { type: 'equal' },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: false, maxOutput: false, maxPF: false, extRotor: false },
      ask: ['flCurrent', 'flPF', 'flSlip'],
      notes: {
        general: 'في الكتاب قرأ المؤلف AF = 8.1 cm فأخذ مقياس قدرة 3,510 W/cm؛ هنا نستخدم القيمة التحليلية الدقيقة S_P = √3 × 400 × 5 = 3,464.1 W/cm (حيث AF = 8.21 cm بالضبط) فتكون النتيجة أكثر دقة هندسياً!',
      },
    },

    {
      id: 'ex-35-4',
      group: 'example',
      shortLabel: 'Ex 35.4',
      navSub: 'ملخص الشيت + المصدر',
      title: 'Example 35.4 — Circle Diagram & Max Torque Ratio (Fig. 35.12)',
      source: 'B.L. Theraja, Ch. 35, p. 1321 (Bombay Univ. 1987)',
      badges: [{ text: 'ملخص الشيت + المصدر', type: 'highlight' }, { text: 'Fig. 35.12', type: 'info' }],
      construction: 'standard',
      scaleI: 2,
      bookRef: 'I_FL = 15.2 A  |  p.f. = 0.86  |  T_max/T_FL = 1.8 (180%)',
      statement:
        'Draw the circle diagram for a 3.73 kW, 200-V, 50-Hz, 4-pole, 3-φ star-connected induction motor from the following test data: No-load: Line voltage 200 V, line current 5 A; total input 350 W; Blocked rotor: Line voltage 100 V, line current 26 A; total input 1700 W. Estimate from the diagram for full-load condition, the line current, power factor and also the maximum torque in terms of the full-load torque. The rotor Cu loss at standstill is half the total Cu loss.',
      givens: {
        motorRating: ['3-Phase Star (Y), 4-pole, 50 Hz', 'V_L = 200 V', 'P_out = 3.73 kW = 3,730 W'],
        noLoad: ['V₀ = 200 V', 'I₀ = 5 A', 'W₀ = 350 W'],
        shortCircuit: ['V_s = 100 V', 'I_s = 26 A', 'W_s = 1,700 W'],
        special: ['Rotor Cu = ½ Total Cu ⇒ Stator : Rotor = 1 : 1', 'Current scale S_I = 2 A/cm (1 cm = 2 A)'],
      },
      requireds: [
        'Full-load line current I_FL (OP)',
        'Full-load power factor cos φ (PL / OP)',
        'Maximum torque / Full-load torque (MT / PK وكنسبة مئوية)',
      ],
      electrical: {
        VL: 200, Pout: 3730, f: 50, poles: 4, connection: 'Y',
        I0: 5, W0: 350, Vs: 100, Is: 26, Ws: 1700,
        cuSpec: { type: 'equal' },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: true, maxTrqShowOut: false, maxOutput: false, maxPF: false, extRotor: false },
      ask: ['flCurrent', 'flPF', 'maxTrqRatio'],
      notes: {
        general: 'تم توحيد تسميات النقاط وفق نظام المثال 35.3 القياسي (O′ لاحمل، A قصر، C مركز، O′A خط الخرج، O′H خط العزم، MT أقصى عزم) لتسهيل المراجعة للامتحان. كما أن مقياس القدرة الدقيق هو S_P = √3 × 200 × 2 = 692.8 W/cm (قريب جداً من 700 W/cm في الكتاب).',
      },
    },

    {
      id: 'ex-35-5',
      group: 'example',
      shortLabel: 'Ex 35.5',
      navSub: 'Fig. 35.13',
      title: 'Example 35.5 — Efficiency, Slip & Max Torque (Fig. 35.13)',
      source: 'B.L. Theraja, Ch. 35, p. 1322 (Gujarat Univ. 1985)',
      badges: [{ text: 'مثال محلول', type: 'example' }, { text: 'Fig. 35.13', type: 'info' }],
      construction: 'standard',
      scaleI: 5,
      bookRef: '(a) 32.5 A, 0.84, 5.6%, 80%  |  (b) 27,030 synch. W',
      statement:
        'Draw the circle diagram from no-load and short-circuit test of a 3-phase, 14.92 kW, 400-V, 6-pole induction motor from the following test results (line values): No-load: 400 V, 11 A, p.f. = 0.2; Short-circuit: 100 V, 25 A, p.f. = 0.4. Rotor Cu loss at standstill is half the total Cu loss. From the diagram, find (a) line current, slip, efficiency and p.f. at full-load (b) the maximum torque.',
      givens: {
        motorRating: ['3-Phase, 6-pole', 'V_L = 400 V', 'P_out = 14.92 kW = 14,920 W'],
        noLoad: ['V₀ = 400 V', 'I₀ = 11 A', 'cos φ₀ = 0.2'],
        shortCircuit: ['V_s = 100 V', 'I_s = 25 A', 'cos φ_s = 0.4'],
        special: ['Rotor Cu = ½ Total Cu ⇒ 1 : 1', 'Current scale S_I = 5 A/cm (1 cm = 5 A)'],
      },
      requireds: [
        '(a) Full-load line current (OP)',
        '(a) Full-load power factor (PL / OP)',
        '(a) Full-load slip (EK / PK)',
        '(a) Full-load efficiency η (PE / PL)',
        '(b) Maximum torque T_max in synch. W (MT × S_P)',
      ],
      electrical: {
        VL: 400, Pout: 14920, poles: 6,
        I0: 11, pf0: 0.2, Vs: 100, Is: 25, pfs: 0.4,
        cuSpec: { type: 'equal' },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: true, maxTrqShowOut: false, maxOutput: false, maxPF: false, extRotor: false },
      ask: ['flCurrent', 'flPF', 'flSlip', 'flEff', 'maxTrqW'],
      notes: {
        general: 'عندما لا يُعطى التردد f لا يمكننا تحويل العزم إلى N·m، لذا نُعبّر عنه بالـ Synchronous Watts مباشرةً (T_max = دخل الدوار الأقصى بالواط).',
      },
    },

    {
      id: 'ex-35-6',
      group: 'example',
      shortLabel: 'Ex 35.6',
      navSub: 'Fig. 35.14 · Δ',
      title: 'Example 35.6 — Delta-Connected Motor (Fig. 35.14)',
      source: 'B.L. Theraja, Ch. 35, p. 1323 (Jadavpur Univ. 1990)',
      badges: [{ text: 'مثال محلول', type: 'example' }, { text: 'تنبيه امتحاني √3', type: 'warn' }],
      construction: 'standard',
      scaleI: 10,
      bookRef: '(a) 60 A (book typo 104 A), 0.819  |  (b) 51,980 synch. W',
      statement:
        'A 415-V, 29.84 kW, 50-Hz, delta-connected motor gave the following test data: No-load test: 415 V, 21 A, 1250 W; Locked rotor test: 100 V, 45 A, 2730 W. Construct the circle diagram and determine (a) the line current and power factor for rated output (b) the maximum torque. Assume stator and rotor Cu losses equal at standstill.',
      givens: {
        motorRating: ['3-Phase Delta (Δ), 50 Hz', 'V_L = 415 V', 'P_out = 29.84 kW = 29,840 W'],
        noLoad: ['V₀ = 415 V', 'I₀ = 21 A', 'W₀ = 1,250 W'],
        shortCircuit: ['V_s = 100 V', 'I_s = 45 A', 'W_s = 2,730 W'],
        special: ['Cu loss ratio: 1 : 1 (equal)', 'Current scale S_I = 10 A/cm (1 cm = 10 A)'],
      },
      requireds: [
        '(a) Rated line current (OP — انتبه لملاحظة الكتاب!)',
        '(a) Rated power factor (PL / OP = cos ∠POY)',
        '(b) Maximum torque T_max in synch. W (MT × S_P)',
      ],
      electrical: {
        VL: 415, Pout: 29840, f: 50, connection: 'Δ',
        I0: 21, W0: 1250, Vs: 100, Is: 45, Ws: 2730,
        cuSpec: { type: 'equal' },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: true, maxTrqShowOut: false, maxOutput: false, maxPF: false, extRotor: false },
      ask: ['flCurrentDeltaQuirk', 'flPF', 'maxTrqW'],
      notes: {
        deltaQuirk: 'تنبيه هام جداً للامتحان! بما أن قانون معامل القدرة استعمل √3·V_L·I_L = 1250 ÷ (√3 × 415 × 21)، فإن القيم المرسومة على الدائرة هي تيارات خط (Line Currents) أصلاً! أي أن I_FL ≈ 60 A هو تيار الخط الصحيح بالفعل. الكتاب وقع في سهو مطبعي/حسابي فضرب 60 × √3 = 104 A في السطر الأخير ظناً منه أنها تيار طور! نعرض لك القيمة العلمية الدقيقة مع الإشارة لنتيجة الكتاب.',
      },
    },

    {
      id: 'ex-35-7',
      group: 'example',
      shortLabel: 'Ex 35.7',
      navSub: 'Fig. 35.15 · K=2.62',
      title: 'Example 35.7 — Slip-Ring with Resistance Ratio (Fig. 35.15)',
      source: 'B.L. Theraja, Ch. 35, p. 1325',
      badges: [{ text: 'مثال محلول', type: 'example' }, { text: 'فصل مفقودات النحاس', type: 'info' }],
      construction: 'standard',
      scaleI: 2,
      bookRef: '11.5 A  |  4.7%  |  0.8  |  2.37  |  10.8 kW',
      statement:
        'Draw the circle diagram for a 5.6 kW, 400-V, 3-ph, 4-pole, 50-Hz, slip-ring induction motor from the following data: No-load readings: 400 V, 6 A, cos φ₀ = 0.087; Short-circuit test: 100 V, 12 A, 720 W. The ratio of primary to secondary turns = 2.62, stator resistance per phase is 0.67 Ω and of the rotor is 0.185 Ω. Calculate (i) full-load current, (ii) full-load slip, (iii) full-load power factor, (iv) maximum torque / full-load torque, (v) maximum power.',
      givens: {
        motorRating: ['3-Phase Slip-Ring, 4-pole, 50 Hz', 'V_L = 400 V', 'P_out = 5.6 kW = 5,600 W'],
        noLoad: ['V₀ = 400 V', 'I₀ = 6 A', 'cos φ₀ = 0.087'],
        shortCircuit: ['V_s = 100 V', 'I_s = 12 A', 'W_s = 720 W'],
        special: ['Turns ratio K = N₁/N₂ = 2.62', 'R₁ = 0.67 Ω/phase,  R₂ = 0.185 Ω/phase', 'Current scale S_I = 2 A/cm (1 cm = 2 A)'],
      },
      requireds: [
        '(i) Full-load line current (OP)',
        '(ii) Full-load slip (EK / PK)',
        '(iii) Full-load power factor (PL / OP)',
        '(iv) Ratio T_max / T_FL (MT / PK)',
        '(v) Maximum output power (GU × S_P)',
      ],
      electrical: {
        VL: 400, Pout: 5600, f: 50, poles: 4,
        I0: 6, pf0: 0.087, Vs: 100, Is: 12, Ws: 720,
        K: 2.62,
        cuSpec: { type: 'resistance', K: 2.62, R1: 0.67, R2: 0.185 },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: true, maxTrqShowOut: false, maxOutput: true, maxPF: false, extRotor: false },
      ask: ['flCurrent', 'flSlip', 'flPF', 'maxTrqRatio', 'maxOutkW'],
      notes: {
        general: 'لأن المحرك ذو حلقات انزلاق ونعلم مقاومتي الثابت والدوار ونسبة التحويل K = 2.62، ننسب مقاومة الدوار إلى الثابت: R₂′ = K²·R₂ = 2.62² × 0.185 = 1.270 Ω، فيكون AH/AB = 1.9 / 2.9 = 0.655. (الكتاب ذكر ملاحظة عن إضافة 10% للـ skin effect عملياً لكنه لم يُدخلها في الحساب الرقمي).',
      },
    },

    {
      id: 'ex-35-8',
      group: 'example',
      shortLabel: 'Ex 35.8',
      navSub: 'Fig. 35.16 · r₂ ext',
      title: 'Example 35.8 — External Rotor Resistance (Fig. 35.16)',
      source: 'B.L. Theraja, Ch. 35, p. 1326',
      badges: [{ text: 'مقاومة دوار خارجية', type: 'special' }, { text: 'Fig. 35.16', type: 'info' }],
      construction: 'standard',
      scaleI: 4,
      extTorqueFactor: 2.0,
      bookRef: '(a) 0.81, 10.21 kW, 83%, 3%  |  (b) 60.25 N·m  |  (c) 0.076 Ω, 78.4 A, 0.498',
      statement:
        'A 440-V, 3-ph, 4-pole, 50-Hz slip-ring motor gave the following test results: No-load reading: 440 V, 9 A, p.f. = 0.2; Blocked rotor test: 110 V, 22 A, p.f. = 0.3. The ratio of stator to rotor turns per phase is 3.5/1. The stator and rotor Cu losses are divided equally in the blocked rotor test. The full-load current is 20 A. Draw the circle diagram and obtain: (a) power factor, output power, efficiency and slip at full-load (b) standstill torque or starting torque (c) resistance to be inserted in the rotor circuit for giving a starting torque 200% of the full-load torque. Also, find the current and power factor under these conditions.',
      givens: {
        motorRating: ['3-Phase Slip-Ring, 4-pole, 50 Hz (N_s = 1500 rpm)', 'V_L = 440 V', 'I_FL = 20 A (given directly!)'],
        noLoad: ['V₀ = 440 V', 'I₀ = 9 A', 'cos φ₀ = 0.2'],
        shortCircuit: ['V_s = 110 V', 'I_s = 22 A', 'cos φ_s = 0.3'],
        special: ['Turns ratio K = 3.5 : 1', 'Cu loss ratio: 1 : 1 (equal)', 'Required starting torque = 200% of T_FL', 'Current scale S_I = 4 A/cm (1 cm = 4 A)'],
      },
      requireds: [
        '(a) Full-load p.f. (PL / OP), output (PE), torque (PK), efficiency (PE / PL) & slip (EK / PK)',
        '(b) Standstill / starting torque T_st (AH in N·m)',
        '(c) External rotor resistance per phase r₂ for 200% T_FL (PZ = PK, ZR ∥ O′H, R R₁)',
        '(c) Starting stator current (OR) and power factor (R R₀ / OR)',
      ],
      electrical: {
        VL: 440, f: 50, poles: 4, IFL: 20, K: 3.5,
        I0: 9, pf0: 0.2, Vs: 110, Is: 22, pfs: 0.3,
        cuSpec: { type: 'equal' },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: false, maxOutput: false, maxPF: false, extRotor: true },
      ask: ['flPF', 'flOutkW', 'flTorqueNm', 'flEff', 'flSlip', 'stTrqNm', 'extRotorR'],
      notes: {
        general: 'وفق نظام التسميات الموحد: نقطة الحمل الكامل P (تُعيَّن بقوس من O نصف قطره 5 cm)، ثم نمدّ KP إلى Z بحيث PZ = PK (فيكون KZ ضعف عزم الحمل الكامل)، ونرسم ZR ∥ O′H لتحديد R. القطعة R R₁ تمثّل نحاس المقاومة الخارجية، والوتر O′R هو تيار الدوار I₂′، والمتجه OR هو تيار البدء الكلي. (في الكتاب يوجد فرق قياس يدوي بسيط في الجزء c: كتب OM = 19.6 cm ثم قسم 9.75/18.7 = 0.498؛ حلنا التحليلي دقيق 100%).',
      },
    },

    {
      id: 'ex-35-9',
      group: 'example',
      shortLabel: 'Ex 35.9',
      navSub: 'Fig. 35.17 · Max p.f.',
      title: 'Example 35.9 — Max Torque, Max p.f. & Max Output (Fig. 35.17)',
      source: 'B.L. Theraja, Ch. 35, p. 1327 (Madras Univ. 1989)',
      badges: [{ text: 'مثال محلول', type: 'example' }, { text: 'أقصى معامل قدرة', type: 'info' }],
      construction: 'standard',
      scaleI: 5,
      bookRef: 'T_st = 5,570  |  T_max = 12,440  |  p.f._max = 0.879  |  s = 0.195  |  P_max = 10,270 W',
      statement:
        'Draw the circle diagram of a 7.46 kW, 200-V, 50-Hz, 3-phase slip-ring induction motor with a star-connected stator and rotor, a winding ratio of unity, a stator resistance of 0.38 ohm/phase and a rotor resistance of 0.24 ohm/phase. Test readings: No-load: 200 V, 7.7 A, cos φ₀ = 0.195; Short-circuit: 100 V, 47.6 A, cos φ_s = 0.454. Find (a) starting torque and (b) maximum torque, both in synchronous watts, (c) the maximum power factor, (d) the slip for maximum torque, (e) the maximum output.',
      givens: {
        motorRating: ['3-Phase Slip-Ring, Star (Y), 50 Hz', 'V_L = 200 V', 'Rated output = 7.46 kW (مرجعية — غير مطلوبة لنقطة P)'],
        noLoad: ['V₀ = 200 V', 'I₀ = 7.7 A', 'cos φ₀ = 0.195'],
        shortCircuit: ['V_s = 100 V', 'I_s = 47.6 A', 'cos φ_s = 0.454'],
        special: ['Winding ratio K = 1 : 1', 'R₁ = 0.38 Ω/phase,  R₂ = 0.24 Ω/phase', 'Current scale S_I = 5 A/cm (1 cm = 5 A)'],
      },
      requireds: [
        '(a) Starting torque T_st in synch. W (AH × S_P)',
        '(b) Maximum torque T_max in synch. W (MT × S_P)',
        '(c) Maximum power factor (مماس OW من الأصل O)',
        '(d) Slip at maximum torque (QT / MT)',
        '(e) Maximum output power (GU × S_P)',
      ],
      electrical: {
        VL: 200, f: 50, connection: 'Y', K: 1,
        I0: 7.7, pf0: 0.195, Vs: 100, Is: 47.6, pfs: 0.454,
        cuSpec: { type: 'resistance', K: 1, R1: 0.38, R2: 0.24 },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: true, maxTrqShowOut: true, maxOutput: true, maxPF: true, extRotor: false },
      ask: ['stTrqW', 'maxTrqW', 'maxPF', 'slipAtMaxTrq', 'maxOutW'],
      notes: {
        general: 'وفق نظام التسميات الموحد: نقطة أقصى معامل قدرة هي W (حيث المماس OW ⊥ CW و cos φ_max = cos ∠WOY)، وأقصى عزم MT (مع Q على O′A لحساب الانزلاق QT/MT)، وأقصى خرج GU. نسبة R₂/(R₁+R₂) = 0.24/0.62 = 0.3871 لأن K = 1.',
      },
    },

    /* =================== GROUP 2: TUTORIAL PROBLEMS (10) =================== */
    {
      id: 'tut-35-1-q1',
      group: 'tutorial',
      shortLabel: 'Tut 35.1 Q1',
      navSub: 'I.E.E. London',
      title: 'Tutorial 35.1 — Q1 (Max h.p. & FL p.f.)',
      source: 'B.L. Theraja, Tutorial Problems 35.1, Q1 (p. 1328 — I.E.E. London)',
      badges: [{ text: 'تمرين غير محلول', type: 'tutorial' }, { text: '3000 V High-V', type: 'info' }],
      construction: 'standard',
      scaleI: 10,
      bookRef: '[0.85 p.f.  |  621 h.p. (463.27 kW)]',
      statement:
        'A 300 h.p. (223.8 kW), 3000-V, 3-φ, induction motor has a magnetising current of 20 A at 0.10 p.f. and a short-circuit (or locked) current of 240 A at 0.25 p.f. Draw the circle diagram, determine the p.f. at full-load and the maximum horse-power.',
      givens: {
        motorRating: ['3-Phase Induction Motor', 'V_L = 3,000 V', 'P_out = 300 h.p. = 223.8 kW'],
        noLoad: ['I₀ = 20 A', 'cos φ₀ = 0.10'],
        shortCircuit: ['I_SN = 240 A (already at normal 3,000 V!)', 'cos φ_s = 0.25'],
        special: ['Cu loss ratio: 1 : 1 (assumed for Torque Line reference)', 'Current scale S_I = 10 A/cm (1 cm = 10 A)'],
      },
      requireds: [
        'Full-load power factor cos φ (PL / OP)',
        'Maximum output power in kW and h.p. (GU × S_P, ثم القسمة على 0.746)',
      ],
      electrical: {
        VL: 3000, Pout: 223800,
        I0: 20, pf0: 0.10, Vs: 3000, Is: 240, pfs: 0.25,
        cuSpec: { type: 'equal' },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: false, maxOutput: true, maxPF: false, extRotor: false },
      ask: ['flPF', 'maxOutkWHp'],
      notes: {
        general: 'تيار القصر I_SN = 240 A مُعطى جاهزاً عند الجهد الاسمي 3,000 V فلا نحتاج لتحويله! كما نلاحظ أن السؤال لم يطلب العزم، لكننا رسمنا خط العزم بنسبة 1:1 كمرجع تعليمي كامل. (1 h.p. = 746 W = 0.746 kW).',
      },
    },

    {
      id: 'tut-35-1-q2',
      group: 'tutorial',
      shortLabel: 'Tut 35.1 Q2',
      navSub: 'London Univ.',
      title: 'Tutorial 35.1 — Q2 (FL Current, p.f. & Slip)',
      source: 'B.L. Theraja, Tutorial Problems 35.1, Q2 (p. 1328–1329 — London Univ.)',
      badges: [{ text: 'تمرين غير محلول', type: 'tutorial' }],
      construction: 'standard',
      scaleI: 5,
      bookRef: '[30 A,  0.915,  0.035]',
      statement:
        'The following are test results for an 18.65 kW, 3-ph, 440-V slip-ring induction motor: Light load: 440 V, 7.5 A, 1350 W (including 650 W friction loss). S.C. test: 100 V, 32 A, 1800 W. Draw the locus diagram of the stator current and hence obtain the current, p.f. and slip on full-load. On short-circuit, the rotor and stator copper losses are equal.',
      givens: {
        motorRating: ['3-Phase Slip-Ring Motor', 'V_L = 440 V', 'P_out = 18.65 kW = 18,650 W'],
        noLoad: ['V₀ = 440 V', 'I₀ = 7.5 A', 'W₀ = 1,350 W (يشمل 650 W احتكاك — لا نخصمها مرتين!)'],
        shortCircuit: ['V_s = 100 V', 'I_s = 32 A', 'W_s = 1,800 W'],
        special: ['Cu loss ratio: 1 : 1 (equal)', 'Current scale S_I = 5 A/cm (1 cm = 5 A)'],
      },
      requireds: [
        'Full-load line current (OP)',
        'Full-load power factor (PL / OP)',
        'Full-load slip (EK / PK)',
      ],
      electrical: {
        VL: 440, Pout: 18650,
        I0: 7.5, W0: 1350, Vs: 100, Is: 32, Ws: 1800,
        cuSpec: { type: 'equal' },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: false, maxOutput: false, maxPF: false, extRotor: false },
      ask: ['flCurrent', 'flPF', 'flSlip'],
      notes: {
        general: 'انتبه لملاحظة «including 650 W friction loss»: مفقودات الاحتكاك والتهوية هي جزء أصلي من المفقودات الثابتة W₀ = 1,350 W، لذا نستخدم الرقم الكامل 1,350 W كما هو دون طرح 650 W!',
      },
    },

    {
      id: 'tut-35-1-q3',
      group: 'tutorial',
      shortLabel: 'Tut 35.1 Q3',
      navSub: 'London Univ.',
      title: 'Tutorial 35.1 — Q3 (Max Power & Starting Torque)',
      source: 'B.L. Theraja, Tutorial Problems 35.1, Q3 (p. 1329 — London Univ.)',
      badges: [{ text: 'تمرين غير محلول', type: 'tutorial' }],
      construction: 'standard',
      scaleI: 5,
      bookRef: '[(a) 28.1 A at 0.844 p.f.  (b) 27.75 kW  (c) 11.6 synch. kW/phase]',
      statement:
        'Draw the circle diagram for a 20 h.p. (14.92 kW), 440-V, 50-Hz, 3-φ induction motor from the following test figures (line values): No-load: 440 V, 10 A, p.f. 0.2; Short-circuit: 200 V, 50 A, p.f. 0.4. From the diagram, estimate (a) the line current and p.f. at full-load (b) the maximum power developed (c) the starting torque. Assume the rotor and stator I²R losses on short-circuit to be equal.',
      givens: {
        motorRating: ['3-Phase Induction Motor, 50 Hz', 'V_L = 440 V', 'P_out = 20 h.p. = 14.92 kW'],
        noLoad: ['V₀ = 440 V', 'I₀ = 10 A', 'cos φ₀ = 0.2'],
        shortCircuit: ['V_s = 200 V', 'I_s = 50 A', 'cos φ_s = 0.4'],
        special: ['Cu loss ratio: 1 : 1 (equal)', 'Current scale S_I = 5 A/cm (1 cm = 5 A)'],
      },
      requireds: [
        '(a) Full-load line current (OP) & power factor (PL / OP)',
        '(b) Maximum output power developed (GU × S_P)',
        '(c) Starting torque (AH × S_P — كلي لـ 3 أطوار + لكل طور ÷ 3)',
      ],
      electrical: {
        VL: 440, Pout: 14920, f: 50,
        I0: 10, pf0: 0.2, Vs: 200, Is: 50, pfs: 0.4,
        cuSpec: { type: 'equal' },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: false, maxOutput: true, maxPF: false, extRotor: false },
      ask: ['flCurrent', 'flPF', 'maxOutkW', 'stTrqTotalAndPhase'],
      notes: {
        general: 'لاحظ أن عزم البدء الكلي للثلاثة أطوار = 16.00 synch. kW (أي 5.33 synch. kW/phase). أما رقم الكتاب المطبوع «11.6 synchronous kW/phase» فيختلف كثيراً عن التحليل الدقيق (ربما بسبب خطأ رسم يدوي أو خلط بين القيمة الكلية والطورية في الحل المرجعي القديم). نعرض لك القيمتين التحليليتين الدقيقتين مع توضيح ذلك.',
      },
    },

    {
      id: 'tut-35-1-q4',
      group: 'tutorial',
      shortLabel: 'Tut 35.1 Q4',
      navSub: 'I.E.E. London',
      title: 'Tutorial 35.1 — Q4 (Pull-Out Torque & Max Output)',
      source: 'B.L. Theraja, Tutorial Problems 35.1, Q4 (p. 1329 — I.E.E. London)',
      badges: [{ text: 'تمرين غير محلول', type: 'tutorial' }, { text: 'تصحيح مطبعي 70.12', type: 'warn' }],
      construction: 'standard',
      scaleI: 10,
      bookRef: '[49 A at 0.88 p.f. ; 78.5 synch. kW or 2.575× FL ; 70.12 kW (printed 701.2)]',
      statement:
        'A 40 h.p. (29.84 kW), 440-V, 50-Hz, 3-phase induction motor gave the following test results: No-load: 440 V, 16 A, p.f. = 0.15; S.C. test: 100 V, 55 A, p.f. = 0.225. Ratio of rotor to stator losses on short-circuit = 0.9. Find the full-load current and p.f., the pull-out torque and the maximum output power developed.',
      givens: {
        motorRating: ['3-Phase Induction Motor, 50 Hz', 'V_L = 440 V', 'P_out = 40 h.p. = 29.84 kW'],
        noLoad: ['V₀ = 440 V', 'I₀ = 16 A', 'cos φ₀ = 0.15'],
        shortCircuit: ['V_s = 100 V', 'I_s = 55 A', 'cos φ_s = 0.225'],
        special: ['Rotor / Stator Cu loss = 0.9 ⇒ AH/AB = 0.9/1.9 = 0.4737', 'Current scale S_I = 10 A/cm (1 cm = 10 A)'],
      },
      requireds: [
        'Full-load line current (OP) & power factor (PL / OP)',
        'Pull-out (maximum) torque (MT × S_P in synch. kW & MT / PK)',
        'Maximum output power developed (GU × S_P)',
      ],
      electrical: {
        VL: 440, Pout: 29840, f: 50,
        I0: 16, pf0: 0.15, Vs: 100, Is: 55, pfs: 0.225,
        cuSpec: { type: 'rotorToStator', value: 0.9 },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: true, maxOutput: true, maxPF: false, extRotor: false },
      ask: ['flCurrent', 'flPF', 'maxTrqKwAndRatio', 'maxOutkW'],
      notes: {
        general: 'تنبيه مطبعي من الكتاب: طُبعت الإجابة النهائية لأقصى قدرة خارجة «701.2 kW» بينما هي خطأ فاصلة عشرية للصحيح 70.12 kW (لأن محركاً قدرته 29.84 kW يستحيل أن يعطي 701 kW)! ستلاحظ تطابق حسابنا الهندسي الدقيق مع 70.12 kW تقريباً.',
      },
    },

    {
      id: 'tut-35-1-q5',
      group: 'tutorial',
      shortLabel: 'Tut 35.1 Q5',
      navSub: 'I.E.E. London · kg·m',
      title: 'Tutorial 35.1 — Q5 (Cu Ratio 7:6 & Torque in kg·m)',
      source: 'B.L. Theraja, Tutorial Problems 35.1, Q5 (p. 1329 — I.E.E. London)',
      badges: [{ text: 'تمرين غير محلول', type: 'tutorial' }, { text: 'انتبه للنسبة 7:6', type: 'warn' }],
      construction: 'standard',
      scaleI: 10,
      bookRef: '[(a) 70 A at 0.885 p.f.  (b) 89.7 kg·m ; 76.09 kW]',
      statement:
        'A 40 h.p. (29.84 kW), 50-Hz, 6-pole, 420-V, 3-ph slip-ring induction motor furnished the following test figures: No-load: 420 V, 18 A, p.f. = 0.15; S.C. test: 210 V, 140 A, p.f. = 0.25. The ratio of stator to rotor Cu losses on short-circuit was 7 : 6. Draw the circle diagram and find from it (a) the full-load current and power factor (b) the maximum torque and power developed.',
      givens: {
        motorRating: ['3-Phase Slip-Ring, 6-pole, 50 Hz (N_s = 1000 rpm)', 'V_L = 420 V', 'P_out = 40 h.p. = 29.84 kW'],
        noLoad: ['V₀ = 420 V', 'I₀ = 18 A', 'cos φ₀ = 0.15'],
        shortCircuit: ['V_s = 210 V', 'I_s = 140 A', 'cos φ_s = 0.25'],
        special: ['Stator : Rotor Cu = 7 : 6 ⇒ Rotor / Total = 6/13 = 0.4615!', 'Current scale S_I = 10 A/cm (1 cm = 10 A)'],
      },
      requireds: [
        '(a) Full-load line current (OP) & power factor (PL / OP)',
        '(b) Maximum torque in synch. W, N·m, and kg·m (÷ 9.81)',
        '(b) Maximum output power developed (GU × S_P)',
      ],
      electrical: {
        VL: 420, Pout: 29840, f: 50, poles: 6,
        I0: 18, pf0: 0.15, Vs: 210, Is: 140, pfs: 0.25,
        cuSpec: { type: 'statorToRotor', stator: 7, rotor: 6 },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: true, maxOutput: true, maxPF: false, extRotor: false },
      ask: ['flCurrent', 'flPF', 'maxTrqAllUnits', 'maxOutkW'],
      notes: {
        general: 'فخ امتحاني شائع جداً! السؤال أعطى نسبة (الثابت : الدوار = 7 : 6)، لذا فإن حصة الدوار (العلوية AH) هي 6/13 وليس 7/13! وحصة الثابت (السفلية HB) هي 7/13. ولتحويل العزم من N·m إلى kg·m نقسم على تسارع الجاذبية 9.81 m/s². (تنبيه: تيار الحمل الكامل الدقيق فيزيائياً هو ≈ 51.85 A لأن 29840 ÷ (√3×420×0.88×0.90) ≈ 51.8 A، لذا فإن 70 A المطبوعة في مفتاح الكتاب هي خطأ مطبعي، بينما أقصى خرج ≈ 75.86 kW يتطابق مع الكتاب 76.09 kW بدقة عالية!).',
      },
    },

    {
      id: 'tut-35-1-q6',
      group: 'tutorial',
      shortLabel: 'Tut 35.1 Q6',
      navSub: 'London Univ. · r₂ ext',
      title: 'Tutorial 35.1 — Q6 (External Rotor R for 100% FL Torque)',
      source: 'B.L. Theraja, Tutorial Problems 35.1, Q6 (p. 1329 — London Univ.)',
      badges: [{ text: 'مقاومة دوار خارجية', type: 'special' }, { text: '6000 V, 500 h.p.', type: 'info' }],
      construction: 'standard',
      scaleI: 10,
      extTorqueFactor: 1.0,
      bookRef: '[0.138 Ω]',
      statement:
        'A 500 h.p. (373 kW), 8-pole, 3-ph, 6,000-V, 50-Hz induction motor gives on test the following figures: Running light at 6000 V, 14 A/phase, 20,000 W; Short-circuit at 2000 V, 70 A/phase, 30,500 W. The resistance/phase of the star-connected stator winding is 1.1 Ω, ratio of transformation is 4:1. Draw the circle diagram of this motor and calculate how much resistance must be connected in each phase of the rotor to make it yield full-load torque at starting.',
      givens: {
        motorRating: ['3-Phase Star (Y), 8-pole, 50 Hz (N_s = 750 rpm)', 'V_L = 6,000 V', 'P_out = 500 h.p. = 373 kW'],
        noLoad: ['V₀ = 6,000 V', 'I₀ = 14 A/phase (= line)', 'W₀ = 20,000 W'],
        shortCircuit: ['V_s = 2,000 V', 'I_s = 70 A/phase (= line)', 'W_s = 30,500 W'],
        special: ['R₁ = 1.1 Ω/phase (Star), Turns ratio K = 4 : 1', 'Target starting torque = 100% of T_FL', 'Current scale S_I = 10 A/cm (1 cm = 10 A)'],
      },
      requireds: [
        'Cu-loss separation at normal voltage (using 3·I_SN²·R₁)',
        'External rotor resistance per phase r₂ for 100% T_FL at starting',
      ],
      electrical: {
        VL: 6000, Pout: 373000, f: 50, poles: 8, connection: 'Y', K: 4,
        I0: 14, W0: 20000, Vs: 2000, Is: 70, Ws: 30500,
        cuSpec: { type: 'statorTest', R1: 1.1 },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: false, maxOutput: false, maxPF: false, extRotor: true },
      ask: ['extRotorR'],
      notes: {
        general: 'لاحظ الدقة هنا: بما أن لدينا R₁ = 1.1 Ω/phase لملف الثابت الموصول نجمة، فإن مفقودات نحاس الثابت عند الجهد الكامل = 3 × 210² × 1.1 = 145,530 W، ومجموع المفقودات النحاسية = W_SN − W₀ = 274,500 − 20,000 = 254,500 W، فتكون حصة الدوار = 108,970 W (نسبة 0.4282). ثم نرسم من P مباشرة خطاً موازياً لخط العزم لأن المطلوب 100% من T_FL! (الناتج التحليلي الدقيق ≈ 0.157 Ω مقابل 0.138 Ω في الكتاب بسبب تقريب الرسم اليدوي أو عدم طرح W₀).',
      },
    },

    {
      id: 'tut-35-1-q7',
      group: 'tutorial',
      shortLabel: 'Tut 35.1 Q7',
      navSub: 'إنشاء عكسي Reverse',
      title: 'Tutorial 35.1 — Q7 (Reverse Construction from FL Data)',
      source: 'B.L. Theraja, Tutorial Problems 35.1, Q7 (p. 1329 — London Univ.)',
      badges: [{ text: 'إنشاء عكسي Reverse', type: 'special' }, { text: 'فكرة امتحانية مميزة', type: 'warn' }],
      construction: 'reverse',
      scaleI: 5,
      bookRef: '[(a) 268.7 N·m  (b) 1.08  (c) 7.2 approx.]',
      statement:
        'A 3-phase induction motor has full-load output of 18.65 kW at 220 V, 720 r.p.m. The full-load p.f. is 0.83 and efficiency is 85%. When running light, the motor takes 5 A at 0.2 p.f. Draw the circle diagram and use it to determine the maximum torque which the motor can exert (a) in N-m (b) in terms of full-load torque and (c) in terms of the starting torque.',
      givens: {
        motorRating: ['3-Phase Induction Motor', 'V_L = 220 V,  P_out = 18.65 kW', 'N = 720 rpm ⇒ 50 Hz, 8-pole (N_s = 750 rpm, s_FL = 4%)'],
        noLoad: ['I₀ = 5 A', 'cos φ₀ = 0.2'],
        shortCircuit: ['غير مُعطى! (سنكتشف النقطة A هندسياً من نقطة الحمل الكامل P)'],
        special: ['Full-load cos φ_FL = 0.83,  η_FL = 85%', 'Current scale S_I = 5 A/cm (1 cm = 5 A)'],
      },
      requireds: [
        'Construct Circle Diagram inversely from O′ and P',
        '(a) Maximum torque T_max in N·m (MT × S_P → N·m)',
        '(b) Ratio T_max / T_FL (MT / PK)',
        '(c) Ratio T_max / T_st (MT / AH)',
      ],
      electrical: {
        VL: 220, Pout: 18650, f: 50, poles: 8, N_FL: 720,
        pfFL: 0.83, etaFL: 0.85,
        I0: 5, pf0: 0.2,
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: true, maxTrqShowOut: false, maxOutput: false, maxPF: false, extRotor: false },
      ask: ['maxTrqNm', 'maxTrqRatio', 'maxTrqToStRatio'],
      notes: {
        general: 'هذه من أمتع مسائل الفصل! لا يوجد اختبار قصر، لذا نرسم O′ و P أولاً وننصف الوتر O′P لتحديد المركز C والدائرة! بعدها ننزل من P بمقدار الخرج (P_out/S_P) لتحديد E ومدّ O′E لإيجاد A، وننزل من P بمقدار دخل الدوار (P_out/(1−s_FL) ÷ S_P) لتحديد K ومدّ O′K لإيجاد H!',
      },
    },

    {
      id: 'tut-35-1-q8',
      group: 'tutorial',
      shortLabel: 'Tut 35.1 Q8',
      navSub: 'مطابق لـ Ex 35.6',
      title: 'Tutorial 35.1 — Q8 (Jadavpur Univ. — Same Data as Ex 35.6)',
      source: 'B.L. Theraja, Tutorial Problems 35.1, Q8 (p. 1329 — Jadavpur Univ. 1978)',
      badges: [{ text: 'مطابق لبيانات المثال 35.6', type: 'highlight' }, { text: 'تنبيه امتحاني √3', type: 'warn' }],
      construction: 'standard',
      scaleI: 10,
      bookRef: '[(a) 104 A : 0.819  (b) 51,980 synch. watt]',
      statement:
        'A 415-V, 40 h.p. (29.84 kW), 50-Hz, Δ-connected motor gave the following test data: No-load test: 415 V, 21 A, 1250 W; Locked rotor test: 100 V, 45 A, 2,730 W. Construct the circle diagram and determine (a) the line current and power factor for rated output (b) the maximum torque. Assume stator and rotor Cu losses equal at standstill.',
      givens: {
        motorRating: ['3-Phase Delta (Δ), 50 Hz', 'V_L = 415 V', 'P_out = 40 h.p. = 29.84 kW'],
        noLoad: ['V₀ = 415 V', 'I₀ = 21 A', 'W₀ = 1,250 W'],
        shortCircuit: ['V_s = 100 V', 'I_s = 45 A', 'W_s = 2,730 W'],
        special: ['Cu loss ratio: 1 : 1 (equal)', 'مطابق تماماً لبيانات المثال 35.6!', 'Current scale S_I = 10 A/cm (1 cm = 10 A)'],
      },
      requireds: [
        '(a) Rated line current (OP — مع تنبيه الـ √3!)',
        '(a) Rated power factor (PL / OP)',
        '(b) Maximum torque T_max in synch. W (MT × S_P)',
      ],
      electrical: {
        VL: 415, Pout: 29840, f: 50, connection: 'Δ',
        I0: 21, W0: 1250, Vs: 100, Is: 45, Ws: 2730,
        cuSpec: { type: 'equal' },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: true, maxOutput: false, maxPF: false, extRotor: false },
      ask: ['flCurrentDeltaQuirk', 'flPF', 'maxTrqW'],
      notes: {
        deltaQuirk: 'هذا التمرين مطابق تماماً لبيانات المثال 35.6 (مع توحيد الحروف القياسية هنا). القيمة الصحيحة لتيار الخط هي ≈ 60 A مباشرةً من OP × 10 لأننا أدخلنا تيارات الخط في قانون √3·V_L·I_L. أما رقم الكتاب 104 A فنتج عن ضرب 60 × √3 بالخطأ!',
      },
    },

    {
      id: 'tut-35-1-q9',
      group: 'tutorial',
      shortLabel: 'Tut 35.1 Q9',
      navSub: '400 V · Star',
      title: 'Tutorial 35.1 — Q9 (FL Current, p.f. & Max Output)',
      source: 'B.L. Theraja, Tutorial Problems 35.1, Q9 (p. 1329)',
      badges: [{ text: 'تمرين غير محلول', type: 'tutorial' }],
      construction: 'standard',
      scaleI: 5,
      bookRef: '[(a) 32.0 A, 0.85  (b) 21.634 kW]',
      statement:
        'Draw the no-load and short circuit diagram for a 14.92 kW, 400-V, 50-Hz, 3-phase star-connected induction motor from the following data (line values): No load test: 400 V, 9 A, cos φ = 0.2; Short circuit test: 200 V, 50 A, cos φ = 0.4. From the diagram find (a) the line current and power factor at full load, and (b) the maximum output power.',
      givens: {
        motorRating: ['3-Phase Star (Y), 50 Hz', 'V_L = 400 V', 'P_out = 14.92 kW = 14,920 W'],
        noLoad: ['V₀ = 400 V', 'I₀ = 9 A', 'cos φ₀ = 0.2'],
        shortCircuit: ['V_s = 200 V', 'I_s = 50 A', 'cos φ_s = 0.4'],
        special: ['Cu loss ratio: 1 : 1 (assumed equal)', 'Current scale S_I = 5 A/cm (1 cm = 5 A)'],
      },
      requireds: [
        '(a) Full-load line current (OP) & power factor (PL / OP)',
        '(b) Maximum output power (GU × S_P)',
      ],
      electrical: {
        VL: 400, Pout: 14920, f: 50, connection: 'Y',
        I0: 9, pf0: 0.2, Vs: 200, Is: 50, pfs: 0.4,
        cuSpec: { type: 'equal' },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: false, maxOutput: true, maxPF: false, extRotor: false },
      ask: ['flCurrent', 'flPF', 'maxOutkW'],
      notes: {
        general: 'لاحظ أن تيار القصر I_s = 50 A عند نصف الجهد (200 V)، إذن عند الجهد الكامل 400 V يتضاعف تماماً إلى I_SN = 100 A (أي 20 cm بمقياس 5 A/cm).',
      },
    },

    {
      id: 'tut-35-3-q7',
      group: 'tutorial',
      shortLabel: 'Tut 35.3 Q7',
      navSub: 'الواطميترين 2-W',
      title: 'Tutorial 35.3 — Q7 (Two-Wattmeter Circle Diagram)',
      source: 'B.L. Theraja, Tutorial Problems 35.3, Q7 (p. 1339 — Vikram Univ. 1977)',
      badges: [{ text: 'طريقة الواطميترين', type: 'special' }, { text: 'تصحيح مطبعي 33 A', type: 'warn' }],
      construction: 'standard',
      scaleI: 8,
      bookRef: '[33 A (printed 83 A),  0.9,  88%,  50.73 kW]',
      statement:
        'Explain how the performance of induction motor can be predicted by circle diagram. Draw the circle diagram for a 3-phase, mesh-connected, 22.38 kW, 500-V, 4-pole, 50-Hz induction motor. The data below give the measurements of line current, voltage and reading of two wattmeters connected to measure the input: No load: 500 V, 8.3 A, W₁ = 2.85 kW, W₂ = −1.35 kW; Short circuit: 100 V, 32 A, W₁ = −0.75 kW, W₂ = 2.35 kW. From the diagram, find the line current, power factor, efficiency and the maximum output.',
      givens: {
        motorRating: ['3-Phase Mesh/Delta (Δ), 4-pole, 50 Hz (N_s = 1500 rpm)', 'V_L = 500 V', 'P_out = 22.38 kW = 22,380 W'],
        noLoad: ['V₀ = 500 V', 'I₀ = 8.3 A', 'W₁ = 2.85 kW,  W₂ = −1.35 kW'],
        shortCircuit: ['V_s = 100 V', 'I_s = 32 A', 'W₁ = −0.75 kW,  W₂ = 2.35 kW (انتبه لإشارة السالب!)'],
        special: ['Two-Wattmeter method: W_total = W₁ + W₂', 'Cu loss ratio: 1 : 1 (assumed equal)', 'Current scale S_I = 8 A/cm (1 cm = 8 A)'],
      },
      requireds: [
        'Total input power W₀ & W_s via Two-Wattmeter sum',
        'Full-load line current (OP)',
        'Full-load power factor (PL / OP)',
        'Full-load efficiency η (PE / PL)',
        'Maximum output power (GU × S_P)',
      ],
      electrical: {
        VL: 500, Pout: 22380, f: 50, poles: 4, connection: 'Δ',
        I0: 8.3, W0_meters: [2850, -1350],
        Vs: 100, Is: 32, Ws_meters: [-750, 2350],
        cuSpec: { type: 'equal' },
      },
      labels: UNIFIED_LABELS,
      features: { maxTorque: false, maxOutput: true, maxPF: false, extRotor: false },
      ask: ['flCurrentTut353', 'flPF', 'flEff', 'maxOutkW'],
      notes: {
        twoWattmeter: 'في طريقة الواطميترين، عندما يكون معامل القدرة أقل من 0.5 (الزاوية φ > 60°) فإن أحد الجهازين يعطي قراءة سالبة! لذلك نجمع القراءتين جبرياً: W₀ = 2.85 + (−1.35) = 1.50 kW، و W_s = (−0.75) + 2.35 = 1.60 kW. (في جدول الكتاب بُدّل ترتيب W₁ و W₂ في اختبار القصر لكن المجموع الجبري ثابت = 1.60 kW!).',
        misprint83: 'تنبيه مطبعي واضح: عند 500 V و 22.38 kW وكفاءة 88% ومعامل قدرة 0.9، فإن تيار الخط الفيزيائي I_L = 22380 ÷ (√3 × 500 × 0.9 × 0.88) ≈ 32.6 A ≈ 33 A! إذن الرقم المطبوع في الكتاب «83 A» هو خطأ طباعة واضح للرقم «33 A»، بينما بقية الإجابات [0.9, 88%, 50.73 kW] تتطابق بدقة رائعة!',
      },
    },
  ];

  /* ========================================================================
     Dynamic Two-Sub-Step Builders (Strict Rule: X.1 Symbolic -> X.2 Numeric)
     Every single step carries beginner-friendly Arabic '?' help text!
     ======================================================================== */
  const f = (n, d = 2) => Number(n).toFixed(d);

  function buildPreSteps(spec, sol) {
    const el = spec.electrical;
    const L = spec.labels;
    const steps = [];
    let idx = 1;

    // Special: Two-Wattmeter summation (Tut 35.3 Q7)
    if (el.W0_meters) {
      steps.push({
        num: idx++,
        title: 'حساب القدرة الكلية للاحمل من قراءتي الواطميترين (W₀)',
        sub1: 'W_0 = W_{1,0} + W_{2,0}',
        sub2: `W_0 = ${f(el.W0_meters[0] / 1000, 2)} + (${f(el.W0_meters[1] / 1000, 2)}) = ${f(sol.W0 / 1000, 2)}\\text{ kW} = ${f(sol.W0, 0)}\\text{ W}`,
        help: 'ماذا فعلنا؟ جمعنا قراءتي الواطميترين جبرياً. لماذا W₂ سالبة (−1.35 kW)؟ لأن في الدوائر ثلاثية الطور ذات معامل قدرة أقل من 0.5 (أي زاوية تأخر φ أكبر من 60° مثل اللاحمل والقصر)، فإن جيب تمام (φ + 30°) يصبح سالباً فينعكس مؤشر أحد الواطميترين، لذا نطرح قيمته المطلقة (أي نجمعه بإشارته السالبة)!',
      });
    }
    if (el.Ws_meters) {
      steps.push({
        num: idx++,
        title: 'حساب القدرة الكلية للقصر من قراءتي الواطميترين (W_s)',
        sub1: 'W_s = W_{1,s} + W_{2,s}',
        sub2: `W_s = (${f(el.Ws_meters[0] / 1000, 2)}) + ${f(el.Ws_meters[1] / 1000, 2)} = ${f(sol.Ws / 1000, 2)}\\text{ kW} = ${f(sol.Ws, 0)}\\text{ W}`,
        help: 'بنفس القاعدة، معامل قدرة اختبار القصر أقل من 0.5، لذا أحد الواطميترين قرأ −0.75 kW والآخر +2.35 kW (ترتيبهما في جدول الكتاب تبدّل لكن المجموع الجبري ثابت = 1.60 kW = 1,600 W).',
      });
    }

    // No-load cos phi0 & phi0
    if (el.pf0 === undefined) {
      steps.push({
        num: idx++,
        title: 'حساب معامل قدرة وزاوية اللاحمل (cos φ₀ , φ₀)',
        sub1: '\\cos\\phi_0 = \\frac{W_0}{\\sqrt{3}\\, V_L\\, I_0}, \\qquad \\phi_0 = \\cos^{-1}(\\cos\\phi_0)',
        sub2: `\\begin{aligned} \\cos\\phi_0 &= \\frac{${f(sol.W0, 0)}}{\\sqrt{3} \\times ${sol.VL} \\times ${el.I0}} = ${f(sol.pf0, 4)} \\\\ \\phi_0 &= ${f(sol.phi0Deg, 2)}^\\circ\\;(${sol.phi0DMS}) \\end{aligned}`,
        help: `ماذا فعلنا؟ حسبنا زاوية تأخر تيار اللاحمل φ₀ عن الجهد V. استخدمنا قانون القدرة ثلاثية الطور W₀ = √3·V_L·I₀·cos φ₀ لأن القيم المعطاة خطية (Line values). القيمة ${f(sol.pf0, 3)} صغيرة لأن المحرك على اللاحمل يسحب أساساً تيار مغنطة (غير فعّال) ومفقودات حديد واحتكاك صغيرة.`,
      });
    } else {
      steps.push({
        num: idx++,
        title: 'إيجاد زاوية اللاحمل (φ₀) من معامل القدرة المعطى',
        sub1: '\\phi_0 = \\cos^{-1}(\\cos\\phi_0)',
        sub2: `\\phi_0 = \\cos^{-1}(${el.pf0}) = ${f(sol.phi0Deg, 2)}^\\circ\\;(${sol.phi0DMS})`,
        help: `معامل قدرة اللاحمل cos φ₀ = ${el.pf0} معطى مباشرةً في نص المسألة! أخذنا معكوس جيب التمام (cos⁻¹) لنعرف الزاوية التي سنقيسها بالمنقلة من محور الجهد الرأسي عند رسم المتجه ${L.origin}${L.nl}.`,
      });
    }

    if (spec.construction === 'reverse') {
      // Reverse Construction steps (Tut 35.1 Q7)
      steps.push({
        num: idx++,
        title: 'حساب السرعة التزامنية (N_s) والانزلاق عند الحمل الكامل (s_FL)',
        sub1: 'N_s = \\frac{120 f}{P}, \\qquad s_{FL} = \\frac{N_s - N}{N_s}',
        sub2: `N_s = \\frac{120 \\times ${el.f}}{${el.poles}} = ${sol.Ns}\\text{ rpm}, \\qquad s_{FL} = \\frac{${sol.Ns} - ${el.N_FL}}{${sol.Ns}} = ${f(sol.sFL, 4)}\\;(${f(sol.sFL * 100, 1)}\\%)`,
        help: 'بما أن السرعة المعطاة 720 rpm أقل قليلاً من 750 rpm (سرعة تزامن 8 أقطاب عند 50 Hz)، فالمحرك ذو 8 أقطاب ويدور بانزلاق طبيعي قدره 4% (0.04). نحتاج s_FL لحساب دخل الدوار P₂ وتحديد خط العزم!',
      });
      steps.push({
        num: idx++,
        title: 'حساب قدرة الدخل عند الحمل الكامل (P_in)',
        sub1: 'P_{in} = \\frac{P_{out}}{\\eta_{FL}}',
        sub2: `P_{in} = \\frac{${el.Pout}}{${el.etaFL}} = ${f(sol.Pin, 1)}\\text{ W} = ${f(sol.Pin / 1000, 2)}\\text{ kW}`,
        help: 'الكفاءة η = الخرج ÷ الدخل، لذا قلبنا المعادلة لحساب القدرة الكهربائية الداخلة للمحرك من الشبكة عند الحمل الكامل (21.94 kW).',
      });
      steps.push({
        num: idx++,
        title: 'حساب تيار وزاوية الحمل الكامل (I_FL , φ_FL)',
        sub1: 'I_{FL} = \\frac{P_{in}}{\\sqrt{3}\\, V_L\\, \\cos\\phi_{FL}}, \\qquad \\phi_{FL} = \\cos^{-1}(\\cos\\phi_{FL})',
        sub2: `I_{FL} = \\frac{${f(sol.Pin, 1)}}{\\sqrt{3} \\times ${sol.VL} \\times ${el.pfFL}} = ${f(sol.IFL, 2)}\\text{ A}, \\qquad \\phi_{FL} = \\cos^{-1}(${el.pfFL}) = ${f(sol.phiFLDeg, 2)}^\\circ`,
        help: 'هذا هو تيار الحمل الكامل I_FL الذي يعطينا النقطة الثانية P على نصف الدائرة بدلاً من اختبار القصر! لاحظ أن زاوية الحمل الكامل (33.9°) أصغر بكثير من زاوية اللاحمل (78.5°).',
      });
      steps.push({
        num: idx++,
        title: 'حساب دخل الدوار (القدرة المنتقلة عبر الثغرة) عند الحمل الكامل',
        sub1: 'P_2 = \\frac{P_{out}}{1 - s_{FL}}',
        sub2: `P_2 = \\frac{${el.Pout}}{1 - ${f(sol.sFL, 2)}} = ${f(sol.ProtorIn, 1)}\\text{ W} = ${f(sol.ProtorIn / 1000, 2)}\\text{ kW}`,
        help: 'تذكّر قاعدة الآلات الحثية الذهبية: P_out : P_cu2 : P₂ = (1 − s) : s : 1! لذا فإن دخل الدوار (الذي يعطينا العزم) = الخرج مقسوماً على (1 − s_FL). هذه القيمة تحدد موقع النقطة K على العمود PL لمدّ خط العزم!',
      });
      steps.push({
        num: idx++,
        title: 'اختيار مقياس التيار وحساب أطوال المتجهات والارتفاعات ومقياس القدرة',
        sub1: 'l = \\frac{I}{S_I}, \\qquad S_P = \\sqrt{3}\\, V_L\\, S_I, \\qquad h = \\frac{P}{S_P}',
        sub2: `\\begin{aligned} S_I &= ${sol.scaleI}\\text{ A/cm},\\quad S_P = ${f(sol.SP, 1)}\\text{ W/cm} \\\\ O'O &= ${f(sol.lenI0, 2)}\\text{ cm},\\quad OP = ${f(sol.lenIFL, 2)}\\text{ cm} \\\\ PE &= ${f(sol.flData.peLen, 2)}\\text{ cm},\\quad PK = ${f(sol.flData.pkLen, 2)}\\text{ cm} \\end{aligned}`,
        help: `مقياس القدرة الدقيق S_P = √3 × 220 × 5 = ${f(sol.SP, 1)} W/cm. قسمنا عليه قدرة الخرج (18,650 W) لنعرف أن PE = ${f(sol.flData.peLen, 2)} cm، وقسمنا عليه دخل الدوار (19,427 W) لنعرف أن PK = ${f(sol.flData.pkLen, 2)} cm!`,
      });
      return steps;
    }

    // Standard Construction: phi_s
    if (el.pfs === undefined) {
      steps.push({
        num: idx++,
        title: 'حساب معامل قدرة وزاوية اختبار القصر (cos φ_s , φ_s)',
        sub1: '\\cos\\phi_s = \\frac{W_s}{\\sqrt{3}\\, V_s\\, I_s}, \\qquad \\phi_s = \\cos^{-1}(\\cos\\phi_s)',
        sub2: `\\begin{aligned} \\cos\\phi_s &= \\frac{${f(sol.Ws, 0)}}{\\sqrt{3} \\times ${sol.Vs} \\times ${el.Is}} = ${f(sol.pfs, 4)} \\\\ \\phi_s &= ${f(sol.phisDeg, 2)}^\\circ\\;(${sol.phisDMS}) \\end{aligned}`,
        help: `استعملنا جهد وتيار اختبار القصر المخفّضين (V_s = ${sol.Vs} V و I_s = ${el.Is} A) لحساب معامل القدرة cos φ_s. ملاحظة مهمة: زاوية الطور φ_s لا تتغير أبداً عند رفع الجهد من ${sol.Vs} V إلى ${sol.VL} V!`,
      });
    } else {
      steps.push({
        num: idx++,
        title: 'إيجاد زاوية القصر (φ_s) من معامل القدرة المعطى',
        sub1: '\\phi_s = \\cos^{-1}(\\cos\\phi_s)',
        sub2: `\\phi_s = \\cos^{-1}(${el.pfs}) = ${f(sol.phisDeg, 2)}^\\circ\\;(${sol.phisDMS})`,
        help: `معامل قدرة اختبار القصر cos φ_s = ${el.pfs} معطى مباشرةً في المسألة، فحولناه فوراً إلى الزاوية φ_s = ${f(sol.phisDeg, 1)}° لنرسم بها متجه تيار القصر ${L.origin}${L.sc} بالمنقلة.`,
      });
    }

    // Scale I_s and W_s to normal voltage
    if (sol.Vs !== sol.VL) {
      steps.push({
        num: idx++,
        title: 'تحويل تيار وقدرة القصر إلى الجهد الاسمي الكامل (I_SN , W_SN)',
        sub1: 'I_{SN} = I_s \\cdot \\frac{V_L}{V_s}, \\qquad W_{SN} = W_s \\cdot \\left(\\frac{V_L}{V_s}\\right)^2',
        sub2: `\\begin{aligned} I_{SN} &= ${el.Is} \\times \\frac{${sol.VL}}{${sol.Vs}} = ${f(sol.ISN, 2)}\\text{ A} \\\\ W_{SN} &= ${f(sol.Ws, 0)} \\times \\left(\\frac{${sol.VL}}{${sol.Vs}}\\right)^2 = ${f(sol.WSN, 0)}\\text{ W} \\end{aligned}`,
        help: `لأننا أجرينا الاختبار بجهد مخفض (${sol.Vs} V) لحماية الملفات، بينما مخطط الدائرة مرسوم عند الجهد الاسمي الكامل (${sol.VL} V): التيار يتناسب طردياً مع الجهد (V/V_s = ${f(sol.voltageRatio, 2)})، بينما القدرة تتناسب مع مربع الجهد (V/V_s)² = ${f(sol.voltageRatio ** 2, 2)}!`,
      });
    } else {
      steps.push({
        num: idx++,
        title: 'التحقق من تيار وقدرة القصر عند الجهد الاسمي (I_SN , W_SN)',
        sub1: 'I_{SN} = I_s\\;(\\text{at } V_L), \\qquad W_{SN} = \\sqrt{3}\\, V_L\\, I_{SN}\\, \\cos\\phi_s',
        sub2: `I_{SN} = ${f(sol.ISN, 2)}\\text{ A}, \\qquad W_{SN} = \\sqrt{3} \\times ${sol.VL} \\times ${f(sol.ISN, 2)} \\times ${f(sol.pfs, 3)} = ${f(sol.WSN, 0)}\\text{ W}`,
        help: `في هذه المسألة أُعطي تيار القصر ${sol.ISN} A أصلاً عند الجهد الاسمي الكامل (${sol.VL} V)، لذلك لا نحتاج أي نسبة تحويل للجهد!`,
      });
    }

    // Current scale & vector lengths
    steps.push({
      num: idx++,
      title: 'اختيار مقياس التيار وحساب أطوال المتجهات بالسنتيمتر (cm)',
      sub1: `\\text{Scale: } 1\\text{ cm} = S_I\\text{ A}, \\qquad ${L.origin}${L.nl} = \\frac{I_0}{S_I}, \\qquad ${L.origin}${L.sc} = \\frac{I_{SN}}{S_I}`,
      sub2: `S_I = ${sol.scaleI}\\text{ A/cm} \\implies ${L.origin}${L.nl} = \\frac{${el.I0}}{${sol.scaleI}} = ${f(sol.lenI0, 2)}\\text{ cm}, \\qquad ${L.origin}${L.sc} = \\frac{${f(sol.ISN, 2)}}{${sol.scaleI}} = ${f(sol.lenISN, 2)}\\text{ cm}`,
      help: `اخترنا مقياس تيار عملياً 1 cm = ${sol.scaleI} A حتى يكون حجم نصف الدائرة واضحاً ومقروءاً بدقة على ورق المليمتر (القطر = ${f(sol.diamCm, 2)} cm). إذا كان الرسم يقول ${f(sol.lenI0, 2)} cm فالمتجه يمتد فعلياً ${f(sol.lenI0, 2)} مربع كبير على الشبكة!`,
    });

    // Exact Power Scale
    steps.push({
      num: idx++,
      title: 'حساب مقياس القدرة الدقيق (Power Scale — S_P)',
      sub1: 'S_P = \\sqrt{3}\\, V_L\\, S_I',
      sub2: `S_P = \\sqrt{3} \\times ${sol.VL} \\times ${sol.scaleI} = ${f(sol.SP, 1)}\\text{ W/cm} = ${f(sol.SP / 1000, 3)}\\text{ kW/cm}`,
      help: `هذا القانون السحري يضمن 100% تطابقاً هندسياً: بما أن كل 1 cm رأسياً يمثل S_I أمبير من المركبة الفعالة (I·cos φ)، فإن القدرة المقابلة لكل 1 cm رأسياً هي √3·V_L·S_I بالضبط! تحقق: ارتفاع القصر ${L.sc}${L.scFoot} = ${f(sol.Ps.y, 2)} cm × ${f(sol.SP, 1)} = ${f(sol.Ps.y * sol.SP, 0)} W ≈ W_SN!`,
    });

    // Rated output extension OR IFL arc radius
    if (el.IFL !== undefined && sol.flData) {
      steps.push({
        num: idx++,
        title: `حساب نصف قطر قوس الحمل الكامل (${L.origin}${L.fl})`,
        sub1: `${L.origin}${L.fl} = \\frac{I_{FL}}{S_I}`,
        sub2: `${L.origin}${L.fl} = \\frac{${el.IFL}}{${sol.scaleI}} = ${f(sol.flData.opLen, 2)}\\text{ cm}`,
        help: 'بما أن تيار الحمل الكامل I_FL = 20 A معطى مباشرةً في السؤال، نفتح الفرجار على 5 cm من نقطة الأصل O لنقطع نصف الدائرة في نقطة التشغيل P!',
      });
    } else if (el.Pout !== undefined && sol.flData) {
      steps.push({
        num: idx++,
        title: `حساب طول قطعة رفع الخرج الاسمي (${L.sc}${L.extTop})`,
        sub1: `${L.sc}${L.extTop} = \\frac{P_{out}}{S_P}`,
        sub2: `${L.sc}${L.extTop} = \\frac{${el.Pout}}{${f(sol.SP, 1)}} = ${f(sol.flData.hOutCm, 2)}\\text{ cm}`,
        help: `نحوّل قدرة الخرج الاسمية (${f(el.Pout / 1000, 2)} kW) إلى سنتيمترات بقسمتها على مقياس القدرة S_P، ثم نمدّها رأسياً فوق النقطة ${L.sc} ونسحب موازياً لخط الخرج لتعيين نقطة الحمل الكامل ${L.fl} بدقة.`,
      });
    }

    // Cu-loss separation ratio step
    const cr = sol.cuRatioInfo;
    if (cr.mode === 'equal') {
      steps.push({
        num: idx++,
        title: `نسبة فصل المفقودات النحاسية لتحديد نقطة خط العزم (${L.trqPt})`,
        sub1: `\\frac{${L.sc}${L.trqPt}}{${L.trqPt}${L.scHoriz}} = \\frac{P_{cu,2}}{P_{cu,1}} = 1 : 1 \\implies \\frac{${L.sc}${L.trqPt}}{${L.sc}${L.scHoriz}} = \\frac{1}{2}`,
        sub2: `${L.sc}${L.trqPt} = ${L.trqPt}${L.scHoriz} = \\frac{${f(sol.totalCuCm, 2)}}{2} = ${f(sol.totalCuCm / 2, 2)}\\text{ cm}`,
        help: `عندما يُذكر أن مفقودات النحاس في الثابت والدوار متساوية (أو أن نحاس الدوار = نصف المجموع)، نضع النقطة ${L.trqPt} في منتصف القطعة ${L.sc}${L.scHoriz} بالضبط، ثم نرسم خط العزم ${L.nl}${L.trqPt}.`,
      });
    } else if (cr.mode === 'rotorToStator') {
      steps.push({
        num: idx++,
        title: `نسبة فصل المفقودات النحاسية (Rotor / Stator = ${cr.k})`,
        sub1: `\\frac{${L.sc}${L.trqPt}}{${L.sc}${L.scHoriz}} = \\frac{k}{1 + k}`,
        sub2: `\\frac{${L.sc}${L.trqPt}}{${L.sc}${L.scHoriz}} = \\frac{${cr.k}}{1 + ${cr.k}} = ${f(cr.rotorFraction, 4)} \\implies ${L.sc}${L.trqPt} = ${f(cr.rotorFraction * sol.totalCuCm, 2)}\\text{ cm}`,
        help: `النسبة المعطاة هي (الدوار ÷ الثابت) = ${cr.k}، لذا فإن حصة الدوار من المجموع الكلي هي ${cr.k} ÷ (1 + ${cr.k}) = ${f(cr.rotorFraction, 4)} وتُقاس من الأعلى (من ${L.sc} نزولاً نحو ${L.scHoriz})!`,
      });
    } else if (cr.mode === 'statorToRotor') {
      steps.push({
        num: idx++,
        title: `نسبة فصل المفقودات النحاسية (Stator : Rotor = ${cr.s} : ${cr.r})`,
        sub1: `\\frac{${L.sc}${L.trqPt}}{${L.sc}${L.scHoriz}} = \\frac{\\text{Rotor}}{\\text{Stator} + \\text{Rotor}}`,
        sub2: `\\frac{${L.sc}${L.trqPt}}{${L.sc}${L.scHoriz}} = \\frac{${cr.r}}{${cr.s} + ${cr.r}} = ${f(cr.rotorFraction, 4)} \\implies ${L.sc}${L.trqPt} = ${f(cr.rotorFraction * sol.totalCuCm, 2)}\\text{ cm}`,
        help: `انتبه للترتيب في السؤال! المعطى هو (الثابت : الدوار = ${cr.s} : ${cr.r})، لذا حصة الدوار العلوية ${L.sc}${L.trqPt} هي ${cr.r}/(${cr.s}+${cr.r}) = ${f(cr.rotorFraction, 4)}، بينما حصة الثابت السفلية ${L.trqPt}${L.scHoriz} هي ${cr.s}/(${cr.s}+${cr.r}) = ${f(cr.statorFraction, 4)}!`,
      });
    } else if (cr.mode === 'resistance') {
      steps.push({
        num: idx++,
        title: `فصل المفقودات النحاسية من المقاومات ونسبة التحويل (K = ${cr.K})`,
        sub1: `\\frac{P_{cu,2}}{P_{cu,1}} = \\frac{K^2 R_2}{R_1}, \\qquad \\frac{${L.sc}${L.trqPt}}{${L.sc}${L.scHoriz}} = \\frac{R_2'}{R_1 + R_2'}`,
        sub2: `\\begin{aligned} R_2' &= ${cr.K}^2 \\times ${cr.R2} = ${f(cr.R2p, 4)}\\ \\Omega \\\\ \\frac{${L.sc}${L.trqPt}}{${L.sc}${L.scHoriz}} &= \\frac{${f(cr.R2p, 4)}}{${cr.R1} + ${f(cr.R2p, 4)}} = ${f(cr.rotorFraction, 4)}\\;(${f(cr.rotorFraction * sol.totalCuCm, 2)}\\text{ cm}) \\end{aligned}`,
        help: `لأن مقاومة الدوار R₂ في ملفات الثانوي ومقاومة الثابت R₁ في الابتدائي، يجب أولاً نسب R₂ إلى الثابت بضربها في مربع نسبة التحويل K²! عندها يصبح I₂′ ≈ I₁ وتكون نسبة الفقد النحاسي مساوية لنسبة المقاومتين.`,
      });
    } else if (cr.mode === 'statorTest') {
      steps.push({
        num: idx++,
        title: 'فصل مفقودات النحاس عند الجهد الاسمي باستخدام مقاومة الثابت R₁',
        sub1: `\\begin{aligned} P_{cu,\\text{total}} &= W_{SN} - W_0, \\quad P_{cu,1} = 3 I_{SN}^2 R_1 \\\\ \\frac{${L.sc}${L.trqPt}}{${L.sc}${L.scHoriz}} &= \\frac{P_{cu,\\text{total}} - P_{cu,1}}{P_{cu,\\text{total}}} \\end{aligned}`,
        sub2: `\\begin{aligned} P_{cu,\\text{total}} &= ${f(cr.totalCuW, 0)}\\text{ W},\\quad P_{cu,1} = 3(${f(sol.ISN, 1)})^2(${cr.R1}) = ${f(cr.statorCuW, 0)}\\text{ W} \\\\ P_{cu,2} &= ${f(cr.rotorCuW, 0)}\\text{ W} \\implies \\frac{${L.sc}${L.trqPt}}{${L.sc}${L.scHoriz}} = ${f(cr.rotorFraction, 4)} \\end{aligned}`,
        help: `بما أن الثابت موصول نجمة (Star) فإن تيار الطور يساوي تيار الخط (I_ph = I_SN = 210 A). حسبنا نحاس الثابت 3·I_SN²·R₁ = 145,530 W وطرحناه من مجموع النحاس (W_SN − W₀ = 254,500 W) فحصلنا على نحاس الدوار 108,970 W بنسبة 0.4282 من الأعلى!`,
      });
    }

    // Synchronous speed if poles given & useful
    if (sol.Ns && (spec.ask.includes('flTorqueNm') || spec.ask.includes('stTrqNm') || spec.ask.includes('maxTrqAllUnits'))) {
      steps.push({
        num: idx++,
        title: 'حساب السرعة التزامنية للمحرك (N_s)',
        sub1: 'N_s = \\frac{120 f}{P}',
        sub2: `N_s = \\frac{120 \\times ${el.f}}{${el.poles}} = ${sol.Ns}\\text{ r.p.m.}`,
        help: 'نحتاج السرعة التزامنية N_s (بوحدة لفة/دقيقة) لتحويل العزم من وحدة الواط التزامني (synch. W) إلى وحدة نيوتن·متر (N·m) عبر القانون T = 9.55 × P₂ / N_s (لأن 60 / 2π = 9.5493 ≈ 9.55).',
      });
    }

    return steps;
  }

  function buildPostSteps(spec, sol) {
    const L = spec.labels;
    const steps = [];
    const fl = sol.flData;
    const mt = sol.maxTorque;
    const mo = sol.maxOutput;
    let idx = 1;

    for (const item of spec.ask) {
      if (item === 'flCurrent') {
        steps.push({
          num: idx++,
          title: 'تيار الخط عند الحمل الكامل (Full-Load Line Current)',
          segments: ['OP'],
          sub1: `I_{FL} = ${L.origin}${L.fl} \\times S_I`,
          sub2: `I_{FL} = ${f(fl.opLen, 2)} \\times ${sol.scaleI} = \\mathbf{${f(fl.I_FL, 2)}\\text{ A}}`,
          result: `${f(fl.I_FL, 2)} A`,
          help: `المتجه ${L.origin}${L.fl} يصل نقطة الأصل بنقطة الحمل الكامل ${L.fl} على محيط الدائرة. طوله المقاس على ورق المليمتر (${f(fl.opLen, 2)} cm) مضروباً في مقياس التيار (${sol.scaleI} A/cm) يعطي التيار الفعّال المسحوب من المصدر مباشرةً!`,
        });
      } else if (item === 'flCurrentDeltaQuirk') {
        steps.push({
          num: idx++,
          title: 'تيار الخط عند الحمل الكامل (مع تنبيه سهو الكتاب في Δ)',
          segments: ['OP'],
          sub1: `I_{FL} = ${L.origin}${L.fl} \\times S_I`,
          sub2: `\\begin{aligned} I_{FL} &= ${f(fl.opLen, 2)} \\times ${sol.scaleI} = \\mathbf{${f(fl.I_FL, 2)}\\text{ A}} \\\\ &\\text{(Book printed: } \\sqrt{3}\\times 60 = 104\\text{ A)} \\end{aligned}`,
          result: `${f(fl.I_FL, 2)} A (Book: 104 A)`,
          bookNote: spec.notes.deltaQuirk,
          help: spec.notes.deltaQuirk,
        });
      } else if (item === 'flCurrentTut353') {
        steps.push({
          num: idx++,
          title: 'تيار الخط عند الحمل الكامل (مع تصحيح خطأ الطباعة في الكتاب)',
          segments: ['OP'],
          sub1: `I_{FL} = ${L.origin}${L.fl} \\times S_I`,
          sub2: `\\begin{aligned} I_{FL} &= ${f(fl.opLen, 2)} \\times ${sol.scaleI} = \\mathbf{${f(fl.I_FL, 2)}\\text{ A}} \\\\ \\text{Check: } &\\frac{22380}{\\sqrt{3}\\times 500\\times ${f(fl.pf_FL, 2)}\\times ${f(fl.eff_FL, 2)}} \\approx ${f(fl.I_FL, 1)}\\text{ A} \\end{aligned}`,
          result: `${f(fl.I_FL, 1)} A (Book typo: 83 A)`,
          bookNote: spec.notes.misprint83,
          help: spec.notes.misprint83,
        });
      } else if (item === 'flPF') {
        steps.push({
          num: idx++,
          title: 'معامل القدرة عند الحمل الكامل (Full-Load Power Factor)',
          segments: ['PL', 'OP'],
          sub1: `\\cos\\phi_{FL} = \\frac{${L.fl}${L.flFoot}}{${L.origin}${L.fl}}`,
          sub2: `\\cos\\phi_{FL} = \\frac{${f(fl.plLen, 2)}}{${f(fl.opLen, 2)}} = \\mathbf{${f(fl.pf_FL, 3)}\\;\\text{lagging}}\\quad (\\phi = ${f(fl.phiFLDeg, 1)}^\\circ)`,
          result: `${f(fl.pf_FL, 3)} lag`,
          help: `في المثلث القائم ${L.origin}${L.fl}${L.flFoot}، الضلع ${L.fl}${L.flFoot} يوازي محور الجهد الرأسي، لذا نسبة المجاور ${L.fl}${L.flFoot} إلى الوتر ${L.origin}${L.fl} تساوي بالضبط جيب تمام زاوية التأخر φ بين الجهد والتيار!`,
        });
      } else if (item === 'flSlip') {
        steps.push({
          num: idx++,
          title: 'الانزلاق عند الحمل الكامل (Full-Load Slip)',
          segments: ['EK', 'PK'],
          sub1: `s = \\frac{\\text{Rotor Cu Loss}}{\\text{Rotor Input}} = \\frac{${L.flOut}${L.flTrq}}{${L.fl}${L.flTrq}}`,
          sub2: `s = \\frac{${f(fl.ekLen, 3)}}{${f(fl.pkLen, 3)}} = \\mathbf{${f(fl.slip_FL, 4)} = ${f(fl.slip_FL * 100, 2)}\\%}`,
          result: `${f(fl.slip_FL * 100, 2)}% (${f(fl.slip_FL, 3)})`,
          help: `القطعة ${L.flOut}${L.flTrq} (المحصورة بين خط الخرج وخط العزم) تمثّل مفقودات نحاس الدوار P_cu2، بينما ${L.fl}${L.flTrq} (من الدائرة حتى خط العزم) تمثّل دخل الدوار P₂. وبما أن s = P_cu2 / P₂ فمقياس القدرة يُختصر وتكفي نسبة الطولين بالسنتيمتر!`,
        });
      } else if (item === 'flEff') {
        steps.push({
          num: idx++,
          title: 'الكفاءة عند الحمل الكامل (Full-Load Efficiency)',
          segments: ['PE', 'PL'],
          sub1: `\\eta = \\frac{\\text{Output}}{\\text{Input}} = \\frac{${L.fl}${L.flOut}}{${L.fl}${L.flFoot}}`,
          sub2: `\\eta = \\frac{${f(fl.peLen, 2)}}{${f(fl.plLen, 2)}} = \\mathbf{${f(fl.eff_FL, 4)} = ${f(fl.eff_FL * 100, 1)}\\%}`,
          result: `${f(fl.eff_FL * 100, 1)}%`,
          help: `القطعة ${L.fl}${L.flOut} فوق خط الخرج تمثّل القدرة الميكانيكية المفيدة الخارجة على عمود الدوران، بينما الارتفاع الكلي ${L.fl}${L.flFoot} من الدائرة حتى المحور الأفقي يمثّل القدرة الكهربائية الداخلة كلها.`,
        });
      } else if (item === 'flOutkW') {
        steps.push({
          num: idx++,
          title: 'القدرة الخارجة عند الحمل الكامل (Output Power)',
          segments: ['PE'],
          sub1: `P_{out} = ${L.fl}${L.flOut} \\times S_P`,
          sub2: `P_{out} = ${f(fl.peLen, 2)} \\times ${f(sol.SP / 1000, 3)} = \\mathbf{${f(fl.P_out_FL / 1000, 2)}\\text{ kW}}`,
          result: `${f(fl.P_out_FL / 1000, 2)} kW`,
          help: `لأن المسافة ${L.fl}${L.flOut} محصورة بين الدائرة وخط الخرج ${L.nl}${L.sc}، فضرب طولها في مقياس القدرة S_P يعطي القدرة الخارجة بالكيلوواط مباشرةً!`,
        });
      } else if (item === 'flTorqueNm') {
        steps.push({
          num: idx++,
          title: 'عزم الحمل الكامل (Full-Load Torque)',
          segments: ['PK'],
          sub1: `P_2 = ${L.fl}${L.flTrq} \\times S_P, \\qquad T_{FL} = \\frac{9.55\\, P_2}{N_s}`,
          sub2: `\\begin{aligned} P_2 &= ${f(fl.pkLen, 2)} \\times ${f(sol.SP, 1)} = ${f(fl.P_rotor_in_FL, 0)}\\text{ W} \\\\ T_{FL} &= \\frac{9.55 \\times ${f(fl.P_rotor_in_FL, 0)}}{${sol.Ns}} = \\mathbf{${f(fl.T_FL_Nm, 2)}\\text{ N}\\cdot\\text{m}} \\end{aligned}`,
          result: `${f(fl.T_FL_Nm, 2)} N·m`,
          help: `دخل الدوار P₂ = ${L.fl}${L.flTrq} × S_P يساوي العزم بوحدة synchronous watts! ولتحويله إلى N·m نقسمه على السرعة الزاوية التزامنية ω_s = 2π·N_s/60 (أي نضرب في 9.55/N_s).`,
        });
      } else if (item === 'stTrqW') {
        steps.push({
          num: idx++,
          title: 'عزم البدء بالواط التزامني (Starting Torque)',
          segments: ['AH'],
          sub1: `T_{st} = ${L.sc}${L.trqPt} \\times S_P`,
          sub2: `T_{st} = ${f(sol.stTrqCm, 2)} \\times ${f(sol.SP, 1)} = \\mathbf{${f(sol.stTrqSynchW, 0)}\\text{ synch. W}}`,
          result: `${f(sol.stTrqSynchW, 0)} synch. W`,
          help: `عند لحظة البدء (حجز الدوار s = 1)، نقطة التشغيل هي ${L.sc}، والمسافة الرأسية منها إلى خط العزم هي ${L.sc}${L.trqPt} (نحاس الدوار عند القصر = كامل دخل الدوار عند البدء!).`,
        });
      } else if (item === 'stTrqNm') {
        steps.push({
          num: idx++,
          title: 'عزم البدء بوحدة نيوتن·متر (Standstill / Starting Torque)',
          segments: ['AH'],
          sub1: `P_{2,st} = ${L.sc}${L.trqPt} \\times S_P, \\qquad T_{st} = \\frac{9.55\\, P_{2,st}}{N_s}`,
          sub2: `\\begin{aligned} P_{2,st} &= ${f(sol.stTrqCm, 2)} \\times ${f(sol.SP, 1)} = ${f(sol.stTrqSynchW, 0)}\\text{ W} \\\\ T_{st} &= \\frac{9.55 \\times ${f(sol.stTrqSynchW, 0)}}{${sol.Ns}} = \\mathbf{${f(sol.stTrqNm, 2)}\\text{ N}\\cdot\\text{m}} \\end{aligned}`,
          result: `${f(sol.stTrqNm, 2)} N·m`,
          help: `القطعة ${L.sc}${L.trqPt} على عمود القصر هي نحاس الدوار عند s = 1، وهي تساوي دخل الدوار عند البدء. حولناها من synch. W إلى N·m باستخدام 9.55/N_s.`,
        });
      } else if (item === 'stTrqTotalAndPhase') {
        steps.push({
          num: idx++,
          title: 'عزم البدء (الكلي للثلاثة أطوار + لكل طور كما في الكتاب)',
          segments: ['AH'],
          sub1: `T_{st,\\text{total}} = ${L.sc}${L.trqPt} \\times S_P, \\qquad T_{st,\\text{phase}} = \\frac{T_{st,\\text{total}}}{3}`,
          sub2: `\\begin{aligned} T_{st,\\text{total}} &= ${f(sol.stTrqCm, 2)} \\times ${f(sol.SP / 1000, 3)} = \\mathbf{${f(sol.stTrqSynchW / 1000, 2)}\\text{ synch. kW}} \\\\ T_{st,\\text{phase}} &= \\frac{${f(sol.stTrqSynchW / 1000, 2)}}{3} = \\mathbf{${f(sol.stTrqSynchW / 3000, 2)}\\text{ synch. kW/phase}} \\end{aligned}`,
          result: `${f(sol.stTrqSynchW / 3000, 2)} synch. kW/ph`,
          help: 'ملاحظة: النتيجة التحليلية الدقيقة للثلاثة أطوار هي 16.00 synch. kW (أي 5.33 synch. kW/phase). إجابة الكتاب المطبوعة «11.6 synchronous kW/phase» لا تتطابق مع مجموع نحاس القصر (~32.0 kW)÷2 = 16.0 kW، لذا تأكد دائماً في الامتحان من قسمة ارتفاع AH×S_P الكلي على 3 فقط إذا طُلِب لكل طور.',
        });
      } else if (item === 'maxTrqRatio') {
        steps.push({
          num: idx++,
          title: 'نسبة أقصى عزم إلى عزم الحمل الكامل (T_max / T_FL)',
          segments: ['MT', 'PK'],
          sub1: `\\frac{T_{max}}{T_{FL}} = \\frac{${L.maxTrqPt}${L.maxTrqFoot}}{${L.fl}${L.flTrq}}`,
          sub2: `\\frac{T_{max}}{T_{FL}} = \\frac{${f(mt.cm, 2)}}{${f(fl.pkLen, 2)}} = \\mathbf{${f(mt.ratioToFL, 3)} = ${f(mt.ratioToFL * 100, 1)}\\%}`,
          result: `${f(mt.ratioToFL, 2)}× (${f(mt.ratioToFL * 100, 1)}%)`,
          help: `لأن العزم يتناسب طردياً مع الارتفاع الرأسي فوق خط العزم بنفس مقياس القدرة S_P، فإن النسبة بين أقصى عزم وعزم الحمل الكامل هي مباشرة نسبة الطولين ${L.maxTrqPt}${L.maxTrqFoot} ÷ ${L.fl}${L.flTrq}!`,
        });
      } else if (item === 'maxTrqToStRatio') {
        steps.push({
          num: idx++,
          title: 'نسبة أقصى عزم إلى عزم البدء (T_max / T_st)',
          segments: ['MT', 'AH'],
          sub1: `\\frac{T_{max}}{T_{st}} = \\frac{${L.maxTrqPt}${L.maxTrqFoot}}{${L.sc}${L.trqPt}}`,
          sub2: `\\frac{T_{max}}{T_{st}} = \\frac{${f(mt.cm, 2)}}{${f(sol.stTrqCm, 2)}} = \\mathbf{${f(mt.ratioToSt, 2)}\\text{ times}}`,
          result: `${f(mt.ratioToSt, 2)}× T_st`,
          help: `كل ما في الأمر نسبة القطعة العمودية لأقصى عزم ${L.maxTrqPt}${L.maxTrqFoot} إلى قطعة عزم البدء ${L.sc}${L.trqPt} على عمود نقطة القصر المستنتجة ${L.sc}!`,
        });
      } else if (item === 'maxTrqW') {
        steps.push({
          num: idx++,
          title: 'أقصى عزم (Maximum / Pull-Out Torque)',
          segments: ['MT'],
          sub1: `T_{max} = ${L.maxTrqPt}${L.maxTrqFoot} \\times S_P`,
          sub2: `T_{max} = ${f(mt.cm, 2)} \\times ${f(sol.SP, 1)} = \\mathbf{${f(mt.synchW, 0)}\\text{ synch. W}}`,
          result: `${f(mt.synchW, 0)} synch. W`,
          help: `القطعة ${L.maxTrqPt}${L.maxTrqFoot} هي أطول مسافة رأسية ممكنة بين نصف الدائرة وخط العزم ${L.nl}${L.trqPt} (حيث العمود من المركز ${L.center} يصنع زاوية 90° مع خط العزم).`,
        });
      } else if (item === 'maxTrqNm') {
        steps.push({
          num: idx++,
          title: 'أقصى عزم بوحدة نيوتن·متر (Maximum Torque in N·m)',
          segments: ['MT'],
          sub1: `P_{2,max} = ${L.maxTrqPt}${L.maxTrqFoot} \\times S_P, \\qquad T_{max} = \\frac{9.55\\, P_{2,max}}{N_s}`,
          sub2: `\\begin{aligned} P_{2,max} &= ${f(mt.cm, 2)} \\times ${f(sol.SP, 1)} = ${f(mt.synchW, 0)}\\text{ W} \\\\ T_{max} &= \\frac{9.55 \\times ${f(mt.synchW, 0)}}{${sol.Ns}} = \\mathbf{${f(mt.Nm, 2)}\\text{ N}\\cdot\\text{m}} \\end{aligned}`,
          result: `${f(mt.Nm, 2)} N·m`,
          help: `بعد إيجاد أقصى دخل للدوار بوحدة الواط التزامني (${f(mt.synchW, 0)} W)، ضربناه في 9.55 / N_s = 9.55 / ${sol.Ns} لنحصل على العزم الميكانيكي الأقصى بوحدة N·m.`,
        });
      } else if (item === 'maxTrqKwAndRatio') {
        steps.push({
          num: idx++,
          title: 'أقصى عزم (Pull-Out Torque) ونسبته إلى عزم الحمل الكامل',
          segments: ['MT', 'PK'],
          sub1: `T_{max} = ${L.maxTrqPt}${L.maxTrqFoot} \\times S_P, \\qquad \\frac{T_{max}}{T_{FL}} = \\frac{${L.maxTrqPt}${L.maxTrqFoot}}{${L.fl}${L.flTrq}}`,
          sub2: `\\begin{aligned} T_{max} &= ${f(mt.cm, 2)} \\times ${f(sol.SP / 1000, 3)} = \\mathbf{${f(mt.synchW / 1000, 2)}\\text{ synch. kW}} \\\\ \\frac{T_{max}}{T_{FL}} &= \\mathbf{${f(mt.ratioToFL, 3)}\\times T_{FL}} \\end{aligned}`,
          result: `${f(mt.synchW / 1000, 2)} synch. kW (${f(mt.ratioToFL, 2)}×)`,
          help: `يقيس المحرك قدرته على تحمّل الأحمال المفاجئة (Overload Capacity) بنسبة T_max / T_FL؛ هنا يتحمل المحرك أكثر من ${f(mt.ratioToFL, 2)} ضعف عزم الحمل الكامل قبل أن ينهار!`,
        });
      } else if (item === 'maxTrqAllUnits') {
        steps.push({
          num: idx++,
          title: 'أقصى عزم بجميع الوحدات (synch. W , N·m , kg·m)',
          segments: ['MT'],
          sub1: `T_{max}(\\text{N}\\cdot\\text{m}) = \\frac{9.55\\,(${L.maxTrqPt}${L.maxTrqFoot} \\times S_P)}{N_s}, \\qquad T_{max}(\\text{kg}\\cdot\\text{m}) = \\frac{T_{max}(\\text{N}\\cdot\\text{m})}{9.81}`,
          sub2: `P_{2,max} = ${f(mt.synchW, 0)}\\text{ W} \\implies T_{max} = ${f(mt.Nm, 2)}\\text{ N}\\cdot\\text{m} = \\mathbf{${f(mt.kgm, 2)}\\text{ kg}\\cdot\\text{m}}`,
          result: `${f(mt.kgm, 2)} kg·m (${f(mt.Nm, 1)} N·m)`,
          help: 'في مسائل B.L. Theraja القديمة كانت وحدة العزم أحياناً kg·m (ثقل كيلوغرام·متر). نحصل عليها ببساطة بقسمة العزم بوحدة N·m على عجلة الجاذبية الأرضية g = 9.81!',
        });
      } else if (item === 'maxOutkW') {
        steps.push({
          num: idx++,
          title: 'أقصى قدرة خارجة (Maximum Output Power)',
          segments: ['GU'],
          sub1: `P_{out,max} = ${L.maxOutPt}${L.maxOutFoot} \\times S_P`,
          sub2: `P_{out,max} = ${f(mo.cm, 2)} \\times ${f(sol.SP / 1000, 3)} = \\mathbf{${f(mo.kW, 2)}\\text{ kW}}`,
          result: `${f(mo.kW, 2)} kW`,
          bookNote: spec.id === 'tut-35-1-q4' ? spec.notes.general : undefined,
          help: `القطعة ${L.maxOutPt}${L.maxOutFoot} هي أكبر مسافة رأسية بين محيط الدائرة وخط الخرج ${L.nl}${L.sc} (أُوجدت بإسقاط العمود من المركز ${L.center} على خط الخرج).`,
        });
      } else if (item === 'maxOutW') {
        steps.push({
          num: idx++,
          title: 'أقصى قدرة خارجة (Maximum Output Power)',
          segments: ['GU'],
          sub1: `P_{out,max} = ${L.maxOutPt}${L.maxOutFoot} \\times S_P`,
          sub2: `P_{out,max} = ${f(mo.cm, 2)} \\times ${f(sol.SP, 1)} = \\mathbf{${f(mo.W, 0)}\\text{ W}}`,
          result: `${f(mo.W, 0)} W`,
          help: `العمود ${L.maxOutPt}${L.maxOutFoot} من نقطة التماس الموازية لخط الخرج إلى خط الخرج نفسه يمثل أقصى قدرة ميكانيكية متاحة على عمود المحرك.`,
        });
      } else if (item === 'maxOutkWHp') {
        steps.push({
          num: idx++,
          title: 'أقصى قدرة خارجة بالحصان والكيلوواط (Maximum h.p. & kW)',
          segments: ['GU'],
          sub1: `P_{out,max} = ${L.maxOutPt}${L.maxOutFoot} \\times S_P, \\qquad \\text{h.p.} = \\frac{\\text{kW}}{0.746}`,
          sub2: `P_{out,max} = ${f(mo.cm, 2)} \\times ${f(sol.SP / 1000, 3)} = \\mathbf{${f(mo.kW, 2)}\\text{ kW}} = \\mathbf{${f(mo.hp, 1)}\\text{ h.p.}}`,
          result: `${f(mo.hp, 1)} h.p. (${f(mo.kW, 2)} kW)`,
          help: 'في النظام البريطاني (والكتاب)، 1 حصان كهربائي (h.p.) = 746 W = 0.746 kW، لذا نقسم الكيلوواط على 0.746!',
        });
      } else if (item === 'maxPF') {
        const mp = sol.maxPf;
        steps.push({
          num: idx++,
          title: 'أقصى معامل قدرة (Maximum Power Factor)',
          segments: ['OW'],
          sub1: `\\cos\\phi_{max} = \\cos(\\angle ${L.maxPfPt}${L.origin}${L.voltAxis})`,
          sub2: `\\angle ${L.maxPfPt}${L.origin}${L.voltAxis} = ${f(mp.phiDeg, 2)}^\\circ \\implies \\cos\\phi_{max} = \\mathbf{${f(mp.pf, 3)}\\;\\text{lag}}`,
          result: `${f(mp.pf, 3)}`,
          help: `المماس المرسوم من نقطة الأصل ${L.origin} إلى الدائرة يصنع أصغر زاوية ممكنة φ_min = ${f(mp.phiDeg, 1)}° مع محور الجهد الرأسي، وبالتالي يُعطي أكبر قيمة ممكنة لمعامل القدرة cos φ_max!`,
        });
      } else if (item === 'slipAtMaxTrq') {
        steps.push({
          num: idx++,
          title: 'الانزلاق المناظر لأقصى عزم (Slip at Maximum Torque)',
          segments: ['QT', 'MT'],
          sub1: `s_{m} = \\frac{${L.maxTrqOut}${L.maxTrqFoot}}{${L.maxTrqPt}${L.maxTrqFoot}}`,
          sub2: `s_m = \\frac{${f(mt.outToTrqCm, 2)}}{${f(mt.cm, 2)}} = \\mathbf{${f(mt.slip, 3)} = ${f(mt.slip * 100, 1)}\\%}`,
          result: `${f(mt.slip, 3)} (${f(mt.slip * 100, 1)}%)`,
          help: `عند أقصى عزم، بنفس القاعدة (s = نحاس الدوار ÷ دخل الدوار)، نقسم المسافة بين خط الخرج وخط العزم (${L.maxTrqOut}${L.maxTrqFoot}) على الارتفاع الكلي لدخل الدوار (${L.maxTrqPt}${L.maxTrqFoot})!`,
        });
      } else if (item === 'extRotorR' && sol.extData) {
        const ed = sol.extData;
        steps.push({
          num: idx++,
          title: `المقاومة الخارجية المضافة لكل طور في الدوار (للحصول على ${f(ed.k * 100, 0)}% من T_FL)`,
          segments: ['RR1', 'OpR'],
          sub1: `\\begin{aligned} P_{ext,\\text{ph}} &= \\frac{${L.extPt}${L.extOut} \\times S_P}{3}, \\quad I_2' = ${L.nl}${L.extPt} \\times S_I \\\\ r_2' &= \\frac{P_{ext,\\text{ph}}}{(I_2')^2}, \\qquad r_2 = \\frac{r_2'}{K^2} \\end{aligned}`,
          sub2: `\\begin{aligned} P_{ext,\\text{ph}} &= \\frac{${f(ed.P_ext_total, 0)}}{3} = ${f(ed.P_ext_ph, 0)}\\text{ W/ph},\\quad I_2' = ${f(ed.I2pCm, 2)}\\times ${sol.scaleI} = ${f(ed.I2p, 2)}\\text{ A} \\\\ r_2' &= ${f(ed.r2p, 4)}\\ \\Omega \\implies r_2 = \\frac{${f(ed.r2p, 4)}}{${ed.K}^2} = \\mathbf{${f(ed.r2, 4)}\\ \\Omega/\\text{ph}} \\end{aligned}`,
          result: `${f(ed.r2, 4)} Ω/phase`,
          help: `لماذا نقسم على 3 ثم على (I₂′)² ثم على K²؟ لأن ${L.extPt} ${L.extOut}×S_P هي القدرة الكلية المبدّدة في المقاومات الخارجية الثلاثة؛ نقسم على 3 لنحصل على قدرة الطور الواحد، ثم P = I²R تعطينا المقاومة المنسوبة للثابت r₂′، ولأن نسبة اللفات K = N₁/N₂ = ${ed.K} نرجعها لجانب الدوار الحقيقي بالقسمة على K² = ${f(ed.K * ed.K, 2)}!`,
        });
        if (spec.id === 'ex-35-8') {
          steps.push({
            num: idx++,
            title: 'تيار ومعامل قدرة البدء بعد إضافة المقاومة الخارجية',
            segments: ['OR', 'RR0'],
            sub1: `I_{st,\\text{ext}} = ${L.origin}${L.extPt} \\times S_I, \\qquad \\cos\\phi_{st,\\text{ext}} = \\frac{${L.extPt}${L.extFoot}}{${L.origin}${L.extPt}}`,
            sub2: `\\begin{aligned} I_{st,\\text{ext}} &= ${f(ed.omCm, 2)} \\times ${sol.scaleI} = \\mathbf{${f(ed.Ist_ext, 2)}\\text{ A}} \\\\ \\cos\\phi_{st,\\text{ext}} &= \\frac{${f(ed.Mext.y, 2)}}{${f(ed.omCm, 2)}} = \\mathbf{${f(ed.pf_ext, 3)}\\;\\text{lag}} \\end{aligned}`,
            result: `${f(ed.Ist_ext, 1)} A  |  p.f. = ${f(ed.pf_ext, 3)}`,
            help: `انظر إلى الفائدة العملية المزدوجة لإضافة مقاومة الدوار! مقارنةً بالبدء المباشر (تيار القصر ${f(sol.ISN, 1)} A ومعامل قدرة 0.30)، قلّ تيار البدء إلى ${f(ed.Ist_ext, 1)} A وارتفع معامل القدرة إلى ${f(ed.pf_ext, 3)} مع مضاعفة عزم البدء إلى 200% من الحمل الكامل!`,
          });
        }
      }
    }

    return steps;
  }

  const REFERENCE_GUIDE = {
    letteringLegend: [
      { sym: 'O, OX, OY (V)', role: 'نقطة الأصل والمحور الأفقي ومحور الجهد الرأسي (ثابت في كل المسائل)' },
      { sym: "O', A", role: 'نقطة اللاحمل O′ (OO′ بزاوية φ₀) ونقطة القصر A (OA بزاوية φₛ)' },
      { sym: "O'D, D", role: 'القطر الأفقي الموازي لـ OX؛ والنقطة D هي الطرف الأيمن لنصف الدائرة' },
      { sym: "O'A, NC, C", role: 'خط الخرج O′A، العمود المنصّف NC (زاوية ∟)، ومركز الدائرة C على O′D' },
      { sym: 'AF, B, H', role: 'عمود القصر AF، تقاطعه مع O′D عند B (BF ثابتة، AB نحاس كلي)، ونقطة العزم H (AH دوار، HB ثابت)' },
      { sym: "O'H, AS, SP", role: 'خط العزم O′H، امتداد الخرج AS = P_out/S_P، والموازي SP ∥ O′A لتحديد P' },
      { sym: 'P, PL, E, K, J', role: 'نقطة الحمل الكامل P، العمود PL، التقاطع E مع O′A (خرج PE)، K مع O′H (عزم PK، نحاس دوار EK)، و J مع O′D' },
      { sym: 'M, T, Q', role: 'أقصى عزم (عند الحاجة): CM ⊥ O′H لتحديد M، العمود MT (أقصى عزم)، و Q على O′A للانزلاق QT/MT' },
      { sym: 'G, U', role: 'أقصى خرج (عند الحاجة): CG ⊥ O′A لتحديد G، والعمود GU = أقصى قدرة خارجة' },
      { sym: 'W, OW', role: 'أقصى معامل قدرة (عند الحاجة): مماس OW من O للدائرة، و cos φ_max = cos ∠WOY' },
      { sym: "Z, R, R₀, R₁, R₂", role: 'مقاومة الدوار الخارجية: امتداد Z (لـ 200% T_FL)، نقطة البدء R، O′R = I₂′، OR = I_st، R R₁ = فقد خارجي، R₁ R₂ = نحاس داخلي، R R₂ = عزم بدء' },
    ],
    symbols: [
      { sym: 'V_L', ar: 'جهد الخط الاسمي للمحرك (Line Voltage)', unit: 'V' },
      { sym: 'I_0, W_0, \\cos\\phi_0', ar: 'تيار وقدرة ومعامل قدرة اختبار اللاحمل (No-Load)', unit: 'A, W, —' },
      { sym: 'V_s, I_s, W_s', ar: 'جهد وتيار وقدرة اختبار القصر/حجز الدوار عند جهد مخفض', unit: 'V, A, W' },
      { sym: 'I_{SN}, W_{SN}', ar: 'تيار وقدرة القصر المناظران للجهد الاسمي الكامل', unit: 'A, W' },
      { sym: 'S_I', ar: 'مقياس رسم التيار (Current Scale): عدد الأمبيرات لكل 1 سم', unit: 'A/cm' },
      { sym: 'S_P', ar: 'مقياس القدرة الدقيق (Power Scale) = √3 · V_L · S_I', unit: 'W/cm' },
      { sym: 'P_2', ar: 'دخل الدوار (Air-gap power = العزم بوحدة synch. W)', unit: 'W' },
      { sym: 's', ar: 'الانزلاق (Slip) = (N_s − N) / N_s = نحاس الدوار ÷ دخل الدوار', unit: '— أو %' },
      { sym: 'K = N_1/N_2', ar: 'نسبة التحويل بين لفات الثابت والدوار لكل طور', unit: '—' },
      { sym: 'r_2, r_2\'', ar: 'المقاومة الخارجية المضافة لكل طور في الدوار (الحقيقية والمنسوبة)', unit: 'Ω/ph' },
    ],
    formulas: [
      { name: 'معامل قدرة اللاحمل والقصر', latex: '\\cos\\phi_0 = \\frac{W_0}{\\sqrt{3}\\,V_L I_0}, \\qquad \\cos\\phi_s = \\frac{W_s}{\\sqrt{3}\\,V_s I_s}' },
      { name: 'تحويل القصر للجهد الكامل', latex: 'I_{SN} = I_s \\cdot \\frac{V_L}{V_s}, \\qquad W_{SN} = W_s \\cdot \\left(\\frac{V_L}{V_s}\\right)^2' },
      { name: 'مقياس القدرة الدقيق', latex: 'S_P = \\sqrt{3}\\, V_L\\, S_I \\quad (\\text{W/cm})' },
      { name: 'المركز ونصف القطر (تحليلياً)', latex: 'x_C = \\frac{x_0+x_s}{2}+\\frac{(y_s-y_0)^2}{2(x_s-x_0)}, \\quad R = x_C - x_0' },
      { name: 'فصل مفقودات النحاس (AH/AB)', latex: '\\frac{AH}{HB} = \\frac{K^2 R_2}{R_1} \\quad \\text{أو} \\quad \\frac{AH}{AB} = \\frac{W_{SN}-W_0-3I_{SN}^2 R_1}{W_{SN}-W_0}' },
      { name: 'الأداء من العمود PL', latex: '\\cos\\phi = \\frac{PL}{OP},\\quad \\eta = \\frac{PE}{PL},\\quad s = \\frac{EK}{PK}' },
      { name: 'العزوم والخرج الأقصى ومعامل القدرة', latex: 'T_{st}=AH\\cdot S_P,\\quad T_{max}=MT\\cdot S_P,\\quad s_{m}=\\frac{QT}{MT},\\quad P_{max}=GU\\cdot S_P,\\quad \\cos\\phi_{max}=\\cos\\angle WOY' },
      { name: 'التحويل لعزم ميكانيكي', latex: 'N_s = \\frac{120f}{P},\\quad T(\\text{N}\\cdot\\text{m}) = \\frac{9.55\\, P_2}{N_s},\\quad T(\\text{kg}\\cdot\\text{m}) = \\frac{T}{9.81}' },
      { name: 'طريقة الواطميترين', latex: 'W_{\\text{total}} = W_1 + W_2 \\quad (\\text{أحدهما سالب إذا } \\cos\\phi < 0.5)' },
      { name: 'مقاومة الدوار الخارجية (R R₁)', latex: 'P_{ext,\\text{ph}} = \\frac{R R_1\\cdot S_P}{3},\\; I_2\'=O\'R\\cdot S_I,\\; r_2\' = \\frac{P_{ext,\\text{ph}}}{(I_2\')^2},\\; r_2 = \\frac{r_2\'}{K^2}' },
    ],
  };

  const ProblemsData = {
    PROBLEMS,
    buildPreSteps,
    buildPostSteps,
    REFERENCE_GUIDE,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProblemsData;
  }
  if (root) {
    root.ProblemsData = ProblemsData;
  }
})(typeof window !== 'undefined' ? window : globalThis);
