/* Butonul „← Înapoi la portal” pentru orice material din portal.
   Se pune în lecție, înainte de </body>, cu calea potrivită până la folderul assets:
     lecție în disciplina/sectiunea/lectie.html  →  <script src="../../assets/inapoi.js"></script>
   Butonul duce la pagina disciplinei (ex. sah/). Nu apare la printare și în ecran complet. */
(function () {
  if (window.top !== window.self) return; // lecția e deschisă în alt cadru
  const me = document.currentScript;
  const root = new URL(me.src, location.href).href.replace(/assets\/inapoi\.js.*$/, "");
  const rel = location.href.split(/[?#]/)[0].slice(root.length);
  const disc = rel.split("/")[0];
  const href = root + (disc && rel.includes("/") ? disc + "/" : "");
  const label = me.dataset.text || "Înapoi la portal";

  const css = document.createElement("style");
  css.textContent = `
    .portal-back{position:fixed;left:12px;bottom:12px;z-index:2147483000;display:inline-flex;align-items:center;gap:6px;
      min-height:40px;padding:0 14px;border-radius:999px;background:#1f7a52;color:#fff!important;text-decoration:none!important;
      font:600 14px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.25);opacity:.88}
    .portal-back:hover,.portal-back:focus-visible{opacity:1}
    @media print{.portal-back{display:none!important}}
    :fullscreen .portal-back,.portal-back.fs{display:none!important}`;
  document.head.appendChild(css);

  const a = document.createElement("a");
  a.className = "portal-back"; a.href = href; a.textContent = "← " + label;
  const add = () => document.body.appendChild(a);
  document.body ? add() : document.addEventListener("DOMContentLoaded", add);
  document.addEventListener("fullscreenchange", () => a.classList.toggle("fs", !!document.fullscreenElement));
})();
