// Home page "More about me" switch: flick it on, it slides across, then the About page opens.
(() => {
  const link = document.querySelector('.about-switch');
  if (!link) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  link.addEventListener('click', (e) => {
    // Let cmd/ctrl/shift/middle clicks open a new tab as normal.
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    link.classList.add('is-on');
    setTimeout(() => { window.location.href = link.href; }, reduced.matches ? 0 : 380);
  });
  // Coming back with the browser's Back button shows the switch off again.
  window.addEventListener('pageshow', () => link.classList.remove('is-on'));
})();
