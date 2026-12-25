self.onmessage = async ({ data: key }) => {
  try {
    const r = await fetch("/world/" + key + ".json");
    if (!r.ok) throw Error(String(r.status));
    self.postMessage({ key, buildings: await r.json() });
  } catch {
    self.postMessage({ key, error: true });
  }
};
