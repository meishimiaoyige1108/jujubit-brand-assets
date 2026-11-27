(() => {
  const filters = document.querySelector('.filters');
  if (filters) {
    const buttons = [...filters.querySelectorAll('button')];
    const groups = document.querySelectorAll('[data-category]');

    function selectCategory(category) {
      const selected = buttons.find(button => button.value === category) ?? buttons[0];
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
      groups.forEach(group => {
        group.hidden = selected.value !== 'all' && group.dataset.category !== selected.value;
      });
      return selected.value;
    }

    selectCategory(new URLSearchParams(location.search).get('category'));
    filters.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const category = selectCategory(button.value);
      const url = new URL(location.href);
      if (category === 'all') url.searchParams.delete('category');
      else url.searchParams.set('category', category);
      try { history.replaceState(null, '', url); } catch {}
    });
  }

  const demo = document.querySelector('.detail .anim-stage');
  if (demo) {
    const controls = document.querySelector('.anim-controls');
    if (controls) {
      const play = controls.querySelector('[data-play]');
      const pause = controls.querySelector('[data-pause]');
      const replay = controls.querySelector('[data-replay]');
      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
      const updateControls = () => { controls.hidden = reducedMotion.matches; };
      updateControls();
      reducedMotion.addEventListener('change', updateControls);

      function setPaused(paused) {
        demo.classList.toggle('is-paused', paused);
        play.disabled = !paused;
        pause.disabled = paused;
      }

      play.addEventListener('click', () => setPaused(false));
      pause.addEventListener('click', () => setPaused(true));
      replay.addEventListener('click', () => {
        setPaused(false);
        demo.classList.add('is-restarting');
        void demo.offsetWidth;
        demo.classList.remove('is-restarting');
      });
      setPaused(false);
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        target.classList.toggle('is-paused', !isIntersecting);
      });
    }, { rootMargin: '120px' });
    document.querySelectorAll('.anim-stage[data-density="index"]').forEach(stage => {
      stage.classList.add('is-paused');
      observer.observe(stage);
    });
  }

  document.querySelectorAll('.tabslide').forEach(group => {
    const buttons = [...group.querySelectorAll('.tabslide-tab')];
    buttons.forEach((button, index) => {
      button.setAttribute('aria-pressed', String(button.classList.contains('is-on')));
      button.addEventListener('click', () => {
        buttons.forEach(tab => {
          tab.classList.toggle('is-on', tab === button);
          tab.setAttribute('aria-pressed', String(tab === button));
        });
        group.style.setProperty('--selected-tab', index);
      });
    });
  });

  const codeCard = document.querySelector('.code-card');
  if (!codeCard) return;
  const tabs = [...codeCard.querySelectorAll('[role="tab"]')];
  const panels = [...codeCard.querySelectorAll('[role="tabpanel"]')];
  const copy = codeCard.querySelector('.copy-btn');
  let copyTimer;
  let selected;

  function selectTab(tab) {
    selected = tab;
    tabs.forEach(item => {
      item.setAttribute('aria-selected', String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    });
    panels.forEach(panel => { panel.hidden = panel.id !== tab.getAttribute('aria-controls'); });
    clearTimeout(copyTimer);
    copy.textContent = 'Copy ' + tab.textContent;
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!direction) return;
      event.preventDefault();
      const next = tabs[(index + direction + tabs.length) % tabs.length];
      selectTab(next);
      next.focus();
    });
  });

  copy.addEventListener('click', async () => {
    const tab = selected;
    const source = panels.find(panel => panel.id === tab.getAttribute('aria-controls')).textContent;
    let label = 'Copied';
    try {
      await navigator.clipboard.writeText(source);
    } catch {
      const field = document.createElement('textarea');
      field.value = source;
      field.readOnly = true;
      field.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      document.body.append(field);
      field.select();
      try {
        if (!document.execCommand('copy')) label = 'Select code to copy';
      } catch {
        label = 'Select code to copy';
      } finally {
        field.remove();
        copy.focus({ preventScroll: true });
      }
    }
    if (selected !== tab) return;
    clearTimeout(copyTimer);
    copy.textContent = label;
    copyTimer = setTimeout(() => { copy.textContent = 'Copy ' + tab.textContent; }, 1800);
  });

  selectTab(tabs[0]);
})();
