// Baseline: a "fewest stops" route (breadth-first search: fewest lines, ignores length)
// run on the same trips as src/routing.test.ts. findRoute (Dijkstra by length) should
// never be longer, and should beat the baseline where the hand-worked answer needs it.
// Run with the table:  npx jest src/baseline.test.ts --verbose
import { describe, expect, test } from '@jest/globals';
import { edgeCost, findRoute } from './routing';
import { gdcGraph } from './data/gdc';
import { MapGraph } from './types';

function fewestStops(graph: MapGraph, startId: string, endId: string): { ids: string[]; cost: number } | null {
  const byId = new Map(graph.nodes.map((n) => [n.id, n]));
  const next = new Map<string, { id: string; cost: number }[]>(graph.nodes.map((n) => [n.id, []]));
  for (const e of graph.edges) {
    const a = byId.get(e.from)!, b = byId.get(e.to)!;
    const cost = edgeCost(a, b, e);
    next.get(a.id)!.push({ id: b.id, cost });
    next.get(b.id)!.push({ id: a.id, cost });
  }
  const came = new Map<string, { from: string; cost: number } | null>([[startId, null]]);
  const queue = [startId];
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur === endId) break;
    for (const { id, cost } of next.get(cur) ?? []) {
      if (!came.has(id)) { came.set(id, { from: cur, cost }); queue.push(id); }
    }
  }
  if (!came.has(endId)) return null;
  const ids: string[] = [];
  let cost = 0;
  for (let at: string | undefined = endId; at; ) {
    ids.unshift(at);
    const step: { from: string; cost: number } | null | undefined = came.get(at);
    if (!step) break;
    cost += step.cost;
    at = step.from;
  }
  return { ids, cost };
}

// The trips the route tests check by hand.
const TRIPS: [string, string][] = [
  ['GDC-2-entrance-main', 'GDC-2.702'],
  ['GDC-2-entrance-main', 'GDC-2.316'],
  ['GDC-2.402', 'GDC-2.504'],
  ['GDC-2.202', 'GDC-2.816'],
  ['GDC-2.316', 'GDC-3.304'],
  ['GDC-1.304', 'GDC-2.702'],
  ['GDC-1.702', 'GDC-1.304'],
];

describe('baseline: fewest stops vs findRoute', () => {
  test('made-up map where the answer is known by hand: baseline takes the 25 line, findRoute the 20 way', () => {
    const tri: MapGraph = {
      floors: [{ id: 'F', name: 'F', width: 100, height: 100 }],
      nodes: [
        { id: 'S', kind: 'hall', floor: 'F', x: 0, y: 0 },
        { id: 'A', kind: 'hall', floor: 'F', x: 10, y: 0 },
        { id: 'E', kind: 'hall', floor: 'F', x: 20, y: 0 },
      ],
      edges: [{ from: 'S', to: 'A' }, { from: 'A', to: 'E' }, { from: 'S', to: 'E', cost: 25 }],
    };
    expect(fewestStops(tri, 'S', 'E')?.cost).toBe(25); // wrong by the hand answer
    expect(findRoute(tri, 'S', 'E')?.cost).toBe(20);   // right
  });

  test('GDC trips: findRoute is never longer than the baseline, and shorter on at least one', () => {
    const rows = TRIPS.map(([a, b]) => {
      const ours = findRoute(gdcGraph, a, b)!;
      const base = fewestStops(gdcGraph, a, b)!;
      return { trip: `${a} -> ${b}`, findRoute: Math.round(ours.cost), fewestStops: Math.round(base.cost), longerBy: Math.round(base.cost - ours.cost) };
    });
    console.table(rows);
    for (const r of rows) expect(r.findRoute).toBeLessThanOrEqual(r.fewestStops);
    expect(rows.some((r) => r.longerBy > 0)).toBe(true);
  });
});
