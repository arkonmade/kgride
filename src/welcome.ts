import "./welcome.css";

export function welcome() {
  const flight = document.querySelector<HTMLElement>("#flight")!;
  const reduced = document.querySelector<HTMLInputElement>("#reduce")!;
  const count = document.createElement("span");
  count.className = "placeCount";
  flight.querySelector("small")!.append(count);
  const total = document.querySelectorAll("#places option").length;
  const start = performance.now();
  function tick(now: number) {
    const fraction = reduced.checked
      ? 1
      : Math.min(1, Math.max(0, (now - start) / 850));
    count.textContent =
      Math.round(total * (1 - (1 - fraction) ** 3)).toLocaleString() +
      " places";
    if (fraction < 1) requestAnimationFrame(tick);
  }
  tick(start);
  for (const panel of Array.from(
    document.querySelectorAll<HTMLElement>("#flight, #meet, #garage, #profile"),
  )) {
    let magnet: HTMLElement | undefined;
    const reset = () => {
      magnet?.style.removeProperty("translate");
      magnet = undefined;
      for (const key of ["--sx", "--sy", "--dx", "--dy"])
        panel.style.removeProperty(key);
    };
    reduced.addEventListener("change", reset);
    panel.addEventListener("pointerleave", reset);
    panel.addEventListener("pointermove", (e) => {
      if (reduced.checked || e.pointerType !== "mouse") return;
      const rect = panel.getBoundingClientRect();
      const x = e.clientX - rect.left,
        y = e.clientY - rect.top;
      panel.style.setProperty("--sx", x + "px");
      panel.style.setProperty("--sy", y + "px");
      panel.style.setProperty("--dx", (x / rect.width - 0.5) * 9 + "px");
      panel.style.setProperty("--dy", (y / rect.height - 0.5) * 6 + "px");
      const button = (e.target as Element).closest<HTMLElement>(
        "button:enabled,a",
      );
      if (magnet !== button) magnet?.style.removeProperty("translate");
      if (!button) return;
      magnet = button;
      const b = button.getBoundingClientRect();
      button.style.translate =
        (e.clientX - b.left - b.width / 2) * 0.045 +
        "px " +
        (e.clientY - b.top - b.height / 2) * 0.09 +
        "px";
    });
  }
}
