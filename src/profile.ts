type Profile = {
  id?: number;
  name?: string;
  xp: number;
  level: number;
  coins: number;
  recovery?: string;
  error?: string;
  tickets: { id: number; category: string; state: string }[];
  runs: { mode: string; ms: number; vehicle: string; points: number }[];
  badges: string[];
  friends: { name: string; status: string }[];
  leaders: { name: string; ms: number; vehicle: string }[];
};
export function profilePanel(links: HTMLElement) {
  if (
    !["127.0.0.1", "localhost"].includes(location.hostname) ||
    !["4182", "4183"].includes(location.port)
  )
    return;
  const panel = document.createElement("dialog");
  panel.className = "social";
  panel.id = "profile";
  const launch = document.createElement("button");
  launch.textContent = "My profile";
  launch.onclick = () => {
    panel.showModal();
    void request("profile");
  };
  links.append(launch);
  panel.innerHTML =
    '<button id="closeProfile">Close</button><small>LOCAL PLAYER</small><p role="status"></p><article></article>';
  document.body.append(panel);
  const article = panel.querySelector("article")!,
    status = panel.querySelector("p")!;
  panel.querySelector("button")!.onclick = () => panel.close();
  function line(value: string, tag = "p") {
    const el = document.createElement(tag);
    el.textContent = value;
    article.append(el);
    return el;
  }
  function button(label: string, action: () => void) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = action;
    article.append(b);
  }
  function input(label: string, type = "text") {
    const field = document.createElement("input");
    field.placeholder = label;
    field.setAttribute("aria-label", label);
    field.type = type;
    field.autocomplete = "off";
    article.append(field);
    return field;
  }
  let busy = false;
  async function request(
    action: string,
    name?: string,
    password?: string,
    recovery?: string,
    details?: string,
    category?: string,
  ) {
    if (busy) return;
    busy = true;
    status.textContent = "Saving…";
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          name,
          password,
          recovery,
          details,
          category,
        }),
      });
      const p: Profile = await res.json();
      if (p.error) {
        status.textContent = p.error;
        return;
      }
      status.textContent = "";
      launch.textContent = p.id
        ? "Level " + p.level + " / " + (p.name || "Guest")
        : "My profile";
      article.replaceChildren();
      document.body.classList.toggle(
        "goldTrim",
        !!p.badges?.includes("Gold trim"),
      );
      if (p.recovery) {
        line(
          "Save this one-use recovery key privately before leaving. It cannot be shown again.",
          "strong",
        );
        line(p.recovery, "code").style.overflowWrap = "anywhere";
      }
      if (!p.id) {
        line("Keep your rides", "h2");
        line(
          "Start a local guest profile before competing. Register later to keep your results. Only use a new test password here.",
        );
        button("Start guest profile", () => request("guest"));
      } else {
        line(p.name || "Guest " + p.id, "h2");
        const support = document.createElement("details");
        const title = document.createElement("summary");
        title.textContent = "Help and reports";
        support.append(title);
        const guide = document.createElement("p");
        guide.textContent =
          "Stuck? Use Reset or reverse. Room offline? Check /health. Reports stay on this host. Omit passwords, room codes and personal details.";
        const kind = document.createElement("select");
        kind.setAttribute("aria-label", "Report type");
        for (const option of ["Feedback", "Bug", "Player", "Support"])
          kind.add(new Option(option));
        const text = document.createElement("textarea");
        text.maxLength = 600;
        text.placeholder = "Describe the issue and steps to reproduce";
        text.setAttribute("aria-label", "Report details");
        const send = document.createElement("button");
        send.textContent = "Submit report";
        send.onclick = () =>
          request(
            "report",
            undefined,
            undefined,
            undefined,
            text.value,
            kind.value,
          );
        support.append(guide, kind, text, send);
        support.open = action === "report";
        for (const ticket of p.tickets) {
          const row = document.createElement("p");
          row.textContent =
            "#" + ticket.id + " / " + ticket.category + " / " + ticket.state;
          support.append(row);
        }
        article.append(support);
        line(
          "Level " + p.level + " · " + p.xp + " XP · " + p.coins + " coins",
          "strong",
        );
        line(
          "Earn 50 coins for the first eligible finish each UTC day and 250 for five in a week. At most one reward per minute.",
        );
        line(p.badges.join(" · ") || "Finish a race to earn your first badge.");
        if (!p.badges.includes("Gold trim"))
          button("Gold HUD trim · 150 coins", () => request("trim"));
        line("Recent finishes", "h3");
        for (const r of p.runs)
          line(
            r.mode +
              " · " +
              r.vehicle +
              " · " +
              (r.ms / 1000).toFixed(2) +
              " s · " +
              r.points +
              " pts",
          );
        if (!p.runs.length)
          line(
            "No saved finishes yet. Choose Time trial in Create Private Room.",
          );
        line("KG 2 trial · local best times", "h3");
        for (const l of p.leaders)
          line(
            l.name +
              " · " +
              l.vehicle +
              " · " +
              (l.ms / 1000).toFixed(2) +
              " s",
          );
        if (!p.leaders.length) line("No registered finishers yet.");
        if (p.name) {
          line("Friends", "h3");
          const peer = input("Exact username");
          button("Send request", () => request("request", peer.value));
          button("Block", () => request("block", peer.value));
          for (const f of p.friends) {
            line(f.name + " · " + f.status);
            if (f.status === "received")
              button("Accept", () => request("accept", f.name));
            button(f.status === "blocked" ? "Unblock" : "Remove", () =>
              request("remove", f.name),
            );
          }
          line("Share private invitations using Invite inside the room.");
          button("Log out", () => request("logout"));
          const confirmPassword = input(
            "Password to delete profile",
            "password",
          );
          button("Delete profile", () => {
            if (confirm("Permanently delete your local profile and progress?"))
              void request("delete", p.name, confirmPassword.value);
          });
          return;
        }
      }
      line(p.id ? "Keep this guest profile" : "Sign in", "h3");
      const username = input("Username"),
        pass = input("Password · at least 12 characters", "password");
      if (p.id)
        button("Register guest", () =>
          request("register", username.value, pass.value),
        );
      else {
        button("Sign in", () => request("login", username.value, pass.value));
        const code = input("One-use recovery key");
        button("Reset using password above", () =>
          request("recover", username.value, pass.value, code.value),
        );
      }
    } catch {
      status.textContent =
        "Could not reach local profiles. Close and reopen to retry.";
    } finally {
      busy = false;
    }
  }
  panel.addEventListener("close", () => {
    article.replaceChildren();
    status.textContent = "";
  });
  void fetch("/api/profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: '{"action":"profile"}',
  })
    .then((r) => r.json())
    .then((p) => {
      if (p.id)
        launch.textContent = "Level " + p.level + " · " + (p.name || "Guest");
      if (p.badges?.includes("Gold trim"))
        document.body.classList.add("goldTrim");
    })
    .catch(() => {});
}
