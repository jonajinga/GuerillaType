/* The desk's Campaign control: By the dates, Open or Closed, kept by the
   account service (workers/api/src/support/routes.ts). The control stays
   hidden unless the service answers that this is the owner. */

const box = document.getElementById("desk-campaign");
const seg = document.getElementById("desk-campaign-state");
const line = document.getElementById("desk-campaign-line");
const root = document.querySelector("[data-messages-api]");
const base = root ? String(root.getAttribute("data-messages-api") || "").replace(/\/$/, "") : "";

async function call(method, body) {
  const res = await fetch(`${base}/desk/support`, {
    method,
    credentials: "include",
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

function show(state) {
  for (const b of seg.querySelectorAll("[data-state]")) b.setAttribute("aria-pressed", b.dataset.state === state ? "true" : "false");
}

if (box && seg && base) {
  call("GET").then((r) => {
    show(r.state);
    box.hidden = false;
  }).catch(() => {});
  seg.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-state]");
    if (!b) return;
    try {
      const r = await call("PUT", { state: b.dataset.state });
      show(r.state);
      line.textContent = "Saved.";
    } catch {
      line.textContent = "That did not save. Try again.";
    }
  });
}
