export type Bike = "cycle" | "moto";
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
export type Command =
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
};
export type View = {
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
  visible: Snapshot[];
};
export const bike = (v: unknown): v is Bike => v === "cycle" || v === "moto";
export function command(m: unknown): m is Command {
  if (!Array.isArray(m)) return false;
  if (m.length === 1)
    return ["ready", "start", "lobby", "free", "leave"].includes(m[0]);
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
