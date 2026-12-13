const keys = {
  C: {
    name: 'C 大調',
    notes: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
    arp: ['C', 'E', 'G'],
    lh: 4,
    tip: '無升降記號。右手上行 E→F 時，3 指後接 1 指；左手上行 G→A 時，1 指後接 3 指。',
  },
  G: {
    name: 'G 大調',
    notes: ['G', 'A', 'B', 'C', 'D', 'E', 'F♯'],
    arp: ['G', 'B', 'D'],
    lh: 4,
    tip: 'F 必須升高：F♯。音階左右手指序與 C 大調相同，先把黑鍵位置找準。',
  },
  D: {
    name: 'D 大調',
    notes: ['D', 'E', 'F♯', 'G', 'A', 'B', 'C♯'],
    arp: ['D', 'F♯', 'A'],
    lh: 3,
    tip: 'F♯、C♯。D 大調琶音左手第三音程較寬，這份指南採用 5–3–2–1。',
  },
  F: {
    name: 'F 大調',
    notes: ['F', 'G', 'A', 'B♭', 'C', 'D', 'E'],
    arp: ['F', 'A', 'C'],
    lh: 4,
    tip: 'B♭ 用右手 4 指；接 C 時用 1 指。右手最高 F 用 4 指，兩個八度時中間 F 用 1 指，別把一個八度指法直接拼兩次。',
  },
  Am: {
    name: 'A 自然小調',
    notes: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    arp: ['A', 'C', 'E'],
    lh: 4,
    tip: '此處是 A 自然小調：全白鍵。和聲小調會有 G♯，旋律小調也有不同音序，先不要混用。',
  },
};
keys.Chromatic = {
  name: '半音階（C 起）',
  tip: '每次走半音，白鍵與黑鍵依序彈。黑鍵用 3 指；右手 E→F、B→C 用 1→2，左手 E→F、B→C 用 2→1。右手起始 C 用 1 指，其餘 C 用 2 指；下行反轉指序。此處上下行皆用升記號標示黑鍵，方便對照；指法可依樂句與老師建議調整。',
};
const chords = {
  C: ['C', 'E', 'G'],
  G: ['G', 'B', 'D'],
  F: ['F', 'A', 'C'],
  Am: ['A', 'C', 'E'],
  Dm: ['D', 'F', 'A'],
  Em: ['E', 'G', 'B'],
};
const semis = {
  C: 0,
  'C♯': 1,
  D: 2,
  'D♯': 3,
  'E♭': 3,
  E: 4,
  F: 5,
  'F♯': 6,
  G: 7,
  'G♯': 8,
  A: 9,
  'B♭': 10,
  B: 11,
};
function build(kind, key, oct) {
  if (kind === 'scales' && key === 'Chromatic') {
    const labels = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    const midi = Array.from({ length: 12 * oct + 1 }, (_, i) => 60 + i);
    const ns = midi.map((m) => labels[m % 12]);
    const black = (m) => [1, 3, 6, 8, 10].includes(m % 12);
    const r = midi.map((m, i) => (black(m) ? 3 : i === 0 ? 1 : [0, 5].includes(m % 12) ? 2 : 1));
    const l = midi.map((m) => (black(m) ? 3 : [4, 11].includes(m % 12) ? 2 : 1));
    return { ns, r, l, midi };
  }
  const k = keys[key];
  let ns, r, l;
  if (kind === 'scales') {
    ns = oct === 1 ? [...k.notes, k.notes[0]] : [...k.notes, ...k.notes, k.notes[0]];
    r =
      key === 'F'
        ? oct === 1
          ? [1, 2, 3, 4, 1, 2, 3, 4]
          : [1, 2, 3, 4, 1, 2, 3, 1, 2, 3, 4, 1, 2, 3, 4]
        : oct === 1
          ? [1, 2, 3, 1, 2, 3, 4, 5]
          : [1, 2, 3, 1, 2, 3, 4, 1, 2, 3, 1, 2, 3, 4, 5];
    l = oct === 1 ? [5, 4, 3, 2, 1, 3, 2, 1] : [5, 4, 3, 2, 1, 3, 2, 1, 4, 3, 2, 1, 3, 2, 1];
  } else {
    ns = oct === 1 ? [...k.arp, k.arp[0]] : [...k.arp, ...k.arp, k.arp[0]];
    r = oct === 1 ? [1, 2, 3, 5] : [1, 2, 3, 1, 2, 3, 5];
    l = oct === 1 ? [5, k.lh, 2, 1] : [5, k.lh, 2, 1, k.lh, 2, 1];
  }
  let last = -1,
    oo = 4;
  const midi = ns.map((n) => {
    let s = semis[n];
    if (s <= last) oo++;
    last = s;
    return (oo + 1) * 12 + s;
  });
  return { ns, r, l, midi };
}
function getdata() {
  let d = build(mode, $('key').value, +$('octave').value);
  if (direction === 'down') for (const a of Object.values(d)) a.reverse();
  return d;
}
function grid(ns, r, l, midis, active = -1) {
  return (
    '<div class="fingergrid"><div class="notegrid" style="--n:' +
    ns.length +
    '">' +
    ['音名', '右手 RH', '左手 LH']
      .map(
        (label, j) =>
          '<div class="cell head">' +
          label +
          '</div>' +
          ns
            .map(
              (n, i) =>
                '<div class="cell ' +
                (j === 0 ? 'note' : j === 1 ? 'rh' : 'lh') +
                (i === active ? ' current' : '') +
                '">' +
                (j === 0
                  ? n + (midis ? '<sub>' + (Math.floor(midis[i] / 12) - 1) + '</sub>' : '')
                  : j === 1
                    ? r[i]
                    : l[i]) +
                '</div>',
            )
            .join(''),
      )
      .join('') +
    '</div></div>'
  );
}
function keyboard(d, hand) {
  let ms = d.midi.map((m) => (hand === 'left' ? m - 12 : m)),
    f = hand === 'left' ? d.l : d.r;
  let lo = Math.min(...ms),
    hi = Math.max(...ms);
  const white = [];
  for (let m = lo; m <= hi; m++) if ([0, 2, 4, 5, 7, 9, 11].includes(m % 12)) white.push(m);
  let w = white.length * 45;
  let out =
    '<svg viewBox="0 0 ' +
    w +
    ' 153" role="img" aria-label="' +
    (hand === 'left' ? '左手' : '右手') +
    '鍵盤指法"><title>數字對應所選方向的手指</title>';
  let color = hand === 'left' ? '#be326c' : '#315bca';
  white.forEach((m, i) => {
    let ix = step >= 0 && ms[step] === m ? step : ms.indexOf(m),
      hot = step >= 0 && ms[step] === m;
    out +=
      '<rect x="' +
      i * 45 +
      '" y="0" width="44" height="150" rx="4" fill="' +
      (hot ? '#e8c778' : ix >= 0 ? '#f2f3ff' : '#fffdf8') +
      '" stroke="#afb2cb"/>';
    if (ix >= 0)
      out +=
        '<circle cx="' +
        (i * 45 + 22) +
        '" cy="110" r="13" fill="' +
        color +
        '"/><text x="' +
        (i * 45 + 22) +
        '" y="115" text-anchor="middle" font-size="15" fill="white">' +
        f[ix] +
        '</text>';
    out +=
      '<text x="' +
      (i * 45 + 22) +
      '" y="140" text-anchor="middle" font-size="11" fill="#203b37">' +
      ['C', '', 'D', '', 'E', 'F', '', 'G', '', 'A', '', 'B'][m % 12] +
      (Math.floor(m / 12) - 1) +
      '</text>';
  });
  for (let m = lo; m <= hi; m++)
    if (![0, 2, 4, 5, 7, 9, 11].includes(m % 12)) {
      let x = white.filter((v) => v < m).length * 45 - 14,
        ix = step >= 0 && ms[step] === m ? step : ms.indexOf(m),
        hot = step >= 0 && ms[step] === m;
      out +=
        '<rect x="' +
        x +
        '" y="0" width="28" height="86" rx="3" fill="' +
        (hot ? '#b98b39' : '#25263a') +
        '"/>';
      if (ix >= 0)
        out +=
          '<text x="' +
          (x + 14) +
          '" y="59" text-anchor="middle" font-size="16" fill="#f4dda7">' +
          f[ix] +
          '</text><text x="' +
          (x + 14) +
          '" y="77" text-anchor="middle" font-size="10" fill="white">' +
          d.ns[ix] +
          '</text>';
    }
  return out + '</svg>';
}
function draw() {
  let d = getdata();
  $('grids').innerHTML = grid(d.ns, d.r, d.l, d.midi, step);
  $('rkeyboard').innerHTML = keyboard(d, 'right');
  $('lkeyboard').innerHTML = keyboard(d, 'left');
  $('title').textContent = (mode === 'scales' ? '音階' : '琶音') + ' · ' + keys[$('key').value].name;
  $('subtitle').textContent =
    mode === 'scales' && $('key').value === 'Chromatic'
      ? '每次走一個半音；右手 C4 起、左手 C3 起。一個八度 13 音，兩個八度 25 音。先分手慢練，再合手。'
      : mode === 'scales'
        ? '先分手一個八度，再逐步增加範圍與合手。下行指法已逐音反轉。'
        : '四音跨八度琶音，與三音和弦分解不同。先分手，移動手臂帶手掌到下一個位置。';
  $('tips').textContent =
    mode === 'scales'
      ? keys[$('key').value].tip
      : '右手一個八度：1–2–3–5；兩個八度中間主音改用 1。左手 ' +
        $('key').value +
        ' 採用 5–' +
        keys[$('key').value].lh +
        '–2–1（往上接續時由 ' +
        keys[$('key').value].lh +
        ' 指跨過 1 指）。C／F／G／Am 此處採 4 指；D 採 3 指。';
  if (step >= 0)
    $('status').textContent =
      practiceLabel('第 ', 'Note ') +
      (step + 1) +
      ' / ' +
      d.ns.length +
      practiceLabel(' 音 · ', ' · ') +
      d.ns[step] +
      ' · RH ' +
      d.r[step] +
      ' / LH ' +
      d.l[step];
  else $('status').textContent = '每拍一音 · 示範為真實鋼琴取樣';
}
function stop() {
  cancelPianoPlayback();
  clearInterval(timer);
  timer = null;
  $('play').textContent = '▶ 播放';
}
function advance() {
  let d = getdata();
  step++;
  if (step >= d.ns.length) {
    step = -1;
    stop();
    draw();
    $('status').textContent = '本次完成 · 放鬆一下，再練下一次';
    return;
  }
  draw();
  let h = $('soundhand').value;
  if (h !== 'left') tone(d.midi[step]);
  if (h !== 'right') tone(d.midi[step] - 12);
}
$('play').onclick = () => {
  if (timer) {
    stop();
    return;
  }
  step = -1;
  advance();
  $('play').textContent = '■ 停止';
  timer = setInterval(advance, 60000 / +$('bpm').value);
};
$('next').onclick = () => {
  stop();
  advance();
};
$('reset').onclick = () => {
  stop();
  step = -1;
  draw();
};
$('bpm').onchange = () => {
  stop();
};
['key', 'octave', 'soundhand'].forEach(
  (id) =>
    ($(id).onchange = () => {
      stop();
      step = -1;
      draw();
    }),
);
$('direction').onchange = () => {
  direction = $('direction').value;
  stop();
  step = -1;
  draw();
};
$('key').innerHTML = Object.entries(keys)
  .map(([v, k]) => '<option value="' + v + '">' + k.name + '</option>')
  .join('');
