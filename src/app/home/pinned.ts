export function followPinned(
  host: HTMLElement,
  stage: HTMLElement,
  show: (progress: number) => void,
): () => void {
  let frame = 0;

  const measure = () => {
    frame = 0;
    const box = host.getBoundingClientRect();
    const offset = parseFloat(getComputedStyle(stage).top) || 0;
    const travel = box.height - stage.offsetHeight;
    show(travel > 0 ? Math.min(1, Math.max(0, (offset - box.top) / travel)) : 0);
  };
  const schedule = () => {
    frame ||= requestAnimationFrame(measure);
  };

  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  schedule();

  return () => {
    cancelAnimationFrame(frame);
    removeEventListener('scroll', schedule);
    removeEventListener('resize', schedule);
  };
}
