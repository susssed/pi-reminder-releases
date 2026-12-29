(() => {
  'use strict';

  const SKIN_KEY = 'pi_website_skin';
  const VALID_SKINS = new Set(['spatial-air', 'claude-paper', 'linear-dark', 'chambers']);
  const prefersReduced = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------------------
     1. Minimal 4-Dot Skin Switcher
     ---------------------------------------------------------------------- */
  function applySkin(skin, persist = true) {
    const resolved = VALID_SKINS.has(skin) ? skin : 'spatial-air';
    document.documentElement.setAttribute('data-skin', resolved);
    if (persist) { try { localStorage.setItem(SKIN_KEY, resolved); } catch (_) {} }
    document.querySelectorAll('[data-skin-set]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.skinSet === resolved ? 'true' : 'false');
    });
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      const colors = { 'spatial-air': '#f3f4f6', 'claude-paper': '#faf9f5', 'linear-dark': '#0e0e10', 'chambers': '#0d131e' };
      metaTheme.setAttribute('content', colors[resolved] || '#f3f4f6');
    }
  }

  function initSkins() {
    let initial = 'spatial-air';
    try {
      const saved = localStorage.getItem(SKIN_KEY);
      if (saved && VALID_SKINS.has(saved)) initial = saved;
    } catch (_) {}
    applySkin(initial, false);
    document.querySelectorAll('[data-skin-set]').forEach((btn) => {
      btn.addEventListener('click', () => applySkin(btn.dataset.skinSet, true));
    });
  }

  /* ----------------------------------------------------------------------
     2. Beat 1: Zero-Screenshot Fluid π Capsule + Clover Hero Stage
     ---------------------------------------------------------------------- */
  function initFluidHero() {
    const canvas = document.getElementById('fluid-canvas');
    const capsule = document.getElementById('pi-fluid');
    const listEl = document.getElementById('fluid-list');
    const countEl = document.getElementById('fluid-count');
    const headCountEl = document.getElementById('fluid-head-count');
    const statusEl = document.getElementById('fluid-status');
    const cloverEl = document.getElementById('fluid-clover');
    const glowEl = document.getElementById('fluid-glow');
    if (!canvas || !capsule || !listEl) return;

    const catalog = [
      { id: 'f1', ext: 'PDF', name: '星河物流_补充证据目录.pdf', kind: 'pdf' },
      { id: 'f2', ext: 'PDF', name: '财产保全裁定书_节选.pdf', kind: 'pdf' },
      { id: 'f3', ext: 'DOC', name: '诉讼费测算说明.docx', kind: 'doc' }
    ];

    let shelved = [];
    let mode = 'orb'; // orb | pillar | expanded | clover
    let hoverTimer = null;
    let userTouched = false;
    let pendingDrop = null;

    const dockBtns = Array.from(document.querySelectorAll('[data-fluid-mode]'));
    const setStatus = (t) => { if (statusEl) statusEl.textContent = t; };

    function render() {
      const n = shelved.length;
      if (countEl) { countEl.textContent = String(n); countEl.hidden = n === 0; }
      if (headCountEl) headCountEl.textContent = `暂存 ${n} 项`;
      capsule.dataset.state = mode === 'clover' ? 'orb' : (n === 0 ? 'orb' : mode);
      if (cloverEl) cloverEl.classList.toggle('is-open', mode === 'clover');

      dockBtns.forEach((b) => b.setAttribute('aria-pressed', b.dataset.fluidMode === mode ? 'true' : 'false'));
      document.querySelectorAll('.fluid-file-chip').forEach((el) => {
        el.classList.toggle('is-shelved', shelved.some((x) => x.id === el.dataset.fileId));
      });

      listEl.innerHTML = '';
      shelved.forEach((f) => {
        const row = document.createElement('div');
        row.className = 'fluid-cap-row';
        row.innerHTML = `<span class="file-badge ${f.kind === 'doc' ? 'doc' : ''}">${f.ext}</span><span class="fluid-cap-name">${f.name}</span><button type="button" class="fluid-cap-rm" aria-label="移出">×</button>`;
        row.querySelector('.fluid-cap-rm').addEventListener('click', (e) => {
          e.stopPropagation();
          userTouched = true;
          shelved = shelved.filter((x) => x.id !== f.id);
          if (shelved.length === 0) { mode = 'orb'; setStatus('最后一项移出后，自动缩回单个 π 球'); }
          else setStatus(`已移出「${f.name}」，原件保留不动`);
          render();
        });
        listEl.appendChild(row);
      });
    }

    function setMode(next, manual = true) {
      if (manual) userTouched = true;
      mode = next;
      if (next === 'orb') {
        shelved = [];
        setStatus('空架状态：桌面仅留一个安静的 π 球');
      } else if (next === 'pillar') {
        if (!shelved.length) shelved = [catalog[0], catalog[1]];
        setStatus('有文件时原地长出极窄液态胶囊柱，不遮挡阅读区');
      } else if (next === 'expanded') {
        if (!shelved.length) shelved = [catalog[0], catalog[1]];
        setStatus('悬停 0.15 秒向内展宽：查看全名、合拆 PDF 或拖出');
      } else if (next === 'clover') {
        setStatus('拖起文件或双击触发四叶草分流：复制、剪切、识别日程、文件工具');
      }
      render();
    }

    function stageFile(fid, label = '复制暂存') {
      userTouched = true;
      const target = catalog.find((x) => x.id === fid) || catalog.find((x) => !shelved.some((s) => s.id === x.id));
      if (!target) { mode = 'expanded'; setStatus('3 份虚构材料均已在架，可直接体验多 PDF 合并'); render(); return; }
      if (!shelved.some((x) => x.id === target.id)) shelved.push(target);
      mode = 'pillar';
      setStatus(`${label}「${target.name}」：原地长出液态胶囊柱，悬停可展宽`);
      render();
    }

    // Subtle pointer glow tracking inside hero canvas
    if (glowEl && !prefersReduced()) {
      canvas.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.18;
        const dy = (e.clientY - r.top - r.height / 2) * 0.18;
        glowEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
    }

    capsule.addEventListener('mouseenter', () => {
      userTouched = true;
      if (!shelved.length || mode === 'clover') return;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => { mode = 'expanded'; setStatus('悬停 0.15 秒向内展宽'); render(); }, prefersReduced() ? 0 : 150);
    });
    capsule.addEventListener('mouseleave', () => {
      clearTimeout(hoverTimer);
      if (shelved.length && mode === 'expanded') { mode = 'pillar'; setStatus('指针移开，平滑收拢回极窄胶囊柱'); render(); }
    });
    capsule.addEventListener('click', () => {
      userTouched = true;
      if (!shelved.length) setMode(mode === 'clover' ? 'orb' : 'clover', true);
      else setMode(mode === 'expanded' ? 'pillar' : 'expanded', true);
    });

    document.querySelectorAll('.fluid-file-chip').forEach((el) => {
      el.addEventListener('dragstart', (e) => { userTouched = true; pendingDrop = el.dataset.fileId; e.dataTransfer.setData('text/plain', el.dataset.fileId); });
      el.addEventListener('click', () => stageFile(el.dataset.fileId, '复制暂存'));
    });
    capsule.addEventListener('dragover', (e) => { e.preventDefault(); capsule.classList.add('is-drop-target'); });
    capsule.addEventListener('dragleave', () => capsule.classList.remove('is-drop-target'));
    capsule.addEventListener('drop', (e) => {
      e.preventDefault(); capsule.classList.remove('is-drop-target');
      stageFile(e.dataTransfer.getData('text/plain') || pendingDrop, '直投复制暂存');
    });

    if (cloverEl) {
      cloverEl.querySelectorAll('.petal').forEach((p) => {
        p.addEventListener('click', () => {
          const a = p.dataset.clover;
          if (a === 'copy') stageFile(pendingDrop, '四叶草 · 复制暂存');
          else if (a === 'cut') stageFile(pendingDrop, '四叶草 · 剪切暂存（需停留确认）');
          else { mode = 'orb'; setStatus(a === 'schedule' ? '识别文书日期候选，对照原文核对后入历' : '打开 PDF 合拆与转换工具'); render(); }
        });
      });
    }

    const mergeBtn = document.getElementById('fluid-merge');
    if (mergeBtn) mergeBtn.addEventListener('click', (e) => {
      e.stopPropagation(); userTouched = true;
      const pdfs = shelved.filter((x) => x.kind === 'pdf');
      setStatus(pdfs.length < 2 ? '再点左侧放入 1 份 PDF 即可体验合并' : `已预检 ${pdfs.length} 份虚构 PDF 并按序合并（原件保留不动）`);
    });
    const clearBtn = document.getElementById('fluid-clear');
    if (clearBtn) clearBtn.addEventListener('click', (e) => { e.stopPropagation(); setMode('orb', true); });

    dockBtns.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.fluidMode, true)));

    // Gentle auto-choreography loop until user interacts
    const seq = ['orb', 'pillar', 'expanded', 'clover'];
    let seqIdx = 0;
    render();
    if (!prefersReduced()) {
      setInterval(() => {
        if (userTouched) return;
        seqIdx = (seqIdx + 1) % seq.length;
        setMode(seq[seqIdx], false);
      }, 2800);
    }
  }

  /* ----------------------------------------------------------------------
     3. Beat 2: Redline Close-Up Drag & Spring Rebound
     ---------------------------------------------------------------------- */
  function initRedlineCloseup() {
    const redCard = document.getElementById('card-redline');
    const normalCard = document.getElementById('card-normal');
    const lanes = Array.from(document.querySelectorAll('.day-lane'));
    const fb = document.getElementById('redline-feedback');
    const msg = document.getElementById('redline-msg');
    const undoBtn = document.getElementById('redline-undo');
    if (!redCard || !normalCard || !lanes.length) return;

    let prevLane = '11/6';
    let currentLane = '11/6';

    function notify(text, state = 'neutral', showUndo = false) {
      if (msg) msg.textContent = text;
      if (fb) {
        fb.classList.toggle('is-warn', state === 'warn');
        fb.classList.toggle('is-ok', state === 'ok');
      }
      if (undoBtn) undoBtn.hidden = !showUndo;
    }

    function reboundRedline() {
      redCard.classList.remove('is-shaking');
      void redCard.offsetWidth;
      redCard.classList.add('is-shaking');
      notify('触发硬截止保护：【开庭】红线在日历中只读锁定，不可拖拽改期，须对照原文手动核改。', 'warn', false);
    }

    redCard.addEventListener('dragstart', (e) => { e.preventDefault(); reboundRedline(); });
    redCard.addEventListener('click', reboundRedline);

    normalCard.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', 'normal'); });
    normalCard.addEventListener('click', () => {
      const next = currentLane === '11/6' ? '11/9' : '11/6';
      moveNormalTo(next);
    });

    function moveNormalTo(day) {
      if (day === currentLane) return;
      const lane = lanes.find((l) => l.dataset.day === day);
      if (!lane) return;
      prevLane = currentLane;
      currentLane = day;
      lane.appendChild(normalCard);
      notify(`已将普通待办「整理补充证据目录」改期至 ${day}（虚构演示，不写入日历）。`, 'ok', true);
    }

    lanes.forEach((lane) => {
      lane.addEventListener('dragover', (e) => { e.preventDefault(); lane.classList.add('is-drop-over'); });
      lane.addEventListener('dragleave', () => lane.classList.remove('is-drop-over'));
      lane.addEventListener('drop', (e) => {
        e.preventDefault(); lane.classList.remove('is-drop-over');
        if (e.dataTransfer.getData('text/plain') === 'normal') moveNormalTo(lane.dataset.day);
      });
    });

    if (undoBtn) {
      undoBtn.addEventListener('click', () => {
        const target = prevLane;
        const lane = lanes.find((l) => l.dataset.day === target);
        if (lane) { currentLane = target; lane.appendChild(normalCard); }
        notify(`已撤销改期，回到 ${target}。`, 'neutral', false);
      });
    }
  }

  /* ----------------------------------------------------------------------
     4. Beat 3: Live ⌘K Glass Bar + 3 High-Frequency Slices
     ---------------------------------------------------------------------- */
  function calcCourtFees(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return null;
    let fee = 50;
    if (amount > 10000) {
      for (const [lo, hi, rate] of [[10000,100000,0.025],[100000,200000,0.02],[200000,500000,0.015],[500000,1000000,0.01],[1000000,2000000,0.009],[2000000,5000000,0.008],[5000000,10000000,0.007],[10000000,20000000,0.006],[20000000,Infinity,0.005]]) {
        if (amount > lo) fee += (Math.min(amount, hi) - lo) * rate;
      }
    }
    let pres = 30;
    if (amount > 1000 && amount <= 100000) pres = 30 + (amount - 1000) * 0.01;
    else if (amount > 100000) pres = Math.min(5000, 1020 + (amount - 100000) * 0.005);
    const fmt = (v) => '¥' + v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return { full: fmt(fee), half: fmt(fee / 2), pres: fmt(pres) };
  }

  function calcPeriodOffset(expr) {
    const m = expr.trim().match(/^(\d{4}-\d{2}-\d{2})\s+([+-])(\d+)([dmy天日月年]?)$/i);
    if (!m) return null;
    const [, dateStr, sign, countStr, rawUnit] = m;
    const [y, mo, d] = dateStr.split('-').map(Number);
    const t = new Date(Date.UTC(y, mo - 1, d));
    const delta = (sign === '-' ? -1 : 1) * Number(countStr);
    const u = (rawUnit || 'd').toLowerCase();
    if (u === 'd' || u === '天' || u === '日') t.setUTCDate(t.getUTCDate() + delta);
    else if (u === 'm' || u === '月') t.setUTCMonth(t.getUTCMonth() + delta);
    else if (u === 'y' || u === '年') t.setUTCFullYear(t.getUTCFullYear() + delta);
    const iso = (dt) => `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
    const wd = t.getUTCDay();
    let ext = '工作日（无需顺延）';
    if (sign === '+' && (wd === 0 || wd === 6)) {
      const e = new Date(t.getTime()); e.setUTCDate(e.getUTCDate() + (wd === 6 ? 2 : 1));
      ext = `遇周末参考顺延至 ${iso(e)}`;
    }
    return { natural: iso(t), ext };
  }

  function initCommandAndSlices() {
    const pills = Array.from(document.querySelectorAll('[data-slice]'));
    const panes = Array.from(document.querySelectorAll('[data-slice-pane]'));
    pills.forEach((p) => {
      p.addEventListener('click', () => {
        const key = p.dataset.slice;
        pills.forEach((x) => x.setAttribute('aria-selected', x === p ? 'true' : 'false'));
        panes.forEach((x) => { x.hidden = x.dataset.slicePane !== key; });
      });
    });

    const input = document.getElementById('live-cmd-input');
    const badge = document.getElementById('live-cmd-badge');
    const out = document.getElementById('live-cmd-output');
    if (!input || !out) return;

    function renderCmd(raw) {
      const q = raw.trim();
      if (/^fee\s+/i.test(q)) {
        if (badge) badge.textContent = '费用速算';
        const n = Number(q.replace(/^fee\s+/i, '').replace(/[,，_\s]/g, ''));
        const r = calcCourtFees(n);
        out.innerHTML = r
          ? `<div class="cmd-metrics"><div class="cmd-metric"><span>案件受理费（全额）</span><strong>${r.full}</strong></div><div class="cmd-metric"><span>简易／调解减半</span><strong>${r.half}</strong></div><div class="cmd-metric"><span>财产保全申请费</span><strong>${r.pres}</strong></div></div>`
          : `<div style="font-size:14px;color:var(--ink-secondary);">请输入标的金额，例如 <code>fee 350000</code></div>`;
        return;
      }
      if (/^p\s+/i.test(q)) {
        if (badge) badge.textContent = '期间推算';
        const r = calcPeriodOffset(q.replace(/^p\s+/i, ''));
        out.innerHTML = r
          ? `<strong class="tabular" style="font-size:20px;">${r.natural}</strong><span style="font-size:13px;color:var(--ink-secondary);">${r.ext} · 起算日须对照送达回证核实</span>`
          : `<div style="font-size:14px;color:var(--ink-secondary);">格式示例：<code>p 2026-05-01 +15d</code></div>`;
        return;
      }
      if (badge) badge.textContent = '语义胶囊';
      const t = q.replace(/^>\s*/, '');
      const caps = [];
      const cm = t.match(/#([^\s]+)/); if (cm) caps.push({ l: `案号 · ${cm[1]}`, r: false });
      const wm = t.match(/@([^\s]+)/); if (wm) caps.push({ l: `等待 · ${wm[1]}`, r: false });
      const tm = t.match(/(今天|明天|后天|\d{1,2}月\d{1,2}日)(\s*\d{1,2}:\d{2})?/); if (tm) caps.push({ l: `计划 · ${tm[0]}`, r: false });
      if (/红线|开庭|上诉|举证|续封/.test(t)) caps.push({ l: '硬截止红线', r: true });
      out.innerHTML = `
        <div style="font-size:15px;font-weight:600;">${t || '输入一句待办体验语义拆解'}</div>
        <div class="capsule-row">${caps.map((c) => `<span class="sem-capsule${c.r ? ' redline' : ''}">${c.l}</span>`).join('')}</div>
      `;
    }

    input.addEventListener('input', () => renderCmd(input.value));
    document.querySelectorAll('[data-cmd-fill]').forEach((b) => {
      b.addEventListener('click', () => { input.value = b.dataset.cmdFill; renderCmd(input.value); input.focus(); });
    });

    // Global ⌘K shortcut focuses the live bar smoothly!
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const sec = document.getElementById('command');
        if (sec) sec.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'center' });
        pills.forEach((p) => p.setAttribute('aria-selected', p.dataset.slice === 'omnibox' ? 'true' : 'false'));
        panes.forEach((p) => { p.hidden = p.dataset.slicePane !== 'omnibox'; });
        setTimeout(() => input.focus(), 180);
      }
    });

    renderCmd(input.value);
  }

  /* ----------------------------------------------------------------------
     5. Beat 4: Offline Local Model · Zero-Cloud Interactive Stage
     ---------------------------------------------------------------------- */
  function initOfflineStage() {
    const toggle = document.getElementById('offline-toggle');
    const toggleText = document.getElementById('offline-toggle-text');
    const zeroBadge = document.getElementById('offline-zero-badge');
    const pipeIn = document.getElementById('pipe-in');
    const pipeOut = document.getElementById('pipe-out');
    const sampleBtns = Array.from(document.querySelectorAll('[data-offline-sample]'));
    if (!toggle || !pipeIn || !pipeOut) return;

    let offlineOn = true;
    const samples = {
      summons: {
        inHtml: `<small>输入原件（仅停留本机）</small><strong>星河物流_开庭传票.pdf</strong><p>本机 OCR 直接读取文字层与扫描页，无需配置 API Key。</p>`,
        outHtml: `<small>输出待核对草稿</small><strong>11 月 6 日 09:30 · 第三审判庭</strong><p>案号 （2026）粤0304民初108号 · 需人工核对后写入日历。</p>`
      },
      note: {
        inHtml: `<small>输入随手记（仅停留本机）</small><strong>“明天下午三点半到前海法院交补充证据”</strong><p>内置轻量本地小模型断网即可解析时间与地点。</p>`,
        outHtml: `<small>输出待核对草稿</small><strong>明天 15:30 · 前海法院</strong><p>本机日期规则拆解时间，未确认前仅留本机草稿。</p>`
      }
    };

    toggle.addEventListener('click', () => {
      offlineOn = !offlineOn;
      toggle.setAttribute('aria-pressed', offlineOn ? 'true' : 'false');
      if (toggleText) toggleText.textContent = offlineOn ? '断网飞行模式 · 已开启' : '联网状态 · 默认仍走本机引擎';
      if (zeroBadge) zeroBadge.textContent = offlineOn ? '● 网络请求 0 次 · 云端上传 0 KB' : '● 默认零上云 · 云端服务须当次独立授权';
    });

    sampleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.offlineSample;
        sampleBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        const s = samples[key];
        if (!s) return;
        pipeIn.innerHTML = s.inHtml;
        pipeOut.innerHTML = s.outHtml;
      });
    });
  }

  /* ----------------------------------------------------------------------
     6. Guide Page (guide.html)
     ---------------------------------------------------------------------- */
  function initGuidePage() {
    const stage = document.getElementById('guide-stage');
    const navList = document.getElementById('guide-nav');
    if (!stage || !navList || !window.PI_GUIDE_LESSONS) return;

    const lessons = window.PI_GUIDE_LESSONS;
    const video = document.getElementById('guide-video');
    const titleEl = document.getElementById('guide-lesson-title');
    const subEl = document.getElementById('guide-lesson-sub');
    const counterEl = document.getElementById('guide-step-counter');
    const chapterStrip = document.getElementById('guide-chapters');
    const notesGrid = document.getElementById('guide-notes');
    const locEl = document.getElementById('guide-location-text');
    const prevBtn = document.getElementById('guide-prev');
    const nextBtn = document.getElementById('guide-next');
    let catalogMap = {}, currentIndex = 0;

    const fmt = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s)) % 60).padStart(2, '0')}`;

    function syncChapter() {
      if (!video || !chapterStrip) return;
      const btns = Array.from(chapterStrip.querySelectorAll('.chapter-btn'));
      let active = 0;
      btns.forEach((b, i) => { if (Number(b.dataset.sec) <= (video.currentTime || 0) + 0.12) active = i; });
      btns.forEach((b, i) => b.classList.toggle('is-active', i === active));
    }

    function renderLesson(idx, updateHash = true) {
      currentIndex = Math.max(0, Math.min(lessons.length - 1, idx));
      const lesson = lessons[currentIndex];
      const meta = catalogMap[lesson.id];
      const chapters = (meta && meta.chapters) ? meta.chapters : lesson.chapters;

      if (titleEl) titleEl.textContent = lesson.title;
      if (subEl) subEl.textContent = lesson.subtitle;
      if (counterEl) counterEl.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(lessons.length).padStart(2, '0')}`;
      if (locEl) locEl.textContent = `软件入口：${lesson.location}`;
      navList.querySelectorAll('.guide-nav-btn').forEach((b, i) => b.setAttribute('aria-current', i === currentIndex ? 'true' : 'false'));

      if (video) {
        const src = `assets/tutorials/${lesson.id}.mp4`;
        if (video.getAttribute('src') !== src) { video.setAttribute('src', src); video.load(); }
        if (!prefersReduced()) video.play().catch(() => {});
      }

      if (chapterStrip) {
        chapterStrip.innerHTML = '';
        chapters.forEach((ch, ci) => {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'chapter-btn' + (ci === 0 ? ' is-active' : '');
          b.dataset.sec = String(ch.seconds);
          b.innerHTML = `<span class="chapter-time">${fmt(ch.seconds)}</span><span class="chapter-title">${ch.title}</span>`;
          b.addEventListener('click', () => { if (!video) return; video.currentTime = Number(ch.seconds); video.play().catch(() => {}); syncChapter(); });
          chapterStrip.appendChild(b);
        });
      }

      if (notesGrid) {
        notesGrid.innerHTML = '';
        lesson.notes.forEach(([h, p]) => {
          const card = document.createElement('div');
          card.className = 'guide-note-card';
          card.innerHTML = `<strong>${h}</strong><p>${p}</p>`;
          notesGrid.appendChild(card);
        });
      }
      if (prevBtn) prevBtn.disabled = currentIndex === 0;
      if (nextBtn) nextBtn.disabled = currentIndex === lessons.length - 1;
      if (updateHash) history.replaceState(null, '', `#${lesson.id}`);
    }

    let lastGroup = '';
    lessons.forEach((lesson, idx) => {
      if (lesson.group !== lastGroup) {
        lastGroup = lesson.group;
        const g = document.createElement('div'); g.className = 'guide-group-title'; g.textContent = lesson.group;
        navList.appendChild(g);
      }
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'guide-nav-btn';
      b.innerHTML = `<span class="guide-nav-idx">${idx + 1}</span><span class="guide-nav-label">${lesson.title}</span>`;
      b.addEventListener('click', () => renderLesson(idx, true));
      navList.appendChild(b);
    });

    if (video) video.addEventListener('timeupdate', syncChapter);
    if (prevBtn) prevBtn.addEventListener('click', () => renderLesson(currentIndex - 1, true));
    if (nextBtn) nextBtn.addEventListener('click', () => renderLesson(currentIndex + 1, true));

    const hashId = (window.location.hash || '').replace(/^#/, '');
    const startIdx = Math.max(0, lessons.findIndex((l) => l.id === hashId));
    fetch('assets/tutorials/catalog.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((doc) => { if (doc && doc.lessons) catalogMap = doc.lessons; })
      .catch(() => {})
      .finally(() => renderLesson(startIdx, false));
  }

  /* ----------------------------------------------------------------------
     7. Scroll Reveal
     ---------------------------------------------------------------------- */
  function initReveal() {
    const nodes = Array.from(document.querySelectorAll('.reveal'));
    if (!nodes.length) return;
    if (prefersReduced() || !('IntersectionObserver' in window)) {
      nodes.forEach((n) => n.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.08 });
    nodes.forEach((n) => io.observe(n));
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSkins();
    initFluidHero();
    initRedlineCloseup();
    initCommandAndSlices();
    initOfflineStage();
    initGuidePage();
    initReveal();
  });
})();
