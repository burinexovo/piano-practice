(() => {
  const en = document.documentElement.lang === 'en';
  const t = (zh, english) => (en ? english : zh);
  const tabs = [...document.querySelectorAll('nav button')];
  const iconNames = [
    'house',
    'chart-no-axes-column-increasing',
    'waves',
    'layers',
    'music-2',
    'audio-lines',
    'activity',
    'book-open',
    'notebook-tabs',
  ];
  const labels = [t('總覽', 'Overview'), t('技巧練習', 'Technique'), t('音樂基礎', 'Musicianship')];
  const byTab = (id) => tabs.find((b) => b.dataset.tab === id);
  function symbol(name) {
    return '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }
  function control(button, name, label) {
    button.innerHTML = symbol(name);
    button.title = label;
    button.setAttribute('aria-label', label);
  }
  document.querySelectorAll('[data-icon]').forEach((i) => (i.outerHTML = symbol(i.dataset.icon)));
  tabs.forEach((b, i) => {
    b.insertAdjacentHTML('afterbegin', symbol(iconNames[i]));
    if ([0, 1, 6].includes(i)) b.insertAdjacentHTML('beforebegin', '<small>' + labels.shift() + '</small>');
    b.addEventListener('click', () => {
      tabs.forEach((x) => x.removeAttribute('aria-current'));
      b.setAttribute('aria-current', 'page');
      $('page-title').textContent = b.textContent;
      document.body.dataset.page = b.dataset.tab;
      if (location.hash !== '#/' + b.dataset.tab) history.replaceState(null, '', '#/' + b.dataset.tab);
      closeMenu();
      window.scrollTo(0, 0);
    });
  });
  function closeMenu() {
    document.body.classList.remove('opened');
    $('menu').setAttribute('aria-expanded', 'false');
    $('shade').hidden = true;
  }
  $('menu').onclick = () => {
    document.body.classList.add('opened');
    $('shade').hidden = false;
    $('menu').setAttribute('aria-expanded', 'true');
    document.querySelector('nav button.active').focus();
  };
  $('shade').onclick = closeMenu;
  $('guide').onclick = () => {
    closeMenu();
    $('help').showModal();
  };
  function focusMode(on) {
    document.body.classList.toggle('focused', on);
    control(
      $('focus'),
      on ? 'shrink' : 'expand',
      on ? t('退出專注模式', 'Exit focus mode') : t('專注模式', 'Focus mode'),
    );
    $('focus').setAttribute('aria-pressed', String(on));
  }
  focusMode(false);
  $('focus').onclick = () => focusMode(!document.body.classList.contains('focused'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !document.querySelector('dialog[open]')) {
      closeMenu();
      focusMode(false);
    }
  });
  document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => byTab(b.dataset.go).click()));
  function route() {
    (byTab(location.hash.slice(2)) || tabs[0]).click();
  }
  window.addEventListener('hashchange', route);
  $('language-switch').addEventListener('click', (e) => {
    e.currentTarget.hash = location.hash;
  });
  route();
  const links = [['hanon'], ['scales'], ['arps', 'chords'], ['musical'], ['reading'], [], []];
  const taskIcons = [
    'activity',
    'chart-no-axes-column-increasing',
    'layers',
    'waves',
    'book-open',
    'notebook-tabs',
    'music-2',
  ];
  const list = $('checklist');
  const dateKey = () => new Date().toLocaleDateString('sv-SE');
  let day, checked, selected, remaining, deadline, interval;
  function today() {
    day = dateKey();
    checked = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem('piano-studio-day'));
      if (saved?.day === day) checked = new Set(saved.items.filter((i) => schedule[i]));
    } catch {}
    $('date').textContent = new Intl.DateTimeFormat(en ? 'en-US' : 'zh-TW', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(new Date());
    updatePlan();
  }
  function setDone(i, value) {
    if (day !== dateKey()) today();
    if (value) checked.add(i);
    else checked.delete(i);
    try {
      localStorage.setItem('piano-studio-day', JSON.stringify({ day, items: [...checked] }));
    } catch {}
    updatePlan();
  }
  function updatePlan() {
    const minutes = [...checked].reduce((n, i) => n + Number(schedule[i][0]), 0);
    const progress = Math.round((100 * checked.size) / schedule.length);
    $('percent').textContent = progress + '%';
    $('percent').parentElement.style.setProperty('--progress', progress + '%');
    $('progress').textContent = checked.size + ' / ' + schedule.length + t(' 項完成', ' complete');
    $('completed-time').textContent =
      t('已勾選的練習共 ', 'Completed plan · ') + minutes + t(' 分鐘', ' min');
    $('duration').textContent = '60 ' + t('分鐘', 'min');
    const i = schedule.findIndex((_, i) => !checked.has(i));
    $('daily-kicker').textContent =
      i < 0
        ? t('今日練習', 'DAILY PRACTICE')
        : t('接下來', 'UP NEXT') + '   /   ' + schedule[i][0] + t(' 分鐘', ' MIN');
    $('current-task').textContent = i < 0 ? t('今日練習完成', 'All done for today') : schedule[i][1];
    $('task-tip').textContent =
      i < 0 ? t('休息一下，明天再來。', 'Take a break and return tomorrow.') : schedule[i][2];
    $('start-session').innerHTML =
      (i < 0 ? t('自由練習', 'Free practice') : t('開始練習', 'Start practice')) + symbol('arrow-right');
    $('start-session').onclick = () => (i < 0 ? byTab('scales').click() : openSession(i));
    [...list.children].forEach((row, n) => {
      row.classList.toggle('done', checked.has(n));
      row.querySelector('input').checked = checked.has(n);
    });
  }
  schedule.forEach(([minutes, name, desc], i) => {
    const row = document.createElement('div');
    row.className = 'task';
    row.innerHTML =
      '<input type="checkbox"><button>' +
      symbol(taskIcons[i]) +
      '<strong></strong><small></small>' +
      symbol('chevron-right') +
      '</button>';
    const box = row.querySelector('input');
    box.setAttribute('aria-label', name);
    box.onchange = () => setDone(i, box.checked);
    row.querySelector('strong').textContent = name;
    row.querySelector('small').textContent = minutes + t(' 分鐘', ' min');
    row.querySelector('button').onclick = () => openSession(i);
    list.append(row);
  });
  today();
  function tick() {
    if (interval) remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    $('clock').textContent = [Math.floor(remaining / 60), remaining % 60]
      .map((n) => String(n).padStart(2, '0'))
      .join(':');
    if (!remaining) pause();
  }
  function pause() {
    clearInterval(interval);
    interval = null;
    $('run').textContent = t('開始計時', 'Start timer');
    $('run').disabled = remaining === 0;
  }
  function reset() {
    remaining = Number(schedule[selected][0]) * 60;
    pause();
    tick();
  }
  function openSession(i) {
    selected = i;
    reset();
    $('session-title').textContent = schedule[i][1];
    $('instruction').textContent = schedule[i][2];
    $('shortcuts').replaceChildren(
      ...links[i].map((id) => {
        const b = document.createElement('button');
        b.textContent = byTab(id).textContent + ' →';
        b.onclick = () => {
          $('session').close();
          byTab(id).click();
        };
        return b;
      }),
    );
    $('session').showModal();
  }
  $('run').onclick = () => {
    if (interval) {
      tick();
      pause();
      return;
    }
    deadline = Date.now() + remaining * 1000;
    interval = setInterval(tick, 250);
    $('run').textContent = t('暫停', 'Pause');
  };
  $('restart').onclick = reset;
  $('session').onclose = pause;
  $('done').onclick = () => {
    setDone(selected, true);
    $('session').close();
  };
  window.addEventListener('pageshow', today);
  window.addEventListener('storage', (e) => {
    if (e.key === 'piano-studio-day') today();
  });
  setInterval(() => {
    if (day !== dateKey()) today();
  }, 30000);
})();
(() => {
  const en = document.documentElement.lang === 'en';
  const frames = __FRAMES__;
  const notes = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
  const lesson = document.createElement('details');
  lesson.className = 'lesson';
  lesson.innerHTML =
    '<summary>' +
    (en ? '3D lesson · C major right hand' : '3D 教學 · C 大調右手穿指') +
    '</summary><img width="896" height="336"><p></p><div class="practicebar"><button class="primary"></button><button></button><button></button></div>';
  $('technique').append(lesson);
  const [play, next, reset] = lesson.querySelectorAll('button');
  let i = 0,
    timerId,
    started = false;
  function show(sound) {
    const img = lesson.querySelector('img');
    img.src = 'data:image/jpeg;base64,' + frames[i];
    img.alt = notes[i];
    lesson.querySelector('p').textContent =
      notes[i] +
      ' · ' +
      (en ? 'Finger ' : '指法 ') +
      '12312345'[i] +
      '   /   ' +
      (en
        ? 'At E4, tuck your thumb under finger 3 to play F4.'
        : '彈 E4 時，拇指從中指下方穿過，準備彈 F4。');
    if (sound) tone([60, 62, 64, 65, 67, 69, 71, 72][i]);
  }
  function halt() {
    clearInterval(timerId);
    timerId = null;
    play.textContent = en ? 'Play' : '播放';
  }
  function stepForward() {
    if (started) i = (i + 1) % 8;
    started = true;
    show(true);
    if (i === 7) halt();
  }
  function stopPlayer() {
    if (timer) stop();
  }
  play.onclick = () => {
    if (timerId) {
      halt();
      cancelPianoPlayback();
      return;
    }
    stopPlayer();
    timerId = setInterval(stepForward, 750);
    play.textContent = en ? 'Pause' : '暫停';
    stepForward();
  };
  next.textContent = en ? 'Next step' : '下一步';
  next.onclick = () => {
    halt();
    stopPlayer();
    stepForward();
  };
  reset.textContent = en ? 'Reset' : '重設';
  reset.onclick = () => {
    halt();
    cancelPianoPlayback();
    i = 0;
    started = false;
    show(false);
  };
  lesson.ontoggle = () => {
    if (lesson.open) {
      stopPlayer();
      started = false;
      i = 0;
      show(false);
    } else {
      if (timerId) cancelPianoPlayback();
      halt();
    }
  };
  document
    .querySelectorAll('nav button,#technique .practicebar:not(.lesson .practicebar) button')
    .forEach((b) =>
      b.addEventListener('click', () => {
        halt();
        lesson.open = false;
      }),
    );
  const follow = new MutationObserver((records) => {
    for (const container of new Set(records.map((r) => r.target))) {
      const current = container.querySelector('.cell.current,rect[fill="#e8c778"],rect[fill="#b98b39"]');
      if (!current) continue;
      const box = current.closest('.keyboard,.fingergrid');
      if (!box) continue;
      const a = current.getBoundingClientRect(),
        b = box.getBoundingClientRect();
      if (a.right > b.right || a.left < b.left) box.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
    }
  });
  document
    .querySelectorAll('.keyboard,#grids,#hanon-grids,#chordcards')
    .forEach((n) => follow.observe(n, { childList: true }));
})();
