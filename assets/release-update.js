// Each published release must change this value and version.json together.
export const BUILD_VERSION = "2026-12-31-2";
const MARKER_URL = new URL("../version.json", import.meta.url);
export function newerRelease(candidate, current = BUILD_VERSION) {
  const parts = value => /^\d{4}-\d{2}-\d{2}-\d+$/.test(value) ? value.split("-").map(Number) : null;
  const next = parts(candidate), now = parts(current);
  if (!next || !now) return false;
  for (let i = 0; i < next.length; i++) {
    if (next[i] !== now[i]) return next[i] > now[i];
  }
  return false;
}

export function startReleaseMonitor({ beforeUpdate = () => true, intervalMs = 300000, fetchImpl = fetch, navigate = url => location.replace(url) } = {}) {
  let latest = "", dismissed = false, checking = false;
  const banner = document.createElement("aside");
  banner.className = "release-banner";
  banner.setAttribute("role", "status");
  banner.setAttribute("aria-live", "polite");
  banner.hidden = true;
  banner.innerHTML = '<div class="release-banner-copy"><strong>Versi baru tersedia</strong><span>Perbarui saat sudah siap.</span></div><div class="release-banner-actions"><button type="button" data-release-later>Nanti</button><button type="button" data-release-update>Perbarui</button></div>';
  document.body.append(banner);

  function show(version) {
    latest = version;
    if (dismissed) return;
    banner.hidden = false;
    document.body.classList.add("release-pending");
  }
  function hide() {
    banner.hidden = true;
    document.body.classList.remove("release-pending");
  }
  async function check() {
    if (checking || document.hidden) return;
    checking = true;
    try {
      const url = new URL(MARKER_URL);
      url.searchParams.set("t", String(Date.now()));
      const response = await fetchImpl(url.href, { cache: "no-store" });
      if (!response.ok) return;
      const marker = await response.json();
      if (typeof marker.version !== "string" || !/^[a-zA-Z0-9.-]{1,40}$/.test(marker.version)) return;
      if (newerRelease(marker.version)) show(marker.version);
      else { latest = ""; hide(); }
    } catch { /* Offline: retain the existing banner, and retry when online. */ }
    finally { checking = false; }
  }
  banner.querySelector("[data-release-later]").addEventListener("click", () => { dismissed = true; hide(); });
  banner.querySelector("[data-release-update]").addEventListener("click", () => {
    if (!latest || !beforeUpdate()) return;
    const url = new URL(location.href);
    url.searchParams.set("odot-release", latest);
    navigate(url.href);
  });
  const whenVisible = () => { if (!document.hidden) check(); };
  document.addEventListener("visibilitychange", whenVisible);
  window.addEventListener("online", check);
  const timer = setInterval(whenVisible, intervalMs);
  check();
  return { check, stop() { clearInterval(timer); document.removeEventListener("visibilitychange", whenVisible); window.removeEventListener("online", check); banner.remove(); document.body.classList.remove("release-pending"); } };
}
