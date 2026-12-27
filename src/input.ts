export function input(reset: () => void) {
  const el = (id: string) => document.getElementById(id)!;
  const keys = new Set<string>();
  el("reset").onclick = reset;
  addEventListener("keydown", (e) => {
    if (
      document.querySelector("dialog[open]") ||
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLSelectElement ||
      document.body.dataset.mode !== "riding"
    )
      return;
    if (e.code === "KeyR" && !e.repeat) reset();
    if (e.code.startsWith("Arrow")) e.preventDefault();
    keys.add(e.code);
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => keys.clear());
  document.querySelectorAll<HTMLButtonElement>("[data-key]").forEach((b) => {
    const key = b.dataset.key!;
    let pointer: number | undefined;
    b.onpointerdown = (e) => {
      if (pointer !== undefined) return;
      pointer = e.pointerId;
      b.classList.add("held");
      b.setPointerCapture(e.pointerId);
      e.preventDefault();
      keys.add(key);
    };
    b.onpointerup =
      b.onpointercancel =
      b.onlostpointercapture =
        (event: PointerEvent) => {
          if (pointer !== event.pointerId) return;
          pointer = undefined;
          b.classList.remove("held");
          keys.delete(key);
        };
  });
  const held = (a: string, b: string) => Number(keys.has(a) || keys.has(b));
  return { keys, held };
}
