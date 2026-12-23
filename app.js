/* ==========================================================================
   app.js — Studio Controller, State Machine, KaTeX Renderer, Segment
   Highlighter & Help Popover Manager for All 17 Circle Diagram Tabs
   ========================================================================== */
(function () {
  'use strict';

  const ME = window.MathEngine;
  const PD = window.ProblemsData;
  const DraftingEngine = window.DraftingEngine;

  const TOOL_AR = {
    ruler: 'المسطرة الشفافة + القلم (Ruler3D + Pencil3D)',
    setsquare: 'المثلث القائم + القلم (SetSquare3D + Pencil3D)',
    compass: 'الفرجار المعدني (Compass3D)',
    protractor: 'المنقلة الشفافة + القلم (Protractor3D + Pencil3D)',
  };

  const state = {
    filter: 'all', // 'all' | 'example' | 'tutorial'
    activeId: PD.PROBLEMS[0].id,
    activeProblem: null,
    activeSol: null,
    activeDrawSteps: [],
    activeSegMap: {},
    pinnedSegKey: null,
    darkTheme: false,
    soundEnabled: false,
    viewMode: 'desktop', // 'desktop' | 'mobile'
    engine: null,
  };

  /* -------------------- DOM Helpers -------------------- */
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/([A-Z])'/g, '$1\u2032')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderLatex(tex, displayMode = true) {
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(tex, {
          displayMode,
          throwOnError: false,
          strict: false,
        });
      } catch (_) {
        return `<code class="mono">${escapeHtml(tex)}</code>`;
      }
    }
    return `<code class="mono">${escapeHtml(tex)}</code>`;
  }

  /* -------------------- Modals (Welcome Splash, '?' & Reference Guide) -------------------- */
  function closeWelcomeModal() {
    const el = $('welcomeModal');
    if (!el) return;
    el.classList.add('closing');
    setTimeout(() => {
      el.classList.remove('open', 'closing');
    }, 240);
  }

  function openHelpModal(title, bodyHtml) {
    $('helpModalTitle').innerHTML = `💡 ${escapeHtml(title)}`;
    $('helpModalBody').innerHTML = bodyHtml;
    $('helpModal').classList.add('open');
  }

  function closeHelpModal() {
    $('helpModal').classList.remove('open');
  }

  function openRefGuide() {
    const { letteringLegend = [], symbols, formulas } = PD.REFERENCE_GUIDE;
    const legendRows = letteringLegend
      .map(
        (l) => `
        <tr>
          <td class="mono" style="text-align:center;font-weight:800;color:var(--accent-text);white-space:nowrap;">${escapeHtml(l.sym)}</td>
          <td>${escapeHtml(l.role)}</td>
        </tr>`
      )
      .join('');
    const rows = symbols
      .map(
        (s) => `
        <tr>
          <td class="ltr" style="text-align:center;">${renderLatex(s.sym, false)}</td>
          <td>${escapeHtml(s.ar)}</td>
          <td class="mono" style="text-align:center;">${escapeHtml(s.unit)}</td>
        </tr>`
      )
      .join('');
    const fCards = formulas
      .map(
        (item) => `
        <div class="ref-formula-card">
          <div class="rf-name">${escapeHtml(item.name)}</div>
          <div class="rf-math">${renderLatex(item.latex, true)}</div>
        </div>`
      )
      .join('');
    $('refModalBody').innerHTML = `
      <h4 style="margin:0 0 8px;">نظام التسميات الموحد لجميع المسائل الـ 17 (وفق المثال 35.3)</h4>
      <table class="ref-table">
        <thead><tr><th>الحرف / القطعة</th><th>المعنى الموحد على الرسم</th></tr></thead>
        <tbody>${legendRows}</tbody>
      </table>
      <h4 style="margin:14px 0 8px;">أهم الرموز الكهربائية والوحدات</h4>
      <table class="ref-table">
        <thead><tr><th>الرمز</th><th>المعنى الهندسي</th><th>الوحدة</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <h4 style="margin:14px 0 10px;">ملخص القوانين الأساسية الموحدة لمخطط الدائرة</h4>
      <div class="ref-formulas-grid">${fCards}</div>
    `;
    $('refModal').classList.add('open');
  }

  function closeRefGuide() {
    $('refModal').classList.remove('open');
  }

  /* -------------------- Tab Navigation Rendering -------------------- */
  function renderTabs() {
    const strip = $('tabsStrip');
    const items = PD.PROBLEMS.filter((p) => state.filter === 'all' || p.group === state.filter);
    const parts = [];
    let dividerAdded = false;

    items.forEach((p) => {
      if (state.filter === 'all' && !dividerAdded && p.group === 'tutorial') {
        parts.push('<div class="tab-group-divider" aria-hidden="true"></div>');
        dividerAdded = true;
      }
      const isActive = p.id === state.activeId;
      const isFeatured = p.id === 'ex-35-3' || p.id === 'ex-35-4';
      const classes = [
        'problem-tab',
        isActive ? 'active' : '',
        isFeatured ? 'is-featured' : '',
        p.group === 'tutorial' ? 'is-tutorial' : '',
      ]
        .filter(Boolean)
        .join(' ');
      parts.push(`
        <button class="${classes}" type="button" data-id="${p.id}" role="tab" aria-selected="${isActive}">
          <span class="tab-code">${escapeHtml(p.shortLabel)}</span>
          <span class="tab-sub">${escapeHtml(p.navSub || '')}</span>
        </button>
      `);
    });
    strip.innerHTML = parts.join('');

    strip.querySelectorAll('.problem-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectProblem(btn.dataset.id);
      });
    });

    // Scroll active tab softly into view
    const activeBtn = strip.querySelector('.problem-tab.active');
    if (activeBtn && activeBtn.scrollIntoView) {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  /* -------------------- Select & Render a Problem -------------------- */
  function selectProblem(id) {
    const problem = PD.PROBLEMS.find((p) => p.id === id);
    if (!problem) return;
    state.activeId = id;
    state.activeProblem = problem;
    state.pinnedSegKey = null;

    // 1) Solve exact analytical geometry
    const sol = ME.solveProblem(problem);
    const drawSteps = ME.buildDrawingSteps(problem, sol);
    const segMap = ME.buildSegmentMap(problem, sol);
    const preSteps = PD.buildPreSteps(problem, sol);
    const postSteps = PD.buildPostSteps(problem, sol);

    state.activeSol = sol;
    state.activeDrawSteps = drawSteps;
    state.activeSegMap = segMap;

    // Update nav active states
    renderTabs();
    const grpLabel = problem.group === 'example' ? 'مثال محلول' : 'تمرين غير محلول';
    $('navSummary').textContent = `${grpLabel} · ${problem.shortLabel} · ${drawSteps.length} خطوة رسم ذرية`;

    // 2) Render Hero + Sections A, B, D
    renderHero(problem, sol);
    renderSectionA(problem);
    renderCalcSection('sectionBBody', preSteps, false);
    renderCalcSection('sectionDBody', postSteps, true);

    // 3) Load into 3D Drafting Engine
    state.engine.loadProblem(problem, sol, drawSteps, segMap);
    renderTimeline(drawSteps.length, drawSteps.length - 1, -1);
    renderInspector(drawSteps.length - 1, drawSteps.length);
  }

  function renderHero(p, sol) {
    const badgesHtml = (p.badges || [])
      .map((b) => `<span class="badge badge-${escapeHtml(b.type)}">${escapeHtml(b.text)}</span>`)
      .join('');
    const modeTag =
      p.construction === 'reverse'
        ? '<span class="badge badge-special">Reverse Construction (O′ + P)</span>'
        : '<span class="badge badge-info">Standard (NL + SC)</span>';
    const refTitle = p.group === 'tutorial' ? 'إجابة الكتاب المرجعية للتحقق' : 'نتائج الكتاب المرجعية';
    $('problemHero').innerHTML = `
      <div>
        <div class="badges-row">${badgesHtml}${modeTag}</div>
        <h2 class="hero-title">${escapeHtml(p.title)}</h2>
        <p class="hero-source">${escapeHtml(p.source)} · <span class="mono">Scale: 1 cm = ${sol.scaleI} A | S_P = ${sol.SP.toFixed(1)} W/cm | R = ${sol.R.toFixed(2)} cm</span></p>
      </div>
      <div class="book-ref-box">
        <div class="book-ref-label">${refTitle}</div>
        <div class="book-ref-val">${escapeHtml(p.bookRef)}</div>
      </div>
    `;
  }

  function renderSectionA(p) {
    const { motorRating, noLoad, shortCircuit, special } = p.givens;
    const renderList = (arr) => arr.map((x) => `<li class="ltr" style="text-align:left;">${escapeHtml(x)}</li>`).join('');
    const reqItems = p.requireds.map((r) => `<li>${escapeHtml(r)}</li>`).join('');

    const notesHtml = Object.values(p.notes || {})
      .filter(Boolean)
      .map((note) => {
        const isWarn = /سهو|مطبعي|فخ|تصحيح/.test(note);
        return `<div class="callout-banner ${isWarn ? 'warn' : ''}"><span>${isWarn ? '⚠️' : '💡'}</span><span>${escapeHtml(note)}</span></div>`;
      })
      .join('');

    $('sectionABody').innerHTML = `
      <div class="statement-box ltr" style="text-align:left;">${escapeHtml(p.statement)}</div>
      <div class="givens-grid">
        <div class="given-card">
          <h3><span>بيانات المحرك</span><span class="ltr" style="font-size:0.7rem;opacity:0.75;">Motor Rating</span></h3>
          <ul>${renderList(motorRating)}</ul>
        </div>
        <div class="given-card">
          <h3><span>اختبار اللاحمل</span><span class="ltr" style="font-size:0.7rem;opacity:0.75;">No-Load Test</span></h3>
          <ul>${renderList(noLoad)}</ul>
        </div>
        <div class="given-card">
          <h3><span>اختبار القصر / حجز الدوار</span><span class="ltr" style="font-size:0.7rem;opacity:0.75;">Blocked-Rotor</span></h3>
          <ul>${renderList(shortCircuit)}</ul>
        </div>
        <div class="given-card">
          <h3><span>شروط وملاحظات خاصة</span><span class="ltr" style="font-size:0.7rem;opacity:0.75;">Special Conditions</span></h3>
          <ul>${renderList(special)}</ul>
        </div>
      </div>
      <div class="requireds-box">
        <h3>المطاليب (Requireds)</h3>
        <ol>${reqItems}</ol>
      </div>
      ${notesHtml}
    `;
  }

  function renderCalcSection(containerId, steps, isPost) {
    const el = $(containerId);
    el.innerHTML = steps
      .map((st, idx) => {
        const segHtml =
          isPost && st.segments && st.segments.length
            ? `<div class="seg-badges">
                <span class="seg-badges-label">القطع على الرسم:</span>
                ${st.segments
                  .map((k) => {
                    const seg = state.activeSegMap[k];
                    const lbl = seg ? seg.label : k;
                    return `<button type="button" class="seg-badge" data-seg="${escapeHtml(k)}" title="مرّر لإضاءة القطعة ${escapeHtml(lbl)} على ورق المليمتر">${escapeHtml(lbl)}</button>`;
                  })
                  .join('')}
              </div>`
            : '';

        const resHtml =
          isPost && st.result
            ? `<div class="result-strip"><span>النتيجة التحليلية الدقيقة:</span><span class="res-val">${escapeHtml(st.result)}</span></div>`
            : '';

        const bookNoteHtml = st.bookNote
          ? `<div class="callout-banner warn" style="margin-top:2px;font-size:0.78rem;"><span>⚠️</span><span>${escapeHtml(st.bookNote)}</span></div>`
          : '';

        return `
          <article class="calc-step-card ${isPost ? 'is-final' : ''}" data-card-idx="${idx}">
            <div class="calc-step-head">
              <div class="calc-step-title-wrap">
                <span class="step-num-pill">${st.num}</span>
                <h3 class="calc-step-title">${escapeHtml(st.title)}</h3>
              </div>
              <button class="help-btn" type="button" data-help-idx="${idx}" title="شرح مبسّط لهذه الخطوة">?</button>
            </div>

            <div class="substep">
              <div class="substep-label"><span class="tag">${st.num}.1</span><span>القانون الرمزي أولاً (Symbolic Formula)</span></div>
              <div class="substep-math">${renderLatex(st.sub1, true)}</div>
            </div>

            <div class="substep">
              <div class="substep-label"><span class="tag">${st.num}.2</span><span>التعويض والنتيجة (Substitution &amp; Value)</span></div>
              <div class="substep-math">${renderLatex(st.sub2, true)}</div>
            </div>

            ${segHtml}
            ${resHtml}
            ${bookNoteHtml}
          </article>
        `;
      })
      .join('');

    // Wire '?' help buttons
    el.querySelectorAll('.help-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const st = steps[Number(btn.dataset.helpIdx)];
        if (!st) return;
        const mathPreview = `<div class="substep" style="margin-top:12px;"><div class="substep-math">${renderLatex(st.sub1, true)}</div></div>`;
        openHelpModal(
          `خطوة ${st.num}: ${st.title}`,
          `<p style="margin:0;">${escapeHtml(st.help)}</p>${mathPreview}`
        );
      });
    });

    // Wire segment hover / click highlighting (Section D)
    if (isPost) {
      el.querySelectorAll('.seg-badge').forEach((btn) => {
        const key = btn.dataset.seg;
        btn.addEventListener('mouseenter', () => {
          state.engine.setHighlightedSegments([key]);
        });
        btn.addEventListener('mouseleave', () => {
          state.engine.setHighlightedSegments(state.pinnedSegKey ? [state.pinnedSegKey] : []);
        });
        btn.addEventListener('click', () => {
          const allBadges = el.querySelectorAll('.seg-badge');
          if (state.pinnedSegKey === key) {
            state.pinnedSegKey = null;
            allBadges.forEach((b) => b.classList.remove('active'));
            state.engine.setHighlightedSegments([]);
          } else {
            state.pinnedSegKey = key;
            allBadges.forEach((b) => b.classList.toggle('active', b.dataset.seg === key));
            state.engine.setHighlightedSegments([key]);
            $('sectionC').scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        });
      });

      // Hovering whole step card softly lights ALL its segments
      el.querySelectorAll('.calc-step-card').forEach((card) => {
        const st = steps[Number(card.dataset.cardIdx)];
        if (!st || !st.segments || !st.segments.length) return;
        card.addEventListener('mouseenter', () => {
          if (!state.pinnedSegKey) {
            state.engine.setHighlightedSegments(st.segments);
          }
        });
        card.addEventListener('mouseleave', () => {
          if (!state.pinnedSegKey) {
            state.engine.setHighlightedSegments([]);
          }
        });
      });
    }
  }

  /* -------------------- Section C: Timeline & Step Inspector -------------------- */
  function renderTimeline(total, currentIdx, activeIdx) {
    const container = $('timelineDots');
    const html = [];
    for (let i = 0; i < total; i++) {
      const done = i < state.engine.completedCount;
      const isCur = activeIdx >= 0 ? i === activeIdx : i === currentIdx;
      const cls = ['timeline-step-btn', done ? 'done' : '', isCur ? 'current' : ''].filter(Boolean).join(' ');
      html.push(`<button type="button" class="${cls}" data-step="${i}" title="الانتقال إلى الخطوة ${i + 1}">${i + 1}</button>`);
    }
    container.innerHTML = html.join('');
    container.querySelectorAll('.timeline-step-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.engine.jumpToStep(Number(b.dataset.step), true);
      });
    });
  }

  function renderInspector(idx, total) {
    const ins = $('stepInspector');
    if (state.engine.completedCount === 0 && state.engine.activeStepIdx < 0) {
      ins.innerHTML = `
        <div class="inspector-main">
          <div class="inspector-meta">
            <span class="inspector-step-badge">0 / ${total}</span>
            <span class="inspector-tool-badge">ورق المليمتر جاهز للإنشاء</span>
          </div>
          <h3 class="inspector-title">اللوحة فارغة — اضغط «التالي» أو «تشغيل تلقائي» لبدء الرسم خطوة بخطوة</h3>
          <p class="inspector-narration">كل خطوة ترسم عنصراً هندسياً واحداً فقط باستخدام الأداة ثلاثية الأبعاد المناسبة (مسطرة، مثلث قائم، منقلة، فرجار، وقلم رصاص).</p>
        </div>
      `;
      return;
    }

    const safeIdx = Math.max(0, Math.min(total - 1, idx));
    const step = state.activeDrawSteps[safeIdx];
    if (!step) return;
    ins.innerHTML = `
      <div class="inspector-main">
        <div class="inspector-meta">
          <span class="inspector-step-badge">Step ${safeIdx + 1} / ${total}</span>
          <span class="inspector-tool-badge">${escapeHtml(TOOL_AR[step.tool] || step.tool)}</span>
          <span class="inspector-metrics">${escapeHtml(step.metrics || '')}</span>
        </div>
        <h3 class="inspector-title">${escapeHtml(step.title)}</h3>
        <p class="inspector-narration">${escapeHtml(step.narration)}</p>
      </div>
      <button id="inspectorHelpBtn" class="help-btn" type="button" title="شرح هندسي لهذه الخطوة">?</button>
    `;
    $('inspectorHelpBtn').addEventListener('click', () => {
      openHelpModal(
        `الخطوة ${safeIdx + 1}: ${step.title}`,
        `<p style="margin:0 0 10px;">${escapeHtml(step.help)}</p>
         <div class="substep"><div class="substep-label">الأداة المستخدمة والقياس الدقيق</div><div class="mono" style="font-size:0.82rem;color:var(--accent-text);">${escapeHtml(step.metrics || '')}</div></div>`
      );
    });
  }

  function syncPlaybackUI(info) {
    const playBtn = $('btnPlayAll');
    playBtn.innerHTML = info.isPlayingAll ? '⏸ إيقاف مؤقت' : '▶ تشغيل تلقائي';
    $('btnPrev').disabled = info.completedCount <= 0 && info.activeStepIdx < 0;
    $('btnNext').disabled = info.completedCount >= info.totalSteps && info.activeStepIdx < 0;

    $('camTopBtn').classList.toggle('active', info.cameraMode === 'top');
    $('camDeskBtn').classList.toggle('active', info.cameraMode === 'desk');

    renderTimeline(info.totalSteps, info.currentIdx, info.activeStepIdx);
    renderInspector(info.currentIdx, info.totalSteps);
  }

  /* -------------------- Bootstrap -------------------- */
  function init() {
    state.engine = new DraftingEngine($('draftingStage'), {
      onStateChange: syncPlaybackUI,
    });

    // Category filter pills
    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        state.filter = pill.dataset.filter;
        const visible = PD.PROBLEMS.filter((p) => state.filter === 'all' || p.group === state.filter);
        renderTabs();
        if (!visible.some((p) => p.id === state.activeId) && visible.length) {
          selectProblem(visible[0].id);
        }
      });
    });

    // Playback buttons
    $('btnPrev').addEventListener('click', () => state.engine.prevStep());
    $('btnNext').addEventListener('click', () => state.engine.nextStep());
    $('btnReplay').addEventListener('click', () => state.engine.replayStep());
    $('btnPlayAll').addEventListener('click', () => state.engine.togglePlayAll());
    $('btnResetSteps').addEventListener('click', () => state.engine.resetSteps());
    $('btnShowFull').addEventListener('click', () => {
      if (state.activeDrawSteps.length) {
        state.engine.jumpToStep(state.activeDrawSteps.length - 1, false);
      }
    });

    // Speed slider
    $('speedSlider').addEventListener('input', (e) => {
      const v = Number(e.target.value);
      state.engine.setSpeed(v);
      $('speedReadout').textContent = `${v.toFixed(v % 1 === 0 ? 1 : 2)}×`;
    });

    // Zoom / Pan reset
    $('btnZoomIn').addEventListener('click', () => state.engine.zoomBy(1.2));
    $('btnZoomOut').addEventListener('click', () => state.engine.zoomBy(0.83));
    $('btnResetView').addEventListener('click', () => state.engine.resetView());

    // Camera mode toggle
    $('camTopBtn').addEventListener('click', () => state.engine.setCameraMode('top'));
    $('camDeskBtn').addEventListener('click', () => state.engine.setCameraMode('desk'));

    // Sound toggle
    $('btnSoundToggle').addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      state.engine.setSoundEnabled(state.soundEnabled);
      $('soundIcon').textContent = state.soundEnabled ? '🔊' : '🔇';
      $('soundLabel').textContent = state.soundEnabled ? 'الصوت يعمل' : 'صوت الأدوات';
    });

    // View Mode (Desktop / Mobile) switcher
    const applyViewMode = (mode, persist = true) => {
      state.viewMode = mode === 'mobile' ? 'mobile' : 'desktop';
      document.body.classList.toggle('view-mobile', state.viewMode === 'mobile');
      document.body.classList.toggle('view-desktop', state.viewMode === 'desktop');
      const btnD = $('btnViewDesktop');
      const btnM = $('btnViewMobile');
      if (btnD) btnD.classList.toggle('active', state.viewMode === 'desktop');
      if (btnM) btnM.classList.toggle('active', state.viewMode === 'mobile');
      if (persist) {
        try { localStorage.setItem('cd_view_mode', state.viewMode); } catch (_) {}
      }
      // Recalculate canvas & 3D projection cleanly after layout reflow
      requestAnimationFrame(() => {
        if (state.engine) {
          state.engine.resize();
          state.engine.resetView();
        }
      });
      setTimeout(() => {
        if (state.engine) {
          state.engine.resize();
          state.engine.resetView();
        }
      }, 90);
    };

    const btnD = $('btnViewDesktop');
    const btnM = $('btnViewMobile');
    if (btnD) btnD.addEventListener('click', () => applyViewMode('desktop'));
    if (btnM) btnM.addEventListener('click', () => applyViewMode('mobile'));

    // Auto-select Mobile mode on narrow phone screens (unless user chose explicitly before)
    let savedMode = null;
    try { savedMode = localStorage.getItem('cd_view_mode'); } catch (_) {}
    if (savedMode === 'mobile' || savedMode === 'desktop') {
      applyViewMode(savedMode, false);
    } else if (window.innerWidth <= 768) {
      applyViewMode('mobile', false);
    } else {
      applyViewMode('desktop', false);
    }

    // Dark/Light Theme toggle
    $('btnThemeToggle').addEventListener('click', () => {
      state.darkTheme = !state.darkTheme;
      document.body.classList.toggle('theme-dark', state.darkTheme);
      document.body.classList.toggle('theme-light', !state.darkTheme);
      $('themeIcon').textContent = state.darkTheme ? '☀️' : '🌙';
      $('themeLabel').textContent = state.darkTheme ? 'فاتح' : 'داكن';
      state.engine.setDarkPaper(state.darkTheme);
    });

    // Modals (Welcome Splash, Quick Ref Guide, '?' Help)
    if ($('btnEnterStudio')) $('btnEnterStudio').addEventListener('click', closeWelcomeModal);
    if ($('welcomeModalClose')) $('welcomeModalClose').addEventListener('click', closeWelcomeModal);
    if ($('welcomeModal')) {
      $('welcomeModal').addEventListener('click', (e) => {
        if (e.target === $('welcomeModal')) closeWelcomeModal();
      });
    }

    $('btnRefGuide').addEventListener('click', openRefGuide);
    $('refModalClose').addEventListener('click', closeRefGuide);
    $('refModal').addEventListener('click', (e) => {
      if (e.target === $('refModal')) closeRefGuide();
    });

    $('helpModalClose').addEventListener('click', closeHelpModal);
    $('helpModal').addEventListener('click', (e) => {
      if (e.target === $('helpModal')) closeHelpModal();
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeWelcomeModal();
        closeHelpModal();
        closeRefGuide();
        return;
      }
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowLeft') {
        state.engine.nextStep(); // RTL-natural forward
      } else if (e.key === 'ArrowRight') {
        state.engine.prevStep();
      } else if (e.key === ' ') {
        const welcomeOpen = $('welcomeModal')?.classList.contains('open');
        const refOpen = $('refModal').classList.contains('open');
        const helpOpen = $('helpModal').classList.contains('open');
        if (!welcomeOpen && !refOpen && !helpOpen && document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          state.engine.togglePlayAll();
        }
      }
    });

    // Re-render KaTeX once CDN finishes if loaded late
    window.addEventListener('load', () => {
      if (state.activeProblem && window.katex) {
        renderCalcSection('sectionBBody', PD.buildPreSteps(state.activeProblem, state.activeSol), false);
        renderCalcSection('sectionDBody', PD.buildPostSteps(state.activeProblem, state.activeSol), true);
      }
    });

    // Load Example 35.3 initially!
    selectProblem(PD.PROBLEMS[0].id);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
