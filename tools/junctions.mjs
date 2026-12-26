import assert from "node:assert/strict";
import { createServer } from "vite";
const server = await createServer({
  server: { middlewareMode: true, watch: null, hmr: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { Graph, along } = await server.ssrLoadModule("/src/activity/graph.ts");
  const { red, touches, desired, route } = await server.ssrLoadModule(
    "/src/activity/traffic.ts",
  );
  const g = new Graph({
    edges: [
      [0, 0, 0, 30, 6, 0, 12],
      [0, 30, 20, 30, 6, 3, 14],
      [20, 30, 20, 10, 6, 3, 14],
    ],
    nodes: [[0, 30, "traffic_signals", 7]],
  });
  const e = g.exits.get("0,0")[0];
  assert(along(e, 3).x < 0);
  assert.equal(g.exits.has("20,10"), false);
  assert.notEqual(red(e, 2), red(e, 14));
  const c = { e, ...along(e, 25), s: 25, speed: 6, kind: 0, id: 5 };
  assert(touches(c, c));
  assert(!touches(c, { x: 4, z: 25 }));
  assert.equal(desired(c, [c], along(e, 28), g, 2), 0);
  assert.equal(
    desired(c, [c, { ...c, z: 29, id: 3 }], { x: 35, z: 70 }, g, 2),
    0,
  );
  assert.equal(route(c, g, 1).e.way, 14);
  const { Crowd } = await server.ssrLoadModule("/src/activity/walk.ts");
  const crowd = new Crowd();
  g.markers.add({ x: 0, z: 30, kind: "crossing" }, 0, 30);
  const person = {
    ...along(e, 28.99, 4.23),
    e,
    s: 28.99,
    side: 4.23,
    dir: 1,
    id: 11,
    walk: 0,
    wait: 0,
    age: 0,
    cross: 0,
  };
  crowd.people.push(person);
  const tick = (cars = []) =>
    crowd.update(
      0.1,
      { x: 20, z: 10 },
      g,
      { blocked: () => false, height: () => 0 },
      { place() {}, person() {} },
      cars,
      1,
      () => 0,
      performance.now(),
    );
  tick();
  assert(person.cross && person.wait > 0);
  for (let i = 0; i < 20; i++) tick([c]);
  assert.equal(person.side, 4.23);
  for (let i = 0; i < 80; i++) tick();
  assert.equal(crowd.crossings, 1);
  assert(person.side < 0);
  console.log("Pedestrian wait and crossing passed");
  console.log(
    "Lane, signal, rider, spacing, junction and one-way circle passed",
  );
} finally {
  await server.close();
}
