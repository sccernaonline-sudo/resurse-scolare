/* Butonul „← Înapoi la portal” pentru orice material din portal.
   Se pune în lecție, înainte de </body>, cu calea potrivită până la folderul assets:
     lecție în disciplina/sectiunea/lectie.html  →  <script src="../../assets/inapoi.js"></script>
   Butonul duce la pagina disciplinei (ex. sah/). Nu apare la printare și în ecran complet.
   Opțional: data-text="Portal" (alt text) · data-pos="jos" (stânga jos în loc de dreapta sus). */
(function () {
  if (window.top !== window.self) return; // lecția e deschisă în alt cadru
  const me = document.currentScript;
  const root = new URL(me.src, location.href).href.replace(/assets\/inapoi\.js.*$/, "");
  const rel = location.href.split(/[?#]/)[0].slice(root.length);
  const disc = rel.split("/")[0];
  const href = root + (disc && rel.includes("/") ? disc + "/" : "");
  const label = me.dataset.text || "Înapoi la portal";

  const css = document.createElement("style");
  /* poziția: data-pos="sus" (implicit: dreapta sus) sau data-pos="jos" (stânga jos) */
  const jos = me.dataset.pos === "jos";
  css.textContent = `
    .portal-back{position:fixed;z-index:2147483000;display:inline-flex;align-items:center;gap:8px;
      min-height:46px;padding:0 18px;border-radius:999px;background:#f59e0b;color:#1d1d1d!important;text-decoration:none!important;
      font:700 16px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;border:2px solid #fff;
      box-shadow:0 4px 16px rgba(0,0,0,.3);transition:transform .12s}
    .portal-back:hover,.portal-back:focus-visible{transform:scale(1.05);background:#fbbf24}
    .portal-back.sus{top:14px;right:14px}
    .portal-back.jos{bottom:14px;left:14px}
    /* pe telefon, sus ar acoperi butoanele lecției: coboară în dreapta jos */
    @media (max-width:760px){.portal-back.sus{top:auto;bottom:14px;right:14px}.portal-back{min-height:44px;padding:0 14px;font-size:15px}}
    @media print{.portal-back{display:none!important}}
    :fullscreen .portal-back,.portal-back.fs{display:none!important}`;
  document.head.appendChild(css);

  const a = document.createElement("a");
  a.className = "portal-back " + (jos ? "jos" : "sus"); a.href = href; a.textContent = "← " + label;
  const add = () => document.body.appendChild(a);
  document.body ? add() : document.addEventListener("DOMContentLoaded", add);
  document.addEventListener("fullscreenchange", () => a.classList.toggle("fs", !!document.fullscreenElement));
})();