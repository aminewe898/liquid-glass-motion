/* Rounded bevel displacement maps in CSS-pixel coordinates. */
let prismSerial = 0;
function mountPrism(root = document) {
  const doc = root.ownerDocument || root;
  if (!CSS.supports('backdrop-filter', 'url("#lens")') || typeof ResizeObserver !== 'function') {
    return { destroy() {} };
  }
  const ns = 'http://www.w3.org/2000/svg';
  function svg(tag, attributes) {
    const node = doc.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  }
  const bank = svg('svg', { width: 0, height: 0, 'aria-hidden': 'true', focusable: 'false' });
  bank.style.position = 'absolute';
  bank.style.pointerEvents = 'none';
  const defs = svg('defs', {});
  bank.append(defs);
  doc.body.append(bank);
  const elements = new Map(), filters = new Map();
  const canvas = doc.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) { bank.remove(); return { destroy() {} }; }

  function buildFilter(w, h, radius) {
    canvas.width = Math.min(w, 256);
    canvas.height = Math.min(h, 192);
    const cw = canvas.width, ch = canvas.height;
    const map = ctx.createImageData(cw, ch);
    const bevel = Math.min(20, Math.min(w, h) * .27);
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const px = (x + .5) * w / cw - w / 2;
        const py = (y + .5) * h / ch - h / 2;
        const qx = Math.abs(px) - w / 2 + radius;
        const qy = Math.abs(py) - h / 2 + radius;
        const ax = Math.max(0, qx), ay = Math.max(0, qy);
        const length = Math.hypot(ax, ay);
        const distance = length + Math.min(Math.max(qx, qy), 0) - radius;
        const t = Math.max(0, Math.min(1, -distance / bevel));
        const strength = .47 * (1 - t) ** 2;
        const nx = Math.sign(px) * (length > 0 ? ax / length : Number(qx >= qy));
        const ny = Math.sign(py) * (length > 0 ? ay / length : Number(qy > qx));
        const i = 4 * (y * cw + x);
        map.data[i] = 128 - nx * strength * 255;
        map.data[i + 1] = 128 - ny * strength * 255;
        map.data[i + 2] = 128;
        map.data[i + 3] = 255;
      }
    }
    ctx.putImageData(map, 0, 0);
    const id = 'lg-prism-' + (++prismSerial);
    const filter = svg('filter', { id, x: '0%', y: '0%', width: '100%', height: '100%',
      'color-interpolation-filters': 'sRGB' });
    filter.append(svg('feImage', { href: canvas.toDataURL(), x: 0, y: 0, width: w, height: h,
      preserveAspectRatio: 'none', result: 'bevel' }));
    // A small red/blue difference gives dispersion at the bevel only.
    for (const [channel, amount, matrix] of [
      ['red', 40, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
      ['green', 34, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
      ['blue', 28, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0']
    ]) {
      filter.append(svg('feDisplacementMap', { in: 'SourceGraphic', in2: 'bevel', scale: amount,
        xChannelSelector: 'R', yChannelSelector: 'G', result: 'shifted' }));
      filter.append(svg('feColorMatrix', { in: 'shifted', values: matrix, result: channel }));
    }
    filter.append(svg('feBlend', { in: 'red', in2: 'green', mode: 'screen', result: 'rg' }));
    filter.append(svg('feBlend', { in: 'rg', in2: 'blue', mode: 'screen' }));
    defs.append(filter);
    return filter;
  }

  function release(key) {
    if (!key) return;
    const entry = filters.get(key);
    if (--entry.uses === 0) {
      entry.filter.remove();
      filters.delete(key);
    }
  }

  const observer = new ResizeObserver(entries => {
    for (const { target } of entries) {
      const w = target.offsetWidth, h = target.offsetHeight;
      if (!w || !h) continue;
      const style = getComputedStyle(target);
      const value = style.borderTopLeftRadius;
      const radius = Math.max(0, Math.min(w / 2, h / 2,
        value.endsWith('%') ? Number.parseFloat(value) * Math.min(w, h) / 100 : Number.parseFloat(value) || 0));
      const key = [w, h, radius].join(':');
      const previous = elements.get(target);
      if (previous === key) continue;
      release(previous);
      if (!filters.has(key)) filters.set(key, { filter: buildFilter(w, h, radius), uses: 0 });
      const entry = filters.get(key);
      entry.uses++;
      elements.set(target, key);
      target.style.setProperty('--lg-prism-map', 'url("#' + entry.filter.id + '")');
    }
  });
  for (const element of root.querySelectorAll('[data-lg-prism]')) {
    elements.set(element, null);
    observer.observe(element);
  }
  return {
    destroy() {
      observer.disconnect();
      bank.remove();
      for (const element of elements.keys()) element.style.removeProperty('--lg-prism-map');
      elements.clear();
      filters.clear();
    }
  };
}
