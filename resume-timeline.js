// Pinned horizontal timeline for the Resume page. Needs gsap, ScrollTrigger and SplitText (3.13+).
(() => {
  const section = document.querySelector('.journey');
  if (!section || !window.gsap || !window.ScrollTrigger || !window.SplitText) return;

  gsap.registerPlugin(ScrollTrigger, SplitText);
  section.classList.add('is-ready');

  const slider = section.querySelector('.journey-slider');
  const line = section.querySelector('.journey-line');
  const items = [...section.querySelectorAll('.journey-item')]
    .sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const DURATION = 1.4;

  let ctx;
  let splits = [];

  function build() {
    ctx?.revert();
    splits.forEach((s) => s.revert());
    splits = [];

    const isMobile = window.innerWidth < 600;
    const reduced = motionQuery.matches;
    section.classList.toggle('is-animated', !reduced);

    // Slide just far enough that the last entry ends fully on screen.
    const sliderBox = slider.getBoundingClientRect();
    const lastRight = Math.max(...items.map((i) => i.querySelector('.journey-copy').getBoundingClientRect().right)) - sliderBox.left;
    const shift = Math.max(0, lastRight + window.innerWidth * (isMobile ? 0.07 : 0.05) - window.innerWidth);
    const slideTo = -(shift / slider.offsetWidth) * 100;
    // The axis line grows until it reaches the end of the last entry.
    const axisLeft = section.querySelector('.journey-axis').getBoundingClientRect().left - sliderBox.left;
    const lineTo = `${Math.max(0, lastRight - axisLeft - 20)}px`;
    section.style.setProperty('--journey-line-end', lineTo);

    ctx = gsap.context(() => {
      const slide = gsap.fromTo(slider, { xPercent: 0 }, {
        xPercent: slideTo,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: isMobile ? '82% 50%' : '92% bottom', scrub: true },
      });

      if (reduced) return;

      gsap.fromTo(line, { width: '0%' }, {
        width: lineTo,
        ease: 'none',
        scrollTrigger: { trigger: section, start: isMobile ? 'top 30%' : 'top 25%', end: isMobile ? '80% 50%' : '92% bottom', scrub: true },
      });

      const slideST = slide.scrollTrigger;
      const at = (p) => () => slideST.start + p * (slideST.end - slideST.start);

      items.forEach((item) => {
        // Reveal each entry as it slides past 85% of the screen width.
        const itemLeft = item.getBoundingClientRect().left - sliderBox.left;
        const from = shift ? Math.min(0.85, Math.max(0, (itemLeft - window.innerWidth * 0.85) / shift)) : 0;
        const to = Math.min(1, from + 0.15);
        const stem = item.querySelector('.journey-stem-line');
        const dot = item.querySelector('.journey-stem .journey-dot');
        const name = new SplitText(item.querySelector('.journey-name'), { type: 'lines', mask: 'lines', aria: 'none' });
        const rest = new SplitText(item.querySelectorAll('.journey-date, .journey-category, .journey-desc'), { type: 'lines', mask: 'lines', aria: 'none' });
        splits.push(name, rest);

        gsap.set(stem, { scaleY: 0 });
        gsap.set(dot, { scale: 0 });

        gsap.timeline({
          scrollTrigger: { trigger: section, start: at(from), end: at(to), scrub: true },
        })
          .to(stem, { scaleY: 1, duration: DURATION * 0.4 })
          .to(dot, { scale: 1, duration: DURATION * 0.4 }, '<')
          .fromTo(name.lines, { yPercent: 110 }, { yPercent: 0, delay: -0.8 * DURATION, duration: DURATION, stagger: 0.02, ease: 'power2.out' })
          .fromTo(rest.lines, { yPercent: 110 }, { yPercent: 0, duration: DURATION, stagger: 0.02, ease: 'power2.out' }, '<');
      });
    }, section);
  }

  const start = () => {
    build();
    let width = window.innerWidth;
    let timer;
    window.addEventListener('resize', () => {
      if (window.innerWidth === width) return; // ignore mobile URL-bar height changes
      width = window.innerWidth;
      clearTimeout(timer);
      timer = setTimeout(() => { build(); ScrollTrigger.refresh(); }, 200);
    });
    motionQuery.addEventListener('change', build);
  };

  // Line splitting must wait for web fonts, or lines break in the wrong places.
  (document.fonts?.ready ?? Promise.resolve()).then(start);
})();
