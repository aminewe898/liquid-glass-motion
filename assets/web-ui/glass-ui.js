/* Native HTML owns links, forms, and dialog focus. This file adds optional behavior. */
function mountGlassUI(root = document) {
  const handlers = new AbortController();
  const options = { signal: handlers.signal };
  const doc = root.ownerDocument || root;
  const timers = new Map();

  for (const list of root.querySelectorAll('.lg-ui [role="tablist"]')) {
    if (root !== doc && !root.matches('.lg-ui') && !list.closest('.lg-ui')) continue;
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(tab => doc.getElementById(tab.getAttribute('aria-controls')));
    if (!tabs.length || panels.some(panel => !panel)) continue;
    function select(index, focus) {
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
      });
      if (focus) tabs[index].focus();
    }
    const selected = tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true');
    select(Math.max(0, selected), false);
    list.addEventListener('click', event => {
      const index = tabs.indexOf(event.target.closest('[role="tab"]'));
      if (index >= 0) select(index, false);
    }, options);
    list.addEventListener('keydown', event => {
      const index = tabs.indexOf(event.target);
      if (index < 0) return;
      const vertical = list.getAttribute('aria-orientation') === 'vertical';
      const next = vertical ? 'ArrowDown' : 'ArrowRight';
      const previous = vertical ? 'ArrowUp' : 'ArrowLeft';
      const direction = !vertical && getComputedStyle(list).direction === 'rtl' ? -1 : 1;
      const indexes = { [next]: index + direction, [previous]: index - direction,
        Home: 0, End: tabs.length - 1 };
      if (!Object.hasOwn(indexes, event.key)) return;
      event.preventDefault();
      select((indexes[event.key] + tabs.length) % tabs.length, true);
    }, options);
  }

  function closeMenus(target) {
    for (const menu of root.querySelectorAll('.lg-disclosure[open]')) {
      if (!menu.contains(target)) menu.open = false;
    }
  }

  doc.addEventListener('click', event => {
    closeMenus(event.target);
    if (!root.contains(event.target)) return;
    const menuAction = event.target.closest('.lg-menu :is(button, a)');
    if (menuAction) {
      const menu = menuAction.closest('.lg-disclosure');
      if (menu && menuAction.tagName === 'BUTTON') menu.querySelector('summary').focus();
      if (menu) menu.open = false;
    }
    const trigger = event.target.closest('[data-lg-dialog]');
    if (!trigger) return;
    const dialog = doc.getElementById(trigger.dataset.lgDialog);
    if (dialog && root.contains(dialog) && typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal();
    }
  }, options);

  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const menu = event.target.closest('.lg-disclosure[open]');
    if (menu) {
      menu.open = false;
      menu.querySelector('summary').focus();
      event.preventDefault();
    }
    const tooltip = event.target.closest('.lg-tooltip');
    if (tooltip) tooltip.setAttribute('data-dismissed', '');
  }, options);

  for (const tooltip of root.querySelectorAll('.lg-tooltip')) {
    tooltip.addEventListener('pointerleave', () => tooltip.removeAttribute('data-dismissed'), options);
    tooltip.addEventListener('focusout', event => {
      if (!tooltip.contains(event.relatedTarget)) tooltip.removeAttribute('data-dismissed');
    }, options);
  }

  return {
    toast(message, duration = 4000) {
      const region = root.querySelector('.lg-toast [role="status"]');
      if (!region) return;
      clearTimeout(timers.get(region));
      region.textContent = message;
      timers.set(region, setTimeout(() => {
        region.textContent = '';
        timers.delete(region);
      }, duration));
    },
    destroy() {
      handlers.abort();
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    }
  };
}
