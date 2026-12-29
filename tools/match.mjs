import { course, standard, circuit, passGate } from "./courses.mjs";
import { randomUUID } from "node:crypto";
import { rules as R, command } from "../src/protocol.ts";
import { contact, move, blocked } from "./arena.mjs";
const idle = () => ["drive", 0, 0, 0, 0];
function place([x, z, yaw]) {
  if (blocked(x, z)) throw Error("Invalid spawn");
  return { x, z, yaw, speed: 0, steering: 0, lean: 0, distance: 0, grade: 0 };
}
export class Match {
  players = [];
  host = 0;
  phase = "Lobby";
  round = "";
  hider = 0;
  previous = 0;
  captor = 0;
  duration = 0;
  end = 0;
  next = 0;
  paused = false;
  constructor(spawns, now, mode = "find") {
    this.mode = mode;
    this.track =
      mode === "circuit"
        ? circuit
        : mode === "open"
          ? course(standard.a, standard.b, "open")
          : ["fixed", "trial"].includes(mode)
            ? standard
            : undefined;
    this.minimum = mode === "trial" ? 1 : 2;
    this.hide = mode === "chase" ? 8_000 : R.hide;
    this.limit =
      mode === "chase" ? 120_000 : mode === "circuit" ? 600_000 : R.search;

    this.spawns = spawns;
    this.last = now;
  }
  get live() {
    return ["Countdown", "Hiding", "Searching"].includes(this.phase);
  }
  connect(ws, id, name, bike, token, now) {
    let p = this.players.find((p) => p.token === token);
    if (token) {
      if (!p || p.ws || p.expiry <= now) return;
      p.ws = ws;
      p.seq = 0;
      p.last = now;
      p.input = idle();
    } else {
      if (
        this.live ||
        this.players.length >= (this.mode === "trial" ? 1 : R.limit)
      )
        return;
      if (this.phase !== "Lobby") return;
      p = {
        ws,
        id,
        name,
        bike,
        token: randomUUID(),
        ready: false,
        intent: false,
        points: 0,
        pose: place(this.spawns[this.players.length]),
        seq: 0,
        last: now,
        input: idle(),
        hold: 0,
      };
      this.players.push(p);
    }
    if (!this.host) this.host = p.id;
    return p;
  }
  drop(p, now, leave = false) {
    p.ws = null;
    p.expiry = now + (leave ? 0 : R.grace);
    p.hold = 0;
    p.input = idle();
    if (this.host === p.id) this.host = this.players.find((q) => q.ws)?.id || 0;
  }
  reset() {
    this.phase = "Lobby";
    this.hider = this.captor = this.duration = this.end = this.next = 0;
    this.round = "";
    this.clue = undefined;
    this.paused = false;
    this.players.forEach((p, i) =>
      Object.assign(p, {
        pose: place(this.spawns[i]),
        gate: 0,
        time: undefined,
        obstacle: undefined,
        input: idle(),
        hold: 0,
        intent: false,
        points: 0,
        ready: false,
      }),
    );
  }
  act(p, m, now) {
    if (!p.ws || !command(m)) return false;
    const host = p.id === this.host;
    if (m[0] === "leave") {
      this.drop(p, now, true);
      return true;
    }
    if (m[0] === "drive") {
      if (m[1] <= p.seq) return false;
      p.seq = m[1];
      p.last = now;
      if (
        !this.paused &&
        (this.phase === "Searching" ||
          (this.phase === "Hiding" && p.id === this.hider))
      ) {
        p.input = m;
        if (m[2] || m[3] || m[4]) p.intent = true;
      }
      return true;
    }
    if (this.live) return false;
    if (m[0] === "course" && host && this.track && this.phase === "Lobby") {
      const track = course(m[1], m[2], this.mode);
      if (!track) {
        this.error =
          "Choose connected points at least 50 m apart" +
          (this.mode === "circuit" ? " on a loop." : ".");
        return false;
      }
      this.error = undefined;
      this.track = track;
      for (const q of this.players) q.ready = false;
      return true;
    }
    if (m[0] === "lobby" && host) {
      this.reset();
      return true;
    }
    if (m[0] === "bike" && this.phase === "Lobby") {
      p.bike = m[1];
      p.ready = false;
      return true;
    }
    if (m[0] === "ready") {
      p.ready = !p.ready;
      return true;
    }
    if (
      m[0] !== "start" ||
      !host ||
      this.players.length < this.minimum ||
      this.error ||
      !this.players.every((q) => q.ws && q.ready && q.bike === p.bike)
    )
      return false;
    this.reset();
    const h = this.players.find((q) => q.id > this.previous) || this.players[0];
    this.previous = this.hider = this.track ? 0 : h.id;
    this.round = randomUUID();
    this.phase = "Countdown";
    for (const p of this.players) p.range = Infinity;
    this.last = now;
    this.end = now + R.count;
    const order = [0, 2, 4, 6, 1, 3, 5, 7];
    [h, ...this.players.filter((q) => q !== h)].forEach((q, i) => {
      q.obstacle = undefined;
      q.pose = place(this.track?.start ?? this.spawns[order[i]]);
      q.last = now;
    });
    return true;
  }
  finish(captor, now, cancel = false) {
    if (!this.live) return;
    this.captor = captor;
    this.phase = cancel ? "Cancelled" : "Results";
    if (this.track) {
      this.duration = cancel ? 0 : Math.max(0, this.limit - (this.end - now));
      this.paused = false;
      this.end = this.next = 0;
      const times = this.players.flatMap((q) =>
        q.time === undefined ? [] : [q.time],
      );
      const first = Math.min(...times);
      for (const q of this.players) {
        q.ready = false;
        q.points =
          cancel || q.time === undefined ? 0 : q.time === first ? 100 : 25;
      }
      return;
    }
    this.duration = cancel
      ? 0
      : Math.min(
          this.hide + this.limit,
          Math.max(0, this.hide + this.limit - (this.end - now)),
        );
    this.paused = false;
    this.clue = undefined;
    this.next = this.end = 0;
    for (const p of this.players) {
      const hiding = p.id === this.hider;
      const active =
        p.ws &&
        now - p.last < 1500 &&
        (p.pose.distance >= 1 || (hiding && p.intent));
      p.points =
        cancel || !active
          ? 0
          : hiding
            ? captor
              ? 10
              : 100
            : captor === p.id
              ? 100
              : captor
                ? 25
                : 10;
      p.ready = false;
      p.hold = 0;
    }
  }
  tick(now) {
    const delta = Math.max(0, now - this.last);
    this.last = now;
    const gone = this.players.filter((p) => !p.ws && p.expiry <= now);
    if (gone.length) {
      this.players = this.players.filter((p) => !gone.includes(p));
      if (
        this.live &&
        (gone.some((p) => p.id === this.hider) ||
          this.players.length < this.minimum)
      )
        this.finish(0, now, true);
    }
    if (!this.live) return;
    const h = this.players.find((p) => p.id === this.hider);
    this.paused =
      (!this.track && !h?.ws) ||
      this.players.filter((p) => p.ws).length < this.minimum;
    if (this.paused) {
      this.end += delta;
      if (this.next) this.next += delta;
      for (const p of this.players) {
        p.hold = 0;
        p.input = idle();
      }
      return;
    }
    if (now >= this.end) {
      if (this.phase === "Countdown") {
        this.phase = this.track ? "Searching" : "Hiding";
        this.end = now + (this.track ? this.limit : this.hide);
      } else if (this.phase === "Hiding") {
        this.phase = "Searching";
        this.end = now + this.limit;
        this.next = now;
      } else {
        this.finish(0, now);
        return;
      }
    }
    if (this.phase === "Countdown") return;
    if (this.track) {
      const elapsed = this.limit - (this.end - now);
      for (const p of this.players) {
        if (!p.ws || p.time !== undefined) continue;
        move(p, Math.min(delta, 100) / 1000, now);
        passGate(p, this.track, elapsed);
        if (p.time !== undefined) p.pose.speed = 0;
      }
      if (this.players.every((q) => q.time !== undefined)) this.finish(0, now);
      return;
    }
    for (const p of this.players)
      if (p.ws && (p === h || this.phase === "Searching"))
        move(p, Math.min(delta, 100) / 1000, now);
    if (this.phase !== "Searching") return;
    if (this.mode === "find" && now >= this.next) {
      const size = 60 + Math.floor((this.end - now) / R.interval) * 12;
      const cell = (v) => size * (Math.floor(v / size) + 0.5);
      this.clue = [
        cell(h.pose.x),
        cell(h.pose.z),
        Math.ceil(size / Math.sqrt(2)),
      ];
      this.next = now + R.interval;
    }
    for (const p of this.players)
      if (p !== h) {
        p.range = p.ws ? contact(p.pose, h.pose) : Infinity;
        p.hold =
          p.range <= R.capture &&
          p.pose.distance >= 1 &&
          now - p.last < 400 &&
          delta < 250
            ? p.hold + Math.min(delta, 100)
            : 0;
        if (p.hold >= (this.mode === "chase" ? 750 : R.hold)) {
          this.finish(p.id, now);
          break;
        }
      }
  }
  view(p, now) {
    const h = p.id === this.hider,
      search = this.phase === "Searching" && !this.paused;
    const visible = this.players
      .filter(
        (q) =>
          q === p ||
          (q.ws &&
            search &&
            (this.mode === "chase" ||
              this.track ||
              (h
                ? q.range <= R.range
                : q.id !== this.hider || p.range <= R.range))),
      )
      .map((q) => {
        const a = q.pose;
        return [q.id, q.name, q.bike, a.x, a.z, a.yaw, a.steering, a.lean];
      });
    const members = this.players.map((q) => ({
      id: q.id,
      name: q.name,
      bike: q.bike,
      online: !!q.ws,
      ready: q.ready,
      points: q.points,
      time: q.time,
      gate: q.gate,
      metres: this.phase === "Results" ? Math.floor(q.pose.distance) : 0,
    }));
    return {
      saveError: this.saveError,
      mode: this.mode,
      race: this.track
        ? {
            a: this.track.a,
            b: this.track.b,
            gate: p.gate || 0,
            gates: this.track.gates,
            laps: this.track.laps,
            metres: this.track.metres,
            error: this.error,
          }
        : undefined,
      phase: this.phase,
      round: this.round,
      host: this.host,
      hider: this.hider,
      captor: this.captor,
      duration: this.duration,
      paused: this.paused,
      remaining: Math.max(0, this.end - now),
      next: Math.max(0, this.next - now),
      clue: search && !h ? this.clue : undefined,
      progress:
        (h ? Math.max(0, ...this.players.map((q) => q.hold)) : p.hold) /
        (this.mode === "chase" ? 750 : R.hold),
      edge: Math.floor(
        R.half - Math.max(Math.abs(p.pose.x), Math.abs(p.pose.z)),
      ),
      speed: p.pose.speed,
      grade: p.pose.grade,
      obstacle: p.obstacle,
      members,
      visible,
    };
  }
}
