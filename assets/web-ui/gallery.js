const ui = mountGlassUI();
for (const lens of document.querySelectorAll('.lg-button:not([data-variant="ghost"]), .lg-menu, .lg-dialog')) {
  lens.setAttribute('data-lg-prism', '');
}
mountPrism();
const form = document.querySelector('#example-form');
const controls = form.elements;
function updateMaterial() {
  document.body.style.setProperty('--lg-blur', controls.diffusion.value + 'px');
  document.body.style.setProperty('--lg-highlight', controls.highlights.checked ? '' : 'transparent');
  const accents = { Clear: '#eee8ff', Satin: '#e5e9f4', Amber: '#ffd795' };
  document.body.style.setProperty('--lg-accent', accents[controls.finish.value]);
}
try {
  const saved = JSON.parse(localStorage.getItem('liquid-glass-gallery'));
  if (saved) {
    controls.project.value = saved.project;
    controls.finish.value = saved.finish;
    controls.diffusion.value = saved.diffusion;
    controls.highlights.checked = saved.highlights;
    controls.remember.checked = true;
  }
} catch { /* The gallery can run when storage is disabled. */ }
updateMaterial();
form.addEventListener('input', updateMaterial);
form.addEventListener('submit', event => {
  event.preventDefault();
  try {
    if (controls.remember.checked) {
      localStorage.setItem('liquid-glass-gallery', JSON.stringify({
        project: controls.project.value, finish: controls.finish.value,
        diffusion: controls.diffusion.value, highlights: controls.highlights.checked
      }));
    } else {
      localStorage.removeItem('liquid-glass-gallery');
    }
    ui.toast(controls.remember.checked ? 'Settings saved on this browser.' : 'Settings applied to this preview.');
  } catch {
    ui.toast('Settings applied to this preview.');
  }
});
document.addEventListener('click', event => {
  const button = event.target.closest('[data-toast]');
  if (button) ui.toast(button.dataset.toast);
});
