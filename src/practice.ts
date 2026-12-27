// Mapped junctions, advisory points only. The offset on KG 680 is a virtual bollard.
const gates: [number, number, string][] = [
  [-135, -39, "Accelerate north on KG 2"],
  [-133, -72, "Brake to 12 km/h · turn left"],
  [-173, -71, "Keep clear of the orange cone"],
  [-225, -69, "Turn right onto KG 676"],
  [-221, -104, "Slow U-turn · hold right"],
  [-225, -69, "Turn left onto KG 680"],
  [-133, -72, "Right onto KG 2"],
  [-130, 22, "Brake on the slope · stop at start"],
];
export function practice() {
  const info = document.createElement("div");
  info.id = "practice";
  document.body.append(info);
  let i = 0;
  return {
    reset() {
      i = 0;
    },
    update(x: number, z: number, speed: number) {
      const [u, v, label] = gates[i],
        m = Math.hypot(x - u, z - v);
      info.textContent = i + 1 + "/8 · " + label + " · " + Math.round(m) + " m";
      if (m < 8 && (i < 7 || speed < 0.2)) i = (i + 1) % gates.length;
    },
    draw(c: CanvasRenderingContext2D) {
      const [a, b] = gates[i];
      c.fillStyle = "#51edff";
      c.beginPath();
      c.arc(a, b, 9, 0, 7);
      c.fill();
      c.fillStyle = "#ff632e";
      c.beginPath();
      c.arc(-173, -71, 4, 0, 7);
      c.fill();
    },
  };
}
