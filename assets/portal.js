/* ===================== PORTAL RESURSE ȘCOLARE =====================
   Un singur fișier comun pentru pagina principală și pentru paginile disciplinelor.
   Materialele se găsesc singure: aplicația citește lista de fișiere a repo-ului de pe GitHub.
   Ca să apară o lecție nouă, pui fișierul .html în folderul clasei (ex. ed-tehnologica/clasa-7/) și dai push. */

/* ---------- AICI MODIFICI ---------- */
const PORTAL = {
  titlu: "Resurse școlare",
  subtitlu: "Lecții, teste și jocuri interactive pentru clasele V–VIII",
  /* repo-ul de pe GitHub (se folosesc doar dacă adresa paginii nu le arată singură, ex. la Live Server) */
  owner: "sccernaonline-sudo",
  repo: "resurse-scolare"
};
/* folder    = numele folderului din repo
   clase     = secțiunile pe clase afișate mereu (și cele goale, închise); [] = fără secțiuni pe clase
   sectiuni  = secțiuni cu nume ales de tine: [subfolder, „Numele afișat”], în ordinea dorită
               ex. ["modul-1", "Modulul I"] → materialele din ed-fizica-sport/modul-1/
   Orice alt subfolder apare și el ca secțiune, cu numele folderului. */
const MATERII = [
  { nume: "Educație fizică și sport", folder: "ed-fizica-sport", icon: "🏃", culoare: "#ffe3cf",
    descriere: "Probe, reguli de joc, jocuri de mișcare și teste de cunoștințe.", clase: [],
    sectiuni: [
      ["modul-1", "Modulul I"], 
      ["modul-2", "Modulul II"], 
      ["modul-3", "Modulul III"], 
      ["modul-4", "Modulul IV"], 
      ["modul-5", "Modulul V"]
    ] },
	
  { nume: "Informatică și TIC", folder: "informatica-tic", icon: "💻", culoare: "#dbe8ff",
    descriere: "Noțiuni de bază, algoritmi și siguranța pe internet.", clase: [5, 6, 7, 8] },
	
  { nume: "Educație tehnologică", folder: "ed-tehnologica", icon: "🛠️", culoare: "#fff1c2",
    descriere: "Materiale, energie, proiecte și aplicații practice.", clase: [5, 6, 7, 8] },
	
  { nume: "Educație plastică", folder: "ed-plastica", icon: "🎨", culoare: "#ffd9e6",
    descriere: "Elemente de limbaj plastic, culori și tehnici de lucru.", clase: [5] },
  
  { nume: "Educație prin șah", folder: "sah", icon: "♟️", culoare: "#e4e0f5",
  descriere: "Piesele, mutările, regulile și primele combinații.", clase: [],
  sectiuni: [
    ["initiere", "Inițiere în șah"],
    // ["piesele", "Piesele și mutările"], 
    // ["reguli", "Reguli de joc"], 
    // ["teste", "Teste"]  
  ]  },  
];
/* ---------- până aici ---------- */

const ROMAN = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI", 7: "VII", 8: "VIII" };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- unde suntem: rădăcina site-ului și repo-ul ---------- */
const ROOT = new URL(document.currentScript.src, location.href).href.replace(/assets\/portal\.js.*$/, "");
function repoInfo() {
  const h = location.hostname, m = h.match(/^([^.]+)\.github\.io$/i);
  if (m) { const seg = location.pathname.split("/").filter(Boolean)[0]; return { owner: m[1], repo: seg || h }; }
  return { owner: PORTAL.owner, repo: PORTAL.repo };
}

/* ---------- lista fișierelor din repo (GitHub API), păstrată 5 minute în telefon ---------- */
const TREE_KEY = "portal_tree_v1", TREE_TTL = 5 * 60 * 1000;
/* deschis de pe laptop (din fișier sau cu Live Server: localhost, 127.0.0.1, rețeaua de acasă):
   lista vine din assets/lista-locala.js, făcută de actualizeaza-lista-locala.bat */
const LOCAL = location.protocol === "file:" || /^(localhost|127\.|\[::1\]$|192\.168\.|10\.)/.test(location.hostname);
function loadLocal() {
  return new Promise((ok, ko) => {
    const done = () => { const L = window.PORTAL_LISTA_LOCALA; L && Array.isArray(L.files) ? ok(L.files.map(f => ({ ...f, sha: "local:" + f.path }))) : ko(new Error("lista locală")); };
    if (window.PORTAL_LISTA_LOCALA) return done();
    const s = document.createElement("script");
    s.src = ROOT + "assets/lista-locala.js?" + Date.now();
    s.onload = done; s.onerror = () => ko(new Error("lista locală lipsește"));
    document.head.appendChild(s);
  });
}
async function loadTree() {
  if (LOCAL) { try { return await loadLocal(); } catch (e) { /* fără listă locală: încearcă GitHub */ } }
  const cached = store.get(TREE_KEY);
  if (cached && Date.now() - cached.t < TREE_TTL) return cached.files;
  const { owner, repo } = repoInfo();
  try {
    const r = await fetch(`https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`, { headers: { Accept: "application/vnd.github+json" } });
    if (!r.ok) throw new Error("GitHub " + r.status);
    const j = await r.json();
    const files = j.tree.filter(x => x.type === "blob" && /\.html?$/i.test(x.path)).map(x => ({ path: x.path, sha: x.sha, size: x.size }));
    store.set(TREE_KEY, { t: Date.now(), files });
    return files;
  } catch (e) {
    if (cached) return cached.files; // fără internet sau limită GitHub: ultima listă cunoscută
    throw e;
  }
}

