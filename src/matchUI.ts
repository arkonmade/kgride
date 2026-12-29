import { competitionText, routePicker } from "./raceUI";
import { packet, rules, type Command, type View } from "./protocol";
export function matchUI(send: (s: string) => void, invite: () => void) {
  const panel = document.createElement("dialog"),
    hud = document.createElement("div");
  panel.className = "social";
  panel.id = "round";
  panel.innerHTML = `<small id="roomInfo"></small><h2></h2><p id="brief"></p><div id="participants"></div><div id="actions"><button id="rideToggle"></button><button id="ready"></button><button id="begin">Start match</button><button id="inviteMatch">Invite</button><button id="toLobby">Return to lobby</button><button id="toFree">Free Roam</button><a href="/">Leave</a></div>`;
  hud.id = "hunt";
  hud.hidden = true;
  hud.innerHTML =
    '<strong></strong><div></div><progress max="1" aria-label="Capture"></progress>';
  const inset = document.createElement("canvas");
  inset.id = "arena";
  inset.width = inset.height = 160;
  inset.setAttribute(
    "aria-label",
    "North up, 1 km square. White is you, gold is the clue area.",
  );
  inset.hidden = true;
  document.body.append(panel, hud, inset);
  const button = (id: string) =>
    panel.querySelector<HTMLButtonElement>("#" + id)!;
  const fire = (cmd: Command) => send(packet(cmd));
  const picker = routePicker(panel, fire);
  button("ready").onclick = () => fire(["ready"]);
  button("begin").onclick = () => fire(["start"]);
  button("toLobby").onclick = () => fire(["lobby"]);
  button("toFree").onclick = () => fire(["free"]);
  button("inviteMatch").onclick = invite;
  panel.querySelector("a")!.onclick = () => fire(["leave"]);
  panel.oncancel = (e) => e.preventDefault();
  const heading = hud.querySelector("strong")!,
    message = hud.querySelector("div")!,
    bar = hud.querySelector("progress")!;
  let lastSend = -Infinity,
    previous = "",
    drawn = "";
  // Send changed controls on the next rendered frame, with a bounded heartbeat.
  function transmit(m: Command, heartbeat = false) {
    if (!view || hud.hidden || m[0] !== "drive") return;
    const key = m[2] * 10 + m[3] * 3 + m[4] + "";
    const now = performance.now();
    if (now - lastSend < 60 || (!heartbeat && key === previous)) return;
    lastSend = now;
    previous = key;
    m[1] = ++seq;
    fire(m);
  }
  let signature = "",
    view: View | undefined,
    seq = 0,
    last = 0,
    input: Command = ["drive", 0, 0, 0, 0];
  function close() {
    panel.close();
    hud.hidden = inset.hidden = true;
    view = undefined;
    signature = "";
    delete document.body.dataset.hunt;
  }
  function render(v: View, self: number, key: string) {
    view = v;
    const alt = v.mode !== "find" ? competitionText(v, self) : undefined;
    const min = v.mode === "trial" ? 1 : 2;
    const lobby = v.phase === "Lobby",
      result = ["Results", "Cancelled"].includes(v.phase);
    const me = v.members.find((m) => m.id === self)!,
      host = v.host === self,
      hiding = self === v.hider;
    const count = v.members.filter((m) => m.online).length;
    if (document.body.dataset.hunt !== v.phase)
      document.body.dataset.hunt = v.phase;
    if (hud.hidden !== (lobby || result))
      hud.hidden = inset.hidden = lobby || result;
    if (hud.hidden) {
      if (!panel.open) panel.showModal();
      const sig = JSON.stringify([
        v.phase,
        v.members,
        v.host,
        v.round,
        v.mode,
        v.saveError,
        v.race,
      ]);
      if (signature === sig) return;
      signature = sig;
      picker.update(v, host);
      const same = v.members.every((m) => m.bike === me.bike);
      const winner = v.members.find((m) => m.id === v.captor);
      button("roomInfo").textContent =
        "PRIVATE / " + key + " / " + count + " ONLINE";
      panel.querySelector("h2")!.textContent = lobby
        ? "Find Me"
        : v.phase === "Cancelled"
          ? "Round cancelled"
          : v.captor
            ? "Seekers win"
            : "Hider wins";
      const time = Math.max(0, Math.round(v.duration / 1000));
      button("brief").textContent =
        (lobby
          ? "45s to hide · 5 min to search · 1 km² · AI off. Stay within 5 m for 2s after moving at least 1 m."
          : "") +
        (result
          ? v.phase === "Cancelled"
            ? "Disconnected · no points"
            : (winner ? "Caught by " + winner.name : "Escaped") +
              " · " +
              time +
              "s survived including hiding · " +
              (time + 3) +
              "s total"
          : "") +
        " " +
        (!same
          ? "Choose matching rides."
          : count < 2
            ? "Invite a friend."
            : "Everyone ready up. Host starts.");
      if (alt) {
        panel.querySelector("h2")!.textContent = lobby
          ? alt.title
          : alt.summary;
        button("brief").textContent =
          (lobby ? alt.brief : "Round over.") +
          " " +
          (!same
            ? "Choose matching rides."
            : count < min
              ? "Invite a friend."
              : "Ready up to start.");
      }
      if (v.saveError)
        button("brief").textContent = "Results pending. Retrying local save...";
      panel.querySelector("#participants")!.replaceChildren(
        ...v.members.map((m) => {
          const row = document.createElement("div");
          row.textContent =
            m.name +
            " #" +
            m.id +
            (m.id === self ? " (you)" : "") +
            (m.id === v.host ? " · Host" : "") +
            " · " +
            m.bike +
            (result
              ? " · " +
                (alt
                  ? v.race
                    ? m.time === undefined
                      ? "DNF"
                      : (m.time / 1000).toFixed(2) + " s"
                    : alt.role(m.id)
                  : m.id === v.hider
                    ? "Hider"
                    : "Seeker") +
                " · " +
                m.metres +
                " m · +" +
                m.points +
                " pts"
              : "") +
            " · " +
            (!m.online ? "Offline" : m.ready ? "Ready" : "Waiting");
          return row;
        }),
      );
      button("rideToggle").hidden = !lobby;
      const nextRide = ({ cycle: "moto", moto: "car", car: "cycle" } as const)[
        me.bike
      ];
      button("rideToggle").textContent =
        "Use " +
        { car: "hatchback", moto: "motorcycle", cycle: "bicycle" }[nextRide];
      button("rideToggle").onclick = () => fire(["bike", nextRide]);
      button("ready").textContent = me.ready
        ? "Unready"
        : result
          ? "Rematch"
          : "Ready";
      button("begin").hidden = !host;
      button("begin").disabled =
        !!v.race?.error ||
        !same ||
        count < min ||
        !v.members.every((m) => m.online && m.ready);
      button("toLobby").hidden = !host || lobby;
      button("toFree").hidden = !host;
      button("inviteMatch").hidden = !lobby || v.mode === "trial";
      return;
    }
    panel.close();
    signature = "";
    const seconds = Math.ceil(v.remaining / 1000),
      search = v.phase === "Searching";
    const role = hiding ? "hide" : "seek";
    if (hud.dataset.role !== role) hud.dataset.role = role;
    const title =
      (alt ? alt.role(self).toUpperCase() : hiding ? "HIDER" : "SEEKER") +
      " · " +
      (alt && search
        ? v.race
          ? "Race"
          : "Chase"
        : alt && v.phase === "Hiding"
          ? "Head start"
          : v.phase) +
      " " +
      Math.floor(seconds / 60) +
      ":" +
      String(seconds % 60).padStart(2, "0") +
      " · " +
      count +
      " online";
    if (heading.textContent !== title) heading.textContent = title;
    if (bar.value !== v.progress) bar.value = v.progress;
    if (bar.hidden !== !v.progress) bar.hidden = !v.progress;
    const clue = v.clue,
      a = v.visible.find((row) => row[0] === self)!;
    const stamp = [
      a[3],
      a[4],
      ...(clue || []),
      ...(alt?.target || []),
      v.race?.gate,
    ].join();
    if (stamp !== drawn) {
      drawn = stamp;
      const ctx = inset.getContext("2d")!;
      const unit = 160 / (rules.half * 2);
      ctx.clearRect(0, 0, 160, 160);
      ctx.fillStyle = "#fff3";
      for (const n of [40, 80, 120]) {
        ctx.fillRect(0, n, 160, 1);
        ctx.fillRect(n, 0, 1, 160);
      }
      const dot = (x: number, z: number, r: number, color: string) => {
        ctx.beginPath();
        ctx.arc(80 + x * unit, 80 + z * unit, r, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
      };
      if (alt?.target) dot(alt.target[0], alt.target[1], 7, "#c4fa69");
      if (clue) dot(clue[0], clue[1], clue[2] * unit, "#ffd347af");
      dot(a[3], a[4], 9, "#122a31");
      dot(a[3], a[4], 6, "white");
    }
    const hint = clue
      ? " · " +
        Math.round(Math.hypot(clue[0] - a[3], clue[1] - a[4])) +
        " m to zone centre (±" +
        clue[2] +
        " m)"
      : "";
    const detail = alt
      ? alt.detail
      : v.paused
        ? "Waiting for reconnect"
        : v.edge < 20
          ? "Boundary · turn back"
          : v.progress
            ? "Capture " + Math.round(v.progress * 100) + "%"
            : !search
              ? hiding
                ? "Hide before release"
                : "Locked until search"
              : (hiding ? "Stay clear" : "Move 1 m · hold within 5 m for 2s") +
                hint +
                " · clue in " +
                Math.ceil(v.next / 1000) +
                "s";
    if (message.textContent !== detail) message.textContent = detail;
  }
  return {
    map: picker.set,
    close,
    render,
    get view() {
      return view;
    },
    controls(held: (a: string, b: string) => number) {
      input = [
        "drive",
        0,
        held("ArrowUp", "KeyW"),
        held("ArrowDown", "KeyS"),
        held("ArrowLeft", "KeyA") - held("ArrowRight", "KeyD"),
      ];
      last = performance.now();
      transmit(input);
    },
    pulse() {
      if (!view || hud.hidden) return;
      const m: Command =
        performance.now() - last < 300 &&
        document.body.dataset.mode === "riding"
          ? input
          : ["drive", 0, 0, 1, 0];
      transmit(m, true);
    },
    draw(c: CanvasRenderingContext2D, x: number, z: number) {
      if (!view) return;
      c.save();
      c.beginPath();
      c.arc(180, 180, 178, 0, 7);
      c.clip();
      c.strokeStyle = "#ff7251";
      c.lineWidth = 8;
      const r = rules.half;
      c.strokeRect(180 - x - r, 180 - z - r, 2 * r, 2 * r);
      const race = view.race;
      if (race) {
        const pos = race.gate % race.gates.length;
        const [a, b] = race.gates[pos],
          dx = a - x,
          dz = b - z,
          k = Math.min(1, 145 / (Math.hypot(dx, dz) || 1));
        if (view.mode !== "open") {
          c.beginPath();
          c.moveTo(180, 180);
          for (const [u, v] of race.gates.slice(pos))
            c.lineTo(180 + u - x, 180 + v - z);
          c.strokeStyle = "#bdfa72";
          c.lineWidth = 6;
          c.stroke();
        }
        c.beginPath();
        c.arc(180 + dx * k, 180 + dz * k, 11, 0, 7);
        c.fillStyle = "#c4fa69";
        c.fill();
      }
      if (view.clue) {
        const [a, b, s] = view.clue,
          dx = a - x,
          dz = b - z,
          d = Math.hypot(dx, dz);
        c.beginPath();
        c.arc(180 + dx, 180 + dz, s, 0, 7);
        c.fillStyle = "#ffcc474a";
        c.fill();
        c.strokeStyle = "#ffc547";
        c.stroke();
        if (d > 140) {
          c.beginPath();
          c.arc(180 + (dx * 142) / d, 180 + (dz * 142) / d, 12, 0, 7);
          c.fillStyle = "#ffc547";
          c.fill();
        }
      }
      c.restore();
    },
  };
}
