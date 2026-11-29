// Floating, draggable objects on the About page (replaces the Framer runtime's loop + drag effects).
(() => {
  if (document.body.dataset.page !== 'about') return;
  const selectors = ['.framer-6mardn-container', '.framer-1b2ax68-container', '.framer-1uhnyet-container', '.framer-179u57v-container', '.framer-zbiggz-container'];
  selectors.forEach((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.classList.add('about-object');
    let x = 0, y = 0, drag = null;
    el.addEventListener('dragstart', (e) => e.preventDefault());
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      drag = { id: e.pointerId, px: e.clientX, py: e.clientY, x, y };
      el.setPointerCapture(e.pointerId);
      el.classList.add('is-grabbing');
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      x = drag.x + e.clientX - drag.px;
      y = drag.y + e.clientY - drag.py;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    const end = () => { drag = null; el.classList.remove('is-grabbing'); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
  });
})();
