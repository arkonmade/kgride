export const vehicles = {
  car: {
    id: "car",
    name: "Hatchback",
    category: "powered",
    seat: [-0.34, 0.66, 0.1],
    axle: 2.3,
    radius: 0.31,
    lock: 0.45,
    cadence: 0,
    eye: 1.31,
    chase: 5.65,
    drive: 5.2,
    brake: 15,
    max: 24,
    pivot: 0.95,
    tight: 0,
    turn: 2.06,
    corner: 9,
    drag: 0.004,
    response: 8,
    probe: 1.56,
    audio: "engine",
  },
  cycle: {
    id: "cycle",
    name: "Bicycle",
    category: "pedal",
    seat: [0, 0.94, 0.16],
    axle: 1.1,
    radius: 0.35,
    lock: 0.42,
    cadence: 1.72,
    eye: 1.68,
    chase: 3.32,
    drive: 2.9,
    brake: 12,
    max: 18,
    pivot: 1.75,
    tight: 0.14,
    turn: 2.65,
    corner: 9,
    drag: 0.024,
    response: 20,
    probe: 0,
    audio: "chain",
  },
  moto: {
    id: "moto",
    name: "Motorcycle",
    category: "powered",
    seat: [0, 0.83, 0.18],
    axle: 1.36,
    radius: 0.326,
    lock: 0.31,
    cadence: 0,
    eye: 1.57,
    chase: 3.8,
    drive: 6.6,
    brake: 16,
    max: 26,
    pivot: 2.05,
    tight: 0.035,
    turn: 2.22,
    corner: 10,
    drag: 0.004,
    response: 16,
    probe: 0.39,
    audio: "engine",
  },
} as const;
export type Vehicle = (typeof vehicles)[keyof typeof vehicles];
export type Pose = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  lean: number;
  steering: number;
  distance: number;
};
