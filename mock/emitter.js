/**
 * Mock event emitter — replays a fixture with realistic timing.
 * Uses setTimeout-driven scheduling so events arrive at realistic intervals.
 */

export function createMockEmitter(fixture) {
  let cancelled = false;
  let timeouts = [];

  return {
    subscribe(onEvent, onEnd) {
      cancelled = false;
      let accumulated = 0;

      fixture.forEach((event, idx) => {
        const delay = event._delay ?? 0;
        accumulated += delay;

        const t = setTimeout(() => {
          if (!cancelled) {
            // Strip internal _delay field before emitting
            const { _delay, ...clean } = event;
            onEvent(clean);

            // If this is the last event, call onEnd
            if (idx === fixture.length - 1) {
              setTimeout(() => { if (!cancelled) onEnd(); }, 200);
            }
          }
        }, accumulated);

        timeouts.push(t);
      });
    },

    cancel() {
      cancelled = true;
      timeouts.forEach(clearTimeout);
      timeouts = [];
    },
  };
}
