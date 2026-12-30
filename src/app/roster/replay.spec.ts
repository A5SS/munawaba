import { Step } from '../core/models';
import { playSteps, ReplayFrame } from './replay';

describe('roster replay', () => {
  const steps = [
    { stage: 'fill', changes: [{ employee_id: 1, date: '2027-01-01', shift_type_id: 1 }] },
    {
      stage: 'improve',
      changes: [
        { employee_id: 1, date: '2027-01-01', shift_type_id: null },
        { employee_id: 2, date: '2027-01-01', shift_type_id: 1 },
      ],
    },
  ] as Step[];

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'performance'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the steps in order and ends on the built roster', async () => {
    const frames: ReplayFrame[] = [];
    const playing = playSteps(
      new Map(),
      steps,
      (frame) => frames.push(frame),
      new AbortController().signal,
    );
    await vi.advanceTimersByTimeAsync(8000);
    await playing;

    expect(frames.map((frame) => frame.stage)).toEqual(['fill', 'improve']);
    expect([...frames[1].cells.keys()]).toEqual(['2/2027-01-01']);
  });

  it('stops when asked', async () => {
    const show = vi.fn();
    const stop = new AbortController();
    const playing = playSteps(new Map(), steps, show, stop.signal);
    stop.abort();
    await vi.advanceTimersByTimeAsync(100);
    await playing;

    expect(show).not.toHaveBeenCalled();
  });
});
