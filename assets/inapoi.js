/* Butonul „← Înapoi la portal” pentru orice material din portal.
   Se pune în lecție, înainte de </body>, cu calea potrivită până la folderul assets:
     lecție în disciplina/sectiunea/lectie.html  →  <script src="../../assets/inapoi.js"></script>
   Butonul duce la pagina disciplinei (ex. sah/). Nu apare la printare și în ecran complet.
   Implicit: dreapta jos, ridicat automat deasupra barei de navigare de jos (dacă există).
   Opțional: data-text="Portal" (alt text) · data-pos="sus" (dreapta sus) · data-pos="jos" (stânga jos). */
(function () {
  if (window.top !== window.self) return; // lecția e deschisă în alt cadru
  const me = document.currentScript;
  const root = new URL(me.src, location.href).href.replace(/assets\/inapoi\.js.*$/, "");
  const rel = location.href.split(/[?#]/)[0].slice(root.length);
  const disc = rel.split("/")[0];
  /* „index.html” scris explicit: deschis din fișier (file://), un folder ar arăta doar lista de fișiere */
  const href = root + (disc && rel.includes("/") ? disc + "/" : "") + "index.html";
  const label = me.dataset.text || "Înapoi la portal";

  /* poziția: implicit dreapta jos ("dj"); data-pos="sus" → dreapta sus; data-pos="jos" → stânga jos */
  const pos = me.dataset.pos === "sus" ? "sus" : me.dataset.pos === "jos" ? "jos" : "dj";

  const css = document.createElement("style");
  css.textContent = `
    .portal-back{position:fixed;z-index:2147483000;display:inline-flex;align-items:center;gap:8px;
      min-height:46px;padding:0 18px;border-radius:999px;background:#f59e0b;color:#1d1d1d!important;text-decoration:none!important;
      font:700 16px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border:2px solid #fff;
      box-shadow:0 4px 16px rgba(0,0,0,.3);transition:transform .12s}
    .portal-back:hover,.portal-back:focus-visible{transform:scale(1.05);background:#fbbf24}
    .portal-back.sus{top:14px;right:14px}
    .portal-back.jos{bottom:calc(var(--portal-bara,0px) + 14px);left:14px}
    .portal-back.dj{bottom:calc(var(--portal-bara,0px) + 14px);right:14px}
    /* pe telefon, sus ar acoperi butoanele lecției: coboară în dreapta jos */
    @media (max-width:760px){
      .portal-back.sus{top:auto;bottom:calc(var(--portal-bara,0px) + 14px);right:14px}
      .portal-back{min-height:44px;padding:0 14px;font-size:15px}}
    @media print{.portal-back{display:none!important}}
    :fullscreen .portal-back,.portal-back.fs{display:none!important}`;
  document.head.appendChild(css);

  const a = document.createElement("a");
  a.className = "portal-back " + pos; a.href = href; a.textContent = "← " + label;

  /* măsoară bara fixă lipită de marginea de jos (ex. bara cu lecțiile L3, L4…) */
  function masoaraBara() {
    const H = window.innerHeight, W = window.innerWidth;
    let inaltime = 0;
    document.querySelectorAll("body *").forEach(el => {
      if (el === a || !el.offsetHeight) return;
      const s = getComputedStyle(el);
      if (s.position !== "fixed" && s.position !== "sticky") return;
      const r = el.getBoundingClientRect();
      // lipită jos, în jumătatea de jos a ecranului, cel puțin cât jumătate din lățime
      if (r.bottom >= H - 2 && r.top > H / 2 && r.width > W / 2) {
        inaltime = Math.max(inaltime, H - r.top);
      }
    });
    a.style.setProperty("--portal-bara", Math.round(inaltime) + "px");
  }

  const add = () => {
    document.body.appendChild(a);
    masoaraBara();
    setTimeout(masoaraBara, 400); // a doua măsurare, după ce se încarcă fonturile și imaginile
  };
  document.body ? add() : document.addEventListener("DOMContentLoaded", add);
  window.addEventListener("load", masoaraBara);
  window.addEventListener("resize", masoaraBara);
  document.addEventListener("fullscreenchange", () => a.classList.toggle("fs", !!document.fullscreenElement));
})();