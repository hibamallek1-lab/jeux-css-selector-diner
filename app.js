(function () {
  "use strict";

  const STORE_KEY = "css-selector-diner-progress-v1";
  const ITEM_SELECTOR = "plate, bento, apple, orange, pickle";

  const $ = (sel) => document.querySelector(sel);

  const els = {
    scene: $("#scene"),
    overlay: $("#overlay"),
    task: $("#task"),
    chip: $("#level-chip"),
    levelName: $("#level-name"),
    feedback: $("#feedback"),
    input: $("#selector-input"),
    checkBtn: $("#btn-check"),
    ruleSel: $("#rule-sel"),
    hintBtn: $("#btn-hint"),
    hintBox: $("#hint-box"),
    hintText: $("#hint-text"),
    solutionLine: $("#solution-line"),
    solutionCode: $("#solution-code"),
    revealBtn: $("#btn-reveal"),
    useSolutionBtn: $("#btn-use-solution"),
    htmlViewer: $("#html-viewer"),
    hoverLabel: $(".hover-label"),
    hoverCode: $("#hover-code"),
    cheatList: $("#cheat-list"),
    progressLabel: $("#progress-label"),
    progressTrack: $("#progress-track"),
    progressFill: $("#progress-fill"),
    levelsBtn: $("#btn-levels"),
    howtoBtn: $("#btn-howto"),
    levelsModal: $("#levels-modal"),
    levelsGrid: $("#levels-grid"),
    levelsSummary: $("#levels-summary"),
    resetBtn: $("#btn-reset"),
    closeLevelsBtn: $("#btn-close-levels"),
    welcomeModal: $("#welcome-modal"),
    welcomeCloseBtn: $("#btn-welcome-close"),
    finishModal: $("#finish-modal"),
    playAgainBtn: $("#btn-play-again"),
    finishCloseBtn: $("#btn-finish-close")
  };

  const state = {
    level: 0,
    completed: new Set(),
    introSeen: false,
    locked: false,
    liveEls: [],
    mode: "idle",
    missedEls: [],
    hoverEl: null,
    advanceTimer: null
  };

  const CHEAT = [
    { ex: "plate", desc: "Element — every <plate> element" },
    { ex: "#fancy", desc: 'ID — the element with id="fancy"' },
    { ex: ".small", desc: 'Class — every element with class="small"' },
    { ex: "orange.small", desc: "Element + class — small oranges only" },
    { ex: "*", desc: "Universal — every element" },
    { ex: "#fancy apple", desc: "Descendant — apples inside #fancy" },
    { ex: "plate > pickle", desc: "Child — pickles directly inside a plate" },
    { ex: "apple + pickle", desc: "Next sibling — a pickle right after an apple" },
    { ex: "apple ~ pickle", desc: "All following siblings — every pickle after an apple" },
    { ex: ":first-child", desc: "First child of its parent" },
    { ex: ":last-child", desc: "Last child of its parent" },
    { ex: ":nth-child(3)", desc: "The 3rd child of its parent" },
    { ex: ":nth-child(even)", desc: "Even-numbered children (2n)" },
    { ex: ":nth-child(3n)", desc: "Every 3rd child" },
    { ex: ":first-of-type", desc: "First sibling of its element type" },
    { ex: ":last-of-type", desc: "Last sibling of its element type" },
    { ex: ":nth-of-type(2)", desc: "2nd sibling of its element type" },
    { ex: ":only-child", desc: "An element with no siblings" },
    { ex: ":empty", desc: "Elements with no children or text" },
    { ex: ":not(.small)", desc: "Everything that is not .small" },
    { ex: "[spicy]", desc: "Elements with a spicy attribute" },
    { ex: '[size="large"]', desc: 'Attribute equal to "large"' },
    { ex: '[name^="sour"]', desc: 'Attribute starts with "sour"' },
    { ex: '[name*="dill"]', desc: 'Attribute contains "dill"' }
  ];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  function extractSelector(raw) {
    let s = String(raw || "").trim();
    const brace = s.indexOf("{");
    if (brace !== -1) s = s.slice(0, brace).trim();
    s = s.replace(/;+\s*$/, "").trim();
    return s;
  }

  function pathOf(el, root) {
    const path = [];
    while (el && el !== root) {
      const parent = el.parentElement;
      if (!parent) return null;
      path.unshift(Array.prototype.indexOf.call(parent.children, el));
      el = parent;
    }
    return el === root ? path.join("/") : null;
  }

  function elByPath(root, path) {
    let el = root;
    for (const part of String(path).split("/")) {
      el = el.children[Number(part)];
      if (!el) return null;
    }
    return el;
  }

  function expectedPaths() {
    const lvl = LEVELS[state.level];
    const temp = document.createElement("div");
    temp.innerHTML = lvl.html;
    const found = Array.from(temp.querySelectorAll(lvl.answer));
    return new Set(found.map((el) => pathOf(el, temp)));
  }

  function inlineMarkup(el) {
    const tag = el.tagName.toLowerCase();
    let attrs = "";
    for (const a of el.attributes) attrs += a.value === "" ? " " + a.name : ` ${a.name}="${a.value}"`;
    const open = `<${tag}${attrs}>`;
    const close = `</${tag}>`;
    const kids = Array.from(el.children);
    if (!kids.length) return open + close;
    if (el.children.length) {
      const full = open + kids.map(inlineMarkup).join("") + close;
      if (full.length <= 90) return full;
    }
    return open + "…" + close;
  }

  function tagOpenHTML(el) {
    const tag = el.tagName.toLowerCase();
    let out = '<span class="t-punct">&lt;</span><span class="t-tag">' + tag + "</span>";
    for (const attr of el.attributes) {
      out += ' <span class="t-attr">' + esc(attr.name) + "</span>";
      if (attr.value !== "") out += '<span class="t-punct">=</span><span class="t-val">"' + esc(attr.value) + '"</span>';
    }
    out += '<span class="t-punct">&gt;</span>';
    return out;
  }

  function prettyLines(el, depth) {
    const pad = "  ".repeat(depth);
    const tag = el.tagName.toLowerCase();
    const close = '<span class="t-punct">&lt;/</span><span class="t-tag">' + tag + '</span><span class="t-punct">&gt;</span>';
    const kids = Array.from(el.children);
    if (!kids.length) return [pad + tagOpenHTML(el) + close];
    const lines = [pad + tagOpenHTML(el)];
    for (const kid of kids) lines.push(...prettyLines(kid, depth + 1));
    lines.push(pad + close);
    return lines;
  }

  function renderViewer(lvl) {
    const temp = document.createElement("div");
    temp.innerHTML = lvl.html;
    const lines = [];
    for (const child of Array.from(temp.children)) lines.push(...prettyLines(child, 0));
    els.htmlViewer.innerHTML = lines.join("\n");
  }

  function renderOverlay() {
    els.overlay.innerHTML = "";
    const sceneRect = els.scene.getBoundingClientRect();

    const addRing = (el, cls) => {
      if (!el || !els.scene.contains(el)) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const ring = document.createElement("div");
      ring.className = "ring " + cls + " ring-" + el.tagName.toLowerCase();
      const pad = 6;
      ring.style.left = r.left - sceneRect.left - pad + "px";
      ring.style.top = r.top - sceneRect.top - pad + "px";
      ring.style.width = r.width + pad * 2 + "px";
      ring.style.height = r.height + pad * 2 + "px";
      els.overlay.appendChild(ring);
    };

    if (state.mode === "ok") {
      state.liveEls.forEach((el) => addRing(el, "ok"));
    } else if (state.mode === "bad") {
      state.liveEls.forEach((el) => addRing(el, "bad"));
      state.missedEls.forEach((el) => addRing(el, "missed"));
    } else if (state.mode === "live") {
      state.liveEls.forEach((el) => addRing(el, "live"));
    }
    if (state.hoverEl) addRing(state.hoverEl, "hover");
  }

  function burstSparks(targets) {
    const sceneRect = els.scene.getBoundingClientRect();
    const colors = ["#ffd166", "#ff6b5b", "#8be28b", "#7cc4ff", "#f6ead8"];
    targets.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const cx = r.left - sceneRect.left + r.width / 2;
      const cy = r.top - sceneRect.top + r.height / 2;
      const count = 10;
      for (let i = 0; i < count; i++) {
        const spark = document.createElement("span");
        spark.className = "spark";
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const dist = 40 + Math.random() * 50;
        const color = colors[i % colors.length];
        spark.style.left = cx + "px";
        spark.style.top = cy + "px";
        spark.style.background = color;
        spark.style.boxShadow = "0 0 8px " + color;
        spark.style.setProperty("--dx", Math.cos(angle) * dist + "px");
        spark.style.setProperty("--dy", Math.sin(angle) * dist + "px");
        els.overlay.appendChild(spark);
        setTimeout(() => spark.remove(), 760);
      }
    });
  }

  function setFeedback(text, kind) {
    els.feedback.textContent = text || "";
    els.feedback.className = "feedback" + (kind ? " " + kind : "");
  }

  function updateRulePreview(raw) {
    const sel = extractSelector(raw);
    if (!sel) {
      els.ruleSel.textContent = "selector";
      els.ruleSel.className = "rule-sel placeholder";
      return;
    }
    let valid = true;
    try {
      els.scene.querySelectorAll(sel);
    } catch (e) {
      valid = false;
    }
    els.ruleSel.textContent = sel;
    els.ruleSel.className = "rule-sel" + (valid ? "" : " invalid");
  }

  function onInput() {
    if (state.locked) return;
    state.mode = "live";
    state.missedEls = [];
    const sel = extractSelector(els.input.value);
    let matched = [];
    if (sel) {
      try {
        matched = Array.from(els.scene.querySelectorAll(sel));
      } catch (e) {
        matched = [];
      }
    }
    state.liveEls = matched;
    updateRulePreview(els.input.value);
    setFeedback("", null);
    renderOverlay();
  }

  function check() {
    if (state.locked) return;
    const sel = extractSelector(els.input.value);
    if (!sel) {
      setFeedback("Type a selector first, then press Enter.", "bad");
      els.input.focus({ preventScroll: true });
      return;
    }

    let matched;
    try {
      matched = Array.from(els.scene.querySelectorAll(sel));
    } catch (e) {
      state.mode = "bad";
      state.liveEls = [];
      state.missedEls = [];
      renderOverlay();
      setFeedback("That's not a valid selector — check for typos, quotes or missing brackets.", "bad");
      els.input.focus({ preventScroll: true });
      return;
    }

    const exp = expectedPaths();
    const matchedPaths = matched.map((el) => pathOf(el, els.scene));
    const matchedSet = new Set(matchedPaths);
    const extra = matchedPaths.filter((p) => !exp.has(p));
    const missing = Array.from(exp).filter((p) => !matchedSet.has(p));

    state.liveEls = matched;

    if (extra.length === 0 && missing.length === 0) {
      win(sel, matched);
      return;
    }

    state.mode = "bad";
    state.liveEls = matched.filter((el, idx) => !exp.has(matchedPaths[idx]));
    state.missedEls = missing.map((p) => elByPath(els.scene, p)).filter(Boolean);
    renderOverlay();

    let msg;
    if (matched.length === 0) {
      msg = "No matches — check the tag names, classes and ids in the HTML viewer.";
    } else if (extra.length === 0) {
      msg =
        "So close! Your selector matches " +
        matched.length +
        " of " +
        exp.size +
        " — " +
        missing.length +
        " item" +
        (missing.length === 1 ? " is" : "s are") +
        " still missing (dashed rings).";
    } else if (missing.length === 0) {
      msg =
        "Too many! Your selector matches " +
        matched.length +
        " items, but only " +
        exp.size +
        " " +
        (exp.size === 1 ? "is" : "are") +
        " right (red rings).";
    } else {
      msg =
        "Not quite — " +
        matched.length +
        " matched, " +
        exp.size +
        " needed. Red rings are wrong picks, dashed rings are missed ones.";
    }
    setFeedback(msg, "bad");
  }

  function win(sel, matched) {
    state.mode = "ok";
    state.missedEls = [];
    state.locked = true;
    els.input.readOnly = true;
    state.completed.add(state.level);
    saveProgress();
    updateHeader();

    const isLast = state.level === LEVELS.length - 1;
    setFeedback(
      "Correct! " +
        sel +
        " selects " +
        matched.length +
        " item" +
        (matched.length === 1 ? "" : "s") +
        "." +
        (isLast ? " You cleared the final boss!" : " Next level coming up…"),
      "ok"
    );
    renderOverlay();
    burstSparks(matched);

    const solvedLevel = state.level;
    clearTimeout(state.advanceTimer);
    state.advanceTimer = setTimeout(() => {
      if (state.level !== solvedLevel) return;
      if (isLast) openFinish();
      else loadLevel(solvedLevel + 1);
    }, 1300);
  }

  function loadLevel(index) {
    clearTimeout(state.advanceTimer);
    state.level = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = LEVELS[state.level];

    state.locked = false;
    state.mode = "idle";
    state.liveEls = [];
    state.missedEls = [];
    state.hoverEl = null;

    els.chip.textContent = "Level " + (state.level + 1) + " / " + LEVELS.length;
    els.levelName.textContent = lvl.name;
    els.task.textContent = lvl.task;
    els.scene.className = "scene" + (lvl.tableClass ? " " + lvl.tableClass : "");
    els.scene.innerHTML = lvl.html;
    els.input.value = "";
    els.input.readOnly = false;
    els.ruleSel.textContent = "selector";
    els.ruleSel.className = "rule-sel placeholder";
    setFeedback("", null);
    resetHint();
    renderViewer(lvl);
    resetHoverBar();
    renderOverlay();
    updateHeader();
    saveProgress();
    els.input.focus({ preventScroll: true });
  }

  function updateHeader() {
    els.progressLabel.textContent =
      "Level " + (state.level + 1) + " of " + LEVELS.length + " · " + state.completed.size + " solved";
    const pct = Math.round((state.completed.size / LEVELS.length) * 100);
    els.progressFill.style.width = pct + "%";
    els.progressTrack.setAttribute("aria-valuenow", String(pct));
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        STORE_KEY,
        JSON.stringify({
          completed: Array.from(state.completed),
          current: state.level,
          introSeen: state.introSeen
        })
      );
    } catch (e) {
      /* storage unavailable — the game still works */
    }
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Array.isArray(data.completed)) {
        data.completed.forEach((n) => {
          if (Number.isInteger(n) && n >= 0 && n < LEVELS.length) state.completed.add(n);
        });
      }
      if (Number.isInteger(data.current) && data.current >= 0 && data.current < LEVELS.length) {
        state.level = data.current;
      }
      state.introSeen = Boolean(data.introSeen);
    } catch (e) {
      /* corrupted progress — start fresh */
    }
  }

  function resetHint() {
    const lvl = LEVELS[state.level];
    els.hintBox.hidden = true;
    els.hintBtn.setAttribute("aria-expanded", "false");
    els.hintText.textContent = lvl.hint;
    els.solutionCode.textContent = lvl.solution;
    els.solutionLine.hidden = true;
    els.revealBtn.hidden = false;
    els.useSolutionBtn.hidden = true;
  }

  function toggleHint() {
    const willOpen = els.hintBox.hidden;
    els.hintBox.hidden = !willOpen;
    els.hintBtn.setAttribute("aria-expanded", String(willOpen));
  }

  function resetHoverBar() {
    els.hoverLabel.textContent = "Hover an item";
    els.hoverCode.textContent = "to see its HTML markup";
  }

  function buildCheat() {
    els.cheatList.innerHTML = "";
    CHEAT.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cheat-row";
      btn.title = "Put this example in the editor";
      btn.innerHTML = '<code class="cheat-ex">' + esc(item.ex) + '</code><span class="cheat-desc">' + esc(item.desc) + "</span>";
      btn.addEventListener("click", () => {
        if (state.locked) return;
        els.input.value = item.ex;
        onInput();
        els.input.focus({ preventScroll: true });
      });
      els.cheatList.appendChild(btn);
    });
  }

  function buildLevelsGrid() {
    els.levelsGrid.innerHTML = "";
    LEVELS.forEach((lvl, i) => {
      const done = state.completed.has(i);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-btn" + (done ? " done" : "") + (i === state.level ? " current" : "");
      btn.title = (i + 1) + ". " + lvl.name + " — " + lvl.task;
      btn.setAttribute("aria-label", "Level " + (i + 1) + ", " + lvl.name + (done ? ", solved" : ""));
      btn.innerHTML = '<span class="level-num">' + (i + 1) + '</span><span class="level-check" aria-hidden="true">' + (done ? "✓" : "") + "</span>";
      btn.addEventListener("click", () => {
        closeLevels();
        loadLevel(i);
      });
      els.levelsGrid.appendChild(btn);
    });
    els.levelsSummary.textContent = state.completed.size + " of " + LEVELS.length + " levels solved";
  }

  function syncModal() {
    const anyOpen = [els.welcomeModal, els.levelsModal, els.finishModal].some((m) => !m.hidden);
    document.body.classList.toggle("modal-open", anyOpen);
  }

  function openWelcome() {
    els.welcomeModal.hidden = false;
    syncModal();
    els.welcomeCloseBtn.focus();
  }

  function closeWelcome() {
    state.introSeen = true;
    els.welcomeModal.hidden = true;
    syncModal();
    saveProgress();
    els.input.focus({ preventScroll: true });
  }

  function openLevels() {
    buildLevelsGrid();
    els.levelsModal.hidden = false;
    syncModal();
    els.closeLevelsBtn.focus();
  }

  function closeLevels() {
    els.levelsModal.hidden = true;
    syncModal();
    els.input.focus({ preventScroll: true });
  }

  function openFinish() {
    state.locked = false;
    els.input.readOnly = false;
    els.finishModal.hidden = false;
    syncModal();
    els.playAgainBtn.focus();
  }

  function closeFinish() {
    els.finishModal.hidden = true;
    syncModal();
    els.input.focus({ preventScroll: true });
  }

  function resetProgress() {
    const ok = window.confirm("Reset all progress? Every solved level will be cleared.");
    if (!ok) return;
    state.completed.clear();
    loadLevel(0);
    buildLevelsGrid();
    els.closeLevelsBtn.focus();
  }

  els.input.addEventListener("input", onInput);
  els.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      check();
    }
  });
  els.checkBtn.addEventListener("click", check);
  els.hintBtn.addEventListener("click", toggleHint);
  els.revealBtn.addEventListener("click", () => {
    els.solutionLine.hidden = false;
    els.revealBtn.hidden = true;
    els.useSolutionBtn.hidden = false;
  });
  els.useSolutionBtn.addEventListener("click", () => {
    if (state.locked) return;
    els.input.value = LEVELS[state.level].solution;
    onInput();
    els.input.focus({ preventScroll: true });
  });

  els.scene.addEventListener("mouseover", (e) => {
    const item = e.target.closest(ITEM_SELECTOR);
    if (!item || !els.scene.contains(item) || item === state.hoverEl) return;
    state.hoverEl = item;
    els.hoverLabel.textContent = "Hovering";
    els.hoverCode.textContent = inlineMarkup(item);
    renderOverlay();
  });
  els.scene.addEventListener("mouseleave", () => {
    state.hoverEl = null;
    resetHoverBar();
    renderOverlay();
  });

  els.levelsBtn.addEventListener("click", openLevels);
  els.howtoBtn.addEventListener("click", openWelcome);
  els.closeLevelsBtn.addEventListener("click", closeLevels);
  els.welcomeCloseBtn.addEventListener("click", closeWelcome);
  els.finishCloseBtn.addEventListener("click", closeFinish);
  els.resetBtn.addEventListener("click", resetProgress);
  els.playAgainBtn.addEventListener("click", () => {
    els.finishModal.hidden = true;
    syncModal();
    loadLevel(0);
  });

  [
    [els.welcomeModal, closeWelcome],
    [els.levelsModal, closeLevels],
    [els.finishModal, closeFinish]
  ].forEach(([modal, closer]) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closer();
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!els.finishModal.hidden) closeFinish();
    else if (!els.levelsModal.hidden) closeLevels();
    else if (!els.welcomeModal.hidden) closeWelcome();
  });

  window.addEventListener("resize", renderOverlay);
  if (window.ResizeObserver) {
    new ResizeObserver(() => renderOverlay()).observe(els.scene);
  }

  function init() {
    buildCheat();
    loadProgress();
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = Number(params.get("level"));
      if (Number.isInteger(fromUrl) && fromUrl >= 1 && fromUrl <= LEVELS.length) state.level = fromUrl - 1;
    } catch (e) {
      /* ignore bad query strings */
    }
    loadLevel(state.level);
    if (!state.introSeen) openWelcome();
  }

  init();
})();
