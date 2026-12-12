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
      .replace(/[^\u0621-\u064A]/g, '')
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
    ['\u0630', '\u0623', '\u0625', '\u0626', '\u0621', '\u0624', '\u0631', '\u0644\u0627', '\u0649', '\u0629', '\u0648', '\u0632', '\u0638', '\u232B']
  ];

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
    if (!state || state.mode === 'endless') return;
    try { localStorage.setItem(storeKey(state.mode), JSON.stringify({ guesses: state.guesses, answers: state.answers, variant: state.variant || null, undos: state.undos })); } catch (e) {}
  }

  function score(guess, answer) {
    var g = letters(guess), a = letters(answer);
    var res = [null, null, null, null, null], left = {}, i;
    for (i = 0; i < 5; i++) {
      if (g[i] === a[i]) res[i] = 'correct';
      else left[a[i]] = (left[a[i]] || 0) + 1;
    }
    for (i = 0; i < 5; i++) {
      if (res[i] === 'correct') continue;
      if (left[g[i]] > 0) { res[i] = 'present'; left[g[i]]--; }
      else res[i] = 'absent';
    }
    return res;
  }

  function startMode(mode, key) {
    var base = MODES[mode];
    var prev = loadProgress(mode);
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
    if (resume) {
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
      mode: mode, cfg: cfg, variant: variant, answers: answers, guesses: guesses,
      undos: (prev && resume && typeof prev.undos === 'number') ? prev.undos : 5,
      current: '', done: false, won: false, message: ''
    };
    replay();
    render();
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
    var i = Math.floor(Math.random() * N);
    state.answers = [i];
    state.guesses = [];
    state.current = '';
    state.done = false; state.won = false; state.message = '';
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

  function dontViolation(g) { return breaksClue(letters(g), dontConstraints()); }

  function foldChar(c) {
    return c.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/[\u0649\u0626]/g, '\u064A').replace(/\u0624/g, '\u0648').replace(/\u0629/g, '\u0647');
  }

  function dontRemaining() {
    if (!ALLOWED || !ALLOWED.size) return null;
    var cons = dontConstraints(), fg = {}, fy = {}, fr = {}, n = 0;
    Object.keys(cons.greens).forEach(function (i) { fg[i] = foldChar(cons.greens[i]); });
    Object.keys(cons.yellows).forEach(function (c) { fy[foldChar(c)] = 1; });
    Object.keys(cons.grays).forEach(function (c) { fr[foldChar(c)] = 1; });
    ALLOWED.forEach(function (w) {
      if (w.length === 5 && !breaksClue(w.split(''), { greens: fg, yellows: fy, grays: fr })) n++;
    });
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
    if (fold(g).length !== 5) { state.message = 'الحروف ناقصة'; render(); return; }
    if (ALLOWED && ALLOWED.size > 100 && !ALLOWED.has(fold(g))) {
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
    lines.push('\u0643\u0644\u0645\u0629 \u2014 ' + state.cfg.title + ' \u2014 ' + puzzleNo() + ' \u2014 ' + score);
    state.results.forEach(function (per) {
      per.forEach(function (row) {
        var line = '';
        row.forEach(function (st) {
          line += st === 'correct' ? '\uD83D\uDFE9' : st === 'present' ? '\uD83D\uDFE8' : '\u2B1B';
        });
        lines.push(line);
      });
    });
    return lines.join('\n');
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
  var NOTES = [261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66, 261.63];
  function startSound() {
    if (soundOn) return;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio = new Ctx();
    soundOn = true;
    var i = 0;
    function tick() {
      if (!soundOn || !audio) return;
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine';
      o.frequency.value = NOTES[i % NOTES.length];
      g.gain.value = 0;
      o.connect(g); g.connect(audio.destination);
      var t = audio.currentTime;
      g.gain.linearRampToValueAtTime(0.05, t + 0.4);
      g.gain.linearRampToValueAtTime(0, t + 1.2);
      o.start(t); o.stop(t + 1.3);
      i++;
    }
    tick();
    soundTimer = setInterval(tick, 1250);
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
      return '<button class="card" data-act="mode" data-mode="' + m + '"><b>' + MODES[m].title + '</b><span>' + d + '</span></button>';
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
        cells += '<i class="cell ' + (anim ? '' : st) + '"' + (anim ? ' data-i="' + c + '" data-st="' + st + '"' : '') + '>' + esc(ch || '') + '</i>';
      }
      out += '<div class="row5">' + cells + '</div>';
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
        return '<button class="' + cls + '" data-act="key" data-k="' + esc(k) + '">' + esc(k) + '</button>';
      }).join('') + '</div>';
    }).join('');
    var counts = '';
    if (cfg.counts && state.results.length) {
      var last = null;
      for (var li = state.results.length - 1; li >= 0; li--) {
        if (state.results[li] && state.results[li][0]) { last = state.results[li][0]; break; }
      }
      var c1 = last ? last.filter(function (x) { return x === 'correct'; }).length : 0;
      var c2 = last ? last.filter(function (x) { return x === 'present'; }).length : 0;
      var c3 = last ? last.filter(function (x) { return x === 'absent'; }).length : 0;
      counts = '<div class="counts"><b class="g">' + c1 + '</b><b class="y">' + c2 + '</b><b class="o">' + c3 + '</b></div>';
    }
    var extra = '';
    if (!state.done) {
      if (cfg.avoid) {
        var rem = dontRemaining();
        if (rem !== null) extra += '<p class="left">فاضل ' + rem + ' كلمة ممكنة</p>';
        extra += '<button class="ghost small" data-act="undo">تراجع (' + state.undos + ')</button>';
      }
      if (cfg.counts) extra += '<button class="ghost small" data-act="hint">تلميح</button>';
    }
    var result = '';
    if (showDone) {
      result = '<div class="result">' +
        '<p class="msg">' + esc(state.message) + '</p>' +
        '<p class="ans">الكلمة كانت ' + state.answers.map(function (a) { return ANSWERS[a]; }).join(' / ') + '</p>' +
        '<pre class="grid">' + esc(shareText()) + '</pre>' +
        '<button class="primary" data-act="copy">انسخ النتيجة</button>' +
        (state.mode === 'endless' ? '<button class="ghost" data-act="again">كلمة جديدة</button>' : '') +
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
        '<button class="enter" data-act="key" data-k="إدخال">إدخال</button>' +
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

  function render() {
    document.body.classList.toggle('dark', !!prefs.dark);
    app.innerHTML = state ? gameHTML() : startHTML();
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
    if (act === 'toggle-hard') {
      prefs.hard = !prefs.hard;
      savePrefs(); render();
      document.getElementById('panel').hidden = false;
      return;
    }
    if (act === 'hint') {
      var h = word500Hint();
      state.message = h ? 'كلمة تنفع: ' + h : 'مش لاقي كلمة';
      render();
      return;
    }
    if (act === 'undo') { undo(); return; }
    if (act === 'key') { typeKey(el.getAttribute('data-k')); return; }
    if (act === 'copy') { copyShare(); return; }
    if (act === 'again') { newEndlessWord(); return; }
    if (act === 'home') { state = null; render(); return; }
  });

  document.addEventListener('keydown', function (ev) {
    if (!state || state.done) return;
    if (ev.key === 'Backspace') { typeKey('⌫'); ev.preventDefault(); return; }
    if (ev.key === 'Enter') { typeKey('إدخال'); ev.preventDefault(); return; }
    if (ev.key.length === 1 && /[\u0621-\u064A]/.test(ev.key)) typeKey(ev.key);
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  render();
})();
