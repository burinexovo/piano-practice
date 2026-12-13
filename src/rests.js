(() => {
  const el = (id) => document.getElementById(id);
  const rests = [
    { name: '全休止符', beats: '4 拍', value: 4 },
    { name: '二分休止符', beats: '2 拍', value: 2 },
    { name: '四分休止符', beats: '1 拍', value: 1 },
    { name: '八分休止符', beats: '½ 拍', value: 0.5 },
    { name: '十六分休止符', beats: '¼ 拍', value: 0.25 },
  ];
  let session = false,
    index = 0,
    target = 0,
    answered = false,
    revealed = false,
    correct = 0,
    hints = 0,
    clock = null;
  function picture(i, label = false) {
    let svg =
      '<svg viewBox="0 0 260 190" style="width:100%;max-width:300px" role="img" aria-label="' +
      (label ? rests[i].name : '休止符辨識題') +
      '"><title>' +
      (label ? rests[i].name : '請辨識休止符') +
      '</title>';
    for (let n = 0; n < 5; n++)
      svg +=
        '<line x1="20" x2="240" y1="' +
        (60 + n * 20) +
        '" y2="' +
        (60 + n * 20) +
        '" stroke="currentColor" opacity=".6" stroke-width="1.25" vector-effect="non-scaling-stroke"/>';
    if (i < 2)
      svg += '<rect x="112" y="' + (i === 0 ? 80 : 90) + '" width="36" height="10" fill="currentColor"/>';
    else
      svg += [
        '<path d="M6.240 3.040C7.520 4.640 8.640 6.160 9.680 7.840C9.840 8.160 10.160 8.800 10.160 8.960C10.160 9.040 10.160 9.200 10.080 9.280C9.920 9.600 9.600 9.680 9.200 9.680C8.880 9.680 8.240 9.520 7.920 9.440C7.520 9.440 7.040 9.200 6.640 9.200C3.200 9.200 0.080 12.640 0.080 16.880C0.080 20.880 3.520 24.800 9.360 29.280C10 29.760 10.800 30 11.440 30C12 30 12.560 29.840 12.640 29.520C12.720 29.280 12.800 29.120 12.800 28.960C12.800 28.240 12.160 27.600 11.520 27.040C10.480 27.040 9.600 24.880 9.440 24.160C9.200 23.520 9.120 22.800 9.120 22.080C9.120 19.600 10.320 16.800 12.880 16.320C13.280 16.240 13.680 16.240 14.160 16.240C16.480 16.240 19.120 17.120 20.400 17.600C20.480 17.600 20.560 17.680 20.640 17.680C20.880 17.760 21.040 17.760 21.200 17.760C21.440 17.760 21.600 17.680 21.600 17.440C21.600 16.480 19.520 13.840 18.640 12.880C15.600 9.200 13.120 6.240 13.120 1.760C13.120 1.440 13.200 1.040 13.200 0.720C13.520-3.920 16.400-7.760 18.480-11.040C18.720-11.440 18.800-11.840 18.800-12.240C18.800-13.040 18.480-13.760 18.480-13.760C18.480-13.760 6.640-27.840 5.280-29.200C4.880-29.600 4.320-29.840 3.840-29.840C3.040-29.840 2.240-29.280 2.240-28.160C2.240-27.760 2.320-27.360 2.560-26.880C2.880-26 7.440-21.920 7.440-16.160C7.440-13.200 6.240-9.760 2.640-6C1.840-5.200 1.520-4.320 1.520-3.680C1.520-2.560 2.320-1.760 2.320-1.760Z" transform="translate(119.16 100)" fill="currentColor"/>',
        '<path d="M10.720-8.560C10.720-11.520 8.320-13.920 5.360-13.920C2.400-13.920 0-11.520 0-8.560C0-6.880 0.960-5.440 2.160-4.480C2.880-4 3.600-3.600 4.400-3.440C5.040-3.280 5.760-3.120 6.480-3.120C7.600-3.120 8.720-3.360 9.600-3.680C10.720-4 11.440-4.320 12.480-4.880C12.640-4.960 12.800-4.960 12.880-4.960C13.200-4.960 13.280-4.640 13.280-4.240C13.280-4 13.280-3.680 13.200-3.360C12.960-2.160 7.200 13.760 5.760 19.040C5.760 20 7.600 20.080 8.080 20.080C8.960 20.080 10.080 19.920 10.880 19.280C11.120 19.120 18.960-8.960 18.960-8.960C19.280-10.400 19.680-11.680 19.760-12.080C19.760-12.880 18.960-13.280 18.800-13.360C18.640-13.360 18.400-13.360 17.920-13.040C17.360-12.560 13.360-7.760 10.720-7.760Z" transform="translate(120.12 100)" fill="currentColor"/>',
        '<path d="M16.640-8.880C16.640-11.920 14.240-14.320 11.200-14.320C8.240-14.320 5.760-11.920 5.760-8.880C5.760-7.280 6.720-5.760 8-4.800C8.640-4.320 9.440-3.920 10.240-3.680C10.800-3.520 11.440-3.440 12.160-3.440C13.280-3.440 14.560-3.680 15.520-4C16.640-4.320 17.360-4.640 18.400-5.200C18.640-5.280 18.800-5.360 18.960-5.360C19.200-5.360 19.360-5.200 19.360-4.800C19.360-4.560 19.280-4.160 19.120-3.600C18.960-2.960 15.440 8.080 14.720 9.600C14.080 11.120 11.920 12.080 10.800 12.080C10.880 11.760 10.880 11.520 10.880 11.280C10.880 8.240 8.400 5.840 5.440 5.840C2.400 5.840 0 8.240 0 11.280C0 12.880 0.960 14.400 2.240 15.360C2.880 15.840 3.600 16.240 4.400 16.480C5.040 16.640 5.680 16.720 6.400 16.720C7.520 16.720 8.800 16.480 9.760 16.160C10.880 15.840 11.360 15.600 12.400 15.040C12.560 15.040 12.720 15.200 12.720 15.440C12.720 15.520 12.640 15.600 12.640 15.680L5.040 38.320C5.040 38.400 4.960 38.480 4.960 38.560C4.960 39.200 5.680 40 7.440 40C9.760 40 10.160 39.040 10.480 38.160L19.760 7.680C21.840 0.880 23.360-4.480 23.360-4.480C23.360-4.480 25.360-11.520 25.520-12.560C25.520-12.720 25.600-12.800 25.600-12.880C25.600-13.360 24.960-13.680 24.800-13.760C24.400-13.760 24.160-13.600 23.920-13.440C23.360-12.960 19.360-8.160 16.640-8.080Z" transform="translate(117.2 100)" fill="currentColor"/>',
      ][i - 2];
    return svg + '</svg>';
  }
  function finish() {
    session = false;
    clearTimeout(clock);
    el('rest-reveal').hidden = true;
    el('rest-options').replaceChildren();
    el('rest-next').hidden = true;
    el('rest-start').textContent = '休止符測驗（10 題）';
    el('rest-learning').hidden = false;
    el('rest-feedback').textContent =
      '本次得分：' +
      correct * 10 +
      ' / 100 分 · 獨立答對 ' +
      correct +
      ' 題 · 獨立答錯 ' +
      (10 - correct - hints) +
      ' 題 · 顯示答案 ' +
      hints +
      ' 題（不計分）';
  }
  function next() {
    clearTimeout(clock);
    if (!session || !answered) return;
    if (index === 10) {
      finish();
      return;
    }
    question();
  }
  function question() {
    el('rest-reveal').hidden = false;
    index++;
    answered = false;
    revealed = false;
    const old = target;
    do {
      target = Math.floor(Math.random() * rests.length);
    } while (target === old);
    el('rest-next').hidden = true;
    el('rest-next').textContent = index === 10 ? '查看本次得分' : '下一題 →';
    el('rest-question').innerHTML = picture(target);
    el('rest-feedback').textContent = '第 ' + index + ' / 10 題 · 這是哪一種休止符？在 4/4 拍中佔幾拍？';
    const options = [target];
    while (options.length < 4) {
      const v = Math.floor(Math.random() * rests.length);
      if (!options.includes(v)) options.push(v);
    }
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    el('rest-options').replaceChildren(
      ...options.map((i) => {
        const button = document.createElement('button');
        button.textContent = rests[i].name + ' ／ ' + rests[i].beats;
        button.onclick = () => {
          if (!session || answered) return;
          el('rest-reveal').hidden = true;
          answered = true;
          if (i === target) correct++;
          el('rest-options')
            .querySelectorAll('button')
            .forEach((b) => (b.disabled = true));
          el('rest-feedback').textContent =
            '第 ' +
            index +
            ' / 10 題 · ' +
            (i === target ? '答對了！' : '正確答案：' + rests[target].name + ' ／ ' + rests[target].beats);
          clock = setTimeout(next, 900);
        };
        return button;
      }),
    );
  }
  el('rest-start').onclick = () => {
    clearTimeout(clock);
    session = true;
    index = 0;
    correct = 0;
    hints = 0;
    el('rest-learning').hidden = true;
    el('rest-start').textContent = '重新開始 10 題';
    question();
  };
  el('rest-reveal').onclick = () => {
    clearTimeout(clock);
    if (!session) return;
    if (!answered) {
      hints++;
      answered = true;
    }
    revealed = true;
    el('rest-reveal').hidden = true;
    el('rest-options').replaceChildren();
    el('rest-next').hidden = false;
    el('rest-feedback').textContent =
      '第 ' +
      index +
      ' / 10 題 · ' +
      rests[target].name +
      ' ／ ' +
      rests[target].beats +
      ' · 停留本題，按「' +
      (index === 10 ? '查看本次得分' : '下一題') +
      '」繼續。';
  };
  el('rest-next').onclick = next;
  el('rest-study').onclick = () => {
    clearTimeout(clock);
    session = false;
    el('rest-reveal').hidden = true;
    el('rest-learning').hidden = false;
    el('rest-next').hidden = true;
    el('rest-options').replaceChildren();
    el('rest-question').replaceChildren();
    el('rest-feedback').textContent = '先看五種符號，再開始測驗。';
    el('rest-start').textContent = '休止符測驗（10 題）';
  };
  document.querySelectorAll('nav button').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.tab !== 'rests' && session && answered) {
        clearTimeout(clock);
        el('rest-next').hidden = false;
      }
    }),
  );
  el('rest-cards').innerHTML = rests
    .map(
      (r, i) =>
        '<div class="mini"><h3>' +
        r.name +
        '</h3>' +
        picture(i, true) +
        '<p><strong>' +
        r.beats +
        '</strong>（四分音符＝一拍）</p></div>',
    )
    .join('');
  el('printpages').insertAdjacentHTML(
    'beforeend',
    '<section class="printpage"><h1>休止符速查</h1><p>4/4 拍，四分音符為一拍；休止時仍要數拍。</p><table><tr><th>符號</th><th>名称</th><th>時值</th></tr>' +
      rests
        .map(
          (r, i) =>
            '<tr><td style="width:120px">' +
            picture(i, true) +
            '</td><td>' +
            r.name +
            '</td><td>' +
            r.beats +
            '</td></tr>',
        )
        .join('') +
      '</table><p>全休止符掛在第四線下，二分休止符坐在第三線上。全小節休止長度依拍號決定。</p></section>',
  );
})();
