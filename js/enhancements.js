/* 1) "Old portfolio" notice: shows 10s after load and blocks the page
   2) Skills: chips animate in when the section scrolls into view */

// ⚠️ حط هنا لينك البورتفوليو الجديد بعد ما تنشره
const NEW_PORTFOLIO_URL = "https://REPLACE-WITH-NEW-PORTFOLIO-URL";
const NOTICE_DELAY_MS = 10000;

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Old portfolio notice ---------- */
function initLegacyNotice() {
  try { if (sessionStorage.getItem("legacyNoticeSeen")) return; } catch (e) {}

  const overlay = document.createElement("div");
  overlay.className = "legacy-notice";
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="legacy-card" role="dialog" aria-modal="true" aria-labelledby="legacy-title" aria-describedby="legacy-text">
      <span class="legacy-badge">Archived version</span>
      <h2 id="legacy-title">You&rsquo;re viewing my old portfolio</h2>
      <p id="legacy-text">I&rsquo;ve built a newer one with Next.js, TypeScript and scroll-driven animations. This version stays online as an archive.</p>
      <div class="legacy-actions">
        <a class="legacy-primary" href="${NEW_PORTFOLIO_URL}">Visit the new portfolio &rarr;</a>
        <button type="button" class="legacy-secondary">Stay on this version</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  const card = overlay.querySelector(".legacy-card");
  const primary = overlay.querySelector(".legacy-primary");
  const stay = overlay.querySelector(".legacy-secondary");
  const previousFocus = document.activeElement;

  function close() {
    try { sessionStorage.setItem("legacyNoticeSeen", "1"); } catch (e) {}
    document.body.style.overflow = "";
    document.removeEventListener("keydown", onKey);
    overlay.remove();
    if (previousFocus && previousFocus.focus) previousFocus.focus();
  }
  function onKey(e) {
    if (e.key === "Escape") return close();
    if (e.key !== "Tab") return;
    // احبس الـ focus جوه النافذة
    const first = primary, last = stay;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  stay.addEventListener("click", close);
  document.addEventListener("keydown", onKey);

  overlay.hidden = false;
  document.body.style.overflow = "hidden";
  primary.focus();

  if (window.anime && !reduceMotion) {
    anime({ targets: overlay, opacity: [0, 1], duration: 400, easing: "linear" });
    anime({ targets: card, translateY: [40, 0], scale: [0.96, 1], opacity: [0, 1], duration: 700, easing: "easeOutExpo" });
  }
}

window.addEventListener("load", () => setTimeout(initLegacyNotice, NOTICE_DELAY_MS));

/* ---------- Skills chips ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll("#skills .skill-card");
  if (!cards.length || !window.anime || reduceMotion || !("IntersectionObserver" in window)) return;

  cards.forEach((c) => c.classList.add("is-pending"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      anime({
        targets: entry.target.querySelectorAll(".chip"),
        translateY: [16, 0],
        opacity: [0, 1],
        duration: 500,
        delay: (el, i) => i * 45,
        easing: "easeOutCubic",
      });
    });
  }, { threshold: 0.25 });
  cards.forEach((c) => io.observe(c));
});
