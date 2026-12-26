import { along, dist, type Point, type Edge, type Graph } from "./graph";
import { touches, type Car } from "./traffic";
import type { Terrain } from ".";
import type { Models } from "./models";
type Person = Point & {
  e: Edge;
  s: number;
  side: number;
  dir: number;
  id: number;
  walk: number;
  wait: number;
  age: number;
  cross: number;
};
export class Crowd {
  people: Person[] = [];
  pool: Person[] = [];
  timer = 0;
  moved = 0;
  crossings = 0;
  clear() {
    this.pool.push(...this.people.splice(0));
    this.timer = 0;
  }
  update(
    dt: number,
    rider: Point,
    graph: Graph,
    terrain: Terrain,
    models: Models,
    cars: Car[],
    cap: number,
    random: () => number,
    budget: number,
  ) {
    const free = (p: Point, except?: Person) =>
      dist(p, rider) > 1.25 &&
      !this.people.some((o) => o !== except && dist(p, o) < 0.82) &&
      !cars.some((c) => touches(c, p, 0.8)) &&
      !terrain.blocked(p.x, p.z);
    this.timer -= dt;
    if (this.timer <= 0 && this.people.length < cap) {
      this.timer = 0.2;
      const options = graph.spatial
        .near(rider.x, rider.z, 95)
        .filter(
          (e) => e.len >= 12 && e.flags & 4 && !(e.flags & 2) && e.width >= 6,
        );
      for (let i = 0; i < 8 && options.length; i++) {
        const e = options[(random() >>> 7) % options.length],
          id = random();
        const stop = graph.markers
          .near(e.x, e.z, e.len + 8)
          .find(
            (p) =>
              p.kind === "bus_stop" &&
              dist(
                p,
                along(
                  e,
                  Math.max(
                    0,
                    Math.min(e.len, (p.x - e.x) * e.dx + (p.z - e.z) * e.dz),
                  ),
                  e.width / 2 + 1.23,
                ),
              ) < 6,
          );
        const s = stop
            ? Math.max(
                2,
                Math.min(
                  e.len - 2,
                  (stop.x - e.x) * e.dx + (stop.z - e.z) * e.dz + 1.4,
                ),
              )
            : 3 + ((e.len - 6) * ((id >>> 8) % 100)) / 100,
          side = e.width / 2 + 1.23,
          p = along(e, s, side);
        if (
          dist(p, rider) < 9 ||
          dist(p, rider) > (this.people.length < 5 ? 55 : 105) ||
          !free(p)
        )
          continue;
        this.people.push(
          Object.assign(this.pool.pop() ?? ({} as Person), p, {
            e,
            s,
            side,
            dir: 1,
            id,
            walk: 0,
            age: 0,
            wait: stop || id % 5 === 0 ? 25 : 0,
            cross: 0,
          }),
        );
        break;
      }
    }
    for (let i = this.people.length - 1; i >= 0; i--) {
      const a = this.people[i],
        e = a.e,
        d = dist(a, rider);
      if (i >= cap || d > 120 || dist(a, rider) < 0.6) {
        this.pool.push(...this.people.splice(i, 1));
        continue;
      }
      a.age += dt;
      if (a.age > (d < 45 ? 0.045 : 0.15) && performance.now() - budget < 4) {
        const step = Math.min(a.age, 0.22);
        a.age = 0;
        if (a.wait > 0) a.wait -= step;
        else {
          let s = a.s,
            side = a.side;
          if (a.cross) {
            if (
              cars.some((c) => dist(c, a) < 7 + c.speed * 1.6) &&
              Math.abs(side) > e.width / 2
            )
              a.wait = 0.7;
            else side += a.cross * step * 1.65;
          } else {
            s += a.dir * step * (1.1 + (a.id % 5) * 0.1);
            if (s < 1 || s > e.len - 1) {
              s = a.s;
              a.dir *= -1;
              a.wait = 1.2;
              const end = s < 2 ? e : { x: e.u, z: e.v };
              if (
                graph.markers
                  .near(end.x, end.z, 4)
                  .some((m) => m.kind === "crossing" && dist(end, m) < 4) &&
                free(along(e, s, -side))
              )
                a.cross = -Math.sign(side);
            }
          }
          const p = along(e, s, side);
          if (free(p, a)) {
            a.walk += dist(a, p);
            Object.assign(a, p, { s, side });
            this.moved++;
            if (a.cross && side * a.cross >= e.width / 2 + 1.2) {
              a.cross = 0;
              this.crossings++;
              a.wait = 0.6;
            }
          } else {
            a.wait = 0.5;
            if (!a.cross) a.dir *= -1;
          }
        }
      }
      models.place(
        a,
        a.cross
          ? { ...e, dx: -e.dz * a.cross, dz: e.dx * a.cross }
          : { ...e, dx: e.dx * a.dir, dz: e.dz * a.dir },
        terrain.height,
      );
      models.person(a.id, a.wait > 0 ? 0 : Math.sin(a.walk * 5) * 0.5, d < 48);
    }
  }
}
