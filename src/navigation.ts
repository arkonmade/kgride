import { inside } from "./city";
import { get, type flight } from "./flight";
import type { MapData, world } from "./world";
export function navigation(
  data: MapData,
  terrain: ReturnType<typeof world>,
  tour: ReturnType<typeof flight>,
  drill?: ReturnType<typeof import("./practice").practice>,
  room?: ReturnType<typeof import("./meet").meet>,
) {
  const map = get("map") as HTMLCanvasElement,
    c = map.getContext("2d")!;
  const query = get("query") as HTMLInputElement;
  const places = [
    ...new Map(
      data.places.filter(([x, z]) => inside(x, z)).map((p) => [p[2], p]),
    ).values(),
  ];
  for (const [, , name] of places) get("places").append(new Option(name, name));
  query.setAttribute("aria-label", "Find a Kigali place");
  const ideas = document.createElement("div");
  ideas.id = "ideas";
  for (const name of [
    "Kigali Heights",
    "BK Arena",
    "Amahoro Stadium",
    "Turkish Embassy",
  ]) {
    const match = places.find((p) => p[2].toLowerCase() === name.toLowerCase());
    if (!match) continue;
    const button = document.createElement("button");
    button.textContent = match[2];
    button.onclick = () => {
      query.setCustomValidity("");
      query.value = match[2];
      (get("search") as HTMLFormElement).requestSubmit();
    };
    ideas.append(button);
    if (ideas.children.length === 2) break;
  }
  get("search").after(ideas);
  const exact = new Map(places.map((p) => [p[2].toLowerCase(), p]));
  query.oninput = () => query.setCustomValidity("");
  get("search").onsubmit = (e) => {
    e.preventDefault();
    const q = query.value.trim().toLowerCase();
    const p =
      exact.get(q) || (q && places.find((p) => p[2].toLowerCase().includes(q)));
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
    if (room) return;
    const b = map.getBoundingClientRect();
    tour.locate(
      x + 360 * ((e.clientX - b.left) / b.width - 0.5),
      z + 360 * ((e.clientY - b.top) / b.height - 0.5),
    );
  };
  map.onkeydown = (e) => {
    if (!room && e.key === "Enter") tour.locate(x, z);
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
    for (const [a, b, d, e, w] of terrain.streets(x, z, 180)) {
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
    const compact = map.clientWidth < 130;
    let nearest = "";
    for (const [a, b, n] of terrain.places
      .near(x, z, 155)
      .filter(([a, b]) => Math.hypot(x - a, z - b) < 155)
      .sort(
        ([a, b], [u, v]) => Math.hypot(x - a, z - b) - Math.hypot(x - u, z - v),
      )) {
      nearest ||= n;
      c.fillStyle = "#ffbf75";
      c.beginPath();
      c.arc(a, b, compact ? 9 : 6, 0, 7);
      c.fill();
    }
    if (
      import.meta.env.DEV &&
      !room &&
      new URLSearchParams(location.search).has("collisions")
    ) {
      for (let a = Math.floor(x) - 24; a <= x + 24; a += 2)
        for (let b = Math.floor(z) - 24; b <= z + 24; b += 2) {
          const reason = terrain.obstruction(a, b);
          if (reason) {
            c.fillStyle =
              reason === "Restricted road"
                ? "#ffc43d"
                : reason === "Street loading"
                  ? "#ac96ff"
                  : "#ff5353";
            c.fillRect(a - 1, b - 1, 2, 2);
          }
        }
    }
    drill?.draw(c);

    c.restore();
    c.fillStyle = "white";
    c.strokeStyle = "#102b30";
    c.lineWidth = 8;
    c.textAlign = "center";
    c.font = "bold " + (compact ? 44 : 29) + "px system-ui";
    c.strokeText("N", 180, 49);
    c.fillText("N", 180, 49);
    c.font = "bold " + (compact ? 38 : 24) + "px system-ui";
    const label =
      nearest.length > (compact ? 10 : 19)
        ? nearest.slice(0, compact ? 9 : 18) + "\u2026"
        : nearest;
    c.strokeText(label, 180, 282, 244);
    c.fillText(label, 180, 282, 244);
    map.title = nearest;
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
    room?.draw(c, x, z);
  };
}