$('chordkey').innerHTML = Object.keys(chords)
  .map((v) => '<option>' + v + '</option>')
  .join('');
const hu = {
  ns: ['C', 'E', 'F', 'G', 'A', 'G', 'F', 'E'],
  r: [1, 2, 3, 4, 5, 4, 3, 2],
  l: [5, 4, 3, 2, 1, 2, 3, 4],
};
const hd = {
  ns: ['C', 'A', 'G', 'F', 'E', 'F', 'G', 'A'],
  r: [5, 4, 3, 2, 1, 2, 3, 4],
  l: [1, 2, 3, 4, 5, 4, 3, 2],
};
document.querySelectorAll('nav button').forEach(
  (b) =>
    (b.onclick = () => {
      stop();
      step = -1;
      document.querySelectorAll('nav button').forEach((x) => x.classList.toggle('active', x === b));
      const tab = b.dataset.tab;
      const chromaticOption = $('key').querySelector('[value="Chromatic"]');
      chromaticOption.hidden = tab === 'arps';
      chromaticOption.disabled = tab === 'arps';
      if (tab === 'arps' && $('key').value === 'Chromatic') $('key').value = 'C';
      ['reading', 'chords', 'hanon', 'musical', 'daily', 'doubles', 'rests'].forEach((id) =>
        $(id).classList.toggle('hidden', tab !== id),
      );
      $('technique').classList.toggle('hidden', !['scales', 'arps'].includes(tab));
      if (['scales', 'arps'].includes(tab)) {
        mode = tab;
        draw();
      }
    }),
);
function printsection(title, kind, oct) {
  return (
    '<section class="printpage"><div class="eyebrow">昱丞的鋼琴練習室 / 指法速查</div><h1>' +
    title +
    '</h1><p class="small">1 拇指 · 2 食指 · 3 中指 · 4 無名指 · 5 小指。音名低→高，RH 示例第 4 八度起，LH 第 3 八度起；下行將各列反轉。</p>' +
    Object.keys(keys)
      .filter((key) => kind === 'scales' || key !== 'Chromatic')
      .map((key) => {
        let d = build(kind, key, oct);
        return '<h2>' + keys[key].name + '</h2>' + grid(d.ns, d.r, d.l, d.midi);
      })
      .join('') +
    '<div class="tip">' +
    (kind === 'scales'
      ? '半音階：黑鍵 3 指；RH 起始 C 用 1，其他 C／F 用 2；LH E／B 用 2，其他白鍵用 1。下行反轉。F 大調右手：一個八度最高 F 用 4；兩個八度中間 F 用 1，最高 F 用 4。Am 為自然小調。'
      : '左手 C／F／G／Am 用 4 指，D 用 3 指。手型可由老師調整；不要固定手腕硬拉八度。') +
    '</div></section>'
  );
}
$('printpages').innerHTML =
  printsection('音階 · 一個八度', 'scales', 1) +
  printsection('音階 · 兩個八度', 'scales', 2) +
  printsection('琶音 · 一個／兩個八度', 'arps', 1).replace(
    '</section>',
    '<h2>兩個八度指序（各調依相同規則）</h2><table><tr><th>手別</th><th>指序</th></tr><tr><td>RH 全部</td><td>1 2 3 1 2 3 5</td></tr><tr><td>LH C／F／G／Am</td><td>5 4 2 1 4 2 1</td></tr><tr><td>LH D</td><td>5 3 2 1 3 2 1</td></tr></table></section>',
  ) +
  '<section class="printpage"><div class="eyebrow">昱丞的鋼琴練習室 / 三和弦</div><h1>和弦與轉位</h1><p class="small">音名由低到高、同時按下；通用建議指法，可依手型及前後和弦調整。</p><table><tr><th>和弦</th><th>原位</th><th>第一轉位</th><th>第二轉位</th></tr>' +
  Object.entries(chords)
    .map(
      ([k, n]) =>
        '<tr><td>' +
        k +
        '</td><td>' +
        n.join(' ') +
        '</td><td>' +
        [n[1], n[2], n[0]].join(' ') +
        '</td><td>' +
        [n[2], n[0], n[1]].join(' ') +
        '</td></tr>',
    )
    .join('') +
  '<tr><td>右手</td><td>1 3 5</td><td>1 2 5</td><td>1 3 5</td></tr><tr><td>左手</td><td>5 3 1</td><td>5 3 1</td><td>5 2 1</td></tr></table><h2>和弦連接</h2>' +
  document.querySelector('#chords .tablewrap').innerHTML +
  '<h2>固定手位左手分解</h2><p>C3 G3 E3 G3 → 5 1 3 1；先每拍一音。不是跨八度琶音。</p></section>' +
  '<section class="printpage"><div class="eyebrow">昱丞的鋼琴練習室 / 練習安排</div><h1>每日菜單與控制練習</h1><table><tr><th>分鐘</th><th>項目</th><th>練法</th></tr>' +
  schedule.map((r) => '<tr>' + r.map((v) => '<td>' + v + '</td>').join('') + '</tr>').join('') +
  '</table><h2>哈農第一條 · 上行起始音型</h2>' +
  grid(hu.ns, hu.r, hu.l) +
  '<h2>哈農第一條 · 下行音型示例</h2>' +
  grid(hd.ns, hd.r, hd.l) +
  '<p class="small">僅為音型示例；完整轉折照原譜。先分手，不刻意高抬指。</p><h2>節奏與表現</h2><p>2 對 1：右手 C4（1 指）每拍兩音；左手 C3（5 指）每拍一音。先拍手再上琴。<br>聲部平衡：右手 C4 D4 E4 F4 G4（1 2 3 4 5）每拍一音 mf；左手 C3 E3 G3（5 3 1）按住五拍 p。<br>連奏／斷奏：C D E F G，右手 1 2 3 4 5、左手 5 4 3 2 1，分手練。<br>踏板：新和弦落鍵後迅速換踏板，聽清和聲；力度記號通常持續到新記號或語境改變。</p><div class="tip">放鬆、均勻、連續三次不間斷，再提高約 5 BPM。視譜用全新簡單譜；教材與喜歡的曲子同步練。手部疼痛時停止練習並檢查動作。</div><p class="small">指法參考：Baylor Piano Basics，One-Octave Major Scales / Two-Octave Major Scales / Two-Octave Major Arpeggios。圖表與練習安排為本指南整理。</p></section>';
draw();
