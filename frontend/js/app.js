import { ping } from "../api/http.js";

const btn = document.getElementById("pingBtn");
const out = document.getElementById("pingOut");

btn?.addEventListener("click", async () => {
  out.textContent = "Pinging...";
  try {
    const res = await ping();
    out.textContent = JSON.stringify(res, null, 2);
  } catch (e) {
    out.textContent = String(e?.message || e);
  }
});

