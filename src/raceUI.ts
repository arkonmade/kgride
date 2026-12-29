import { modes, type View, type Command } from "./protocol";
type Network = { points: number[][]; edges: number[][] };
export function routePicker(
  panel: HTMLDialogElement,
  fire: (c: Command) => void,
) {
  const canvas = document.createElement("canvas"),
    caption = document.createElement("p"),
    wrap = document.createElement("div");
  canvas.width = canvas.height = 480;
  canvas.style.cssText =
    "width:min(100%,240px);display:block;margin:auto;border-radius:12px;touch-action:manipulation;cursor:crosshair";
  canvas.setAttribute("aria-label", "Course map. Pick start then destination");
  wrap.append(canvas, caption);
  panel.querySelector("#participants")!.before(wrap);
  wrap.hidden = true;
  let network: Network | undefined,
    first: number | undefined,
    current: View | undefined,
    editing = false;
  function paint() {
    if (!network || !current?.race) return;
    const { points, edges } = network,
      r = current.race;
    const c = canvas.getContext("2d")!;
    c.setTransform(0.48, 0, 0, 0.48, 240, 240);
    c.fillStyle = "#0b2027";
    c.fillRect(-500, -500, 1000, 1000);
    const line = (
      [x, y]: number[],
      [u, v]: number[],
      color: string,
      w: number,
    ) => {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(u, v);
      c.stroke();
    };
    for (const [a, b] of edges) line(points[a], points[b], "#58818a", 6);
    const path = [points[r.a], ...r.gates];
    if (current.mode !== "open")
      for (let i = 1; i < path.length; i++)
        line(path[i - 1], path[i], "#c4fa69", 10);
    for (const [i, id] of [r.b, first ?? r.a].entries()) {
      const [x, z] = points[id];
      c.beginPath();
      c.arc(x, z, 23, 0, 7);
      c.fillStyle = i ? "#c4fa69" : "#ffb245";
      c.fill();
      c.fillStyle = "#102326";
      c.font = "bold 32px system-ui";
      c.textAlign = "center";
      c.fillText(i ? "A" : "B", x, z + 11);
    }
    caption.textContent =
      first !== undefined
        ? "Select B on another road point"
        : r.error ||
          (editing
            ? "Pick A then B to change the course."
            : "Host selects the course.");
  }
  canvas.onclick = (e) => {
    if (!editing || !network) return;
    const rect = canvas.getBoundingClientRect(),
      x = ((e.clientX - rect.left) * 1000) / rect.width - 500,
      z = ((e.clientY - rect.top) * 1000) / rect.height - 500;
    let best = Infinity,
      id = 0;
    network.points.forEach(([a, b], i) => {
      const d = Math.hypot(a - x, b - z);
      if (d < best) {
        id = i;
        best = d;
      }
    });
    if (first === undefined) first = id;
    else {
      fire(["course", first, id]);
      first = undefined;
    }
    paint();
  };
  return {
    set(n: Network) {
      network = n;
      first = undefined;
    },
    update(v: View, host: boolean) {
      current = v;
      editing = host && v.phase === "Lobby";
      wrap.hidden = !v.race || v.phase !== "Lobby";
      if (!wrap.hidden) paint();
      else first = undefined;
    },
  };
}
export function competitionText(v: View, self: number) {
  const r = v.race,
    m = v.members.find((q) => q.id === self)!,
    chase = v.mode === "chase";
  const times = v.members.flatMap((q) =>
    q.time === undefined ? [] : [q.time],
  );
  const top = Math.min(...times);
  const winners = v.members.filter((q) => q.time === top).map((q) => q.name);
  const me = v.visible.find((q) => q[0] === self)!;
  const runner = v.visible.find((q) => q[0] === v.hider);
  const target = r
    ? r.gates[r.gate % r.gates.length]
    : runner
      ? [runner[3], runner[4]]
      : undefined;
  const distance = target
    ? Math.round(Math.hypot(target[0] - me[3], target[1] - me[4]))
    : 0;
  const brief = r
    ? (v.mode === "open"
        ? "Reach B by any legal path."
        : (r.laps > 1 ? "Two laps. " : "") + "Pass each green gate in order.") +
      " " +
      r.metres +
      " m" +
      (r.laps > 1 ? " per lap" : "")
    : "8 s head start. Pursue for 2 min. Hold within 5 m for 0.75 s.";
  const role = (id: number) =>
    r ? "Racer" : id === v.hider ? "Runner" : "Pursuer";
  const detail = v.paused
    ? "Waiting for reconnect"
    : v.phase === "Countdown"
      ? "Controls locked until GO"
      : r
        ? m.time !== undefined
          ? "Finished in " + (m.time / 1000).toFixed(2) + " s"
          : (r.laps > 1
              ? "Lap " + (1 + Math.floor(r.gate / r.gates.length)) + "/2 • "
              : "") +
            "Gate " +
            (1 + (r.gate % r.gates.length)) +
            "/" +
            r.gates.length +
            " • " +
            distance +
            " m"
        : self === v.hider
          ? "Keep moving. Avoid the pursuers."
          : v.phase === "Hiding"
            ? "Runner has a head start"
            : "Runner • " + distance + " m";
  return {
    title: modes[v.mode],
    target,
    role,
    brief,
    detail,
    summary:
      v.phase === "Cancelled"
        ? "Cancelled"
        : r
          ? winners.length
            ? "First • " + winners.join(" + ")
            : "Time expired"
          : chase
            ? v.captor
              ? "Runner caught"
              : "Runner escaped"
            : "",
  };
}