/* materialele unei discipline, grupate pe clase:
   folder/clasa-7/lectie.html  și  folder/clasa-7/lectie-mare/index.html  → clasa 7
   folder/lectie.html                                                    → „alte materiale”
   index.html-urile goale ale folderelor nu sunt materiale */
function materialsOf(files, folder) {
  const out = { byClass: {}, byFolder: {}, other: [] };
  const pre = folder + "/";
  files.forEach(f => {
    if (!f.path.startsWith(pre) || f.size < 20) return;
    const rest = f.path.slice(pre.length).split("/");
    const m = rest[0].match(/^clasa-(\d+)$/i);
    if (m) {
      const inner = rest.slice(1);
      const ok = (inner.length === 1 && !/^index\.html?$/i.test(inner[0])) || (inner.length === 2 && /^index\.html?$/i.test(inner[1]));
      if (ok) (out.byClass[+m[1]] = out.byClass[+m[1]] || []).push(f);
    } else if (rest.length === 1) {
      if (!/^index\.html?$/i.test(rest[0])) out.other.push(f);
    } else {
      /* subfolder cu nume ales (ex. modul-1): lecțiile din el, plus lecții puse fiecare în folderul lor */
      const inner = rest.slice(1);
      const ok = (inner.length === 1 && !/^index\.html?$/i.test(inner[0])) || (inner.length === 2 && /^index\.html?$/i.test(inner[1]));
      if (ok) (out.byFolder[rest[0]] = out.byFolder[rest[0]] || []).push(f);
      else if (rest.length === 2 && /^index\.html?$/i.test(rest[1])) out.other.push(f); // lecție într-un folder propriu
    }
  });
  const sort = a => a.sort((x, y) => x.path.localeCompare(y.path, "ro", { numeric: true }));
  Object.values(out.byClass).forEach(sort); Object.values(out.byFolder).forEach(sort); sort(out.other);
  return out;
}

/* titlul unui material: <title> din fișier (păstrat în telefon), altfel din numele fișierului */
function niceName(path) {
  const p = path.split("/"), base = /^index\.html?$/i.test(p[p.length - 1]) ? p[p.length - 2] : p[p.length - 1];
  const t = base.replace(/\.html?$/i, "").replace(/^\d+[-_. ]*/, "").replace(/[-_]+/g, " ").trim();
  return t ? t[0].toUpperCase() + t.slice(1) : base;
}
const TITLE_KEY = "portal_titles_v1";
async function fillTitles(root) {
  if (LOCAL) return; // de pe laptop titlurile vin din lista locală (browserul nu are voie să citească fișierele)
  const cache = store.get(TITLE_KEY) || {};
  const links = [...root.querySelectorAll("[data-sha]")];
  await Promise.all(links.map(async a => {
    const sha = a.dataset.sha, el = a.querySelector(".t");
    if (cache[sha]) { el.textContent = cache[sha]; return; }
    try {
      const r = await fetch(a.href); if (!r.ok) return;
      const m = (await r.text()).match(/<title[^>]*>([^<]*)<\/title>/i);
      const t = m && m[1].replace(/\s+/g, " ").trim();
      if (t) { el.textContent = t; cache[sha] = t; }
    } catch (e) {}
  }));
  store.set(TITLE_KEY, cache);
}

