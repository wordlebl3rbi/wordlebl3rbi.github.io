(function () {
  'use strict';

  var ANSWERS = (window.KALIMA_WORDS || []).slice();
  var N = ANSWERS.length;
  var DAY0 = 20453;

  function fold(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/[\u0649\u0626]/g, '\u064A')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0629/g, '\u0647')
      .replace(/[^\u0621-\u064A]/g, '');
  }
  function letters(s) {
    return String(s || '')
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/[^\u0621-\u064A_]/g, '')
      .replace(/_/g, '#')
      .split('');
  }
  var FOLDED = ANSWERS.map(fold);
  var ANSWER_LETTERS = ANSWERS.map(function (w) { return letters(w).join(''); });
  var ALLOWED = null;
  try { ALLOWED = new Set(window.KALIMA_ALLOWED || []); } catch (e) { ALLOWED = null; }

  function dayNumber() {
    var d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }
  function puzzleNo() { return dayNumber() - DAY0; }
  function classicIndex() { return (((puzzleNo() - 1) % N) + N) % N; }

  function seeded(seed, count, exclude) {
    var s = (seed >>> 0) || 1, out = [], used = {};
    (exclude || []).forEach(function (i) { used[i] = 1; });
    var guard = 0;
    while (out.length < count && guard < 50000) {
      guard++;
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      var i = s % N;
      if (used[i]) continue;
      used[i] = 1; out.push(i);
    }
    return out;
  }

  var HARD = { '\u0621': 1, '\u0630': 1, '\u0638': 1, '\u063A': 1, '\u062E': 1, '\u062B': 1, '\u0635': 1, '\u0636': 1, '\u0637': 1, '\u0642': 1 };
  var LEVELS = {
    easy: { name: 'سهل', dot: 'g', note: 'مفيش حروف صعبة ومفيش حروف مكررة' },
    mid: { name: 'متوسط', dot: 'y', note: 'مفيش حروف مكررة' },
    hard: { name: 'صعب', dot: 'o', note: 'أي كلمة، بأي حروف' }
  };
  var POOLS = null;
  function pools() {
    if (POOLS) return POOLS;
    var easy = [], mid = [], hard = [];
    for (var i = 0; i < N; i++) {
      var w = FOLDED[i];
      if (w.length !== 5) continue;
      hard.push(i);
      var seen = {}, rep = false, hd = false, c, ch;
      for (c = 0; c < 5; c++) {
        ch = w.charAt(c);
        if (seen[ch]) rep = true;
        seen[ch] = 1;
        if (HARD[ch]) hd = true;
      }
      if (!rep) mid.push(i);
      if (!rep && !hd) easy.push(i);
    }
    POOLS = { easy: easy, mid: mid, hard: hard };
    return POOLS;
  }
  function poolPick(level) {
    var p = pools()[level] || pools().hard;
    var s = (Math.imul(puzzleNo() * 97 + 5 * 7919, 1664525) + 1013904223) >>> 0;
    return p[s % p.length];
  }

  var MODES = {
    classic: { title: 'كلمة اليوم', boards: 1, tries: 6, salt: 0 },
    endless: { title: 'لا نهائي', boards: 1, tries: 6, salt: 1 },
    dordle: { title: 'دوردل', boards: 2, tries: 7, salt: 2 },
    quordle: {
      title: 'كووردل', boards: 4, tries: 9, salt: 3,
      variants: {
        classic: { name: 'كلاسيك', tries: 9, note: '9 محاولات لأربع كلمات' },
        extreme: { name: 'إكستريم', tries: 8, note: '8 محاولات بس' },
        chill: { name: 'تشيل', tries: 12, note: '12 محاولة، أسهل' }
      }
    },
    octordle: {
      title: 'أوكتوردل', boards: 8, tries: 13, salt: 4,
      variants: {
        classic: { name: 'كلاسيك', tries: 13, note: '13 محاولة لتمانية كلمات' },
        extreme: { name: 'إكستريم', tries: 12, note: '12 محاولة بس' },
        chill: { name: 'تشيل', tries: 16, note: '16 محاولة، أسهل' }
      }
    },
    word500: {
      title: 'وورد 500', boards: 1, tries: 8, salt: 5, counts: true,
      variants: {
        easy: { name: 'سهل', dot: 'g', note: 'مفيش حروف صعبة ومفيش حروف مكررة', pool: 'easy' },
        mid: { name: 'متوسط', dot: 'y', note: 'مفيش حروف مكررة', pool: 'mid' },
        hard: { name: 'صعب', dot: 'o', note: 'أي كلمة، بأي حروف', pool: 'hard' }
      }
    },
    dont: { title: 'دونت ووردل', boards: 1, tries: 6, salt: 6, avoid: true }
  };

  var KB = [
    ['\u0636', '\u0635', '\u062B', '\u0642', '\u0641', '\u063A', '\u0639', '\u0647', '\u062E', '\u062D', '\u062C', '\u062F'],
    ['\u0634', '\u0633', '\u064A', '\u0628', '\u0644', '\u0627', '\u062A', '\u0646', '\u0645', '\u0643', '\u0637'],
    ['\u0630', '\u0621', '\u0648', '\u0631', '\u0644\u0627', '\u0632', '\u0638', '_', '\u232B']
  ];
  var ALTS = {
    '\u064A': ['\u0649', '\u0626'],
    '\u0627': ['\u0623', '\u0625'],
    '\u0647': ['\u0629'],
    '\u0648': ['\u0624']
  };


  var state = null;
  var prefs = loadPrefs();

  function loadPrefs() {
    try {
      return JSON.parse(localStorage.getItem('kalima:prefs') || '{}');
    } catch (e) { return {}; }
  }
  function savePrefs() {
    try { localStorage.setItem('kalima:prefs', JSON.stringify(prefs)); } catch (e) {}
  }
  function storeKey(mode) { return 'kalima:' + mode + ':' + puzzleNo(); }
  function loadProgress(mode) {
    if (mode === 'endless') return null;
    try { return JSON.parse(localStorage.getItem(storeKey(mode)) || 'null'); } catch (e) { return null; }
  }
  function saveProgress() {
    if (!state || state.mode === 'endless' || state.endless) return;
    try { localStorage.setItem(storeKey(state.mode), JSON.stringify({ guesses: state.guesses, answers: state.answers, variant: state.variant || null, undos: state.undos, marks: state.marks || {} })); } catch (e) {}
  }

  function score(guess, answer) {
    var g = letters(guess), a = letters(answer);
    var res = [null, null, null, null, null], left = {}, i;
    for (i = 0; i < 5; i++) {
      if (g[i] === '#') { res[i] = 'blank'; left[a[i]] = (left[a[i]] || 0) + 1; continue; }
      if (g[i] === a[i]) res[i] = 'correct';
      else left[a[i]] = (left[a[i]] || 0) + 1;
    }
    for (i = 0; i < 5; i++) {
      if (res[i] === 'correct' || res[i] === 'blank') continue;
      if (left[g[i]] > 0) { res[i] = 'present'; left[g[i]]--; }
      else res[i] = 'absent';
    }
    return res;
  }

  function startMode(mode, key, endless) {
    try { history.pushState({ k: 'game' }, ''); } catch (e) {}
    var base = MODES[mode];
    var prev = endless ? null : loadProgress(mode);
    var variant = null, v = null, cfg = base, k;
    if (base.variants) {
      variant = (key && base.variants[key]) ? key : ((prev && prev.variant && base.variants[prev.variant]) ? prev.variant : 'classic');
      if (!base.variants[variant]) variant = 'classic';
      v = base.variants[variant];
      cfg = {};
      for (k in base) { if (Object.prototype.hasOwnProperty.call(base, k)) cfg[k] = base[k]; }
      cfg.tries = v.tries || base.tries;
    }
    var answers, guesses = [];
    var resume = prev && prev.answers && prev.answers.length === cfg.boards && (!variant || prev.variant === variant);
    if (endless) {
      answers = [];
      for (var _b = 0; _b < cfg.boards; _b++) {
        answers.push(mode === 'word500' && v && v.pool ? poolPick(v.pool) : Math.floor(Math.random() * N));
      }
    } else if (resume) {
      answers = prev.answers; guesses = prev.guesses || [];
    } else if (mode === 'word500') {
      answers = [poolPick(v.pool)];
    } else if (mode === 'classic') {
      answers = [classicIndex()];
    } else if (mode === 'endless') {
      answers = [Math.floor(Math.random() * N)];
    } else {
      answers = seeded(puzzleNo() * 97 + cfg.salt * 7919, cfg.boards, [classicIndex()]);
    }
    state = {
      mode: mode, cfg: cfg, variant: variant, answers: answers, guesses: guesses, endless: !!endless,
      undos: (prev && resume && typeof prev.undos === 'number') ? prev.undos : 5,
      marks: (prev && resume && prev.marks) ? prev.marks : {},
      current: '', done: false, won: false, message: ''
    };
    replay();
    render();
  }

  function statsKey(mode) { return 'kalima_stats_' + mode; }

  function loadStats(mode) {
    try {
      var v = JSON.parse(localStorage.getItem(statsKey(mode)) || 'null');
      if (v && typeof v.played === 'number') { v.dist = v.dist || {}; return v; }
    } catch (e) {}
    return { played: 0, won: 0, streak: 0, max: 0, dist: {} };
  }

  function recordStats() {
    if (!state || state.recorded || state.endless) return;
    state.recorded = true;
    var st = loadStats(state.mode);
    st.played++;
    if (state.won) {
      st.won++;
      st.streak++;
      if (st.streak > st.max) st.max = st.streak;
      var n = state.guesses.length;
      st.dist[n] = (st.dist[n] || 0) + 1;
    } else {
      st.streak = 0;
    }
    try { localStorage.setItem(statsKey(state.mode), JSON.stringify(st)); } catch (e) {}
  }

  function nextPuzzleText() {
    var now = new Date();
    var next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    var mins = Math.max(1, Math.round((next - now) / 60000));
    var h = Math.floor(mins / 60), m = mins % 60;
    return 'اللغز الجديد بعد ' + (h > 0 ? h + ' ساعة و' : '') + m + ' دقيقة';
  }

  function howToHTML() {
    function row(word, marks) {
      var cells = '';
      for (var i = 0; i < 5; i++) {
        cells += '<i class="cell ' + (marks[i] || '') + '">' + esc(word.charAt(i)) + '</i>';
      }
      return '<div class="row5">' + cells + '</div>';
    }
    return '<p class="sheet-title">إزاي تلعب</p>' +
      '<p class="howline">خمن الكلمة في 6 محاولات. كل محاولة لازم تكون كلمة من 5 حروف.</p>' +
      row('مدرسة', ['correct', '', '', '', '']) +
      '<p class="howline">الحرف الأخضر في مكانه الصح.</p>' +
      row('سلامة', ['', 'present', '', '', '']) +
      '<p class="howline">الحرف الأصفر في الكلمة بس في مكان تاني.</p>' +
      row('تجارة', ['', '', '', 'absent', '']) +
      '<p class="howline">الحرف الرمادي مش في الكلمة خالص.</p>' +
      '<button class="lvlrow cancel" data-act="closesheet">تمام</button>';
  }

  function statsHTML() {
    var st = loadStats(state.mode);
    var maxTries = state.cfg.tries;
    var bars = '';
    for (var i = 1; i <= maxTries; i++) {
      var n = st.dist[i] || 0;
      bars += '<div class="barrow"><span>' + i + '</span><i style="width:' + Math.max(4, n * 18) + 'px"></i><b>' + n + '</b></div>';
    }
    return '<div class="stats">' +
      '<p class="statline">لعبت ' + st.played + ' · كسبت ' + st.won + ' · سلسلة ' + st.streak + ' (أحسن ' + st.max + ')</p>' +
      '<div class="bars">' + bars + '</div>' +
    '</div>';
  }

  function replay() {
    var cfg = state.cfg;
    state.solvedAt = state.answers.map(function (ai) {
      for (var i = 0; i < state.guesses.length; i++) {
        if (letters(state.guesses[i]).join('') === ANSWER_LETTERS[ai]) return i + 1;
      }
      return Infinity;
    });
    state.results = state.guesses.map(function (g, gi) {
      return state.answers.map(function (ai, bi) {
        if (gi >= state.solvedAt[bi]) return null;
        return score(g, ANSWERS[ai]);
      });
    });
    state.solved = state.solvedAt.map(function (n) { return n !== Infinity; });
    var allSolved = state.solved.every(Boolean);
    if (cfg.avoid) {
      var hit = state.guesses.some(function (g) { return fold(g) === FOLDED[state.answers[0]]; });
      state.done = hit || state.guesses.length >= cfg.tries;
      state.won = !hit;
    } else {
      state.done = allSolved || state.guesses.length >= cfg.tries;
      state.won = allSolved;
    }
  }

  function newEndlessWord() {
    state.answers = [];
    for (var _b = 0; _b < state.cfg.boards; _b++) {
      state.answers.push(state.mode === 'word500' && state.cfg.pool ? poolPick(state.cfg.pool) : Math.floor(Math.random() * N));
    }
    state.guesses = [];
    state.current = '';
    state.done = false; state.won = false; state.message = ''; state.recorded = false;
    state.solvedAt = null; state.results = null; state.anim = null;
    replay();
    render();
  }

  function keyColor(ch) {
    var best = null, rank = { absent: 1, present: 2, correct: 3 };
    var f = letters(ch).join('');
    state.guesses.forEach(function (g, gi) {
      if (state.anim && gi === state.anim.row) return;
      var gs = letters(g);
      var per = state.results[gi];
      gs.forEach(function (c, ci) {
        if (c !== f) return;
        state.answers.forEach(function (a, bi) {
          var st = per[bi][ci];
          if (!best || rank[st] > rank[best]) best = st;
        });
      });
    });
    return best;
  }

  function dontConstraints() {
    var greens = {}, yellows = {}, grays = {};
    state.guesses.forEach(function (pg, gi) {
      var per = state.results[gi];
      if (!per || !per[0]) return;
      var pf = letters(pg);
      per[0].forEach(function (st, idx) {
        var c = pf[idx];
        if (st === 'correct') greens[idx] = c;
        else if (st === 'present') yellows[c] = 1;
        else grays[c] = 1;
      });
    });
    Object.keys(greens).forEach(function (idx) { delete grays[greens[idx]]; delete yellows[greens[idx]]; });
    Object.keys(yellows).forEach(function (c) { delete grays[c]; });
    return { greens: greens, yellows: yellows, grays: grays };
  }

  function breaksClue(f, cons) {
    var i, ch;
    for (ch in cons.grays) { if (f.indexOf(ch) !== -1) return 'الحرف «' + ch + '» مش موجود في الكلمة'; }
    for (i in cons.greens) { if (f[+i] !== cons.greens[i]) return 'لازم تحط «' + cons.greens[i] + '» في نفس المكان'; }
    for (ch in cons.yellows) { if (f.indexOf(ch) === -1) return 'الحرف «' + ch + '» لازم يكون في الكلمة'; }
    return null;
  }

  function dontClues() {
    var out = [];
    state.guesses.forEach(function (pg, gi) {
      var per = state.results[gi];
      if (!per || !per[0]) return;
      out.push({ g: letters(pg).join(''), per: per[0] });
    });
    return out;
  }

  // a candidate answer is still possible only if it would have produced
  // exactly the same colours for every guess already played
  function matchesClues(w, clues) {
    for (var i = 0; i < clues.length; i++) {
      var r = score(clues[i].g, w);
      for (var c = 0; c < 5; c++) {
        if (clues[i].per[c] === 'blank') continue;
        if (r[c] !== clues[i].per[c]) return false;
      }
    }
    return true;
  }

  function dontViolation(g) {
    var clues = dontClues();
    if (!clues.length) return null;
    if (matchesClues(letters(g).join(''), clues)) return null;
    var msg = breaksClue(letters(g), dontConstraints());
    return msg || 'الرد ده بيخالف المعلومات اللي عندك';
  }

  function foldChar(c) {
    return c.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/[\u0649\u0626]/g, '\u064A').replace(/\u0624/g, '\u0648').replace(/\u0629/g, '\u0647');
  }

  function dontRemaining() {
    if (!ANSWERS.length) return null;
    var clues = dontClues(), n = 0;
    for (var i = 0; i < ANSWERS.length; i++) {
      var w = ANSWER_LETTERS[i];
      if (w.length === 5 && matchesClues(w, clues)) n++;
    }
    return n;
  }


  function word500Hint() {
    if (!ALLOWED || !ALLOWED.size) return null;
    var prev = [];
    state.guesses.forEach(function (g, gi) {
      var per = state.results[gi];
      if (!per || !per[0]) return;
      var c = 0, p = 0;
      per[0].forEach(function (x) { if (x === 'correct') c++; else if (x === 'present') p++; });
      prev.push({ g: letters(g).join(''), c: c, p: p });
    });
    var found = null;
    for (var ai = 0; ai < ANSWERS.length; ai++) {
      var w = ANSWER_LETTERS[ai];
      if (w.length !== 5) continue;
      var ok = true;
      for (var i = 0; i < prev.length && ok; i++) {
        var r = score(w, prev[i].g), c = 0, p = 0;
        r.forEach(function (x) { if (x === 'correct') c++; else if (x === 'present') p++; });
        if (c !== prev[i].c || p !== prev[i].p) ok = false;
      }
      if (ok) { found = ANSWERS[ai]; break; }
    }
    return found;
  }

  function undo() {
    if (!state || state.anim || !state.guesses.length) return;
    if (!state.undos || state.undos <= 0) { state.message = 'مفيش تراجع تاني'; render(); return; }
    state.guesses.pop();
    state.undos--;
    state.message = '';
    replay();
    saveProgress();
    render();
  }

  function submit() {
    var g = state.current;
    var hasBlank = g.indexOf('_') >= 0;
    if (hasBlank ? g.length !== 5 : fold(g).length !== 5) { state.message = 'الحروف ناقصة'; render(); return; }
    if (!hasBlank && ALLOWED && ALLOWED.size > 100 && !ALLOWED.has(fold(g))) {
      state.message = 'الكلمة دي مش في القاموس'; render(); return;
    }
    if (state.cfg.avoid) {
      var bad = dontViolation(g);
      if (bad) { state.message = bad; render(); return; }
    } else if (prefs.hard && state.cfg.boards === 1 && state.guesses.length) {
      var hardBad = dontViolation(g);
      if (hardBad) { state.message = hardBad; render(); return; }
    }
    state.guesses.push(g);
    state.current = '';
    state.message = '';
    replay();
    saveProgress();
    if (state.done) {
      if (state.cfg.avoid) {
        state.message = state.won ? 'عاش! عديت الست محاولات من غير ما تقع فيها' : 'خسرت، دي كانت الكلمة';
      } else {
        state.message = state.won ? 'عاش! جبتها في ' + state.guesses.length : 'خسرت، دي كانت الكلمة';
      }
    }
    if (state.done) recordStats();
    state.anim = { row: state.guesses.length - 1 };
    render();
  }

  function typeKey(k) {
    if (state.done || state.anim) return;
    if (k === '⌫') { state.current = state.current.slice(0, -1); }
    else if (k === 'إدخال') { submit(); return; }
    else {
      var add = k === 'لا' ? ['ل', 'ا'] : [k];
      var cur = state.current.split('');
      add.forEach(function (c) { if (cur.length < 5) cur.push(c); });
      state.current = cur.join('');
    }
    state.message = '';
    render();
  }

  function shareText() {
    var lines = [];
    var score = state.guesses.length + '/' + state.cfg.tries;
    var name = state.mode === 'classic' ? '\u0648\u0648\u0631\u062F\u0644' : state.cfg.title;
    lines.push(name + ' ' + puzzleNo() + ' ' + score);
    lines.push('');
    state.results.forEach(function (per) {
      per.forEach(function (row) {
        var line = '';
        row.forEach(function (st) {
          line += st === 'correct' ? '\uD83D\uDFE9' : st === 'present' ? '\uD83D\uDFE8' : st === 'blank' ? '\u2B1C' : '\u2B1B';
        });
        lines.push(line);
      });
    });
    return lines.join('\n');
  }

  function resultLineHTML() {
    var name = state.mode === 'classic' ? '\u0648\u0648\u0631\u062F\u0644' : state.cfg.title;
    var score = state.guesses.length + '/' + state.cfg.tries;
    return '<div class="resultline">' +
      '<div class="rpart rp-g"><span>\u0627\u0644\u0644\u0639\u0628\u0629</span><b>' + esc(name) + '</b></div>' +
      '<div class="rpart rp-y"><span>\u0631\u0642\u0645 \u0627\u0644\u0644\u063A\u0632</span><b>' + puzzleNo() + '</b></div>' +
      '<div class="rpart rp-o"><span>\u0646\u062A\u064A\u062C\u062A\u0643</span><b>' + score + '</b></div>' +
      '</div>';
  }

  function gridText() {
    var t = shareText().split('\n');
    var i = t.indexOf('');
    return i >= 0 ? t.slice(i + 1).join('\n') : '';
  }

  function copyShare() {
    var t = shareText();
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () {
      state.message = 'اتنقلت'; render();
    }, function () { window.prompt('انسخ النتيجة', t); });
    else window.prompt('انسخ النتيجة', t);
  }

  // ---------- sound ----------
  var audio = null, soundTimer = null, soundOn = false;
  var CHORDS = [
    [174.61, 220.0, 261.63],
    [146.83, 196.0, 246.94],
    [130.81, 164.81, 196.0],
    [146.83, 185.0, 220.0]
  ];
  var MELODY = [329.63, 293.66, 261.63, 220.0, 196.0, 174.61];

  function padNote(freq, t, dur, gain) {
    var o = audio.createOscillator(), g = audio.createGain(), f = audio.createBiquadFilter();
    o.type = 'sine';
    o.frequency.value = freq;
    f.type = 'lowpass';
    f.frequency.value = 900;
    o.connect(f); f.connect(g); g.connect(audio.destination);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain || 0.014, t + 0.9);
    g.gain.linearRampToValueAtTime((gain || 0.014) * 0.7, t + dur - 1.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.1);
  }

  function melodyNote(freq, t) {
    var o = audio.createOscillator(), g = audio.createGain(), f = audio.createBiquadFilter();
    o.type = 'sine';
    o.frequency.value = freq;
    f.type = 'lowpass';
    f.frequency.value = 1400;
    o.connect(f); f.connect(g); g.connect(audio.destination);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.012, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.start(t); o.stop(t + 2.3);
  }

  function startSound() {
    if (soundOn) return;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio = new Ctx();
    soundOn = true;
    var chord = 0, mel = 0, step = 0;
    function playChord() {
      if (!soundOn || !audio) return;
      var t = audio.currentTime + 0.05;
      var notes = CHORDS[chord % CHORDS.length];
      notes.forEach(function (f) { padNote(f, t, 7.4, 0.014); });
      if (chord % 2 === 0) melodyNote(MELODY[mel % MELODY.length], t + 1.4);
      chord++;
      mel = (mel + 1) % MELODY.length;
    }
    playChord();
    soundTimer = setInterval(playChord, 6800);
  }

  function stopSound() {
    soundOn = false;
    if (soundTimer) { clearInterval(soundTimer); soundTimer = null; }
    if (audio) { try { audio.close(); } catch (e) {} audio = null; }
  }

  // ---------- render ----------
  var app = document.getElementById('app');

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  function settingsHTML(inline) {
    var dark = prefs.dark ? 'غامق' : 'فاتح';
    return '' +
      '<div class="settings' + (inline ? ' inline' : '') + '">' +
        '<button class="iconbtn" data-act="howto">؟</button>' +
        '<button class="iconbtn" data-act="settings">إعدادات</button>' +
        '<div class="panel" id="panel" hidden>' +
          '<button class="row" data-act="toggle-dark"><span>الوضع</span><b>' + dark + '</b></button>' +
                    '<button class="row" data-act="toggle-sound"><span>الصوت</span><b>' + (soundOn ? 'مفتوح' : 'مقفول') + '</b></button>' +
          '<button class="row" data-act="toggle-hard"><span>الوضع الصعب</span><b>' + (prefs.hard ? 'مفتوح' : 'مقفول') + '</b></button>' +
        '</div>' +
      '</div>';
  }

  function openSheet(mode) {
    var cfg = MODES[mode];
    if (!cfg || !cfg.variants) return;
    var old = document.getElementById('optsheet');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var el = document.createElement('div');
    el.id = 'optsheet';
    el.className = 'sheet';
    el.innerHTML = '<p class="sheet-title">' + esc(cfg.title) + ': اختار المستوى</p>' +
      Object.keys(cfg.variants).map(function (k) {
        var v = cfg.variants[k];
        return '<button class="lvlrow" data-act="pick" data-mode="' + mode + '" data-key="' + k + '">' +
          (v.dot ? '<i class="dot ' + v.dot + '"></i>' : '') +
          '<b>' + esc(v.name) + '</b><span>' + esc(v.note || '') + '</span>' +
        '</button>';
      }).join('') +
      '<button class="lvlrow cancel" data-act="closesheet">إلغاء</button>';
    document.body.appendChild(el);
  }

  function closeSheet() {
    var el = document.getElementById('optsheet');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function startHTML() {
    var tiles = ['o', 'g', 'y', 'o', 'g', 'o'].map(function (c) {
      return '<i class="mark ' + c + '"></i>';
    }).join('');
    var others = ['dordle', 'quordle', 'octordle', 'word500', 'dont'].map(function (m) {
      var d = { dordle: 'كلمتين في نفس الوقت، 7 محاولات', quordle: '4 كلمات في نفس الوقت، و3 مستويات', octordle: '8 كلمات في نفس الوقت، و3 مستويات', word500: '8 محاولات، والأرقام بتعدّ الحروف بس، و3 مستويات', dont: '6 محاولات، والمطلوب إنك متوصلش للكلمة' }[m];
      return '<div class="cardwrap"><button class="card" data-act="mode" data-mode="' + m + '"><b>' + MODES[m].title + '</b><span>' + d + '</span></button>' +
        '<button class="chipend" data-act="endlessmode" data-mode="' + m + '">لا نهائي</button></div>';
    }).join('');
    return '' +
      settingsHTML() +
      '<main class="start">' +
        '<div class="markwrap">' + tiles + '</div>' +
        '<h1 class="brand">Wordle</h1>' +
        '<p class="tag">بالعربي</p>' +
        '<button class="primary" data-act="mode" data-mode="classic">العب</button>' +
        '<button class="ghost" data-act="mode" data-mode="endless">لا نهائي</button>' +
        '<p class="puzzle">لغز رقم ' + puzzleNo() + '</p>' +
        '<div class="legend"><span><i class="mark g"></i> الحرف في مكانه</span><span><i class="mark y"></i> في الكلمة، مكان تاني</span><span><i class="mark o"></i> مش في الكلمة</span></div>' +
        '<h2>ألعاب تانية</h2>' +
        '<div class="cards">' + others + '</div>' +
        '<p class="foot">لغز واحد كل يوم. من غير تسجيل ولا إعلانات.</p>' +
        '<p class="visits" id="visits" hidden></p>' +
      '</main>';
  }

  function windowRows(cfg) {
    var rows = [];
    for (var r = 0; r < cfg.tries; r++) rows.push(r);
    return rows;
  }

  function boardHTML(bi) {
    var cfg = state.cfg;
    var rows = windowRows(cfg);
    var out = '<div class="board" data-b="' + bi + '">';
    if (cfg.boards > 4) out += '<span class="bnum">' + (bi + 1) + '</span>';
    var used = state.solvedAt ? Math.min(state.solvedAt[bi], state.guesses.length) : state.guesses.length;
    rows.forEach(function (r) {
      var g = r < used ? state.guesses[r] : null;
      var per = (r < used && state.results[r]) ? state.results[r][bi] : null;
      var cur = (r === used && !state.done && !state.solved[bi]) ? state.current : '';
      var cells = '';
      for (var c = 0; c < 5; c++) {
        var ch = g ? g[c] : (cur ? cur[c] : '');
        var st = (per && !cfg.counts) ? per[c] : '';
        var anim = state.anim && state.anim.row === r;
        if (cfg.counts && ch) {
          var mk = (state.marks && state.marks[r + '-' + c]) || '';
          cells += '<i class="cell ' + mk + ' markable" data-act="mark" data-r="' + r + '" data-c="' + c + '">' + esc(ch) + '</i>';
          continue;
        }
        cells += '<i class="cell ' + (anim ? '' : st) + '"' + (anim ? ' data-i="' + c + '" data-st="' + st + '"' : '') + '>' + esc(ch || '') + '</i>';
      }
      var rowHtml = '<div class="row5">' + cells + '</div>';
      if (cfg.counts) {
        var cc = 0, cp = 0, ca = 0;
        if (per) {
          per.forEach(function (x) { if (x === 'correct') cc++; else if (x === 'present') cp++; else ca++; });
        }
        rowHtml = '<div class="w5row">' + rowHtml +
          '<div class="rowcounts"><b class="g">' + (per ? cc : '') + '</b><b class="y">' + (per ? cp : '') + '</b><b class="o">' + (per ? ca : '') + '</b></div>' +
        '</div>';
      }
      out += rowHtml;
    });
    out += '</div>';
    return out;
  }

  function gameHTML() {
    var cfg = state.cfg;
    var showDone = state.done && !state.anim;
    var boards = '';
    for (var i = 0; i < cfg.boards; i++) boards += boardHTML(i);
    var kb = KB.map(function (row) {
      return '<div class="krow">' + row.map(function (k) {
        var cls = 'key';
        if (k === '⌫') cls += ' wide';
        var col = (k.length === 1 && k !== '⌫') ? keyColor(k) : null;
        if (col && !cfg.counts) cls += ' ' + col;
        var hasAlts = ALTS[k] ? ' data-alts="1"' : '';
        return '<button class="' + cls + '" data-act="key" data-k="' + esc(k) + '"' + hasAlts + '>' + esc(k) + '</button>';
      }).join('') + '</div>';
    }).join('');
    var counts = '';
    var extra = '';
    if (!state.done) {
      if (cfg.avoid) {
        var rem = dontRemaining();
        if (rem !== null) extra += '<p class="left">فاضل ' + rem + ' كلمة ممكنة</p>';
        extra += '<button class="ghost small" data-act="undo">تراجع (' + state.undos + ')</button>';
      }
      if (cfg.counts) extra += '<p class="left">التلميح بيخسّرك الكلمة</p>';
    }
    var result = '';
    if (showDone) {
      result = '<div class="result">' +
        '<p class="msg">' + esc(state.message) + '</p>' +
        statsHTML() +
        '<p class="ans">الكلمة كانت ' + state.answers.map(function (a) { return ANSWERS[a]; }).join(' / ') + '</p>' +
        resultLineHTML() +
        '<pre class="grid">' + esc(gridText()) + '</pre>' +
        (state.mode === 'classic' ? '<p class="nextpuzzle">' + nextPuzzleText() + '</p>' : '') +
        '<button class="primary" data-act="copy">انسخ النتيجة</button>' +
        (state.endless ? '<button class="ghost" data-act="again">كلمة جديدة</button>' : '') +
        '<button class="ghost" data-act="home">رجوع</button>' +
      '</div>';
    }
    return '' +
      '<header class="bar"><button class="iconbtn" data-act="home">رجوع</button><span class="mode">' + cfg.title + ((state.variant && cfg.variants && cfg.variants[state.variant]) ? ' · ' + cfg.variants[state.variant].name : '') + '</span>' + settingsHTML(true) + '</header>' +
      '<main class="play' + (cfg.boards > 1 ? ' multi' : '') + '" data-boards="' + cfg.boards + '">' +
        '<p class="hint">' + (showDone ? '' : 'محاولة ' + (state.guesses.length + 1) + ' من ' + cfg.tries) + '</p>' +
        '<div class="boards">' + boards + '</div>' +
        counts +
        extra +
        '<p class="flash">' + (showDone || state.anim ? '' : esc(state.message)) + '</p>' +
        '<div class="kb">' + kb + '</div>' +
        '<div class="bottombar">' +
          (cfg.counts && !state.done ? '<button class="hintbtn" data-act="hint" aria-label="تلميح">💡</button>' : '') +
          '<button class="enter" data-act="key" data-k="إدخال">إدخال</button>' +
        '</div>' +
        result +
      '</main>';
  }

  function runIntro() {
    var sp = document.getElementById('splash');
    if (!sp) { document.body.classList.remove('intro'); return; }
    var inner = sp.querySelector('.splash-inner');
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    function finish() {
      sp.classList.add('gone');
      setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 450);
    }
    function move() {
      if (sp.getAttribute('data-moved')) return;
      sp.setAttribute('data-moved', '1');
      var brand = document.querySelector('.brand');
      var innerBrand = inner ? inner.querySelector('.brand') : null;
      if (brand && innerBrand && inner) {
        var b = brand.getBoundingClientRect();
        var ib = innerBrand.getBoundingClientRect();
        var dx = (b.left + b.width / 2) - (ib.left + ib.width / 2);
        var dy = (b.top + b.height / 2) - (ib.top + ib.height / 2);
        var sc = ib.height ? (b.height / ib.height) : 1;
        inner.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')';
      }
      document.body.classList.add('revealed');
      setTimeout(finish, 620);
    }
    if (reduce) { document.body.classList.add('revealed'); finish(); return; }
    setTimeout(move, 1000);
    sp.addEventListener('click', move);
    document.addEventListener('touchstart', move, { once: true, passive: true });
  }

  function firstGestureMusic() {
    function once() {
      document.removeEventListener('pointerdown', once, true);
      document.removeEventListener('keydown', once, true);
      if (prefs.sound === false) return;
      if (!soundOn) startSound();
    }
    document.addEventListener('pointerdown', once, true);
    document.addEventListener('keydown', once, true);
  }

  var visitsValue = null;

  function fillVisits() {
    if (visitsValue === null) return;
    var el = document.getElementById('visits');
    if (!el) return;
    el.textContent = 'الزيارات ' + visitsValue;
    el.hidden = false;
  }

  // counted once per page load, after the game is already on screen.
  // never awaited, never retried, and silently dropped if the service is down.
  function initVisits() {
    try { if (location.protocol.indexOf('http') !== 0) return; } catch (e) { return; }
    var ctl = null, timer = null;
    try {
      ctl = new AbortController();
      timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 4000);
    } catch (e) { ctl = null; }
    fetch('https://abacus.jasoncameron.dev/hit/wordlebl3rbi/site', {
      mode: 'cors', cache: 'no-store', signal: ctl ? ctl.signal : undefined
    }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (timer) clearTimeout(timer);
      if (!j || typeof j.value !== 'number' || !isFinite(j.value)) return;
      visitsValue = String(j.value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      fillVisits();
    }).catch(function () { if (timer) clearTimeout(timer); });
  }

  function render() {
    document.body.classList.toggle('dark', !!prefs.dark);
    app.innerHTML = state ? gameHTML() : startHTML();
    fillVisits();
    if (state && state.anim) runFlip();
  }

  function runFlip() {
    var cells = app.querySelectorAll('.cell[data-i]');
    if (!cells.length) { finishFlip(); return; }
    var step = 150;
    for (var i = 0; i < 5; i++) {
      (function (i) {
        setTimeout(function () {
          if (!state || !state.anim) return;
          var list = app.querySelectorAll('.cell[data-i="' + i + '"]');
          for (var k = 0; k < list.length; k++) {
            var el = list[k];
            el.classList.add('flip');
            var st = el.getAttribute('data-st');
            if (st) el.classList.add(st);
          }
        }, i * step);
      })(i);
    }
    setTimeout(finishFlip, 4 * step + 620);
  }

  function finishFlip() {
    if (!state || !state.anim) return;
    state.anim = null;
    render();
  }

  var altTimer = null, altOpened = false;

  function closeAlt() {
    var el = document.getElementById('altpop');
    if (el && el.parentNode) el.parentNode.removeChild(el);
    altOpened = false;
  }

  function openAlt(btn) {
    var k = btn.getAttribute('data-k');
    var alts = ALTS[k];
    if (!alts) return;
    closeAlt();
    var r = btn.getBoundingClientRect();
    var el = document.createElement('div');
    el.id = 'altpop';
    el.className = 'altpop';
    el.innerHTML = [k].concat(alts).map(function (ch) {
      return '<button data-act="keyalt" data-k="' + esc(ch) + '">' + esc(ch) + '</button>';
    }).join('');
    document.body.appendChild(el);
    var w = el.offsetWidth || 150;
    var left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
    el.style.left = left + 'px';
    el.style.top = Math.max(8, r.top - 58) + 'px';
    altOpened = true;
  }

  document.addEventListener('pointerdown', function (ev) {
    if (ev.target && ev.target.closest && ev.target.closest('#altpop')) return;
    var btn = ev.target.closest ? ev.target.closest('[data-act="key"][data-alts]') : null;
    if (!btn) { if (altOpened) closeAlt(); return; }
    altTimer = setTimeout(function () { altTimer = null; openAlt(btn); }, 320);
  }, true);

  document.addEventListener('pointerup', function () {
    if (altTimer) { clearTimeout(altTimer); altTimer = null; }
  }, true);

  document.addEventListener('pointercancel', function () {
    if (altTimer) { clearTimeout(altTimer); altTimer = null; }
  }, true);

  try { document.body.classList.add('intro'); } catch (e) {}
  runIntro();
  firstGestureMusic();

  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act]');
    if (!el) {
      var p = document.getElementById('panel');
      if (p) p.hidden = true;
      closeSheet();
      return;
    }
    var act = el.getAttribute('data-act');
    if (act === 'settings') { document.getElementById('panel').hidden = !document.getElementById('panel').hidden; return; }
    if (act === 'toggle-dark') { prefs.dark = !prefs.dark; savePrefs(); render(); document.getElementById('panel').hidden = false; return; }
    if (act === 'toggle-sound') {
      prefs.sound = !soundOn;
      if (soundOn) stopSound(); else startSound();
      savePrefs(); render(); document.getElementById('panel').hidden = false; return;
    }
    if (act === 'endlessmode') {
      var em = el.getAttribute('data-mode');
      var ebase = MODES[em];
      var ekey = (ebase && ebase.variants) ? Object.keys(ebase.variants)[0] : null;
      closeSheet();
      startMode(em, ekey, true);
      return;
    }
    if (act === 'mode') {
      var m = el.getAttribute('data-mode');
      if (MODES[m] && MODES[m].variants) { openSheet(m); return; }
      closeSheet();
      startMode(m);
      return;
    }
    if (act === 'pick') {
      var pm = el.getAttribute('data-mode'), pk = el.getAttribute('data-key');
      closeSheet();
      startMode(pm, pk);
      return;
    }
    if (act === 'closesheet') { closeSheet(); return; }
    if (act === 'howto') {
      closeSheet();
      var hs = document.createElement('div');
      hs.id = 'optsheet';
      hs.className = 'sheet';
      hs.innerHTML = howToHTML();
      document.body.appendChild(hs);
      return;
    }
    if (act === 'toggle-hard') {
      prefs.hard = !prefs.hard;
      savePrefs(); render();
      document.getElementById('panel').hidden = false;
      return;
    }
    if (act === 'hint') {
      if (!state || state.done) return;
      state.done = true;
      state.won = false;
      state.message = 'خدت تلميح، الكلمة راحت عليك';
      recordStats();
      render();
      return;
    }
    if (act === 'undo') { undo(); return; }
    if (act === 'key') {
      if (altOpened) { altOpened = false; return; }
      typeKey(el.getAttribute('data-k'));
      return;
    }
    if (act === 'keyalt') { closeAlt(); typeKey(el.getAttribute('data-k')); return; }
    if (act === 'mark') {
      var mr = el.getAttribute('data-r'), mc = el.getAttribute('data-c');
      var key = mr + '-' + mc;
      state.marks = state.marks || {};
      var order = ['', 'correct', 'present', 'absent'];
      var at = order.indexOf(state.marks[key] || '');
      state.marks[key] = order[(at + 1) % order.length];
      saveProgress();
      render();
      return;
    }
    if (act === 'resume') { var _ls = document.getElementById('leavesheet'); if (_ls && _ls.parentNode) _ls.parentNode.removeChild(_ls); return; }
    if (act === 'leave') { var _ls2 = document.getElementById('leavesheet'); if (_ls2 && _ls2.parentNode) _ls2.parentNode.removeChild(_ls2); state = null; try { history.replaceState({ k: 'home' }, ''); } catch (e) {} render(); return; }
    if (act === 'copy') { copyShare(); return; }
    if (act === 'again') { newEndlessWord(); return; }
    if (act === 'home') { state = null; try { history.replaceState({ k: 'home' }, ''); } catch (e) {} render(); return; }
  });

  function leaveSheet() {
    var old = document.getElementById('leavesheet');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var el = document.createElement('div');
    el.id = 'leavesheet';
    el.className = 'sheet';
    el.innerHTML = '<p class="sheet-title">اللعبة لسه شغالة</p>' +
      '<p class="sheet-note">تحب تكمل من مكانك ولا ترجع للرئيسية؟</p>' +
      '<button class="lvlrow" data-act="resume"><b>كمّل اللعبة</b><span>ترجع لنفس المحاولة</span></button>' +
      '<button class="lvlrow" data-act="leave"><b>اخرج للرئيسية</b><span>محاولاتك محفوظة</span></button>';
    document.body.appendChild(el);
  }

  try { history.replaceState({ k: 'home' }, ''); } catch (e) {}
  window.addEventListener('popstate', function () {
    if (!state) { try { history.pushState({ k: 'home' }, ''); } catch (e) {} return; }
    var inProgress = !state.done && (((state.guesses && state.guesses.length) || 0) + ((state.current && state.current.length) || 0) > 0);
    if (inProgress) {
      try { history.pushState({ k: 'game' }, ''); } catch (e) {}
      leaveSheet();
      return;
    }
    state = null;
    try { history.replaceState({ k: 'home' }, ''); } catch (e) {}
    render();
  });

  document.addEventListener('keydown', function (ev) {
    if (!state || state.done) return;
    if (ev.key === 'Backspace') { typeKey('⌫'); ev.preventDefault(); return; }
    if (ev.key === 'Enter') { typeKey('إدخال'); ev.preventDefault(); return; }
    if (ev.key === ' ' || ev.key === 'Spacebar') { typeKey('_'); ev.preventDefault(); return; }
    if (ev.key.length === 1 && /[\u0621-\u064A]/.test(ev.key)) typeKey(ev.key);
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  render();
  setTimeout(initVisits, 1200);
})();
