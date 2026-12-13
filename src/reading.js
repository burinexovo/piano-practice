(() => {
  const el = (id) => document.getElementById(id),
    names = ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
    sol = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'],
    semis = [0, 2, 4, 5, 7, 9, 11];
  const rs = {
    clef: 'treble',
    range: '3',
    cur: { clef: 'treble', pos: 0 },
    quiz: false,
    revealed: true,
    answered: false,
    hinted: false,
    hintTotal: 0,
    correct: 0,
    total: 0,
    index: 0,
    count: 25,
    results: [],
    viewing: -1,
  };
  let selectedMidi = 60,
    questionTimer = null;
  const baseOf = (c) => (c === 'treble' ? 30 : 18);
  const curIdx = () => baseOf(rs.cur.clef) + rs.cur.pos;
  const note = (i) => ({
    name: names[i % 7] + Math.floor(i / 7),
    sing: sol[i % 7],
    midi: 12 * (Math.floor(i / 7) + 1) + semis[i % 7],
  });
  const RANGES = {
    0: [[0, 8]],
    3: [[-6, 14]],
    up: [[9, 14]],
    down: [[-6, -1]],
    both: [
      [-6, -1],
      [9, 14],
    ],
  };
  const limit = () => RANGES[rs.range];
  const clefName = (c) => (c === 'treble' ? '高音譜表' : '低音譜表');
  const where = (p) =>
    p < 0
      ? p % 2 === 0
        ? '下加第 ' + -p / 2 + ' 線'
        : '下方間位'
      : p > 8
        ? p % 2 === 0
          ? '上加第 ' + (p - 8) / 2 + ' 線'
          : '上方間位'
        : p % 2 === 0
          ? practiceLabel('第 ', 'Line ') + (p / 2 + 1) + practiceLabel(' 線', '')
          : practiceLabel('第 ', 'Space ') + (p + 1) / 2 + practiceLabel(' 間', '');
  const label = (c) => (rs.clef === 'grand' ? clefName(c.clef) + ' · ' : '') + where(c.pos);
  function spots() {
    const clefs = rs.clef === 'grand' ? ['bass', 'treble'] : [rs.clef],
      out = [];
    for (const c of clefs)
      for (const [lo, hi] of limit())
        for (let p = lo; p <= hi; p++) out.push({ clef: c, pos: p, idx: baseOf(c) + p });
    return out.sort((a, b) => a.idx - b.idx || (a.clef === 'bass' ? -1 : 1));
  }
  const spotIndex = () => spots().findIndex((s) => s.clef === rs.cur.clef && s.pos === rs.cur.pos);
  function staff() {
    const grand = rs.clef === 'grand',
      st = grand ? 8 : 10,
      H = grand ? 440 : 300,
      x1 = grand ? 48 : 35,
      staves = grand
        ? [
            ['treble', 150],
            ['bass', 330],
          ]
        : [[rs.clef, 190]],
      hide = rs.quiz && !rs.revealed,
      c = rs.cur;
    let svg =
      '<svg viewBox="0 0 360 ' +
      H +
      '" style="width:100%;max-width:450px" role="img" aria-label="' +
      (grand ? '大譜表' : clefName(c.clef)) +
      '，' +
      label(c) +
      '"><title>從下往上數線與間</title>';
    if (grand)
      svg +=
        '<path d="M38 ' +
        (150 - 8 * st) +
        ' Q26 ' +
        (150 - 8 * st) +
        ' 33 240 Q26 330 38 330" fill="none" stroke="currentColor" stroke-width="2"/><line x1="' +
        x1 +
        '" x2="' +
        x1 +
        '" y1="' +
        (150 - 8 * st) +
        '" y2="330" stroke="currentColor"/>';
    for (const [cl, b] of staves) {
      for (let i = 0; i < 5; i++)
        svg +=
          '<line x1="' +
          x1 +
          '" x2="325" y1="' +
          (b - i * 2 * st) +
          '" y2="' +
          (b - i * 2 * st) +
          '" stroke="currentColor" opacity=".5"/>';
      svg +=
        '<text x="' +
        (x1 + 5) +
        '" y="' +
        (cl === 'treble' ? b - 1.3 * st : b - 4.1 * st) +
        '" font-size="' +
        (cl === 'treble' ? 8.4 * st : 6.2 * st) +
        '" font-family="serif" fill="currentColor">' +
        (cl === 'treble' ? '𝄞' : '𝄢') +
        '</text>';
    }
    const b = staves.find((s) => s[0] === c.clef)[1],
      y = b - c.pos * st,
      lx = [206 - 2.2 * st, 206 + 2.2 * st];
    for (let p = -2; p >= c.pos; p -= 2)
      svg +=
        '<line x1="' +
        lx[0] +
        '" x2="' +
        lx[1] +
        '" y1="' +
        (b - p * st) +
        '" y2="' +
        (b - p * st) +
        '" stroke="currentColor"/>';
    for (let p = 10; p <= c.pos; p += 2)
      svg +=
        '<line x1="' +
        lx[0] +
        '" x2="' +
        lx[1] +
        '" y1="' +
        (b - p * st) +
        '" y2="' +
        (b - p * st) +
        '" stroke="currentColor"/>';
    svg +=
      '<ellipse cx="206" cy="' +
      y +
      '" rx="' +
      1.2 * st +
      '" ry="' +
      0.8 * st +
      '" transform="rotate(-18 206 ' +
      y +
      ')" fill="currentColor"/><text x="180" y="' +
      (H - 15) +
      '" text-anchor="middle" font-size="15" fill="currentColor">' +
      (hide ? '說出音名與唱名' : label(c)) +
      '</text></svg>';
    el('read-staff').innerHTML = svg;
  }
  function keyInfo(m) {
    const pc = m % 12,
      oct = Math.floor(m / 12) - 1,
      letter = ['C', 'C', 'D', 'D', 'E', 'F', 'F', 'G', 'G', 'A', 'A', 'B'][pc],
      sharp = !semis.includes(pc),
      idx = names.indexOf(letter);
    return {
      name: letter + (sharp ? '♯' : '') + oct,
      sing: sol[idx] + (sharp ? '♯' : ''),
      diatonic: oct * 7 + idx,
      sharp,
      midi: m,
    };
  }
  function piano() {
    let whites = [];
    for (let m = 21; m <= 108; m++) if (semis.includes(m % 12)) whites.push(m);
    el('read-piano').innerHTML =
      '<div class="key-bed" role="group" aria-label="88 鍵鋼琴，點選查看音高">' +
      whites
        .map((m, i) => {
          let n = keyInfo(m);
          return (
            '<button type="button" class="white-key" style="left:' +
            i * 30 +
            'px" data-midi="' +
            m +
            '" aria-label="' +
            n.name +
            ' ／ ' +
            n.sing +
            '" aria-pressed="' +
            (selectedMidi === m) +
            '">' +
            (m % 12 === 0 || m === 21 ? n.name : '') +
            '</button>'
          );
        })
        .join('') +
      Array.from({ length: 88 }, (_, i) => i + 21)
        .filter((m) => !semis.includes(m % 12))
        .map((m) => {
          let n = keyInfo(m);
          return (
            '<button type="button" class="black-key" style="left:' +
            (whites.filter((v) => v < m).length * 30 - 9) +
            'px" data-midi="' +
            m +
            '" aria-label="' +
            n.name +
            ' ／ ' +
            n.sing +
            '" aria-pressed="' +
            (selectedMidi === m) +
            '"></button>'
          );
        })
        .join('') +
      '</div>';
    keyStaff();
  }
  function keyStaff() {
    const n = keyInfo(selectedMidi),
      bass = n.diatonic < 28,
      b = bass ? 18 : 30,
      bottom = bass ? 330 : 200,
      pos = n.diatonic - b,
      y = bottom - pos * 6,
      x = 210;
    let out =
      '<svg viewBox="0 0 360 460" role="img" aria-label="' +
      n.name +
      ' 的大譜表位置"><title>' +
      n.name +
      ' ／ ' +
      n.sing +
      '</title>';
    for (const by of [200, 330])
      for (let i = 0; i < 5; i++)
        out +=
          '<line x1="30" x2="330" y1="' +
          (by - i * 12) +
          '" y2="' +
          (by - i * 12) +
          '" stroke="currentColor" opacity=".45"/>';
    out +=
      '<text x="40" y="200" font-family="serif" font-size="72" fill="currentColor">𝄞</text><text x="40" y="313" font-family="serif" font-size="52" fill="currentColor">𝄢</text>';
    for (let p = -2; p >= pos; p -= 2)
      out +=
        '<line x1="194" x2="226" y1="' +
        (bottom - p * 6) +
        '" y2="' +
        (bottom - p * 6) +
        '" stroke="currentColor"/>';
    for (let p = 10; p <= pos; p += 2)
      out +=
        '<line x1="194" x2="226" y1="' +
        (bottom - p * 6) +
        '" y2="' +
        (bottom - p * 6) +
        '" stroke="currentColor"/>';
    if (n.sharp) out += '<text x="178" y="' + (y + 6) + '" font-size="25" fill="currentColor">♯</text>';
    out +=
      '<ellipse cx="' +
      x +
      '" cy="' +
      y +
      '" rx="11" ry="7" transform="rotate(-18 ' +
      x +
      ' ' +
      y +
      ')" fill="currentColor"/></svg>';
    el('read-key-staff').innerHTML = out;
    el('read-key-name').textContent = n.name + ' ／ ' + n.sing;
    el('read-key-position').textContent =
      (bass ? '低音譜表' : '高音譜表') +
      ' · ' +
      where(pos) +
      (n.sharp ? ' · 升半音' : '') +
      ' · 從左數第 ' +
      (selectedMidi - 20) +
      ' 鍵';
    el('read-key-lower').disabled = selectedMidi === 21;
    el('read-key-higher').disabled = selectedMidi === 108;
  }
  function selectKey(m) {
    selectedMidi = Math.max(21, Math.min(108, m));
    tone(selectedMidi);
    el('read-piano')
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.midi === selectedMidi)));
    keyStaff();
  }
  el('read-piano').onclick = (e) => {
    const b = e.target.closest('[data-midi]');
    if (b) selectKey(+b.dataset.midi);
  };
  el('read-piano').onkeydown = (e) => {
    const b = e.target.closest('[data-midi]');
    if (b && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      selectKey(+b.dataset.midi + (e.key === 'ArrowRight' ? 1 : -1));
      el('read-piano')
        .querySelector('[data-midi="' + selectedMidi + '"]')
        .focus();
    }
  };
  el('read-key-lower').onclick = () => selectKey(selectedMidi - 1);
  el('read-key-higher').onclick = () => selectKey(selectedMidi + 1);
  el('read-key-middle').onclick = () => selectKey(60);
  function setScore(text, tone) {
    const s = el('read-score');
    s.textContent = text;
    s.classList.toggle('ok', tone === 'ok');
    s.classList.toggle('bad', tone === 'bad');
  }
  function draw() {
    const hide = rs.quiz && !rs.revealed;
    el('read-clef').disabled = rs.quiz;
    el('read-range').disabled = rs.quiz;
    el('read-count').disabled = rs.quiz;
    el('read-quiz').textContent = rs.quiz
      ? '重新開始' + ' ' + rs.count + ' 題'
      : '隨機讀譜測驗' + '（' + rs.count + ' 題）';
    el('read-reveal').hidden = !rs.quiz || rs.answered;
    el('read-keyboard-panel').classList.toggle('hidden', hide);
    el('read-613').classList.toggle('hidden', hide);
    el('read-map-toggle').textContent = el('read-map-content').hidden
      ? hide
        ? '看對照圖（提示）'
        : '展開對照圖'
      : '收起對照圖';
    el('read-table').hidden = hide;
    el('read-ledgers').closest('.panel').classList.toggle('hidden', hide);
    const n = note(curIdx());
    staff();
    piano();
    el('read-answer').textContent = hide
      ? '答案已隱藏，先自己讀譜。'
      : n.name + ' ／ ' + n.sing + ' · ' + label(rs.cur);
    el('read-prev').disabled = rs.quiz || !neighbor(-1);
    el('read-next').disabled = rs.quiz || !neighbor(1);
    const clefs = rs.clef === 'grand' ? ['treble', 'bass'] : [rs.clef];
    el('read-table').innerHTML =
      '<table><thead><tr><th>位置</th>' +
      clefs.map((c) => '<th>' + (clefs.length > 1 ? clefName(c) : '音名／唱名') + '</th>').join('') +
      '</tr></thead><tbody>' +
      Array.from(
        { length: 9 },
        (_, p) =>
          '<tr><td>' +
          where(p) +
          '</td>' +
          clefs
            .map((c) => {
              let a = note(baseOf(c) + p);
              return '<td>' + a.name + ' ／ ' + a.sing + '</td>';
            })
            .join('') +
          '</tr>',
      ).join('') +
      '</tbody></table>';
  }
  function study() {
    clearTimeout(questionTimer);
    el('read-question-next').hidden = true;
    rs.quiz = false;
    rs.viewing = -1;
    el('read-results').replaceChildren();
    el('read-map-toggle').textContent = el('read-map-content').hidden ? '展開對照圖' : '收起對照圖';
    el('read-hint-state').textContent = '';
    rs.revealed = true;
    el('read-choices').innerHTML = '';
    setScore('先看位置，再說音名與唱名。');
    draw();
  }
  function clampCur() {
    const list = spots();
    if (spotIndex() >= 0) return;
    const want = curIdx();
    let best = list[0];
    for (const s of list) if (Math.abs(s.idx - want) < Math.abs(best.idx - want)) best = s;
    rs.cur = { clef: best.clef, pos: best.pos };
  }
  // One fixed spot per step. Ledger-only grand staff follows the page (bass zones, then treble zones, skipping staff notes);
  // other ranges go by pitch with no gaps, a pitch on both staves going to bass below C4 (idx 28) and treble from C4 up.
  function path() {
    const all = spots(),
      out = [];
    if (rs.range === 'both') return all.slice().sort((a, b) => screenY(b) - screenY(a));
    for (let i = all[0].idx; i <= all[all.length - 1].idx; i++) {
      const on = all.filter((x) => x.idx === i),
        pref = i < 28 ? 'bass' : 'treble',
        s = on.find((x) => x.clef === pref) || on[0] || { clef: pref, pos: i - baseOf(pref), idx: i };
      out.push(s);
    }
    return out;
  }
  // Vertical position as drawn (smaller = higher on screen); matches staff() layout.
  const screenY = (s) => (rs.clef === 'grand' ? (s.clef === 'treble' ? 150 : 330) - s.pos * 8 : -s.pos);
  // 高一音 moves to the nearest path spot drawn above the current note, 低一音 to the nearest below, so the note never jumps back.
  function neighbor(d) {
    const y = screenY(rs.cur),
      cand = path().filter((s) => (d > 0 ? screenY(s) < y : screenY(s) > y));
    if (!cand.length) return null;
    const s = cand.reduce((m, x) =>
      d > 0 ? (screenY(x) > screenY(m) ? x : m) : screenY(x) < screenY(m) ? x : m,
    );
    return { clef: s.clef, pos: s.pos };
  }
  function stepSpot(d) {
    const n = neighbor(d);
    if (n) {
      rs.cur = n;
      study();
    }
  }
  // Grand staff offers ledger-only (both sides) instead of the single-side ledger ranges.
  function syncRanges() {
    const grand = rs.clef === 'grand',
      r = el('read-range');
    for (const o of r.options) {
      const off = grand ? ['up', 'down'].includes(o.value) : o.value === 'both';
      o.hidden = off;
      o.disabled = off;
    }
    if (grand && ['up', 'down'].includes(rs.range)) rs.range = 'both';
    if (!grand && rs.range === 'both') rs.range = '3';
    r.value = rs.range;
  }
  el('read-clef').onchange = () => {
    rs.clef = el('read-clef').value;
    syncRanges();
    if (rs.clef !== 'grand') rs.cur = { clef: rs.clef, pos: rs.cur.pos };
    clampCur();
    study();
  };
  el('read-range').onchange = () => {
    rs.range = el('read-range').value;
    clampCur();
    study();
  };
  el('read-count').onchange = () => {
    rs.count = +el('read-count').value;
    draw();
  };
  el('read-prev').onclick = () => stepSpot(-1);
  el('read-next').onclick = () => stepSpot(1);
  el('read-listen').onclick = () => tone(note(curIdx()).midi);
  function recordQuestion(isCorrect, chosen) {
    if (rs.answered) return;
    rs.answered = true;
    const n = note(curIdx());
    rs.results.push({
      clef: rs.cur.clef,
      pos: rs.cur.pos,
      name: n.name,
      sing: n.sing,
      correct: isCorrect,
      hinted: rs.hinted,
      chosen,
    });
    if (rs.hinted) rs.hintTotal++;
    else {
      rs.total++;
      if (isCorrect) rs.correct++;
    }
  }
  function showResults() {
    el('read-results').replaceChildren();
    const head = document.createElement('p');
    head.className = 'small';
    head.textContent = '點選任一題，左側譜面會切換到該題。';
    const list = document.createElement('ol');
    list.className = 'read-results';
    rs.results.forEach((r, i) => {
      const li = document.createElement('li'),
        b = document.createElement('button');
      b.type = 'button';
      b.className = r.hinted ? 'hint' : r.correct ? 'ok' : 'bad';
      b.setAttribute('aria-pressed', String(rs.viewing === i));
      b.textContent =
        '第 ' +
        (i + 1) +
        ' 題 · ' +
        r.name +
        ' ／ ' +
        r.sing +
        ' · ' +
        (r.hinted
          ? '使用提示'
          : r.correct
            ? '✓ 答對'
            : '✗ 答錯' + (r.chosen ? '（選 ' + r.chosen + '）' : ''));
      b.onclick = () => {
        rs.viewing = i;
        rs.cur = { clef: r.clef, pos: r.pos };
        rs.revealed = true;
        draw();
        list.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
        const s = el('read-staff'),
          box = s.getBoundingClientRect();
        if (box.top < 0 || box.bottom > innerHeight)
          s.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      li.append(b);
      list.append(li);
    });
    el('read-results').append(head, list);
  }
  function finishQuiz() {
    clearTimeout(questionTimer);
    rs.quiz = false;
    rs.revealed = true;
    rs.viewing = -1;
    el('read-choices').replaceChildren();
    el('read-question-next').hidden = true;
    const score = Math.round((rs.correct / rs.count) * 100);
    setScore(
      '本次得分：' +
        score +
        ' / 100 分 · 共 ' +
        rs.count +
        ' 題 · 獨立答對 ' +
        rs.correct +
        ' 題 · 獨立答錯 ' +
        (rs.total - rs.correct) +
        ' 題 · 使用提示 ' +
        rs.hintTotal +
        ' 題（不計分）',
      score >= 60 ? 'ok' : 'bad',
    );
    draw();
    showResults();
  }
  function advanceQuestion() {
    clearTimeout(questionTimer);
    if (!rs.quiz || !rs.answered) return;
    if (rs.index === rs.count) {
      finishQuiz();
      return;
    }
    newQuestion();
  }
  function newQuestion() {
    clearTimeout(questionTimer);
    rs.index++;
    const list = spots(),
      old = rs.cur;
    let s;
    do {
      s = list[Math.floor(Math.random() * list.length)];
    } while (s.clef === old.clef && s.pos === old.pos && list.length > 1);
    rs.cur = { clef: s.clef, pos: s.pos };
    rs.revealed = false;
    rs.answered = false;
    rs.hinted = false;
    el('read-question-next').hidden = true;
    el('read-question-next').textContent = rs.index === rs.count ? '查看本次得分' : '下一題 →';
    el('read-map-dialog').close();
    el('read-map-content').hidden = true;
    el('read-map-toggle').setAttribute('aria-expanded', 'false');
    el('read-hint-state').textContent = '';
    const target = s.idx,
      pool = [...new Set(list.map((x) => x.idx))].filter((v) => v !== target),
      options = [target];
    while (options.length < 4 && pool.length)
      options.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    for (let i = options.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    el('read-choices').replaceChildren(
      ...options.map((i) => {
        let b = document.createElement('button'),
          n = note(i);
        b.textContent = n.name + ' ／ ' + n.sing;
        b.dataset.idx = i;
        b.onclick = () => {
          if (!rs.quiz || rs.answered) return;
          const right = i === target;
          recordQuestion(right, right ? '' : n.name + ' ／ ' + n.sing);
          rs.revealed = true;
          el('read-choices')
            .querySelectorAll('button')
            .forEach((x) => {
              x.disabled = true;
              if (+x.dataset.idx === target) x.classList.add('ok');
              else if (x === b) x.classList.add('bad');
            });
          setScore(
            '第 ' +
              rs.index +
              ' / ' +
              rs.count +
              ' 題 · ' +
              (right ? '答對了！' : '答錯了，正確答案：' + note(target).name + ' ／ ' + note(target).sing) +
              (rs.hinted ? ' · 使用提示' : ''),
            right ? 'ok' : 'bad',
          );
          el('read-question-next').hidden = false;
          draw();
          el('read-question-next').focus();
        };
        return b;
      }),
    );
    setScore('第 ' + rs.index + ' / ' + rs.count + ' 題 · 依答對率換算百分制，使用提示不計分。');
    draw();
  }
  el('read-reveal').onclick = () => {
    clearTimeout(questionTimer);
    if (rs.quiz) {
      if (!rs.answered) {
        markHint();
        recordQuestion(false, '');
      }
      el('read-question-next').hidden = false;
      setScore(
        '第 ' +
          rs.index +
          ' / ' +
          rs.count +
          ' 題 · 答案已顯示，停留本題；按「' +
          (rs.index === rs.count ? '查看本次得分' : '下一題') +
          '」繼續。',
      );
    }
    rs.revealed = true;
    el('read-choices').replaceChildren();
    draw();
  };
  el('read-question-next').onclick = advanceQuestion;
  el('read-quiz').onclick = () => {
    clearTimeout(questionTimer);
    rs.count = +el('read-count').value;
    rs.quiz = true;
    rs.index = 0;
    rs.correct = 0;
    rs.total = 0;
    rs.hintTotal = 0;
    rs.results = [];
    rs.viewing = -1;
    el('read-results').replaceChildren();
    newQuestion();
  };
  function draw613() {
    const groups = [
      [
        '下加線',
        'A1 C2 E2',
        'G1 B1 D2 F2',
        [
          [18, 'bass', [12, 14, 16]],
          [18, 'bass', [11, 13, 15, 17]],
        ],
      ],
      [
        '低音譜的間',
        'A2 C3 E3',
        'G2 B2 D3 F3',
        [
          [18, 'bass', [19, 21, 23]],
          [18, 'bass', [18, 20, 22, 24]],
        ],
      ],
      [
        '中央 C 兩側',
        'A3 C4 E4',
        'G3 B3 ／ D4 F4',
        [
          [30, 'treble', [26, 28, 30]],
          [0, 'mix', [25, 27, 29, 31]],
        ],
      ],
      [
        '高音譜的間',
        'A4 C5 E5',
        'G4 B4 D5 F5',
        [
          [30, 'treble', [33, 35, 37]],
          [30, 'treble', [32, 34, 36, 38]],
        ],
      ],
      [
        '上加線',
        'A5 C6 E6',
        'G5 B5 D6 F6',
        [
          [30, 'treble', [40, 42, 44]],
          [30, 'treble', [39, 41, 43, 45]],
        ],
      ],
    ];
    const st = 6,
      T = 120,
      B = 240,
      W = 700,
      num = (i) => [1, 2, 3, 4, 5, 6, 7][i % 7],
      anchor = '#c0612b',
      fill = '#2f6fa8';
    let out =
      '<svg viewBox="0 0 ' +
      W +
      ' 330" role="img" aria-label="613 認譜法大譜表：A C E 錨點與 G B D F 補位"><title>613 認譜法</title><rect width="' +
      W +
      '" height="330" fill="#fffdf8"/><g font-family="Noto Sans TC, sans-serif">';
    for (const b of [T, B])
      for (let l = 0; l < 5; l++)
        out +=
          '<line x1="40" x2="' +
          (W - 14) +
          '" y1="' +
          (b - l * 2 * st) +
          '" y2="' +
          (b - l * 2 * st) +
          '" stroke="#52665d"/>';
    out +=
      '<path d="M30 ' +
      (T - 8 * st) +
      ' Q18 ' +
      (T - 8 * st) +
      ' 25 ' +
      (T + B - 8 * st) / 2 +
      ' Q18 ' +
      B +
      ' 30 ' +
      B +
      '" fill="none" stroke="#203b37" stroke-width="2"/><line x1="40" x2="40" y1="' +
      (T - 8 * st) +
      '" y2="' +
      B +
      '" stroke="#203b37"/><text x="46" y="' +
      (T - 1.3 * st) +
      '" font-family="serif" font-size="' +
      8.4 * st +
      '" fill="#203b37">𝄞</text><text x="47" y="' +
      (B - 4.1 * st) +
      '" font-family="serif" font-size="' +
      6.2 * st +
      '" fill="#203b37">𝄢</text>';
    const tbl = [];
    let x = 105;
    groups.forEach(([area, ace, gbdf, cols], g) => {
      cols.forEach(([, clef, idxs], ci) => {
        const color = ci === 0 ? anchor : fill;
        idxs.forEach((i) => {
          const c = clef === 'mix' ? (i < 28 ? 'bass' : 'treble') : clef,
            b = c === 'treble' ? T : B,
            pos = i - baseOf(c),
            y = b - pos * st;
          for (let p = -2; p >= pos; p -= 2)
            out +=
              '<line x1="' +
              (x - 13) +
              '" x2="' +
              (x + 13) +
              '" y1="' +
              (b - p * st) +
              '" y2="' +
              (b - p * st) +
              '" stroke="#203b37"/>';
          for (let p = 10; p <= pos; p += 2)
            out +=
              '<line x1="' +
              (x - 13) +
              '" x2="' +
              (x + 13) +
              '" y1="' +
              (b - p * st) +
              '" y2="' +
              (b - p * st) +
              '" stroke="#203b37"/>';
          out +=
            '<ellipse cx="' +
            x +
            '" cy="' +
            y +
            '" rx="8" ry="5.4" fill="#fffdf8" stroke="' +
            color +
            '" stroke-width="2.6"><title>' +
            note(i).name +
            ' ／ ' +
            note(i).sing +
            '</title></ellipse><text x="' +
            (x + (ci === 0 ? -21 : 21)) +
            '" y="' +
            (y + 4) +
            '" text-anchor="middle" font-size="12" font-weight="700" fill="' +
            color +
            '">' +
            num(i) +
            '</text>';
        });
        x += ci === 0 ? 46 : 74;
      });
      out +=
        '<text x="' +
        (x - 97) +
        '" y="310" text-anchor="middle" font-size="13" fill="#52665d">' +
        area +
        '</text>';
      tbl.push('<tr><td>' + area + '</td><td>' + ace + '</td><td>' + gbdf + '</td></tr>');
    });
    out += '</g></svg>';
    el('read-613-staff').innerHTML = out;
    el('read-613-table').innerHTML = tbl.join('');
  }
  draw613();

  el('read-ledgers').innerHTML = [
    ['上加第 1 線', 40, 28],
    ['上加第 2 線', 42, 30],
    ['上加第 3 線', 44, 32],
    ['下加第 1 線', 28, 16],
    ['下加第 2 線', 26, 14],
    ['下加第 3 線', 24, 12],
  ]
    .map(
      ([label, t, b]) =>
        '<tr><td>' +
        label +
        '</td><td>' +
        note(t).name +
        ' ／ ' +
        note(t).sing +
        '</td><td>' +
        note(b).name +
        ' ／ ' +
        note(b).sing +
        '</td></tr>',
    )
    .join('');

  function markHint() {
    rs.hinted = true;
    el('read-hint-state').textContent = '本題使用提示，不計入獨立答對率。';
  }
  el('read-map-toggle').onclick = () => {
    const content = el('read-map-content');
    content.hidden = !content.hidden;
    el('read-map-toggle').setAttribute('aria-expanded', String(!content.hidden));
    if (!content.hidden && rs.quiz && !rs.answered && !rs.revealed) markHint();
    draw();
  };
  function map() {
    const W = 2012,
      step = 36,
      left = 100,
      topT = 200,
      topB = 330,
      white = [];
    for (let i = 5; i <= 56; i++) white.push(i);
    let out =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      W +
      ' 650" width="' +
      W +
      '" role="img" aria-label="大譜表與 88 鍵鋼琴對照，白鍵由 A0 至 C8，C4 為中央 C"><title>大譜表、音名、固定唱名與琴鍵逐一對齊</title><rect width="' +
      W +
      '" height="650" fill="#fffdf8"/><g fill="#203b37" font-family="Noto Sans TC, sans-serif">';
    for (const bottom of [topT, topB])
      for (let l = 0; l < 5; l++)
        out +=
          '<line x1="20" x2="' +
          (W - 20) +
          '" y1="' +
          (bottom - l * 10) +
          '" y2="' +
          (bottom - l * 10) +
          '" stroke="#63736a" stroke-width="1"/>';
    out +=
      '<path d="M16 157 Q3 157 12 245 Q3 333 16 333" fill="none" stroke="#203b37" stroke-width="2"/><line x1="22" x2="22" y1="160" y2="330" stroke="#203b37"/><text x="33" y="198" font-family="serif" font-size="60">𝄞</text><text x="34" y="313" font-family="serif" font-size="47">𝄢</text><text x="32" y="40" font-size="22">大譜表與琴鍵對照</text>';
    white.forEach((i, k) => {
      const n = note(i),
        x = left + k * step + 18,
        bottom = i < 28 ? topB : topT,
        b = i < 28 ? 18 : 30,
        pos = i - b,
        y = bottom - pos * 5;
      out +=
        '<line x1="' +
        x +
        '" x2="' +
        x +
        '" y1="' +
        (y + 8) +
        '" y2="440" stroke="#63736a" opacity=".35" stroke-dasharray="3 5"/>';
      for (let q = -2; q >= pos; q -= 2)
        out +=
          '<line x1="' +
          (x - 13) +
          '" x2="' +
          (x + 13) +
          '" y1="' +
          (bottom - q * 5) +
          '" y2="' +
          (bottom - q * 5) +
          '" stroke="#203b37"/>';
      for (let q = 10; q <= pos; q += 2)
        out +=
          '<line x1="' +
          (x - 13) +
          '" x2="' +
          (x + 13) +
          '" y1="' +
          (bottom - q * 5) +
          '" y2="' +
          (bottom - q * 5) +
          '" stroke="#203b37"/>';
      out +=
        '<ellipse cx="' +
        x +
        '" cy="' +
        y +
        '" rx="8" ry="5" transform="rotate(-15 ' +
        x +
        ' ' +
        y +
        ')"/><rect x="' +
        (left + k * step) +
        '" y="440" width="35" height="125" rx="2" fill="' +
        (i === 28 ? '#f4e5be' : '#ffffff') +
        '" stroke="#63736a"/><text x="' +
        x +
        '" y="587" text-anchor="middle" font-size="13">' +
        n.name +
        '</text><text x="' +
        x +
        '" y="607" text-anchor="middle" font-size="13">' +
        n.sing +
        '</text>';
    });
    white.forEach((i, k) => {
      if ([0, 1, 3, 4, 5].includes(i % 7) && i < 56)
        out +=
          '<rect x="' +
          (left + (k + 1) * step - 11) +
          '" y="440" width="22" height="78" rx="2" fill="#203b37"/>';
      if (i % 7 === 0) {
        let x = left + k * step;
        if (i < 56) {
          out +=
            '<path d="M' +
            x +
            ' 620v6h252v-6" fill="none" stroke="#63736a"/><text x="' +
            (x + 126) +
            '" y="644" text-anchor="middle" font-size="14">C' +
            Math.floor(i / 7) +
            '～B' +
            Math.floor(i / 7) +
            '</text>';
        }
      }
    });
    const cx = left + (28 - 5) * step + 18;
    out +=
      '<text x="' +
      cx +
      '" y="420" text-anchor="middle" font-size="16" fill="#315bca">中央 C · 第 40 鍵</text></g></svg>';
    el('read-map').innerHTML = out;
    el('read-map-large').innerHTML = out;
  }
  map();
  let mapZoom = 1;
  const modal = el('read-map-dialog');
  function zoomMap(z) {
    mapZoom = Math.max(1, Math.min(5, z));
    el('read-map-large').style.width = mapZoom * 100 + '%';
    el('read-map-scale').textContent = Math.round(mapZoom * 100) + '%';
  }
  el('read-map-preview').onclick = () => {
    if (rs.quiz && !rs.answered && !rs.revealed) markHint();
    zoomMap(1);
    modal.showModal();
    el('read-map-viewport').scrollTo(0, 0);
  };
  el('read-map-close').onclick = () => modal.close();
  modal.onclick = (e) => {
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        modal.close();
    }
  };
  el('read-map-fit').onclick = () => {
    zoomMap(1);
    el('read-map-viewport').scrollTo(0, 0);
  };
  el('read-map-plus').onclick = () => zoomMap(mapZoom * 1.4);
  el('read-map-minus').onclick = () => zoomMap(mapZoom / 1.4);
  let pinchStart = 0,
    pinchZoom = 1;
  const viewport = el('read-map-viewport'),
    distance = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  viewport.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 2) {
        pinchStart = distance(e.touches);
        pinchZoom = mapZoom;
      }
    },
    { passive: true },
  );
  viewport.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length === 2 && pinchStart) {
        e.preventDefault();
        zoomMap((pinchZoom * distance(e.touches)) / pinchStart);
      }
    },
    { passive: false },
  );
  viewport.addEventListener(
    'touchend',
    () => {
      pinchStart = 0;
    },
    { passive: true },
  );

  draw();
  el('printpages').insertAdjacentHTML(
    'beforeend',
    '<section class="printpage"><h1>讀譜複習</h1><p>固定唱名：C Do · D Re · E Mi · F Fa · G Sol · A La · B Si</p><h2>五線與四間（由下往上）</h2><table><tr><th>位置</th><th>高音</th><th>低音</th></tr>' +
      Array.from(
        { length: 9 },
        (_, i) =>
          '<tr><td>' +
          where(i) +
          '</td><td>' +
          note(30 + i).name +
          ' ／ ' +
          note(30 + i).sing +
          '</td><td>' +
          note(18 + i).name +
          ' ／ ' +
          note(18 + i).sing +
          '</td></tr>',
      ).join('') +
      '</table><h2>上下各三條加線</h2><table><tr><th>位置</th><th>高音</th><th>低音</th></tr>' +
      el('read-ledgers').innerHTML +
      '</table><p>中央 C＝C4，是高音下加一線、低音上加一線，也是從左數第 40 鍵。88 鍵：A0～C8＝3＋7×12＋1。線與相鄰間走一個音；相鄰兩線跳過一個音。</p><p>每天五分鐘：音名唱名 1 分、五線四間 1 分、看譜找鍵 2 分、測驗 1 分。</p></section>',
  );
})();
