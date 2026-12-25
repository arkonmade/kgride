import { get, type flight } from "./flight";
import type { MapData, world } from "./world";
export function navigation(
  data: MapData,
  terrain: ReturnType<typeof world>,
  tour: ReturnType<typeof flight>,
) {
  const map = get("map") as HTMLCanvasElement,
    c = map.getContext("2d")!;
  const query = get("query") as HTMLInputElement;
  const places = [
    ...new Map(
      data.places
        .filter(([x, z]) => Math.max(Math.abs(x), Math.abs(z)) <= 730)
        .map((p) => [p[2], p]),
    ).values(),
  ];
  for (const [, , name] of places) get("places").append(new Option(name, name));
  query.oninput = () => query.setCustomValidity("");
  get("search").onsubmit = (e) => {
    e.preventDefault();
    const q = query.value.trim().toLowerCase();
    const p = q && places.find((p) => p[2].toLowerCase().includes(q));
    if (!p) {
      query.setCustomValidity("Choose a listed place");
      query.reportValidity();
      return;
    }
    query.blur();
    query.value = p[2];
    tour.locate(p[0], p[1]);
  };
  let next = 0,
    x = 0,
    z = 0;
  map.onclick = (e) => {
    const b = map.getBoundingClientRect();
    tour.locate(
      x + 360 * ((e.clientX - b.left) / b.width - 0.5),
      z + 360 * ((e.clientY - b.top) / b.height - 0.5),
    );
  };
  map.onkeydown = (e) => {
    if (e.key === "Enter") tour.locate(x, z);
  };
  return (now: number, X: number, Z: number, yaw: number) => {
    if (now < next) return;
    next = now + 140;
    const overview = tour.mode === "overview";
    [x, z] = overview ? tour.target : [X, Z];
    c.fillStyle = "#102b30";
    c.fillRect(0, 0, 360, 360);
    c.save();
    c.translate(180 - x, 180 - z);
    c.lineCap = "round";
    for (const [a, b, d, e, w] of terrain.streets()) {
      if (
        Math.min(a, d) > x + 180 ||
        Math.max(a, d) < x - 180 ||
        Math.min(b, e) > z + 180 ||
        Math.max(b, e) < z - 180
      )
        continue;
      c.strokeStyle = w >= 6 ? "#91aba6" : "#526d6c";
      c.lineWidth = w * 0.83;
      c.beginPath();
      c.moveTo(a, b);
      c.lineTo(d, e);
      c.stroke();
    }
    c.font = "bold 21px system-ui";
    c.lineWidth = 5;
    c.strokeStyle = "#102b30";
    let count = 0;
    for (const [a, b, n] of places
      .filter(([a, b]) => Math.hypot(x - a, z - b) < 155)
      .sort(
        ([a, b], [u, v]) => Math.hypot(x - a, z - b) - Math.hypot(x - u, z - v),
      )) {
      c.fillStyle = "#ffbf75";
      c.beginPath();
      c.arc(a, b, 5, 0, 7);
      c.fill();
      if (count++ < 2) {
        const left = Math.max(x - 165, Math.min(x + 10, a - 40));
        c.fillStyle = "white";
        c.strokeText(n, left, b - 12, 150);
        c.fillText(n, left, b - 12, 150);
      }
    }
    c.restore();
    c.fillStyle = "white";
    c.fillText("N", 166, 28);
    c.save();
    c.translate(180, 180);
    c.rotate(-(overview ? tour.angle : yaw));
    c.beginPath();
    c.moveTo(0, -21);
    c.lineTo(15, 16);
    c.lineTo(0, 10);
    c.lineTo(-15, 16);
    c.closePath();
    c.lineWidth = 5;
    c.strokeStyle = "#102b30";
    c.stroke();
    c.fillStyle = "#c4fa69";
    c.fill();
    c.restore();
  };
}
