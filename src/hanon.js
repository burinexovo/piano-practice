(() => {
  const el = (id) => document.getElementById(id);
  // Diatonic offsets and printed fingering, separately transcribed for both directions.
  const exercises = {
    1: {
      up: [0, 2, 3, 4, 5, 4, 3, 2],
      ur: [1, 2, 3, 4, 5, 4, 3, 2],
      ul: [5, 4, 3, 2, 1, 2, 3, 4],
      down: [0, -2, -3, -4, -5, -4, -3, -2],
      dr: [5, 4, 3, 2, 1, 2, 3, 4],
      dl: [1, 2, 3, 4, 5, 4, 3, 2],
      tip: '第 1 條：起始音跳過相鄰白鍵，再逐音來回；讓每音均勻。',
    },
    2: {
      up: [0, 2, 5, 4, 3, 4, 3, 2],
      ur: [1, 2, 5, 4, 3, 4, 3, 2],
      ul: [5, 3, 1, 2, 3, 2, 3, 4],
      down: [0, -2, -5, -4, -3, -4, -3, -2],
      dr: [5, 2, 1, 2, 3, 2, 3, 4],
      dl: [1, 3, 5, 4, 3, 4, 3, 2],
      tip: '第 2 條：跳到最高音後，在中間音來回。注意左右手並非簡單的 6 減右手指法。',
    },
    3: {
      up: [0, 2, 5, 4, 3, 2, 3, 4],
      ur: [1, 2, 5, 4, 3, 2, 3, 4],
      ul: [5, 3, 1, 2, 3, 4, 3, 2],
      down: [0, -2, -5, -4, -3, -2, -3, -4],
      dr: [5, 2, 1, 2, 3, 4, 3, 2],
      dl: [1, 3, 5, 4, 3, 2, 3, 4],
      tip: '第 3 條：跳到最高音，再往回走三音後折返。不要與第 2 條的來回順序混淆。',
    },
    4: {
      up: [0, 1, 0, 2, 5, 4, 3, 2],
      ur: [1, 2, 1, 2, 5, 4, 3, 2],
      ul: [5, 4, 5, 3, 1, 2, 3, 4],
      down: [0, -1, 0, -2, -5, -4, -3, -2],
      dr: [5, 4, 5, 2, 1, 2, 3, 4],
      dl: [1, 2, 1, 3, 5, 4, 3, 2],
      tip: '第 4 條：先在起始音與相鄰音來回，再跳開；每組起頭會回到第一個音。',
    },
    5: {
      up: [0, 4, 3, 4, 2, 3, 1, 2],
      ur: [1, 5, 4, 5, 3, 4, 2, 3],
      ul: [5, 1, 2, 1, 3, 2, 4, 3],
      down: [0, 1, 0, 2, 1, 3, 2, 4],
      dr: [1, 2, 1, 3, 2, 4, 3, 5],
      dl: [5, 4, 5, 3, 4, 2, 3, 1],
      tip: '第 5 條：上行組先跳開再交錯返回；下行組內反而逐步往高音交錯，接著整組往低音移動。不可把上行音序反轉當下行。',
    },
  };
  let active = -1,
    clock = null,
    run = 0;
  function data(
    id = el('hanon-exercise').value,
    dir = el('hanon-direction').value,
    count = +el('hanon-groups').value,
  ) {
    const ex = exercises[id],
      down = dir === 'down',
      r = [],
      l = [],
      midi = [],
      ns = [],
      names = ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
      semitones = [0, 2, 4, 5, 7, 9, 11];
    for (let group = 0; group < count; group++) {
      const start = (down ? 35 : 28) + (down ? -group : group);
      ex[dir].forEach((offset, i) => {
        const n = start + offset;
        ns.push(names[n % 7]);
        midi.push(12 * (Math.floor(n / 7) + 1) + semitones[n % 7]);
        r.push(ex[down ? 'dr' : 'ur'][i]);
        l.push(ex[down ? 'dl' : 'ul'][i]);
      });
    }
    return { ns, r, l, midi };
  }
  function render() {
    const d = data();
    el('hanon-grids').innerHTML = grid(d.ns, d.r, d.l, d.midi, active);
    const saved = step;
    step = active;
    el('hanon-rkeyboard').innerHTML = keyboard(d, 'right');
    el('hanon-lkeyboard').innerHTML = keyboard(d, 'left');
    step = saved;
    el('hanon-tip').textContent = exercises[el('hanon-exercise').value].tip;
    if (active >= 0)
      el('hanon-status').textContent =
        practiceLabel('第 ', 'Group ') +
        (Math.floor(active / 8) + 1) +
        practiceLabel(' 組 · 第 ', ' · Note ') +
        (active + 1) +
        ' / ' +
        d.ns.length +
        practiceLabel(' 音 · ', ' · ') +
        d.ns[active] +
        (Math.floor(d.midi[active] / 12) - 1) +
        ' · RH ' +
        d.r[active] +
        ' / LH ' +
        d.l[active];
  }
  function stopHanon() {
    cancelPianoPlayback();
    clearInterval(clock);
    clock = null;
    run++;
    el('hanon-play').textContent = '▶ 播放';
  }
  async function soundNote(m) {
    if (!soundEnabled) return;
    const epoch = soundEpoch,
      token = run;
    try {
      await audio.resume();
    } catch (e) {
      return;
    }
    if (!(await pianoReady) || !soundEnabled || epoch !== soundEpoch || token !== run) return;
    const time = audio.currentTime + 0.015,
      h = el('hanon-hand').value;
    if (h !== 'left') tone(m, time);
    if (h !== 'right') tone(m - 12, time);
  }
  function advance() {
    const d = data();
    active++;
    if (active >= d.midi.length) {
      stopHanon();
      active = -1;
      render();
      el('hanon-status').textContent = '本次完成 · 放鬆一下，再練下一次。';
      return;
    }
    render();
    soundNote(d.midi[active]);
  }
  el('hanon-play').onclick = () => {
    if (clock) {
      stopHanon();
      return;
    }
    stop();
    active = -1;
    advance();
    el('hanon-play').textContent = '■ 停止';
    clock = setInterval(advance, 30000 / +el('hanon-bpm').value);
  };
  el('hanon-next').onclick = () => {
    stopHanon();
    advance();
  };
  el('hanon-reset').onclick = () => {
    stopHanon();
    active = -1;
    render();
    el('hanon-status').textContent = '每拍兩音 · 真實鋼琴取樣';
  };
  ['hanon-exercise', 'hanon-direction', 'hanon-groups', 'hanon-hand', 'hanon-bpm'].forEach(
    (id) =>
      (el(id).onchange = () => {
        stopHanon();
        active = -1;
        render();
        el('hanon-status').textContent = '每拍兩音 · 真實鋼琴取樣';
      }),
  );
  document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', stopHanon));
  render();
  el('printpages').insertAdjacentHTML(
    'beforeend',
    Object.keys(exercises)
      .map(
        (id) =>
          '<section class="printpage"><h1>哈農第 ' +
          id +
          ' 條 · 基本音型</h1><p>右手上行 C4 起、下行 C5 起，左手低一個八度；每拍兩音。此處為單組示範，完整轉折與收尾請核對原譜。</p>' +
          ['up', 'down']
            .map((dir) => {
              let d = data(id, dir, 1);
              return '<h2>' + (dir === 'up' ? '上行' : '下行') + '</h2>' + grid(d.ns, d.r, d.l, d.midi);
            })
            .join('') +
          '<p>' +
          exercises[id].tip +
          '</p><p>來源：C. L. Hanon, The Virtuoso-Pianist，第 1～5 條原譜；el-atril.com/partituras/Hannon/exc1_5.pdf</p></section>',
      )
      .join(''),
  );
})();