/* ---------- pagina principală ---------- */
function renderHome() {
  document.title = `${PORTAL.titlu} – materiale didactice interactive`;
  $("#app").innerHTML = `
    <header><div class="wrap"><div class="logo" aria-hidden="true">📚</div><div><h1>${esc(PORTAL.titlu)}</h1><p>${esc(PORTAL.subtitlu)}</p></div></div></header>
    <div class="tools"><div class="wrap"><label class="search"><span aria-hidden="true">🔍</span><input id="q" type="search" placeholder="Caută o disciplină…" autocomplete="off" aria-label="Caută o disciplină"></label></div></div>
    <main><div class="wrap"><div class="grid" id="grid"></div><div class="empty" id="empty">Nicio disciplină găsită.</div></div></main>
    ${footer()}`;
  const draw = (counts) => {
    const q = norm($("#q").value.trim());
    const list = MATERII.filter(m => !q || norm(m.nume + " " + m.descriere).includes(q));
    $("#grid").innerHTML = list.map(m => `
      <a class="subj" href="${ROOT}${esc(m.folder)}/index.html">
        <span class="ico" style="background:${esc(m.culoare)}" aria-hidden="true">${m.icon}</span>
        <span class="txt"><h2>${esc(m.nume)}</h2><small>${claseText(m.clase)}${counts && counts[m.folder] !== undefined ? ` · ${counts[m.folder] ? `${counts[m.folder]} ${counts[m.folder] === 1 ? "material" : "materiale"}` : "în pregătire"}` : ""}</small><p>${esc(m.descriere)}</p></span>
        <span class="go" aria-hidden="true">›</span>
      </a>`).join("");
    $("#empty").style.display = list.length ? "none" : "block";
  };
  let counts = null;
  $("#q").addEventListener("input", () => draw(counts));
  draw(null);
  loadTree().then(files => {
    counts = {};
    MATERII.forEach(m => { const x = materialsOf(files, m.folder); counts[m.folder] = [...Object.values(x.byClass), ...Object.values(x.byFolder)].reduce((a, l) => a + l.length, 0) + x.other.length; });
    draw(counts);
  }).catch(() => {});
}
function claseText(c) { if (!c.length) return "Pe module"; return c.length === 1 ? `Clasa a ${ROMAN[c[0]]}-a` : "Clasele " + c.map(x => ROMAN[x]).join(", "); }
function footer() { return `<footer><div class="wrap"><span>Materialele merg direct în browser, pe telefon, laptop sau tabla interactivă.</span><span>© ${new Date().getFullYear()}</span></div></footer>`; }

/* ---------- pagina unei discipline ---------- */
function renderSubject(folder) {
  const m = MATERII.find(x => x.folder === folder) || { nume: niceName(folder + "/x"), folder, icon: "📁", culoare: "#e6ebe8", descriere: "", clase: [] };
  document.title = `${m.nume} – ${PORTAL.titlu}`;
  $("#app").innerHTML = `
    <header class="sub"><div class="wrap">
      <a class="back" href="${ROOT}index.html">← Toate disciplinele</a>
      <div class="hrow"><span class="ico big" style="background:${esc(m.culoare)}" aria-hidden="true">${m.icon}</span><div><h1>${esc(m.nume)}</h1>${m.descriere ? `<p>${esc(m.descriere)}</p>` : ""}</div></div>
    </div></header>
    <main><div class="wrap narrow" id="secs"><p class="muted">Se încarcă materialele…</p></div></main>
    ${footer()}`;
  loadTree().then(files => {
    const x = materialsOf(files, folder);
    const classes = [...new Set([...m.clase, ...Object.keys(x.byClass).map(Number)])].sort((a, b) => a - b);
    const sec = (title, list, key) => `
      <details class="sec" ${list.length ? "open" : ""} data-k="${key}">
        <summary><span class="st">${title}</span><span class="cnt ${list.length ? "" : "zero"}">${list.length ? `${list.length} ${list.length === 1 ? "material" : "materiale"}` : "încă nimic"}</span></summary>
        ${list.length ? `<ul class="mats">${list.map(f => `<li><a href="${ROOT}${f.path.split("/").map(encodeURIComponent).join("/")}" data-sha="${f.sha}"><span class="t">${esc(f.title || niceName(f.path))}</span><span class="arr" aria-hidden="true">›</span></a></li>`).join("")}</ul>`
          : `<p class="none">Nu sunt încă materiale pentru această clasă.</p>`}
      </details>`;
    const named = (m.sectiuni || []).map(([f, t]) => ({ f, t }));
    Object.keys(x.byFolder).filter(f => !named.some(n => n.f.toLowerCase() === f.toLowerCase())).sort((a, b) => a.localeCompare(b, "ro", { numeric: true }))
      .forEach(f => named.push({ f, t: niceName(f + "/index.html") }));
    const folderFiles = f => { const k = Object.keys(x.byFolder).find(k => k.toLowerCase() === f.toLowerCase()); return k ? x.byFolder[k] : []; };
    $("#secs").innerHTML = named.map(n => sec(esc(n.t), folderFiles(n.f), "f-" + n.f)).join("")
      + classes.map(c => sec(`Clasa a ${ROMAN[c] || c}-a`, x.byClass[c] || [], "c" + c)).join("")
      + (x.other.length ? sec("Alte materiale", x.other, "other") : "")
      || `<div class="empty" style="display:block">Disciplina nu are încă secțiuni.</div>`;
    fillTitles($("#secs"));
  }).catch(() => {
    $("#secs").innerHTML = LOCAL
      ? `<div class="alert">Nu am găsit lista locală a materialelor. Dă dublu-clic pe <b>actualizeaza-lista-locala.bat</b> (în folderul principal al portalului), apoi reîncarcă pagina.</div>`
      : `<div class="alert">Nu am putut încărca lista de materiale. Verifică internetul și reîncarcă pagina.</div>`;
  });
}

/* ---------- pornire: pagina principală sau pagina folderului în care stă ---------- */
(function boot() {
  const rel = location.href.split(/[?#]/)[0].slice(ROOT.length).replace(/index\.html?$/i, "").replace(/\/$/, "");
  if (!rel) renderHome(); else renderSubject(decodeURIComponent(rel.split("/")[0]));
})();
