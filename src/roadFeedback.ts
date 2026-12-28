type Pose = [number, number, number];
export function roadFeedback(
  safe: (...p: Pose) => boolean,
  restore: (...p: Pose) => void,
) {
  const panel = document.createElement("div"),
    label = document.createElement("span"),
    back = document.createElement("button");
  panel.id = "road-alert";
  panel.style.cssText =
    "position:fixed;top:28%;left:50%;transform:translateX(-50%);background:#102b30ed;color:white;padding:8px 12px;border-radius:12px;z-index:8;width:max-content;max-width:85vw;font:600 14px system-ui";
  label.role = "status";
  back.textContent = "Back up";
  back.style.cssText = "margin-left:10px;min-height:44px;padding:6px 14px";
  panel.append(label, back);
  document.body.append(panel);
  const history: Pose[] = [];
  function clear() {
    history.length = 0;
    panel.hidden = true;
  }
  clear();
  let until = 0;
  back.onclick = () => {
    if (panel.hidden || back.hidden) return;
    const pose = history.find((p) => safe(...p));
    if (!pose) {
      label.textContent = "No clear position - use Reset";
      back.hidden = true;
      history.length = 0;
      return;
    }
    clear();
    restore(...pose);
  };
  return {
    clear,
    hide() {
      panel.hidden = true;
    },
    update(
      x: number,
      z: number,
      yaw: number,
      speed: number,
      solo: boolean,
      reason?: string,
    ) {
      const now = performance.now();
      if (solo && !reason && speed > 0) {
        const last = history[0];
        if (
          (!last || Math.hypot(last[0] - x, last[1] - z) > 1) &&
          safe(x, z, yaw)
        ) {
          history.unshift([x, z, yaw]);
          history.length = Math.min(history.length, 12);
        }
      }
      if (reason) {
        if (label.textContent !== reason) label.textContent = reason;
        panel.hidden = false;
        until = now + 4500;
      } else if (now > until || speed > 1) panel.hidden = true;
      if (panel.hidden) return;
      while (
        history.length &&
        Math.hypot(history[0][0] - x, history[0][1] - z) < 2
      )
        history.shift();
      back.hidden = !solo || speed > 0 || !history.length;
    },
  };
}
