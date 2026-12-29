import {
  meetingPoint,
  modes,
  roomPort as defaultPort,
  roomPath,
  protocolVersion,
} from "./protocol";
import { matchUI } from "./matchUI";
import * as T from "three";
import { exterior } from "./exterior";
import { vehicles } from "./vehicles";
const roomPort = location.port === "4183" ? 4183 : defaultPort;
type Id = keyof typeof vehicles;
import { joinRequest, validView, type Snapshot } from "./protocol";
export function meet(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  height: (x: number, z: number) => number,
  join: (pose: [number, number, number], id: Id) => void,
) {
  const query = new URLSearchParams(location.search);
  const panel = document.createElement("dialog");
  panel.id = "meet";
  const kind = location.hash ? "join" : query.get("meet") || "private";
  const joining = kind === "join",
    online = kind === "online";
  panel.innerHTML = `<form><small>KGRIDE / KIGALI</small><h2>${joining ? "Join Room" : online ? "Play Online" : "Create Private Room"}</h2>
 <label>Nickname<input id="alias" required maxlength="14" value="Rider"></label>
 <label>Ride<select id="rideChoice"><option value="cycle">Bicycle</option><option value="moto">Motorcycle</option><option value="car">Hatchback</option></select></label>
 ${
   joining
     ? '<label>Room code or invitation<input id="code" required autocomplete="off"></label>'
     : online
       ? "<p>Join the local public session. Traffic is off.</p>"
       : `<label>Mode<select id="modeChoice"><option value="free">Free Roam</option>${Object.entries(
           modes,
         )
           .map(
             ([key, label]) =>
               '<option value="' + key + '">' + label + "</option>",
           )
           .join(
             "",
           )}</select></label><label><input type="checkbox" id="traffic"> Enable AI traffic for everyone</label>`
 }
 <p role="alert" id="notice"></p><button id="connect">${joining ? "Join Room" : online ? "Play Online" : "Create room"}</button><a href="/">Back to game</a></form>`;
  const bar = document.createElement("div");
  bar.id = "online";
  bar.hidden = true;
  bar.innerHTML =
    '<b role="status"></b><button id="peopleBtn">Players</button><button id="inviteBtn">Invite</button><div id="guide" hidden><span></span><button aria-label="Cancel tracking">×</button></div>';
  const list = document.createElement("dialog");
  list.id = "roster";
  list.innerHTML =
    '<button id="closeRoster">Close</button><h2>Players</h2><section id="rows"></section><button id="returnPoint">Return to Meeting Point</button><a href="/">Leave room</a>';
  const share = document.createElement("dialog");
  share.id = "shareRoom";
  share.innerHTML =
    '<h2>Invite a friend</h2><p id="network"></p><input readonly aria-label="Invitation link"><p>Room code <strong></strong></p><button id="copyRoom">Copy invitation</button><button id="closeShare">Done</button>';
  document.body.append(panel, bar, list, share);
  const el = (id: string) => document.getElementById(id)!;
  const field = share.querySelector("input")!,
    code = panel.querySelector<HTMLInputElement>("#code"),
    notice = el("notice"),
    guide = el("guide");
  if (code) code.value = location.hash.slice(1);
  const form = panel.querySelector("form")!,
    button = form.querySelector("button")!,
    state = bar.querySelector("b")!;
  const choice = panel.querySelector("select")!;
  let target = -1,
    returning = false,
    connected = false,
    lastUI = 0;
  const clear = () => {
    target = -1;
    guide.hidden = true;
  };
  guide.querySelector("button")!.onclick = clear;
  el("peopleBtn").onclick = () => list.showModal();
  el("closeRoster").onclick = () => list.close();
  el("inviteBtn").onclick = () => share.showModal();
  el("closeShare").onclick = () => share.close();
  el("copyRoom").onclick = async () => {
    field.select();
    try {
      await navigator.clipboard.writeText(field.value);
      el("copyRoom").textContent = "Copied";
    } catch {
      el("copyRoom").textContent = "Select and copy above";
    }
  };
  for (const dialog of [panel, list, share]) dialog.className = "social";
  panel.oncancel = (e) => e.preventDefault();
  panel.showModal();
  const peers = new Map<number, ReturnType<typeof create>>();
  function create(s: Snapshot) {
    const model = exterior(vehicles[s[2]], true),
      label = document.createElement("div");
    label.className = "guest";
    label.textContent =
      (game.view
        ? game.view.race
          ? "Racer / "
          : game.view.mode === "chase"
            ? s[0] === game.view.hider
              ? "Runner / "
              : "Pursuer / "
            : s[0] === game.view.hider
              ? "Hider / "
              : "Seeker / "
        : "") +
      s[1] +
      " #" +
      s[0];
    label.dataset.vehicle = s[2];
    document.body.append(label);
    scene.add(model.root);
    return { model, label, s, x: s[3], z: s[4], yaw: s[5], distance: 0 };
  }
  function remove(id: number) {
    const p = peers.get(id)!;
    p.label.remove();
    scene.remove(p.model.root);
    p.model.root.traverse((m) => {
      if (m instanceof T.Mesh) m.geometry.dispose();
    });
    peers.delete(id);
  }
  let socket: WebSocket | undefined,
    self = -1,
    last = 0;
  const rows = el("rows");
  const user = panel.querySelector<HTMLInputElement>("#alias")!;
  let activeKey = "",
    kindLabel = "",
    ownVehicle: Id = "cycle";
  let resume = "";
  const mode = panel.querySelector<HTMLSelectElement>("#modeChoice");
  if (mode)
    mode.onchange = () => {
      el("traffic").parentElement!.hidden = mode.value !== "free";
    };
  if (mode && query.get("event") === "trial") {
    mode.value = "trial";
    mode.dispatchEvent(new Event("change"));
  }
  if (mode) {
    const help = document.createElement("p");
    help.className = "modeHelp";
    mode.parentElement!.after(help);
    const descriptions: Record<string, string> = {
      free: "Start at BK Arena and explore Kigali together.",
      trial: "Solo. Choose a route on the map and beat your best time.",
      chase: "Two or more. Catch the runner after an eight-second head start.",
      fixed: "Two or more. Follow the green checkpoints in order.",
      open: "Two or more. Pick your own path to the finish.",
      circuit: "Two or more. Complete two laps of a connected loop.",
      find: "Two or more. Hide, follow clues or catch the hider.",
    };
    const refresh = () => {
      help.textContent = descriptions[mode.value];
    };
    mode.addEventListener("change", refresh);
    refresh();
  }
  const game = matchUI(
    (s) => {
      if (socket?.readyState === 1 && socket.bufferedAmount < 2048)
        socket.send(s);
    },
    () => share.showModal(),
  );
  setInterval(() => game.pulse(), 100);
  function home() {
    if (resume) return;
    if (!connected || returning) return;
    returning = true;
    window.setTimeout(() => (returning = false), 1500);
    socket!.send('["return"]');
    list.close();
  }
  el("returnPoint").onclick = home;
  function updateRows(snapshot: Snapshot[]) {
    for (const node of Array.from(rows.children))
      if (
        !snapshot.some((s) => String(s[0]) === (node as HTMLElement).dataset.id)
      )
        node.remove();
    for (const [id, name, v] of snapshot) {
      let row = rows.querySelector<HTMLElement>('[data-id="' + id + '"]');
      if (!row) {
        row = document.createElement("div");
        row.dataset.id = String(id);
        row.innerHTML = "<b></b><small></small>";
        if (id !== self) {
          const locate = document.createElement("button");
          locate.textContent = "Locate";
          locate.setAttribute("aria-label", "Locate " + name + " #" + id);
          locate.onclick = () => {
            target = id;
            list.close();
            lastUI = 0;
          };
          row.append(locate);
        }
        rows.append(row);
      }
      row.querySelector("b")!.textContent =
        name +
        " #" +
        id +
        (id === self ? " (you)" : "") +
        " / " +
        vehicles[v].name;
      if (id === self) row.querySelector("small")!.textContent = "Online · 0 m";
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    if (button.disabled) return;
    let invite = code?.value.trim() || "";
    if (!/^[A-Za-z0-9][A-Za-z0-9 _-]{0,13}$/.test(user.value.trim())) {
      notice.textContent =
        "Use 1–14 letters, digits, spaces, hyphens or underscores. Start with a letter or digit.";
      return;
    }
    if (joining) {
      if (invite.includes("://")) {
        try {
          const url = new URL(invite);
          invite = url.hash.slice(1);
          if (
            url.port !== String(roomPort) ||
            url.protocol !== "http:" ||
            !url.searchParams.has("meet")
          )
            invite = "";
        } catch {
          invite = "";
        }
      }
      invite = invite.toUpperCase();
      if (!/^[A-F0-9]{18}$/.test(invite)) {
        notice.textContent =
          "Invalid invitation. Paste the full link or 18-character code.";
        return;
      }
    }
    const request = activeKey || (online ? "online" : invite);
    notice.textContent = activeKey ? "Reconnecting…" : "Connecting…";
    button.disabled = true;
    const ws = (socket = new WebSocket(
      "ws://" + location.hostname + ":" + roomPort + roomPath,
    ));
    let failure = "",
      welcomed = false;
    const fail = (message: string) => {
      failure = message;
      ws.close();
    };
    const timer = setTimeout(
      () => fail("Server unreachable. Check Wi-Fi and the room server."),
      10000,
    );
    ws.onopen = () =>
      ws.send(
        joinRequest(
          request,
          user.value.trim(),
          choice.value,
          !!panel.querySelector<HTMLInputElement>("#traffic")?.checked,
          resume ||
            (!activeKey && mode && mode.value !== "free"
              ? mode.value
              : undefined),
        ),
      );
    ws.onmessage = (e) => {
      let data;
      try {
        data = JSON.parse(e.data);
      } catch {
        return fail(
          "Protocol incompatibility. Refresh and restart the game host.",
        );
      }
      if (!data || typeof data !== "object" || (!welcomed && !data.key))
        return fail("Protocol incompatibility. Refresh the game.");

      if (data.free) {
        game.close();
        resume = "";
        ownVehicle = data.bike;
        join(data.free, ownVehicle);
        return;
      }
      if (data.match) {
        if (!resume || !welcomed || !validView(data.match, self))
          return fail("Invalid match state");
        game.render(data.match, self, activeKey);
        data = data.match.visible;
      }
      if (!Array.isArray(data)) {
        if (data.busy) {
          returning = false;
          state.textContent = "Meeting lanes busy · try again";
          return;
        }
        if (data.returned) {
          join(data.returned, ownVehicle);
          returning = false;
          return;
        }
        if (
          (request && request !== "online" && request !== data.key) ||
          (online && !data.online)
        ) {
          fail("Different session. Check the room code.");
          return;
        }
        clearTimeout(timer);
        if (
          data.protocol !== protocolVersion ||
          !Number.isSafeInteger(data.id) ||
          !Array.isArray(data.spawn) ||
          data.spawn.length !== 3 ||
          !data.spawn.every(Number.isFinite)
        )
          return fail(
            "Protocol incompatibility. Refresh both devices and restart the game host.",
          );
        if (data.courseMap) game.map(data.courseMap);
        self = data.id;
        resume = data.resume || "";
        activeKey = data.key;
        kindLabel = data.online ? "Public" : "Private";
        const host = data.lan;
        field.value = host
          ? "http://" + host + ":" + roomPort + "/?meet=join#" + activeKey
          : "";
        field.hidden = !host;
        el("copyRoom").hidden = !host;
        el("network").textContent = host
          ? "Same Wi-Fi only. Compare the first six code characters."
          : "Same computer only. Join with this code. Restart with --lan for phones.";
        share.querySelector("strong")!.textContent = activeKey;
        const ai = el("activity") as HTMLSelectElement;
        ai.value = data.ai ? "Normal" : "Off";
        ai.disabled = true;
        ai.dispatchEvent(new Event("change"));
        ownVehicle = choice.value as Id;
        join(data.spawn, ownVehicle);
        welcomed = true;
        connected = true;
        notice.textContent = "Connected";
        panel.close();
        bar.hidden = false;
        state.textContent = "Connected · waiting for roster";
        return;
      }
      const snapshot = data as Snapshot[];
      const me = snapshot.find((row) => row[0] === self);
      if (!me || !welcomed) {
        fail("Different session. Rejoin from the invitation.");
        return;
      }
      const text =
        kindLabel +
        " " +
        activeKey.slice(0, 6) +
        " · " +
        me[1] +
        " · " +
        snapshot.length +
        " online";
      const message =
        text + (snapshot.length === 1 ? " / Alone? Compare codes" : "");
      if (!resume && state.textContent !== message) state.textContent = message;
      for (const id of peers.keys())
        if (!snapshot.some((row) => row[0] === id)) {
          remove(id);
          if (target === id) clear();
        }
      for (const row of snapshot) {
        const id = row[0];
        if (id === self) continue;
        if (peers.has(id) && peers.get(id)!.s[2] !== row[2]) remove(id);
        if (!peers.has(id)) peers.set(id, create(row));
        peers.get(id)!.s = row;
      }
      if (
        !resume &&
        (list.open ||
          rows.children.length !== snapshot.length ||
          snapshot.some(
            (row) => !rows.querySelector('[data-id="' + row[0] + '"]'),
          ))
      )
        updateRows(snapshot);
    };
    ws.onclose = (e) => {
      clearTimeout(timer);
      game.close();
      connected = returning = false;
      button.disabled = false;
      clear();
      for (const id of peers.keys()) remove(id);
      rows.replaceChildren();
      bar.hidden = true;
      list.close();
      share.close();
      const expired = /expired|not found|match locked/i.test(e.reason);
      if (expired) {
        activeKey = "";
        resume = "";
      }
      notice.textContent =
        (welcomed ? "Disconnected · " : "Connection failed · ") +
        (failure ||
          (expired
            ? "Room unavailable. " +
              e.reason +
              (joining
                ? " Ask for a new invitation."
                : online
                  ? " Retry to join a public room."
                  : " Retry to create a new room.")
            : e.reason) ||
          (welcomed
            ? "Connection interrupted."
            : "Room server unreachable. On the host run npm.cmd start, check the printed Wi-Fi address and retry."));
      button.textContent = activeKey ? "Reconnect" : "Retry Connection";
      if (!panel.open) panel.showModal();
    };
  };
  addEventListener("hashchange", () => {
    if (location.hash.slice(1) !== activeKey) location.reload();
  });
  addEventListener("pagehide", () => socket?.close());
  return {
    home,
    competitive(
      dt: number,
      ride: { x: number; z: number; yaw: number; distance: number },
      held: (a: string, b: string) => number,
    ) {
      const v = game.view;
      if (!v) return;
      game.controls(held);
      const [, , bike, x, z, yaw, steering, lean] = v.visible.find(
        (a) => a[0] === self,
      )!;
      if (ownVehicle !== bike) {
        ownVehicle = bike;
        join([x, z, yaw], bike);
      }
      const d = Math.hypot(x - ride.x, z - ride.z),
        k = d > 3 || v.phase === "Countdown" ? 1 : 1 - Math.exp(-dt * 24);
      return {
        x: ride.x + (x - ride.x) * k,
        z: ride.z + (z - ride.z) * k,
        yaw: ride.yaw + (yaw - ride.yaw) * k,
        steering,
        lean,
        speed: v.speed,
        grade: v.grade,
        distance: ride.distance + d * k,
      };
    },
    get obstacle() {
      return game.view?.obstacle;
    },
    get active() {
      return connected && !returning;
    },
    draw(c: CanvasRenderingContext2D, X: number, Z: number) {
      if (resume) game.draw(c, X, Z);
      else {
        const [homeX, homeZ] = meetingPoint();
        const hx = homeX - X,
          hz = homeZ - Z,
          k = Math.min(1, 142 / Math.hypot(hx, hz));
        c.fillStyle = "#57dfdc";
        c.fillRect(171 + hx * k, 171 + hz * k, 18, 18);
        c.strokeStyle = "#092224";
        c.lineWidth = 3;
        c.strokeRect(171 + hx * k, 171 + hz * k, 18, 18);
      }
      for (const [uid, { x, z }] of peers) {
        c.beginPath();
        const radius = Math.hypot(x - X, z - Z);
        const scale = Math.min(144, Math.max(radius, 34)) / (radius || 1);
        c.arc(180 + (x - X) * scale, 180 + (z - Z) * scale, 9, 0, Math.PI * 2);
        c.fillStyle =
          uid === game.view?.hider
            ? "#ffc547"
            : uid === target
              ? "#ffe572"
              : "#fa46da";
        c.fill();
        c.strokeStyle = "white";
        c.lineWidth = 2;
        c.stroke();
      }
    },
    frame(
      dt: number,
      x: number,
      z: number,
      yaw: number,
      id: Id,
      steering: number,
      lean: number,
    ) {
      if (!connected || returning) return;
      ownVehicle = id;
      const now = performance.now();
      if (!resume && now - lastUI > 110) {
        lastUI = now;
        for (const [uid, p] of peers) {
          const dx = p.x - x,
            dz = p.z - z,
            meters = Math.round(Math.hypot(dx, dz));
          const detail = rows.querySelector('[data-id="' + uid + '"] small');
          if (detail) detail.textContent = "Online · " + meters + " m";
          p.label.classList.toggle("selected", uid === target);
          if (uid === target) {
            guide.hidden = false;
            const angle = Math.atan2(dx, -dz) + yaw;
            const sector = Math.round((angle * 4) / Math.PI);
            const dir = [
              "↑ Ahead",
              "↗ Ahead right",
              "→ Right",
              "↘ Back right",
              "↓ Behind",
              "↙ Back left",
              "← Left",
              "↖ Ahead left",
            ][((sector % 8) + 8) % 8];
            guide.querySelector("span")!.textContent =
              p.s[1] +
              " · " +
              meters +
              " m · " +
              (meters < 4 ? "Together" : dir);
          }
        }
      }
      if (
        !resume &&
        socket?.readyState === 1 &&
        self >= 0 &&
        now - last >= 96 &&
        socket.bufferedAmount < 2048
      ) {
        last = now;
        socket.send(
          JSON.stringify([
            id,
            ...[x, z, yaw, steering, lean].map((n) => +n.toFixed(3)),
          ]),
        );
      }
      camera.updateMatrixWorld();
      const placed: number[][] = [];
      for (const p of [...peers.values()].sort(
        (a, b) => Number(b.s[0] === target) - Number(a.s[0] === target),
      )) {
        const [, , , u, v, a, turn, roll] = p.s;
        const t =
          Math.hypot(u - p.x, v - p.z) > 10 ? 1 : 1 - Math.exp(-dt * 15);
        p.distance += Math.hypot(u - p.x, v - p.z) * t;
        p.x += (u - p.x) * t;
        p.z += (v - p.z) * t;
        p.yaw += Math.atan2(Math.sin(a - p.yaw), Math.cos(a - p.yaw)) * t;
        const y = height(p.x, p.z),
          dx = Math.sin(p.yaw) * 0.6,
          dz = Math.cos(p.yaw) * 0.6;
        const pitch = Math.atan2(
          height(p.x - dx, p.z - dz) - height(p.x + dx, p.z + dz),
          1.2,
        );
        p.model.pose({
          x: p.x,
          z: p.z,
          y,
          yaw: p.yaw,
          steering: turn,
          lean: roll,
          distance: p.distance,
          pitch,
        });
        const point = new T.Vector3(p.x, y + 2.12, p.z).project(camera);
        p.model.root.visible =
          !game.view?.race || Math.hypot(x - p.x, z - p.z) > 3.6;
        p.label.hidden =
          !p.model.root.visible ||
          Math.abs(point.x) > 1 ||
          Math.abs(point.y) > 1 ||
          Math.abs(point.z) > 1;
        if (!p.label.hidden) {
          if (
            placed.some(
              ([x, y]) =>
                Math.abs(x - point.x) * innerWidth < 220 &&
                Math.abs(y - point.y) * innerHeight < 50,
            )
          )
            p.label.hidden = true;
          else placed.push([point.x, point.y]);
        }
        p.label.style.left = (1 + point.x) * 50 + "%";
        p.label.style.top = (1 - point.y) * 50 + "%";
        p.label.dataset.x = p.x.toFixed(2);
        p.label.dataset.z = p.z.toFixed(2);
      }
    },
  };
}
