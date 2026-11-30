(() => {
  const tiltAllowed = window.matchMedia(
    '(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)'
  );

  for (const frame of document.querySelectorAll('[data-tilt]')) {
    let pendingFrame = 0;
    let pointerX;
    let pointerY;

    const reset = () => {
      cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
      frame.classList.remove('is-tilting');
    };

    frame.addEventListener('pointermove', (event) => {
      if (!tiltAllowed.matches || event.pointerType === 'touch') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (pendingFrame) return;

      pendingFrame = requestAnimationFrame(() => {
        pendingFrame = 0;
        const bounds = frame.getBoundingClientRect();
        const x = (pointerX - bounds.left) / bounds.width - 0.5;
        const y = (pointerY - bounds.top) / bounds.height - 0.5;
        frame.style.setProperty('--tilt-x', `${-y * 8}deg`);
        frame.style.setProperty('--tilt-y', `${x * 10}deg`);
        frame.classList.add('is-tilting');
      });
    }, { passive: true });
    frame.addEventListener('pointerleave', reset);
    frame.addEventListener('pointercancel', reset);
    tiltAllowed.addEventListener('change', reset);
  }
})();
