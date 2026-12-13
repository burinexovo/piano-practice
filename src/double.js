(() => {
  const el = (id) => document.getElementById(id);
  let index = -1,
    clock = null;
  const labels = { 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 9: 'A', 11: 'B', 12: 'C' };
  function groups() {
    const sixth = el('double-kind').value === 'sixths';
    let pairs = (
      sixth
        ? [
            [0, 9],
            [2, 11],
            [4, 12],
          ]
        : [
            [0, 4],
            [2, 5],
            [4, 7],
          ]
    ).map((notes, i) => ({
      notes,
      r: sixth
        ? [1, 5]
        : [
            [1, 3],
            [2, 4],
            [3, 5],
          ][i],
      l: sixth
        ? [5, 1]
        : [
            [5, 3],
            [4, 2],
            [3, 1],
          ][i],
    }));
    if (el('double-direction').value === 'down') pairs.reverse();
    return pairs;
  }
  function noteText(notes, oct) {
    return notes.map((n) => labels[n] + (oct + Math.floor(n / 12))).join(' ＋ ');
  }
  function keyboard(hand) {
    const gs = groups(),
      current = gs[index],
      base = hand === 'right' ? 60 : 48,
      white = [0, 2, 4, 5, 7, 9, 11, 12];
    let out =
      '<svg viewBox="0 0 360 155" role="img" aria-label="' +
      (hand === 'right' ? '右手' : '左手') +
      '雙音鍵盤"><title>目前組的兩音同時彈奏</title>';
    white.forEach((n, i) => {
      const at = current ? current.notes.indexOf(n) : -1,
        active = at >= 0;
      out +=
        '<rect x="' +
        i * 45 +
        '" y="0" width="44" height="150" rx="4" fill="' +
        (active ? '#e8c778' : '#fffdf8') +
        '" stroke="#63736a"/><text x="' +
        (i * 45 + 22) +
        '" y="140" text-anchor="middle" font-size="12" fill="#203b37">' +
        labels[n] +
        (Math.floor(base / 12) - 1 + Math.floor(n / 12)) +
        '</text>';
      if (active)
        out +=
          '<circle cx="' +
          (i * 45 + 22) +
          '" cy="110" r="13" fill="' +
          (hand === 'right' ? '#315bca' : '#be326c') +
          '"/><text x="' +
          (i * 45 + 22) +
          '" y="115" text-anchor="middle" font-size="15" fill="white">' +
          current[hand === 'right' ? 'r' : 'l'][at] +
          '</text>';
    });
    [1, 3, 6, 8, 10].forEach((n) => {
      const x = white.filter((w) => w < n).length * 45 - 14;
      out += '<rect x="' + x + '" width="28" height="86" rx="3" fill="#203b37"/>';
    });
    return out + '</svg>';
  }
  function render() {
    const gs = groups();
    el('double-table').innerHTML =
      '<table><thead><tr><th>組別</th><th>右手音名</th><th>右手指法</th><th>左手音名</th><th>左手指法</th></tr></thead><tbody>' +
      gs
        .map(
          (g, i) =>
            '<tr' +
            (i === index ? ' style="background:#f4e5be"' : '') +
            '><td>' +
            (i + 1) +
            '</td><td>' +
            noteText(g.notes, 4) +
            '</td><td>' +
            g.r.join(' ＋ ') +
            '</td><td>' +
            noteText(g.notes, 3) +
            '</td><td>' +
            g.l.join(' ＋ ') +
            '</td></tr>',
        )
        .join('') +
      '</tbody></table>';
    el('double-rkeyboard').innerHTML = keyboard('right');
    el('double-lkeyboard').innerHTML = keyboard('left');
    el('double-tip').textContent =
      el('double-kind').value === 'thirds'
        ? '三度：C–E → D–F → E–G。右手 1＋3 → 2＋4 → 3＋5；左手 5＋3 → 4＋2 → 3＋1。指法由低音到高音對齊；1 是拇指，5 是小指。'
        : '六度：C–A → D–B → E–C。兩手皆使用拇指與小指；每組先放開再移動手掌，保持手腕放鬆，不要求連奏。若跨度不舒服，先只練三度。';
  }
  function stopDouble() {
    cancelPianoPlayback();
    clearInterval(clock);
    clock = null;
    el('double-play').textContent = '▶ 播放';
  }
  async function soundGroup(g) {
    if (!soundEnabled) return;
    const epoch = soundEpoch,
      token = playbackEpoch;
    try {
      await audio.resume();
    } catch (e) {
      return;
    }
    if (!(await pianoReady) || !soundEnabled || epoch !== soundEpoch || token !== playbackEpoch) return;
    const time = audio.currentTime + 0.015,
      hand = el('double-hand').value;
    for (const n of g.notes) {
      if (hand !== 'left') tone(60 + n, time);
      if (hand !== 'right') tone(48 + n, time);
    }
  }
  function advance() {
    const gs = groups();
    index++;
    if (index >= gs.length) {
      stopDouble();
      index = -1;
      render();
      el('double-status').textContent = '本次完成，放鬆後再練一次。';
      return;
    }
    render();
    el('double-status').textContent =
      practiceLabel('第 ', 'Group ') +
      (index + 1) +
      practiceLabel(' / 3 組 · ', ' / 3 · ') +
      (el('double-hand').value === 'both'
        ? 'RH ' + noteText(gs[index].notes, 4) + ' ／ LH ' + noteText(gs[index].notes, 3)
        : noteText(gs[index].notes, el('double-hand').value === 'left' ? 3 : 4)) +
      ' · 兩音同時彈';
    soundGroup(gs[index]);
  }
  el('double-play').onclick = () => {
    if (clock) {
      stopDouble();
      return;
    }
    stop();
    index = -1;
    advance();
    el('double-play').textContent = '■ 停止';
    clock = setInterval(advance, 60000 / +el('double-bpm').value);
  };
  el('double-next').onclick = () => {
    stopDouble();
    advance();
  };
  el('double-reset').onclick = () => {
    stopDouble();
    index = -1;
    render();
    el('double-status').textContent = '每拍一組，每組兩音同時彈。';
  };
  ['double-kind', 'double-direction', 'double-hand', 'double-bpm'].forEach(
    (id) =>
      (el(id).onchange = () => {
        stopDouble();
        index = -1;
        render();
        el('double-status').textContent = '每拍一組，每組兩音同時彈。';
      }),
  );
  document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', stopDouble));
  render();
  el('printpages').insertAdjacentHTML(
    'beforeend',
    '<section class="printpage"><h1>雙音練習</h1><p>同組兩音同時彈。右手 C4 起、左手 C3 起；先分手、每組放開再準備下一組。</p>' +
      el('double-table').innerHTML +
      '<h2>六度</h2><p>C–A → D–B → E–C；RH 1＋5、LH 5＋1。每組放開再重新定位，不要求連奏。</p><p>每組按住兩拍、放開兩拍，再練每拍一組；手型放鬆，跨度不舒服先練三度。</p></section>',
  );
})();
