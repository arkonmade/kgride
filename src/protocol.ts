export const roomPort = 4182,
  roomPath = "/meet",
  protocolVersion = 3;
// Eight positions along the mapped southern access road at BK Arena.
export function meetingPoint(slot = 0): [number, number, number] {
  const yaw = Math.atan2(-40.45, 5.44);
  const offset = 3 + slot * 4.85;
  return [3510.7 - Math.sin(yaw) * offset, -94.31 - Math.cos(yaw) * offset, yaw];
}
export type Bike = "cycle" | "moto" | "car";
export type Snapshot = [
  number,
  string,
  Bike,
  number,
  number,
  number,
  number,
  number,
];
export type Phase =
  "Lobby" | "Countdown" | "Hiding" | "Searching" | "Results" | "Cancelled";
export const modes = {
  find: "Find Me",
  chase: "The Chase",
  fixed: "Fixed route",
  open: "Free route",
  circuit: "Circuit",
  trial: "Time trial",
} as const;
export type Mode = keyof typeof modes;
export type Command =
  | ["course", number, number]
  | ["ready" | "start" | "lobby" | "free" | "leave"]
  | ["drive", number, number, number, number]
  | ["bike", Bike];
export type Member = {
  id: number;
  name: string;
  bike: Bike;
  ready: boolean;
  online: boolean;
  points: number;
  metres: number;
  time?: number;
  gate?: number;
};
export type View = {
  saveError?: boolean;
  mode: Mode;
  race?: {
    a: number;
    b: number;
    gate: number;
    gates: number[][];
    laps: number;
    metres: number;
    error?: string;
  };
  phase: Phase;
  round: string;
  host: number;
  hider: number;
  remaining: number;
  paused: boolean;
  members: Member[];
  clue?: number[];
  next: number;
  progress: number;
  captor: number;
  duration: number;
  edge: number;
  speed: number;
  grade: number;
  obstacle?: string;
  visible: Snapshot[];
};
export const bike = (v: unknown): v is Bike =>
  v === "cycle" || v === "moto" || v === "car";
export function command(m: unknown): m is Command {
  if (!Array.isArray(m)) return false;
  if (m.length === 1)
    return ["ready", "start", "lobby", "free", "leave"].includes(m[0]);
  if (m[0] === "course")
    return (
      m.length === 3 &&
      m.slice(1).every((n) => Number.isSafeInteger(n) && n >= 0 && n < 10000)
    );
  if (m[0] === "bike") return m.length === 2 && bike(m[1]);
  return (
    m[0] === "drive" &&
    m.length === 5 &&
    Number.isSafeInteger(m[1]) &&
    m[1] > 0 &&
    [0, 1].includes(m[2]) &&
    [0, 1].includes(m[3]) &&
    [-1, 0, 1].includes(m[4])
  );
}
export const rules = Object.freeze({
  limit: 8,
  half: 500,
  count: 3000,
  hide: 45000,
  search: 300000,
  interval: 20000,
  range: 48,
  capture: 5,
  hold: 2000,
  grace: 15000,
});
export function packet(m: Command) {
  if (!command(m)) throw Error("Invalid control");
  return JSON.stringify(m);
}

export type Entry = [string, string, Bike, boolean?, string?];
export function entry(m: unknown): m is Entry {
  if (!Array.isArray(m) || m.length < 3 || m.length > 5) return false;
  const [key, name, v, traffic, option] = m;
  if (
    typeof key !== "string" ||
    typeof name !== "string" ||
    !/^[A-Za-z0-9][A-Za-z0-9 _-]{0,13}$/.test(name) ||
    !bike(v)
  )
    return false;
  if (m.length >= 4 && typeof traffic !== "boolean") return false;
  if (m.length < 5) return true;
  return (
    typeof option === "string" &&
    (key === ""
      ? Object.hasOwn(modes, option)
      : /^[A-F0-9]{18}$/.test(key) && /^[a-f0-9-]{36}$/.test(option))
  );
}
export function joinRequest(
  key: string,
  name: string,
  vehicle: string,
  traffic: boolean,
  option?: string,
) {
  const m = [key, name, vehicle, traffic];
  if (option) m.push(option);
  if (!entry(m)) throw Error("Invalid room request");
  return JSON.stringify(m);
}
export function validView(v: View, id: number) {
  return (
    [
      "Lobby",
      "Countdown",
      "Hiding",
      "Searching",
      "Results",
      "Cancelled",
    ].includes(v.phase) &&
    Object.hasOwn(modes, v.mode) &&
    [
      v.remaining,
      v.progress,
      v.host,
      v.hider,
      v.speed,
      v.grade,
      v.edge,
      v.duration,
      v.next,
    ].every(Number.isFinite) &&
    (v.obstacle === undefined ||
      ["Arena edge", "Building", "Restricted road", "Wall or fence"].includes(
        v.obstacle,
      )) &&
    Array.isArray(v.members) &&
    v.members.length <= rules.limit &&
    v.members.some((p) => p?.id === id) &&
    v.members.every(
      (p) =>
        p &&
        bike(p.bike) &&
        typeof p.name === "string" &&
        Number.isSafeInteger(p.id),
    ) &&
    Array.isArray(v.visible) &&
    v.visible.length <= v.members.length &&
    v.visible.some((s) => s?.[0] === id) &&
    v.visible.every(
      (s) =>
        Array.isArray(s) &&
        s.length === 8 &&
        bike(s[2]) &&
        s.slice(3).every(Number.isFinite) &&
        v.members.some(
          (p) => p.id === s[0] && p.bike === s[2] && p.name === s[1],
        ),
    ) &&
    (v.clue === undefined ||
      (Array.isArray(v.clue) &&
        v.clue.length === 3 &&
        v.clue.every(Number.isFinite)))
  );
}
