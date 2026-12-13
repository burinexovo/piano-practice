(() => {
  const button = document.getElementById('theme-toggle');
  function update() {
    const dark = document.documentElement.dataset.theme === 'dark';
    button.innerHTML =
      '<svg class="icon" aria-hidden="true"><use href="#i-' + (dark ? 'sun' : 'moon') + '"/></svg>';
    button.setAttribute('aria-pressed', String(dark));
    button.setAttribute('aria-label', dark ? '切換淺色主題' : '切換深色主題');
  }
  button.onclick = () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('piano-practice-theme', theme);
    } catch (e) {}
    update();
  };
  update();
})();
