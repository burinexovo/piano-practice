(() => {
  const el = (id) => document.getElementById(id),
    inversionNames = ['原位', '第一轉位', '第二轉位'];
  let clock = null,
    remaining = 0,
    lit = false,
    run = 0;
  function data() {
    const i = +el('chord-inversion').value,
      base = chords[el('chordkey').value],
      ns = [...base.slice(i), ...base.slice(0, i)],
      r = i === 1 ? [1, 2, 5] : [1, 3, 5],
      l = i === 2 ? [5, 2, 1] : [5, 3, 1];
    let octave = 4,
      last = -1;
    const midi = ns.map((n) => {
      const pc = semis[n];
      if (pc <= last) octave++;
      last = pc;
      return 12 * (octave + 1) + pc;
    });
    return { ns, r, l, midi };
  }
  function keyboard(d, hand) {
    const base = hand === 'left' ? -12 : 0,
      ms = d.midi.map((m) => m + base),
      f = hand === 'left' ? d.l : d.r,
      lo = Math.floor(ms[0] / 12) * 12,
      hi = Math.ceil((ms[2] + 1) / 12) * 12,
      whites = [];
    for (let m = lo; m <= hi; m++) if ([0, 2, 4, 5, 7, 9, 11].includes(m % 12)) whites.push(m);
    let out =
      '<svg viewBox="0 0 ' +
      whites.length * 45 +
      ' 155" role="img" aria-label="' +
      (hand === 'left' ? '左手' : '右手') +
      '和弦鍵盤指法"><title>三個標示的琴鍵同時按下</title>';
    whites.forEach((m, i) => {
      const ix = ms.indexOf(m);
      out +=
        '<rect x="' +
        i * 45 +
        '" y="0" width="44" height="150" rx="4" fill="' +
        (ix >= 0 ? (lit ? '#e8c778' : '#e4ece1') : '#fffdf8') +
        '" stroke="#63736a"/>';
      if (ix >= 0)
        out +=
          '<circle cx="' +
          (i * 45 + 22) +
          '" cy="110" r="13" fill="' +
          (hand === 'left' ? '#be326c' : '#315bca') +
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
        const ix = ms.indexOf(m),
          x = whites.filter((v) => v < m).length * 45 - 14;
        out +=
          '<rect x="' +
          x +
          '" y="0" width="28" height="86" fill="' +
          (lit && ix >= 0 ? '#b98b39' : '#203b37') +
          '"/>';
        if (ix >= 0)
          out +=
            '<text x="' +
            (x + 14) +
            '" y="60" text-anchor="middle" font-size="14" fill="white">' +
            f[ix] +
            '</text>';
      }
    return out + '</svg>';
  }
  function render() {
    const d = data();
    el('chordcards').innerHTML = grid(d.ns, d.r, d.l, d.midi);
    if (lit)
      el('chordcards')
        .querySelectorAll('.cell:not(.head)')
        .forEach((c) => c.classList.add('current'));
    el('chord-rkeyboard').innerHTML = keyboard(d, 'right');
    el('chord-lkeyboard').innerHTML = keyboard(d, 'left');
    el('chord-status').textContent =
      el('chordkey').value +
      ' · ' +
      inversionNames[+el('chord-inversion').value] +
      ' · ' +
      d.ns.join(' ＋ ') +
      ' · 三音同時彈';
  }
  function stopChords() {
    cancelPianoPlayback();
    clearInterval(clock);
    clock = null;
    run++;
    el('chord-play').textContent = '▶ 播放';
  }
  async function playChord() {
    lit = true;
    render();
    if (!soundEnabled) return;
    const epoch = soundEpoch,
      token = run;
    try {
      await audio.resume();
    } catch (e) {
      return;
    }
    if (!(await pianoReady) || !soundEnabled || epoch !== soundEpoch || token !== run) return;
    const d = data(),
      time = audio.currentTime + 0.015,
      h = el('chord-hand').value;
    for (const m of d.midi) {
      if (h !== 'left') tone(m, time);
      if (h !== 'right') tone(m - 12, time);
    }
  }
  el('chord-play').onclick = () => {
    if (clock) {
      stopChords();
      return;
    }
    stop();
    remaining = 2;
    playChord();
    el('chord-play').textContent = '■ 停止';
    clock = setInterval(
      () => {
        if (remaining === 0) {
          stopChords();
          el('chord-status').textContent += ' · 本次完成';
          return;
        }
        remaining--;
        el('chord-inversion').value = String((+el('chord-inversion').value + 1) % 3);
        playChord();
      },
      60000 / +el('chord-bpm').value,
    );
  };
  el('chord-next').onclick = () => {
    stopChords();
    el('chord-inversion').value = String((+el('chord-inversion').value + 1) % 3);
    playChord();
  };
  el('chord-reset').onclick = () => {
    stopChords();
    lit = false;
    el('chord-inversion').value = '0';
    render();
  };
  ['chordkey', 'chord-inversion', 'chord-hand', 'chord-bpm'].forEach(
    (id) =>
      (el(id).onchange = () => {
        stopChords();
        lit = false;
        render();
      }),
  );
  document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', stopChords));
  render();
})();
