import {
  createEffect,
  createRoot,
  createSignal,
  createStore,
  flush,
  OBSERVE,
  untrack,
} from 'solid-js';
import { afterEach, describe, expect, it } from 'vitest';
import { snapshotOwnershipTree, startOwnershipTracking } from './ownership/registry.js';
import { snapshotReactivityGraph, startReactivityTracking } from './reactivity/registry.js';

// The label the runtime gives an untracked read it warns about, as in a component body.
const COMPONENT_BODY = 'a component body';

function strictReads(): string[] {
  const names: string[] = [];
  stops.push(
    OBSERVE!.diagnostics.subscribe((event) => {
      if (event.code === 'STRICT_READ_UNTRACKED') names.push(event.nodeName ?? '');
    }),
  );
  return names;
}

const stops: (() => void)[] = [];
afterEach(() => {
  while (stops.length) stops.pop()!();
});

describe('the devtools reading the app', () => {
  it('raise no strict-read findings, even in an app effect callback', () => {
    stops.push(startReactivityTracking(), startOwnershipTracking());
    const reads = strictReads();
    const [count, setCount] = createSignal(0);
    createRoot((dispose) => {
      stops.push(dispose);
      untrack(() => {
        // The store registers its proxy in the owner's `_signals` list.
        const [state] = createStore({ items: [1, 2], label: 'x' });
        createEffect(
          () => count(),
          () => {
            // An effect callback is a strict-read scope. Reading the node fields
            // through the store's proxy here used to report `_flags`, `_time`...
            snapshotReactivityGraph();
            snapshotOwnershipTree();
            void state;
          },
        );
      }, COMPONENT_BODY);
    });
    flush();
    setCount(1);
    flush();
    expect(reads).toEqual([]);
  });
});
