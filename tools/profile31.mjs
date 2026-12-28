// Playwright-only probes. Never shipped in game bundles.
export async function instrument(page) {
  await page.addInitScript(() => {
    window.meters = {};
    window.sampleCost = (label, value) => (meters[label] ??= []).push(value);
    window.timed = (label, f) => {
      const start = performance.now(),
        v = f();
      sampleCost(label, performance.now() - start);
      return v;
    };
    let ext, query;
    window.drawCost = (renderer, f) => {
      const gl = renderer.getContext();
      if (ext === undefined)
        ext = gl.getExtension("EXT_disjoint_timer_query_webgl2");
      if (query && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) {
        if (!gl.getParameter(ext.GPU_DISJOINT_EXT))
          sampleCost("gpu", gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6);
        gl.deleteQuery(query);
        query = null;
      }
      const start = ext && !query;
      if (start) {
        query = gl.createQuery();
        gl.beginQuery(ext.TIME_ELAPSED_EXT, query);
      }
      timed("render", f);
      if (start) gl.endQuery(ext.TIME_ELAPSED_EXT);
      sampleCost("calls", renderer.info.render.calls);
      sampleCost("triangles", renderer.info.render.triangles);
    };
    const send = WebSocket.prototype.send;
    WebSocket.prototype.send = function (m) {
      sampleCost("buffered", this.bufferedAmount);
      return send.call(this, m);
    };
  });
  await page.route(/\/src\/(main|meet)\.ts(\?|$)/, async (route) => {
    const response = await route.fetch();
    let body = await response.text();
    for (const [key, call] of Object.entries({
      map: "map(now, x, z, yaw)",
      stream: "stream(x, z, yaw, speed)",
      commit: "terrain.commit()",
      room: "room?.frame(dt, x, z, yaw, player.vehicle.id, steering, lean)",
      hud: "game.render(data.match, self, activeKey)",
      own: "room?.competitive(dt, { x, z, yaw, distance }, held)",
    }))
      body = body.replace(call, 'window.timed("' + key + '",()=>' + call + ")");
    body = body
      .replace(/JSON\.parse\(e\d*\.data\)/, 'window.timed("decode",()=>$&)')
      .replace(
        "renderer.render(scene, camera)",
        "window.drawCost(renderer,()=>renderer.render(scene,camera))",
      )
      .replace(
        "const d = Math.hypot(x - ride.x",
        'window.sampleCost("gapMetres",Math.hypot(x-ride.x,z-ride.z));const d = Math.hypot(x - ride.x',
      )
      .replace(/p\.model\.pose\(\{[^}]+\}\)/, 'window.timed("pose",()=>$&)');
    await route.fulfill({ response, body });
  });
}
export async function summary(p) {
  console.log(
    await p.evaluate(() =>
      Object.fromEntries(
        Object.entries(meters).map(([k, v]) => {
          v.sort((a, b) => a - b);
          return [k, [v.length, v[Math.floor(v.length * 0.95)], v.at(-1)]];
        }),
      ),
    ),
  );
}
