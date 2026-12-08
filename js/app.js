/* Municipalidad de Pilar · Prototipo SPA (sin dependencias salvo Leaflet) */
(() => {
"use strict";

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const main = $("#main");
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem("pilar:" + k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem("pilar:" + k, JSON.stringify(v)),
};
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const fmtFecha = (iso, opt = { day: "numeric", month: "long", year: "numeric" }) => cap(new Date(iso + "T12:00:00").toLocaleDateString("es-AR", opt));
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const gmapsDir = (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
const tramite = slug => TRAMITES.find(t => t.slug === slug);
const cat = id => CATEGORIAS.find(c => c.id === id);
const rubroIcon = r => (RUBROS.find(x => x.id === r) || RUBROS.at(-1)).icon;

function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 3200);
}
function openModal(html) { $("#modalBody").innerHTML = html; $("#modal").hidden = false; document.body.style.overflow = "hidden"; }
function closeModal() { $("#modal").hidden = true; document.body.style.overflow = ""; }
$("#modal").addEventListener("click", e => { if (e.target.id === "modal" || e.target.closest("[data-close]")) closeModal(); });

/* ---------- Mapas ---------- */
let maps = [];
function makeMap(el, opts = {}) {
  if (!window.L) { el.innerHTML = '<div class="empty"><b><i class=ic style=-webkit-mask-image:url(img/icons/map.png);mask-image:url(img/icons/map.png)></i></b>El mapa necesita conexión a internet.</div>'; return null; }
  const m = L.map(el, { scrollWheelZoom: false, ...opts }).setView(opts.center || PILAR_CENTER, opts.zoom || 15);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(m);
  maps.push(m); setTimeout(() => m.invalidateSize(), 120); return m;
}
const pinIcon = (emoji, cls = "") => window.L && L.divIcon({ className: "", html: `<div class="pin ${cls}"><span>${emoji}</span></div>`, iconSize: [38, 38], iconAnchor: [19, 38], popupAnchor: [0, -36] });

/* ---------- Comercios (demo + registrados en el navegador) ---------- */
const getComercios = () => [...COMERCIOS_DEMO, ...store.get("comercios", [])];

/* ---------- Header / navegación ---------- */
$("#hoy").textContent = cap(new Date().toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
$("#anio").textContent = new Date().getFullYear();

$("#megaTramites").innerHTML = CATEGORIAS.map(c => {
  const ts = TRAMITES.filter(t => t.cat === c.id).slice(0, 3);
  return `<div><h5>${c.icon} ${c.nombre}</h5>${ts.map(t => `<a href="#/tramites/${t.slug}">${t.titulo}</a>`).join("")}</div>`;
}).join("") + `<a class="mega__all" href="#/tramites">Ver todos los trámites →</a>`;

const nav = $("#nav"), burger = $("#burger");
burger.addEventListener("click", () => {
  const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", o);
  document.body.style.overflow = o ? "hidden" : "";
});
$$(".has-sub > .nav__link").forEach(b => b.addEventListener("click", () => {
  const li = b.parentElement, was = li.classList.contains("open");
  $$(".nav__item.open").forEach(x => x.classList.remove("open"));
  if (!was) li.classList.add("open");
}));
document.addEventListener("click", e => { if (!e.target.closest(".nav__item")) $$(".nav__item.open").forEach(x => x.classList.remove("open")); });
function closeNav() { nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); document.body.style.overflow = ""; $$(".nav__item.open").forEach(x => x.classList.remove("open")); }

/* Accesibilidad */
let fs = store.get("fs", 16);
const applyFs = () => document.documentElement.style.setProperty("--fs", fs + "px");
applyFs();
if (store.get("hc", false)) document.body.classList.add("hc");
$$("[data-a11y]").forEach(b => b.addEventListener("click", () => {
  const a = b.dataset.a11y;
  if (a === "font+") fs = Math.min(fs + 1, 21);
  if (a === "font-") fs = Math.max(fs - 1, 13);
  if (a === "contrast") store.set("hc", document.body.classList.toggle("hc"));
  store.set("fs", fs); applyFs();
}));

/* ---------- Búsqueda global ---------- */
function searchIndex() {
  return [
    ...TRAMITES.map(t => ({ g: "Trámites", icon: t.icon, t: t.titulo, d: t.resumen, h: `#/tramites/${t.slug}` })),
    ...getComercios().map(c => ({ g: "Comercios", icon: rubroIcon(c.rubro), t: c.nombre, d: `${c.rubro} · ${c.dir}`, h: `#/comercios?id=${c.id}` })),
    ...Object.entries(SERVICIOS).map(([k, s]) => ({ g: "Servicios", icon: s.icon, t: s.titulo, d: s.texto, h: `#/servicio/${k}` })),
    ...NOTICIAS.map(n => ({ g: "Noticias", icon: n.icon, t: n.titulo, d: n.bajada, h: `#/noticias/${n.id}` })),
    { g: "Servicios", icon: "<i class=ic style=-webkit-mask-image:url(img/icons/megaphone.png);mask-image:url(img/icons/megaphone.png)></i>", t: "Reclamos y sugerencias", d: "Baches, luminarias, residuos", h: "#/reclamos" },
    { g: "Servicios", icon: "<i class=ic style=-webkit-mask-image:url(img/icons/calendar.png);mask-image:url(img/icons/calendar.png)></i>", t: "Turnos online", d: "Sacá o cancelá tu turno", h: "#/turnos" },
  ];
}
const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
function doSearch(q) {
  const n = norm(q.trim()); if (!n) return [];
  return searchIndex().filter(i => norm(i.t + " " + i.d).includes(n));
}
function renderSearch(q) {
  const box = $("#searchResults"), r = doSearch(q);
  if (!q.trim()) { box.innerHTML = `<div class="sr-group">Más buscados</div>` + ["pasaporte", "dni", "licencia-de-conducir", "tasas-municipales"].map(s => { const t = tramite(s); return `<a class="sr" href="#/tramites/${s}"><span>${t.icon}</span><div><b>${t.titulo}</b></div></a>`; }).join(""); return; }
  if (!r.length) { box.innerHTML = `<div class="empty"><b><i class=ic style=-webkit-mask-image:url(img/icons/search.png);mask-image:url(img/icons/search.png)></i></b>No encontramos resultados para “${esc(q)}”.<br>Probá con otra palabra o consultá al asistente.</div>`; return; }
  let html = "", g = "";
  r.slice(0, 14).forEach(i => { if (i.g !== g) { g = i.g; html += `<div class="sr-group">${g}</div>`; } html += `<a class="sr" href="${i.h}"><span>${i.icon}</span><div><b>${esc(i.t)}</b><small>${esc(i.d).slice(0, 80)}</small></div></a>`; });
  box.innerHTML = html;
}
function openSearch(q = "") {
  $("#searchOverlay").hidden = false; const i = $("#searchInput"); i.value = q; renderSearch(q); setTimeout(() => i.focus(), 30);
}
const closeSearch = () => ($("#searchOverlay").hidden = true);
$("#openSearch").addEventListener("click", () => openSearch());
$("#closeSearch").addEventListener("click", closeSearch);
$("#searchOverlay").addEventListener("click", e => { if (e.target.id === "searchOverlay" || e.target.closest(".sr")) closeSearch(); });
$("#searchInput").addEventListener("input", e => renderSearch(e.target.value));
$("#searchInput").addEventListener("keydown", e => { if (e.key === "Enter") { const f = $(".sr", $("#searchResults")); if (f) { location.hash = f.getAttribute("href"); closeSearch(); } } });
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeSearch(); closeModal(); $("#chat").hidden = true; }
  if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
});

/* ---------- Componentes ---------- */
const phead = (title, sub, crumbs = [], icon = "", img = null) => `
<section class="phead${img ? " phead--img" : ""}">${img ? `<figure class="phead__media"><img src="${img.src}" alt="${img.alt}" loading="eager"${img.pos ? ` style="object-position:${img.pos}"` : ""}>${img.caption ? `<figcaption>${img.caption}</figcaption>` : ""}</figure>` : ""}<div class="wrap phead__txt">
  <nav class="crumbs" aria-label="Migas de pan"><a href="#/">Inicio</a>${crumbs.map(c => `<span>/</span>${c[1] ? `<a href="${c[1]}">${c[0]}</a>` : `<b>${c[0]}</b>`}`).join("")}</nav>
  ${icon ? `<div class="phead__icon">${icon}</div>` : ""}
  <h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}
</div></section>`;

const tcard = t => `<a class="card tcard" href="#/tramites/${t.slug}">
  <div class="tcard__media${t.foto ? "" : " tcard__media--plain"}">${t.foto ? `<img src="img/secciones/${t.foto.n}-sm.jpg" alt="" loading="lazy" style="object-position:${t.foto.pos}">` : ""}<span class="tcard__ic">${t.icon}</span></div>
  <div class="tcard__body"><h3>${t.titulo}</h3><p>${t.resumen}</p>
  <div class="tcard__meta"><span class="pill">${cat(t.cat).nombre}</span>${t.turno ? '<span class="pill pill--sun"><i class=ic style=-webkit-mask-image:url(img/icons/calendar.png);mask-image:url(img/icons/calendar.png)></i> Con turno</span>' : ""}${t.online ? '<span class="pill pill--ok"><i class=ic style=-webkit-mask-image:url(img/icons/laptop.png);mask-image:url(img/icons/laptop.png)></i> Online</span>' : ""}</div></div></a>`;

const newsCard = n => `<a class="card news" href="#/noticias/${n.id}">
  <div class="news__img" style="background:${n.color}"><span class="news__cat">${n.cat}</span>${n.icon}</div>
  <div class="news__body"><time>${fmtFecha(n.fecha)}</time><h3>${n.titulo}</h3><p>${n.bajada}</p></div></a>`;

/* ---------- Páginas ---------- */
const pages = {};

pages.home = () => {
  main.innerHTML = `
<section class="hero">
  <img class="hero__sun" src="img/escudo-blanco.png" alt="">
  <div class="wrap"><div class="hero__in">
    <span class="eyebrow"><i></i> Municipalidad de Pilar · Córdoba</span>
    <h1>Tu municipio, <span>más cerca</span> y en un solo lugar</h1>
    <p class="lead">Hacé trámites, sacá turnos, encontrá comercios y enviá reclamos desde tu celular, las 24 horas.</p>
    <form class="hero-search" id="heroSearch" role="search">
      <input name="q" placeholder="¿Qué necesitás? Ej: pasaporte, licencia, tasas…" aria-label="Buscar trámite">
      <button class="btn btn--primary">Buscar</button>
    </form>
    <div class="hero-tags"><a href="#/tramites/pasaporte"><i class=ic style=-webkit-mask-image:url(img/icons/passport.png);mask-image:url(img/icons/passport.png)></i> Pasaporte</a><a href="#/tramites/dni"><i class=ic style=-webkit-mask-image:url(img/icons/identification-documents.png);mask-image:url(img/icons/identification-documents.png)></i> DNI</a><a href="#/tramites/licencia-de-conducir"><i class=ic style=-webkit-mask-image:url(img/icons/car.png);mask-image:url(img/icons/car.png)></i> Licencia</a><a href="#/comercios"><i class=ic style=-webkit-mask-image:url(img/icons/marker.png);mask-image:url(img/icons/marker.png)></i> Guía comercial</a></div>
  </div></div>
  <svg class="hero__waves" viewBox="0 0 1440 90" preserveAspectRatio="none"><path fill="#FBF9FB" d="M0 50c80-30 160-30 240 0s160 30 240 0 160-30 240 0 160 30 240 0 160-30 240 0 160 30 240 0v40H0z"/></svg>
</section>

<section class="quick"><div class="wrap quick__grid">
  ${[["<i class=ic style=-webkit-mask-image:url(img/icons/calendar.png);mask-image:url(img/icons/calendar.png)></i>", "Turnos online", "Sacá, consultá o cancelá", "#/turnos"], ["<i class=ic style=-webkit-mask-image:url(img/icons/passport.png);mask-image:url(img/icons/passport.png)></i>", "Pasaporte", "Requisitos y turnos", "#/tramites/pasaporte"], ["<i class=ic style=-webkit-mask-image:url(img/icons/bank-cards.png);mask-image:url(img/icons/bank-cards.png)></i>", "Pagar tasas", "Inmueble, comercio y auto", "#/tramites/tasas-municipales"], ["<i class=ic style=-webkit-mask-image:url(img/icons/megaphone.png);mask-image:url(img/icons/megaphone.png)></i>", "Reclamos", "Baches, luces, residuos", "#/reclamos"],
     ["<i class=ic style=-webkit-mask-image:url(img/icons/car.png);mask-image:url(img/icons/car.png)></i>", "Licencia de conducir", "Original y renovación", "#/tramites/licencia-de-conducir"], ["<i class=ic style=-webkit-mask-image:url(img/icons/marker.png);mask-image:url(img/icons/marker.png)></i>", "Guía comercial", "Comercios en el mapa", "#/comercios"], ["<i class=ic style=-webkit-mask-image:url(img/icons/shop.png);mask-image:url(img/icons/shop.png)></i>", "Registrá tu comercio", "Aparecé en el mapa", "#/comercios?alta=1"], ["<i class=ic style=-webkit-mask-image:url(img/icons/opened-folder.png);mask-image:url(img/icons/opened-folder.png)></i>", "Todos los trámites", "Guía completa", "#/tramites"]]
    .map(q => `<a class="qcard" href="${q[3]}"><div class="qcard__ic">${q[0]}</div><div><b>${q[1]}</b><small>${q[2]}</small></div></a>`).join("")}
</div></section>

<section class="section"><div class="wrap">
  <div class="section__head"><div><span class="kicker">Guía de trámites</span><h2>Trámites más consultados</h2></div><a class="btn btn--ghost" href="#/tramites">Ver todos →</a></div>
  <div class="grid g3">${TRAMITES.filter(t => t.destacado).slice(0, 6).map(tcard).join("")}</div>
</div></section>

<section class="section" style="padding-top:0"><div class="wrap">
  <div class="band">
    <div>
      <span class="kicker" style="color:var(--sol)">Nuevo · Guía comercial</span>
      <h2>Los comercios de Pilar, en un mapa</h2>
      <p>Encontrá dónde comprar, comer o resolver lo que necesites, y llegá con un toque en Google Maps. ¿Tenés un comercio? Sumalo gratis.</p>
      <div class="band__stats"><div><b id="bizCount">${getComercios().length}</b><span>comercios</span></div><div><b>${RUBROS.length}</b><span>rubros</span></div><div><b>24/7</b><span>online</span></div></div>
      <div style="display:flex;gap:.6rem;flex-wrap:wrap"><a class="btn btn--sun" href="#/comercios">Explorar el mapa</a><a class="btn btn--white" href="#/comercios?alta=1">Registrar mi comercio</a></div>
    </div>
    <div class="band__map" id="homeMap"></div>
  </div>
</div></section>

<section class="section section--lila"><div class="wrap">
  <div class="section__head"><div><span class="kicker">Actualidad</span><h2>Noticias</h2></div><a class="btn btn--ghost" href="#/noticias">Todas las noticias →</a></div>
  <div class="grid g3">${NOTICIAS.slice(0, 3).map(newsCard).join("")}</div>
</div></section>

<section class="section"><div class="wrap">
  <div class="section__head"><div><span class="kicker">Agenda</span><h2>Próximos eventos</h2></div><a class="btn btn--ghost" href="#/agenda">Ver agenda →</a></div>
  <div class="grid g4">${AGENDA.map(eventCard).join("")}</div>
</div></section>`;
  $("#heroSearch").addEventListener("submit", e => { e.preventDefault(); openSearch(e.target.q.value); });
  const m = makeMap($("#homeMap"), { zoom: 14, zoomControl: false, dragging: !window.L?.Browser?.mobile });
  if (m) getComercios().forEach(c => L.marker([c.lat, c.lng], { icon: pinIcon(rubroIcon(c.rubro)) }).addTo(m).bindPopup(`<div class="pop"><h4>${esc(c.nombre)}</h4><p>${esc(c.rubro)}</p><a class="btn btn--primary btn--sm" href="#/comercios?id=${c.id}">Ver ficha</a></div>`));
};
const eventCard = e => { const d = new Date(e.fecha + "T12:00:00"); return `<div class="card event"><div class="event__date"><b>${d.getDate()}</b><small>${d.toLocaleDateString("es-AR", { month: "short" })}</small></div><div><h3>${e.titulo}</h3><p>${e.lugar}</p></div></div>`; };

/* Listado de trámites */
pages.tramites = (q) => {
  let filtro = q.cat || "todos", texto = "";
  main.innerHTML = phead("Guía de trámites", "Toda la información para hacer tus trámites municipales: requisitos, costos, horarios y turnos.", [["Trámites"]], "<i class=ic style=-webkit-mask-image:url(img/icons/opened-folder.png);mask-image:url(img/icons/opened-folder.png)></i>") + `
  <section class="section" style="padding-top:2.5rem"><div class="wrap">
    <div class="toolbar"><input class="input" id="tq" type="search" placeholder="Filtrar trámites…" aria-label="Filtrar trámites">
      <div class="chips" id="tchips">${[["todos", "Todos"], ...CATEGORIAS.map(c => [c.id, c.icon + " " + c.nombre])].map(([id, n]) => `<button class="chip ${id === filtro ? "on" : ""}" data-c="${id}">${n}</button>`).join("")}</div></div>
    <div class="grid g3" id="tlist"></div>
  </div></section>`;
  const draw = () => {
    const l = TRAMITES.filter(t => (filtro === "todos" || t.cat === filtro) && norm(t.titulo + t.resumen).includes(norm(texto)));
    $("#tlist").innerHTML = l.length ? l.map(tcard).join("") : `<div class="empty" style="grid-column:1/-1"><b><i class=ic style=-webkit-mask-image:url(img/icons/search.png);mask-image:url(img/icons/search.png)></i></b>No hay trámites que coincidan.</div>`;
  };
  $("#tq").addEventListener("input", e => { texto = e.target.value; draw(); });
  $("#tchips").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; filtro = b.dataset.c; $$(".chip", $("#tchips")).forEach(x => x.classList.toggle("on", x === b)); draw(); });
  draw();
};

/* Detalle de trámite (modelo de la página de Pasaporte) */
pages.tramite = (q, slug) => {
  const t = tramite(slug); if (!t) return pages.notfound();
  const full = !!t.requisitos;
  const sections = full ? [["que", "¿Qué es?"], ["requisitos", "Requisitos"], ["costos", "Costos"], ["pasos", "Paso a paso"], ["donde", "Dónde y cuándo"], ["faq", "Preguntas frecuentes"]] : [];
  const checks = store.get("chk:" + slug, {});
  const reqHtml = full ? Object.entries(t.requisitos).map(([g, arr]) => `<div class="subgroup">${g}</div><ul class="checklist">${arr.map((r, i) => { const k = g + i; return `<li data-k="${esc(k)}" class="${checks[k] ? "done" : ""}" role="checkbox" aria-checked="${!!checks[k]}" tabindex="0"><div class="box"></div><span>${r}</span></li>`; }).join("")}</ul>`).join("") : "";
  const otros = TRAMITES.filter(x => x.cat === t.cat && x.slug !== slug).slice(0, 4);

  main.innerHTML = phead(t.titulo, t.resumen, [["Trámites", "#/tramites"], [cat(t.cat).nombre, `#/tramites?cat=${t.cat}`], [t.titulo]], t.icon, t.foto ? { src: `img/secciones/${t.foto.n}.jpg`, alt: t.foto.alt, pos: t.foto.pos } : null) + `
  <div class="wrap layout">
    <div>
      ${full ? `<div class="tabs" role="tablist">${sections.map(([id, n], i) => `<button class="tab" role="tab" aria-selected="${i === 0}" data-go="${id}">${n}</button>`).join("")}</div>

      <article class="panel anchor" id="s-que"><h2><i><i class=ic style=-webkit-mask-image:url(img/icons/info.png);mask-image:url(img/icons/info.png)></i></i>¿Qué es?</h2><p>${t.que}</p>
        <div class="tcard__meta">${t.turno ? '<span class="pill pill--sun"><i class=ic style=-webkit-mask-image:url(img/icons/calendar.png);mask-image:url(img/icons/calendar.png)></i> Requiere turno</span>' : ""}${t.online ? '<span class="pill pill--ok"><i class=ic style=-webkit-mask-image:url(img/icons/laptop.png);mask-image:url(img/icons/laptop.png)></i> Se inicia online</span>' : '<span class="pill"><i class=ic style=-webkit-mask-image:url(img/icons/city-hall.png);mask-image:url(img/icons/city-hall.png)></i> Presencial</span>'}<span class="pill"><i class=ic style=-webkit-mask-image:url(img/icons/time.png);mask-image:url(img/icons/time.png)></i> ${t.costos[0][1]}</span></div></article>

      <article class="panel anchor" id="s-requisitos"><h2><i><i class=ic style=-webkit-mask-image:url(img/icons/checklist.png);mask-image:url(img/icons/checklist.png)></i></i>Requisitos</h2>
        <p style="color:var(--gris);margin:0">Marcá lo que ya tenés listo. Se guarda en este dispositivo.</p>
        <div class="progress"><div id="prog"></div></div><small id="progTxt" style="font-weight:800;color:var(--violeta)"></small>
        ${reqHtml}
        <div style="display:flex;gap:.5rem;margin-top:1rem;flex-wrap:wrap"><button class="btn btn--ghost btn--sm" id="printReq"><i class=ic style=-webkit-mask-image:url(img/icons/print.png);mask-image:url(img/icons/print.png)></i> Imprimir requisitos</button><button class="btn btn--ghost btn--sm" id="resetReq">↺ Reiniciar lista</button></div></article>

      <article class="panel anchor" id="s-costos"><h2><i><i class=ic style=-webkit-mask-image:url(img/icons/money.png);mask-image:url(img/icons/money.png)></i></i>Costos</h2>
        <table class="prices"><thead><tr><th>Modalidad</th><th>Plazo de entrega</th><th>Valor</th></tr></thead>
        <tbody>${t.costos.map(c => `<tr><td>${c[0]}</td><td>${c[1]}</td><td><b>${c[2]}</b></td></tr>`).join("")}</tbody></table>
        <div class="note"><span><i class=ic style=-webkit-mask-image:url(img/icons/error.png);mask-image:url(img/icons/error.png)></i></span><div>${t.costosNota || "Valores de referencia para la demostración. Consultá el monto vigente antes de asistir."}</div></div></article>

      <article class="panel anchor" id="s-pasos"><h2><i><i class=ic style=-webkit-mask-image:url(img/icons/route.png);mask-image:url(img/icons/route.png)></i></i>Paso a paso</h2><ol class="steps">${t.pasos.map(p => `<li><div><b>${p[0]}</b><p>${p[1]}</p></div></li>`).join("")}</ol></article>

      <article class="panel anchor" id="s-donde"><h2><i><i class=ic style=-webkit-mask-image:url(img/icons/marker.png);mask-image:url(img/icons/marker.png)></i></i>Dónde y cuándo</h2>
        <div class="where">
          <div class="kv"><i><i class=ic style=-webkit-mask-image:url(img/icons/city-hall.png);mask-image:url(img/icons/city-hall.png)></i></i><div><small>Lugar</small><b>${t.donde.lugar}</b></div></div>
          <div class="kv"><i><i class=ic style=-webkit-mask-image:url(img/icons/marker.png);mask-image:url(img/icons/marker.png)></i></i><div><small>Dirección</small><b>${t.donde.dir}</b></div></div>
          <div class="kv"><i><i class=ic style=-webkit-mask-image:url(img/icons/clock.png);mask-image:url(img/icons/clock.png)></i></i><div><small>Horario</small><b>${t.donde.horario}</b></div></div>
          <div class="kv"><i><i class=ic style=-webkit-mask-image:url(img/icons/phone.png);mask-image:url(img/icons/phone.png)></i></i><div><small>Teléfono</small><b>${t.donde.tel}</b> <span class="demo">ejemplo</span></div></div>
          <div class="where__map" id="whereMap"></div>
        </div>
        <a class="btn btn--ghost btn--sm" style="margin-top:1rem" target="_blank" rel="noopener" href="${gmapsDir(PALACIO.lat, PALACIO.lng)}"><i class=ic style=-webkit-mask-image:url(img/icons/route.png);mask-image:url(img/icons/route.png)></i> Cómo llegar con Google Maps</a></article>

      <article class="panel anchor" id="s-faq"><h2><i><i class=ic style=-webkit-mask-image:url(img/icons/help.png);mask-image:url(img/icons/help.png)></i></i>Preguntas frecuentes</h2>${t.faq.map((f, i) => `<details class="acc" ${i === 0 ? "open" : ""}><summary>${f[0]}</summary><div>${f[1]}</div></details>`).join("")}</article>`
      : `<article class="panel"><h2><i><i class=ic style=-webkit-mask-image:url(img/icons/info.png);mask-image:url(img/icons/info.png)></i></i>Información del trámite</h2><p>${t.resumen}</p>
         <div class="note note--info"><span><i class=ic style=-webkit-mask-image:url(img/icons/maintenance.png);mask-image:url(img/icons/maintenance.png)></i></span><div>Esta ficha está lista para completarse con los requisitos, costos y horarios oficiales. En el prototipo se muestra el modelo completo en <a href="#/tramites/pasaporte">Pasaporte</a>.</div></div></article>`}
    </div>

    <aside class="aside">
      <div class="cta-box">
        <h3>${t.turno ? "Sacá tu turno" : t.online ? "Iniciá el trámite online" : "Consultá este trámite"}</h3>
        <p>${t.turno ? "Elegí día y horario en menos de 2 minutos. Te enviamos el comprobante." : "Resolvelo desde tu casa, sin filas."}</p>
        ${t.turno ? `<a class="btn btn--sun btn--block" href="#/turnos?tramite=${t.slug}"><i class=ic style=-webkit-mask-image:url(img/icons/calendar.png);mask-image:url(img/icons/calendar.png)></i> Sacar turno</a>` : `<button class="btn btn--sun btn--block" id="onlineBtn"><i class=ic style=-webkit-mask-image:url(img/icons/laptop.png);mask-image:url(img/icons/laptop.png)></i> Iniciar online</button>`}
        ${t.turno ? `<a class="btn btn--white btn--block btn--sm" style="margin-top:.5rem" href="#/turnos?ver=mis">Ver / cancelar mis turnos</a>` : ""}
      </div>
      <div class="card card__pad">
        <h3 style="font-size:1rem">Compartir</h3>
        <div class="share">
          <a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t.titulo + " – Municipalidad de Pilar: " + location.href)}">WhatsApp</a>
          <button class="btn btn--ghost btn--sm" id="copyLink">Copiar enlace</button>
        </div>
      </div>
      ${otros.length ? `<div class="card card__pad side-list"><h3 style="font-size:1rem">Trámites relacionados</h3>${otros.map(o => `<a href="#/tramites/${o.slug}"><span>${o.icon}</span>${o.titulo}</a>`).join("")}</div>` : ""}
      <div class="card card__pad"><h3 style="font-size:1rem">¿Necesitás ayuda?</h3><p style="color:var(--gris);font-size:.9rem">Escribinos o consultá al asistente virtual.</p><button class="btn btn--primary btn--sm" id="askBot"><i class=ic style=-webkit-mask-image:url(img/icons/speech-bubble.png);mask-image:url(img/icons/speech-bubble.png)></i> Abrir asistente</button></div>
    </aside>
  </div>`;

  $("#copyLink").addEventListener("click", () => { navigator.clipboard?.writeText(location.href); toast("Enlace copiado"); });
  $("#askBot").addEventListener("click", openChat);
  $("#onlineBtn")?.addEventListener("click", () => openModal(`<h2>${t.icon} ${t.titulo}</h2><p>Para iniciar online, ingresá con tu CUIL. <span class="demo">simulación</span></p>
    <form class="form" id="onlineForm"><div class="field"><label>CUIL / CUIT</label><input class="input" required pattern="[0-9\\-]{11,13}" placeholder="20-12345678-9"></div>
    <div class="field"><label>Número de cuenta o partida</label><input class="input" required placeholder="Ej: 001234"></div><button class="btn btn--primary">Continuar</button></form>`) || $("#onlineForm").addEventListener("submit", e => { e.preventDefault(); openModal(`<div style="text-align:center"><div class="success-ic">✓</div><h2>Solicitud iniciada</h2><p>Número de gestión <b>${"GM-" + Math.floor(Math.random() * 90000 + 10000)}</b>. Te avisaremos por correo.</p><button class="btn btn--primary" data-close>Listo</button></div>`); }));
  if (!full) return;

  // Pestañas con scroll y resaltado
  $$(".tab").forEach(b => b.addEventListener("click", () => $("#s-" + b.dataset.go).scrollIntoView({ behavior: "smooth", block: "start" })));
  const obs = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const id = en.target.id.slice(2); $$(".tab").forEach(b => b.setAttribute("aria-selected", b.dataset.go === id)); } }), { rootMargin: "-40% 0px -55% 0px" });
  $$(".anchor").forEach(a => obs.observe(a));

  // Checklist de requisitos
  const total = $$(".checklist li").length;
  const upd = () => { const d = $$(".checklist li.done").length; $("#prog").style.width = (d / total * 100) + "%"; $("#progTxt").innerHTML = d === total ? "<i class=ic style=-webkit-mask-image:url(img/icons/checked.png);mask-image:url(img/icons/checked.png)></i> ¡Tenés todo listo para tu turno!" : `${d} de ${total} requisitos listos`; };
  const toggle = li => { li.classList.toggle("done"); li.setAttribute("aria-checked", li.classList.contains("done")); const c = store.get("chk:" + slug, {}); c[li.dataset.k] = li.classList.contains("done"); store.set("chk:" + slug, c); upd(); };
  $$(".checklist li").forEach(li => { li.addEventListener("click", () => toggle(li)); li.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(li); } }); });
  $("#resetReq").addEventListener("click", () => { store.set("chk:" + slug, {}); $$(".checklist li").forEach(l => l.classList.remove("done")); upd(); });
  $("#printReq").addEventListener("click", () => window.print());
  upd();
  const m = makeMap($("#whereMap"), { center: [PALACIO.lat, PALACIO.lng], zoom: 16 });
  if (m) L.marker([PALACIO.lat, PALACIO.lng], { icon: pinIcon("<i class=ic style=-webkit-mask-image:url(img/icons/city-hall.png);mask-image:url(img/icons/city-hall.png)></i>") }).addTo(m).bindPopup(`<b>${t.donde.lugar}</b>`).openPopup();
};

/* ---------- Turnos ---------- */
const HORARIOS = ["07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00"];
const FERIADOS = ["2026-12-08", "2026-12-25", "2027-01-01"];
const ocupado = (fecha, h) => { // pseudo-aleatorio estable + turnos reales guardados
  const n = [...(fecha + h)].reduce((a, c) => a + c.charCodeAt(0), 0);
  return n % 4 === 0 || store.get("turnos", []).some(t => t.fecha === fecha && t.hora === h);
};

pages.turnos = (q) => {
  const conTurno = TRAMITES.filter(t => t.turno);
  const st = { step: q.ver === "mis" ? 0 : 1, tramite: q.tramite || "", fecha: "", hora: "", datos: {}, mes: new Date() };
  st.mes.setDate(1);
  main.innerHTML = phead("Turnos online", "Sacá tu turno para hacer trámites en el municipio. Rápido, simple y sin filas.", [["Turnos"]], "<i class=ic style=-webkit-mask-image:url(img/icons/calendar.png);mask-image:url(img/icons/calendar.png)></i>") + `
  <section class="section" style="padding-top:2.5rem"><div class="wrap" style="max-width:980px">
    <div class="chips" style="margin-bottom:1.2rem"><button class="chip" data-v="nuevo"><i class=ic style=-webkit-mask-image:url(img/icons/plus-math.png);mask-image:url(img/icons/plus-math.png)></i> Nuevo turno</button><button class="chip" data-v="mis"><i class=ic style=-webkit-mask-image:url(img/icons/opened-folder.png);mask-image:url(img/icons/opened-folder.png)></i> Mis turnos</button></div>
    <div id="tz"></div>
  </div></section>`;
  const tz = $("#tz");
  $$("[data-v]").forEach(b => b.addEventListener("click", () => { st.step = b.dataset.v === "mis" ? 0 : 1; draw(); }));

  const stepsBar = () => `<div class="wsteps">${["Trámite", "Fecha y hora", "Tus datos", "Confirmación"].map((n, i) => `<div class="wstep ${st.step === i + 1 ? "on" : st.step > i + 1 ? "ok" : ""}"><b>${st.step > i + 1 ? "✓" : i + 1}</b>${n}</div>`).join("")}</div>`;

  function draw() {
    $$("[data-v]").forEach(b => b.classList.toggle("on", (b.dataset.v === "mis") === (st.step === 0)));
    if (st.step === 0) return drawMis();
    let body = "", canNext = false;
    if (st.step === 1) {
      body = `<h2>¿Qué trámite vas a hacer?</h2><div class="optgrid">${conTurno.map(t => `<button class="opt ${st.tramite === t.slug ? "on" : ""}" data-t="${t.slug}"><span>${t.icon}</span><div><b>${t.titulo}</b><small>${cat(t.cat).nombre}</small></div></button>`).join("")}</div>`;
      canNext = !!st.tramite;
    } else if (st.step === 2) {
      const y = st.mes.getFullYear(), mo = st.mes.getMonth(), first = (new Date(y, mo, 1).getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate(), today = ymd(new Date());
      let cells = "";
      for (let i = 0; i < first; i++) cells += "<span></span>";
      for (let d = 1; d <= days; d++) {
        const dt = new Date(y, mo, d), k = ymd(dt), wd = dt.getDay(), dis = k <= today || wd === 0 || wd === 6 || FERIADOS.includes(k);
        cells += `<button class="cal__d ${st.fecha === k ? "on" : ""}" data-d="${k}" ${dis ? "disabled" : ""}>${d}</button>`;
      }
      const libres = st.fecha ? HORARIOS.filter(h => !ocupado(st.fecha, h)).length : 0;
      body = `<h2>Elegí fecha y horario</h2><p style="color:var(--gris)">Trámite: <b>${tramite(st.tramite).titulo}</b> · Centro de atención municipal</p>
        <div class="dt-wrap"><div><div class="cal__nav"><button class="icon-btn" id="mPrev" aria-label="Mes anterior">‹</button><b>${cap(st.mes.toLocaleDateString("es-AR", { month: "long", year: "numeric" }))}</b><button class="icon-btn" id="mNext" aria-label="Mes siguiente">›</button></div>
        <div class="cal">${["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map(d => `<div class="cal__h">${d}</div>`).join("")}${cells}</div></div>
        <div>${st.fecha ? `<h3>${fmtFecha(st.fecha, { weekday: "long", day: "numeric", month: "long" })}</h3><p style="color:var(--gris);font-size:.9rem">${libres} horarios disponibles</p><div class="slots">${HORARIOS.map(h => `<button class="slot ${st.hora === h ? "on" : ""}" data-h="${h}" ${ocupado(st.fecha, h) ? "disabled" : ""}>${h}</button>`).join("")}</div>` : `<div class="empty"><b><i class=ic style=-webkit-mask-image:url(img/icons/calendar.png);mask-image:url(img/icons/calendar.png)></i></b>Elegí un día disponible en el calendario.</div>`}</div></div>`;
      canNext = st.fecha && st.hora;
    } else if (st.step === 3) {
      const d = st.datos;
      body = `<h2>Completá tus datos</h2><form class="form" id="fDatos" novalidate>
        <div class="row"><div class="field"><label for="dNom">Nombre y apellido</label><input class="input" id="dNom" name="nombre" value="${esc(d.nombre || "")}" required autocomplete="name"><span class="err">Ingresá tu nombre completo</span></div>
        <div class="field"><label for="dDni">DNI</label><input class="input" id="dDni" name="dni" value="${esc(d.dni || "")}" required inputmode="numeric" pattern="[0-9]{7,8}" placeholder="Sin puntos"><span class="err">DNI de 7 u 8 números, sin puntos</span></div></div>
        <div class="row"><div class="field"><label for="dMail">Correo electrónico</label><input class="input" id="dMail" type="email" name="email" value="${esc(d.email || "")}" required autocomplete="email"><span class="err">Ingresá un correo válido</span></div>
        <div class="field"><label for="dTel">Celular</label><input class="input" id="dTel" name="tel" value="${esc(d.tel || "")}" required inputmode="tel" pattern="[0-9 \\-+]{8,}" placeholder="3572 000000"><span class="err">Ingresá un celular válido</span></div></div>
        <label style="display:flex;gap:.5rem;align-items:center;font-size:.9rem"><input type="checkbox" name="recordatorio" ${d.recordatorio !== false ? "checked" : ""}> Quiero recibir un recordatorio por WhatsApp el día anterior</label>
      </form>`;
      canNext = true;
    } else if (st.step === 4) {
      const t = st.confirmado;
      body = `<div style="text-align:center"><div class="success-ic">✓</div><h2>¡Turno confirmado!</h2><p style="color:var(--gris)">Te enviamos el comprobante a <b>${esc(t.email)}</b> <span class="demo">simulación</span></p></div>
        <div class="ticket"><small style="font-weight:800;color:var(--gris)">CÓDIGO DE TURNO</small><div class="ticket__code">${t.codigo}</div>
        <dl><dt>Trámite</dt><dd>${tramite(t.tramite).titulo}</dd><dt>Fecha</dt><dd>${fmtFecha(t.fecha, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</dd><dt>Hora</dt><dd>${t.hora} hs</dd><dt>Lugar</dt><dd>${(tramite(t.tramite).donde || PALACIO).lugar || PALACIO.nombre}</dd><dt>Titular</dt><dd>${esc(t.nombre)} · DNI ${esc(t.dni)}</dd></dl></div>
        <div style="display:flex;gap:.5rem;justify-content:center;margin-top:1.4rem;flex-wrap:wrap">
          <a class="btn btn--primary" target="_blank" rel="noopener" href="${calLink(t)}"><i class=ic style=-webkit-mask-image:url(img/icons/calendar-plus.png);mask-image:url(img/icons/calendar-plus.png)></i> Agendar en Google Calendar</a>
          <button class="btn btn--ghost" onclick="window.print()"><i class=ic style=-webkit-mask-image:url(img/icons/print.png);mask-image:url(img/icons/print.png)></i> Imprimir</button>
          <a class="btn btn--ghost" href="#/tramites/${t.tramite}">Ver requisitos</a></div>`;
    }
    tz.innerHTML = `<div class="wizard">${stepsBar()}<div class="wbody">${body}</div>${st.step < 4 ? `<div class="wfoot"><button class="btn btn--ghost" id="wBack" ${st.step === 1 ? "disabled" : ""}>← Volver</button><button class="btn btn--primary" id="wNext" ${canNext ? "" : "disabled"}>${st.step === 3 ? "Confirmar turno" : "Continuar →"}</button></div>` : ""}</div>`;
    bind();
  }
  function bind() {
    $$("[data-t]", tz).forEach(b => b.addEventListener("click", () => { st.tramite = b.dataset.t; st.fecha = st.hora = ""; draw(); }));
    $$("[data-d]", tz).forEach(b => b.addEventListener("click", () => { st.fecha = b.dataset.d; st.hora = ""; draw(); }));
    $$("[data-h]", tz).forEach(b => b.addEventListener("click", () => { st.hora = b.dataset.h; draw(); }));
    $("#mPrev", tz)?.addEventListener("click", () => { const now = new Date(); now.setDate(1); if (st.mes > now) { st.mes.setMonth(st.mes.getMonth() - 1); draw(); } });
    $("#mNext", tz)?.addEventListener("click", () => { st.mes.setMonth(st.mes.getMonth() + 1); draw(); });
    $("#wBack", tz)?.addEventListener("click", () => { st.step--; draw(); });
    $("#wNext", tz)?.addEventListener("click", () => {
      if (st.step === 3) {
        const f = $("#fDatos"); let ok = true;
        $$(".input", f).forEach(i => { const v = i.checkValidity() && i.value.trim().length > 2; i.closest(".field").classList.toggle("invalid", !v); if (!v) ok = false; });
        if (!ok) { toast("Revisá los datos marcados"); return; }
        const fd = Object.fromEntries(new FormData(f)); fd.recordatorio = !!fd.recordatorio; st.datos = fd;
        const turno = { ...fd, tramite: st.tramite, fecha: st.fecha, hora: st.hora, codigo: "PIL-" + Math.random().toString(36).slice(2, 7).toUpperCase(), creado: Date.now() };
        store.set("turnos", [...store.get("turnos", []), turno]); st.confirmado = turno; toast("Turno confirmado ✓");
      }
      st.step++; draw(); window.scrollTo({ top: 200, behavior: "smooth" });
    });
  }
  function drawMis() {
    tz.innerHTML = `<div class="card card__pad"><h2>Mis turnos</h2><p style="color:var(--gris)">Ingresá tu DNI para ver, reprogramar o cancelar tus turnos.</p>
      <form id="fMis" style="display:flex;gap:.6rem;max-width:460px"><input class="input" name="dni" required inputmode="numeric" placeholder="DNI sin puntos"><button class="btn btn--primary">Buscar</button></form><div id="misList" style="margin-top:1.4rem"></div></div>`;
    const show = dni => {
      const l = store.get("turnos", []).filter(t => t.dni === dni);
      $("#misList").innerHTML = l.length ? l.map(t => `<div class="myturn"><div><b>${tramite(t.tramite).icon} ${tramite(t.tramite).titulo}</b><br><small style="color:var(--gris)">${fmtFecha(t.fecha, { weekday: "long", day: "numeric", month: "long" })} · ${t.hora} hs · Código ${t.codigo}</small></div><div style="display:flex;gap:.4rem"><a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="${calLink(t)}"><i class=ic style=-webkit-mask-image:url(img/icons/calendar-plus.png);mask-image:url(img/icons/calendar-plus.png)></i> Agendar</a><button class="btn btn--sm" style="background:#FBE5E3;color:var(--rojo)" data-cancel="${t.codigo}">Cancelar</button></div></div>`).join("")
        : `<div class="empty"><b><i class=ic style=-webkit-mask-image:url(img/icons/opened-folder.png);mask-image:url(img/icons/opened-folder.png)></i></b>No encontramos turnos para ese DNI.<br><a href="#/turnos">Sacar un turno nuevo</a></div>`;
      $$("[data-cancel]").forEach(b => b.addEventListener("click", () => { if (!confirm("¿Cancelar este turno?")) return; store.set("turnos", store.get("turnos", []).filter(t => t.codigo !== b.dataset.cancel)); toast("Turno cancelado. ¡Gracias por avisar!"); show(dni); }));
    };
    $("#fMis").addEventListener("submit", e => { e.preventDefault(); show(e.target.dni.value.trim()); });
    const last = store.get("turnos", []).at(-1); if (last) { $("#fMis").dni.value = last.dni; show(last.dni); }
  }
  draw();
};
function calLink(t) {
  const d = t.fecha.replace(/-/g, ""), h = t.hora.replace(":", ""), [hh, mm] = t.hora.split(":").map(Number);
  const end = `${String(hh + (mm === 30 ? 1 : 0)).padStart(2, "0")}${mm === 30 ? "00" : "30"}`;
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent("Turno " + tramite(t.tramite).titulo + " – Municipalidad de Pilar")}&dates=${d}T${h}00/${d}T${end}00&ctz=America/Argentina/Cordoba&details=${encodeURIComponent("Código: " + t.codigo)}&location=${encodeURIComponent("Municipalidad de Pilar, Córdoba")}`;
}

/* ---------- Guía comercial ---------- */
pages.comercios = (q) => {
  let rubro = q.rubro || "Todos", texto = "", sel = q.id || null;
  main.innerHTML = phead("Guía comercial de Pilar", "Encontrá comercios y servicios de la ciudad en el mapa y llegá con Google Maps. ¿Tenés un comercio? Registralo gratis.", [["Comercios"]], "<i class=ic style=-webkit-mask-image:url(img/icons/marker.png);mask-image:url(img/icons/marker.png)></i>", { src: "img/secciones/comercios.jpg", alt: "Pago con el celular en un posnet de un comercio", caption: "Comercios de Pilar" }) + `
  <section class="section" style="padding-top:1.5rem"><div class="wrap">
    <div class="toolbar" style="justify-content:space-between"><div class="chips" id="rchips">${["Todos", ...RUBROS.map(r => r.id)].map(r => `<button class="chip ${r === rubro ? "on" : ""}" data-r="${r}">${r === "Todos" ? "Todos" : rubroIcon(r) + " " + r}</button>`).join("")}</div>
      <button class="btn btn--sun" id="altaBtn"><i class=ic style=-webkit-mask-image:url(img/icons/plus-math.png);mask-image:url(img/icons/plus-math.png)></i> Registrar mi comercio</button></div>
    <div class="biz-layout">
      <div class="biz-list"><div class="biz-list__head"><input class="input" id="bq" type="search" placeholder="Buscar por nombre, rubro o dirección…"><small id="bcount" style="color:var(--gris);font-weight:700"></small></div><div class="biz-list__items" id="blist"></div></div>
      <div class="biz-map"><div id="bizMap"></div><div class="map-legend"><i class=dot></i> Comercio <i class="dot dot--new"></i> Recién registrado</div></div>
    </div>
  </div></section>`;
  const m = makeMap($("#bizMap"), { zoom: 15, scrollWheelZoom: true });
  const layer = m ? L.layerGroup().addTo(m) : null, markers = {};
  const nuevos = new Set(store.get("comercios", []).map(c => c.id));

  const card = c => `<div class="biz ${sel === c.id ? "on" : ""}" data-id="${c.id}"><div class="biz__ic">${rubroIcon(c.rubro)}</div><div style="min-width:0">
    <h3>${esc(c.nombre)} ${nuevos.has(c.id) ? '<span class="pill pill--sun">Nuevo</span>' : ""}</h3><p>${esc(c.rubro)} · ${esc(c.dir)}</p>${c.horario ? `<p><i class=ic style=-webkit-mask-image:url(img/icons/clock.png);mask-image:url(img/icons/clock.png)></i> ${esc(c.horario)}</p>` : ""}
    <div class="biz__acts"><a class="btn btn--primary btn--sm" target="_blank" rel="noopener" href="${esc(c.mapsUrl || gmapsDir(c.lat, c.lng))}"><i class=ic style=-webkit-mask-image:url(img/icons/route.png);mask-image:url(img/icons/route.png)></i> Cómo llegar</a>${c.tel ? `<a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://wa.me/549${esc(c.tel.replace(/\D/g, ""))}">WhatsApp</a>` : ""}</div></div></div>`;
  const popup = c => `<div class="pop"><h4>${rubroIcon(c.rubro)} ${esc(c.nombre)}</h4><p>${esc(c.desc || c.rubro)}<br><i class=ic style=-webkit-mask-image:url(img/icons/marker.png);mask-image:url(img/icons/marker.png)></i> ${esc(c.dir)}</p><a class="btn btn--primary btn--sm" target="_blank" rel="noopener" href="${esc(c.mapsUrl || gmapsDir(c.lat, c.lng))}">Cómo llegar en Google Maps</a></div>`;

  function draw(fit) {
    const l = getComercios().filter(c => (rubro === "Todos" || c.rubro === rubro) && norm(c.nombre + c.rubro + c.dir + (c.desc || "")).includes(norm(texto)));
    $("#bcount").textContent = `${l.length} ${l.length === 1 ? "comercio" : "comercios"}`;
    $("#blist").innerHTML = l.length ? l.map(card).join("") : `<div class="empty"><b><i class=ic style=-webkit-mask-image:url(img/icons/shop.png);mask-image:url(img/icons/shop.png)></i></b>No hay comercios con ese filtro.</div>`;
    if (layer) {
      layer.clearLayers();
      l.forEach(c => { markers[c.id] = L.marker([c.lat, c.lng], { icon: pinIcon(rubroIcon(c.rubro), sel === c.id ? "pin--sel" : nuevos.has(c.id) ? "pin--new" : "") }).addTo(layer).bindPopup(popup(c)).on("click", () => select(c.id, false)); });
      if (fit && l.length > 1 && !sel) m.fitBounds(L.latLngBounds(l.map(c => [c.lat, c.lng])).pad(.2));
    }
    $$(".biz", $("#blist")).forEach(el => el.addEventListener("click", e => { if (!e.target.closest("a")) select(el.dataset.id, true); }));
  }
  function select(id, fly) {
    sel = id; draw(false);
    const c = getComercios().find(x => x.id === id); if (!c) return;
    if (m) { if (fly) m.flyTo([c.lat, c.lng], 17, { duration: .6 }); setTimeout(() => markers[id]?.openPopup(), fly ? 650 : 0); }
    const el = $(`.biz[data-id="${id}"]`), box = $("#blist"); if (el && box) box.scrollTo({ top: el.offsetTop - box.offsetTop - 8, behavior: "smooth" });
  }
  $("#rchips").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; rubro = b.dataset.r; sel = null; $$(".chip", $("#rchips")).forEach(x => x.classList.toggle("on", x === b)); draw(true); });
  $("#bq").addEventListener("input", e => { texto = e.target.value; draw(true); });
  $("#altaBtn").addEventListener("click", () => altaComercio(c => { nuevos.add(c.id); rubro = "Todos"; texto = ""; $("#bq").value = ""; $$(".chip", $("#rchips")).forEach(x => x.classList.toggle("on", x.dataset.r === "Todos")); select(c.id, true); }));
  draw(!sel);
  if (sel) setTimeout(() => select(sel, true), 300);
  if (q.alta) setTimeout(() => $("#altaBtn").click(), 200);
};

function parseMapsLink(s) {
  const pats = [/@(-?\d+\.\d+),\s*(-?\d+\.\d+)/, /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /[?&](?:q|query|ll|destination|center)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i, /^\s*(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\s*$/];
  for (const p of pats) { const r = s.match(p); if (r) return [parseFloat(r[1]), parseFloat(r[2])]; }
  return null;
}

function altaComercio(onDone) {
  const st = { paso: 1, pos: null, data: {} };
  let pick = null, mk = null;
  const draw = () => {
    const d = st.data;
    openModal(`<div class="stepper"><div class="on"></div><div class="${st.paso > 1 ? "on" : ""}"></div><div class="${st.paso > 2 ? "on" : ""}"></div></div>
    ${st.paso === 1 ? `<h2><i class=ic style=-webkit-mask-image:url(img/icons/shop.png);mask-image:url(img/icons/shop.png)></i> Registrá tu comercio</h2><p style="color:var(--gris)">Paso 1 de 3 · Datos del comercio</p>
      <form class="form" id="fa" novalidate>
        <div class="field"><label>Nombre del comercio *</label><input class="input" name="nombre" required value="${esc(d.nombre || "")}"><span class="err">Campo obligatorio</span></div>
        <div class="row"><div class="field"><label>Rubro *</label><select class="input select" name="rubro" required>${RUBROS.map(r => `<option ${d.rubro === r.id ? "selected" : ""}>${r.id}</option>`).join("")}</select></div>
        <div class="field"><label>Dirección *</label><input class="input" name="dir" required value="${esc(d.dir || "")}" placeholder="Calle y número"><span class="err">Campo obligatorio</span></div></div>
        <div class="row"><div class="field"><label>Teléfono / WhatsApp</label><input class="input" name="tel" inputmode="tel" value="${esc(d.tel || "")}" placeholder="3572 000000"></div>
        <div class="field"><label>Horario</label><input class="input" name="horario" value="${esc(d.horario || "")}" placeholder="Lun a sáb 9–13 y 17–21"></div></div>
        <div class="field"><label>Descripción breve</label><textarea class="input" name="desc" rows="2" maxlength="160">${esc(d.desc || "")}</textarea></div>
      </form>
      <div style="display:flex;justify-content:flex-end;margin-top:1rem"><button class="btn btn--primary" id="aNext">Continuar → Ubicación</button></div>`
    : st.paso === 2 ? `<h2><i class=ic style=-webkit-mask-image:url(img/icons/marker.png);mask-image:url(img/icons/marker.png)></i> ¿Dónde está tu comercio?</h2><p style="color:var(--gris)">Paso 2 de 3 · Tocá el mapa para marcar la ubicación, usá tu ubicación actual o pegá un enlace de Google Maps.</p>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.7rem"><button class="btn btn--ghost btn--sm" id="geo"><i class=ic style=-webkit-mask-image:url(img/icons/define-location.png);mask-image:url(img/icons/define-location.png)></i> Usar mi ubicación</button>
        <input class="input" id="gl" placeholder="Pegá un enlace de Google Maps o coordenadas (-31.67, -63.87)" style="flex:1;min-width:220px;padding:.45rem .8rem"><button class="btn btn--ghost btn--sm" id="glBtn">Ubicar</button></div>
      <div class="pickmap" id="pick"></div><div class="pickinfo" id="pinfo">${st.pos ? "" : "Todavía no marcaste la ubicación."}</div>
      <div style="display:flex;justify-content:space-between;margin-top:1rem"><button class="btn btn--ghost" id="aBack">← Volver</button><button class="btn btn--primary" id="aNext" ${st.pos ? "" : "disabled"}>Continuar →</button></div>`
    : `<h2><i class=ic style=-webkit-mask-image:url(img/icons/checked.png);mask-image:url(img/icons/checked.png)></i> Revisá y publicá</h2><p style="color:var(--gris)">Paso 3 de 3</p>
      <div class="card card__pad" style="display:flex;gap:1rem;align-items:flex-start"><div class="biz__ic" style="width:56px;height:56px;border-radius:14px;background:var(--lila);display:grid;place-items:center;font-size:1.6rem">${rubroIcon(d.rubro)}</div>
      <div><h3 style="margin:0">${esc(d.nombre)}</h3><p style="margin:.2rem 0;color:var(--gris)">${esc(d.rubro)} · ${esc(d.dir)}</p>${d.horario ? `<p style="margin:0"><i class=ic style=-webkit-mask-image:url(img/icons/clock.png);mask-image:url(img/icons/clock.png)></i> ${esc(d.horario)}</p>` : ""}${d.tel ? `<p style="margin:0"><i class=ic style=-webkit-mask-image:url(img/icons/phone.png);mask-image:url(img/icons/phone.png)></i> ${esc(d.tel)}</p>` : ""}<p style="margin:.3rem 0 0;font-size:.85rem;color:var(--gris)"><i class=ic style=-webkit-mask-image:url(img/icons/marker.png);mask-image:url(img/icons/marker.png)></i> ${st.pos[0].toFixed(5)}, ${st.pos[1].toFixed(5)}</p></div></div>
      <label style="display:flex;gap:.5rem;align-items:flex-start;font-size:.9rem;margin-top:1rem"><input type="checkbox" id="tyc"> Declaro que los datos son correctos y acepto que se publiquen en la Guía Comercial municipal.</label>
      <div class="note note--info"><span><i class=ic style=-webkit-mask-image:url(img/icons/info.png);mask-image:url(img/icons/info.png)></i></span><div>En el sistema real, el municipio valida la habilitación antes de publicarlo. En este prototipo se publica al instante y se guarda en este navegador.</div></div>
      <div style="display:flex;justify-content:space-between;margin-top:1rem"><button class="btn btn--ghost" id="aBack">← Volver</button><button class="btn btn--sun" id="aPub" disabled>Publicar comercio</button></div>`}`);

    $("#aBack")?.addEventListener("click", () => { st.paso--; draw(); });
    if (st.paso === 1) $("#aNext").addEventListener("click", () => {
      const f = $("#fa"); let ok = true;
      $$("[required]", f).forEach(i => { const v = i.value.trim().length > 1; i.closest(".field").classList.toggle("invalid", !v); if (!v) ok = false; });
      if (!ok) return; st.data = Object.fromEntries(new FormData(f)); st.paso = 2; draw();
    });
    if (st.paso === 2) {
      pick = makeMap($("#pick"), { zoom: 15, scrollWheelZoom: true });
      const set = (ll, fly = true) => {
        st.pos = [ll[0], ll[1]];
        if (pick) { if (mk) mk.setLatLng(ll); else mk = L.marker(ll, { draggable: true, icon: pinIcon(rubroIcon(st.data.rubro), "pin--new") }).addTo(pick).on("dragend", e => { const p = e.target.getLatLng(); set([p.lat, p.lng], false); }); if (fly) pick.flyTo(ll, 17, { duration: .5 }); }
        $("#pinfo").innerHTML = `✓ Ubicación marcada: <b>${ll[0].toFixed(5)}, ${ll[1].toFixed(5)}</b> · Podés arrastrar el pin para ajustar.`;
        $("#aNext").disabled = false;
      };
      mk = null;
      if (pick) pick.on("click", e => set([e.latlng.lat, e.latlng.lng], false));
      if (st.pos) set(st.pos);
      $("#geo").addEventListener("click", () => { if (!navigator.geolocation) return toast("Tu navegador no permite ubicación"); toast("Buscando tu ubicación…"); navigator.geolocation.getCurrentPosition(p => set([p.coords.latitude, p.coords.longitude]), () => toast("No pudimos obtener tu ubicación")); });
      $("#glBtn").addEventListener("click", () => {
        const v = $("#gl").value.trim(), ll = parseMapsLink(v);
        if (ll) { set(ll); st.data.mapsUrl = /^https?:\/\//.test(v) ? v : ""; toast("Ubicación tomada del enlace"); }
        else if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl)/.test(v)) { st.data.mapsUrl = v; toast("Enlace guardado para “Cómo llegar”. Marcá además el punto en el mapa."); }
        else toast("No reconocimos el enlace. Marcá el punto en el mapa.");
      });
      $("#aNext").addEventListener("click", () => { st.paso = 3; draw(); });
    }
    if (st.paso === 3) {
      $("#tyc").addEventListener("change", e => ($("#aPub").disabled = !e.target.checked));
      $("#aPub").addEventListener("click", () => {
        const c = { id: "u" + Date.now(), ...st.data, lat: st.pos[0], lng: st.pos[1] };
        store.set("comercios", [...store.get("comercios", []), c]);
        openModal(`<div style="text-align:center"><div class="success-ic">✓</div><h2>¡Tu comercio ya está en el mapa!</h2><p style="color:var(--gris)">Los vecinos pueden encontrar <b>${esc(c.nombre)}</b> y llegar con Google Maps.</p><button class="btn btn--primary" data-close>Ver en el mapa</button></div>`);
        toast("Comercio publicado ✓");
        if (location.hash.startsWith("#/comercios")) onDone && onDone(c); else location.hash = `#/comercios?id=${c.id}`;
      });
    }
  };
  draw();
}

/* ---------- Reclamos ---------- */
pages.reclamos = () => {
  const tipos = [["<i class=ic style=-webkit-mask-image:url(img/icons/light-on.png);mask-image:url(img/icons/light-on.png)></i>", "Alumbrado"], ["<i class=ic style=-webkit-mask-image:url(img/icons/road.png);mask-image:url(img/icons/road.png)></i>", "Baches / calles"], ["<i class=ic style=-webkit-mask-image:url(img/icons/trash.png);mask-image:url(img/icons/trash.png)></i>", "Residuos"], ["<i class=ic style=-webkit-mask-image:url(img/icons/deciduous-tree.png);mask-image:url(img/icons/deciduous-tree.png)></i>", "Poda / espacios verdes"], ["<i class=ic style=-webkit-mask-image:url(img/icons/water-pipe.png);mask-image:url(img/icons/water-pipe.png)></i>", "Agua / cloacas"], ["<i class=ic style=-webkit-mask-image:url(img/icons/dog.png);mask-image:url(img/icons/dog.png)></i>", "Animales sueltos"], ["<i class=ic style=-webkit-mask-image:url(img/icons/traffic-light.png);mask-image:url(img/icons/traffic-light.png)></i>", "Tránsito / señalización"], ["<i class=ic style=-webkit-mask-image:url(img/icons/speech-bubble.png);mask-image:url(img/icons/speech-bubble.png)></i>", "Otro"]];
  let tipo = "", pos = null, mk = null;
  main.innerHTML = phead("Reclamos y sugerencias", "Contanos qué pasa en tu barrio. Marcá el lugar en el mapa y seguí el estado de tu reclamo.", [["Servicios"], ["Reclamos"]], "<i class=ic style=-webkit-mask-image:url(img/icons/megaphone.png);mask-image:url(img/icons/megaphone.png)></i>", { src: "img/secciones/reclamos.jpg", alt: "Persona enviando un reclamo desde el celular", pos: "60% 50%" }) + `
  <div class="wrap layout"><div class="panel">
    <h2><i>1</i>¿Qué tipo de reclamo es?</h2><div class="optgrid" id="rtipos">${tipos.map(t => `<button class="opt" data-t="${t[1]}"><span>${t[0]}</span><b>${t[1]}</b></button>`).join("")}</div>
    <h2 style="margin-top:2rem"><i>2</i>¿Dónde?</h2><p style="color:var(--gris);margin-top:-.4rem">Tocá el mapa para marcar el lugar exacto.</p><div class="pickmap" id="rmap"></div><div class="pickinfo" id="rinfo"></div>
    <h2 style="margin-top:2rem"><i>3</i>Contanos más</h2>
    <form class="form" id="rform" novalidate>
      <div class="field"><label>Descripción *</label><textarea class="input" name="desc" rows="3" required placeholder="Ej: la luminaria de la esquina no funciona desde hace una semana"></textarea><span class="err">Describí el problema</span></div>
      <div class="row"><div class="field"><label>Nombre</label><input class="input" name="nombre"></div><div class="field"><label>Celular o correo (para avisarte)</label><input class="input" name="contacto"></div></div>
      <div class="field"><label>Foto (opcional)</label><input class="input" type="file" accept="image/*" name="foto"></div>
      <button class="btn btn--primary">Enviar reclamo</button>
    </form></div>
    <aside class="aside"><div class="card card__pad"><h3>Seguí tu reclamo</h3><form id="rseg" style="display:flex;gap:.5rem"><input class="input" name="n" placeholder="N° de reclamo"><button class="btn btn--primary btn--sm">Ver</button></form><div id="rsegOut" style="margin-top:1rem"></div></div>
    <div class="card card__pad side-list"><h3 style="font-size:1rem">Mis reclamos</h3><div id="rmis"></div></div></aside></div>`;
  const m = makeMap($("#rmap"), { zoom: 15, scrollWheelZoom: true });
  if (m) m.on("click", e => { pos = e.latlng; if (mk) mk.setLatLng(pos); else mk = L.marker(pos, { icon: pinIcon("<i class=ic style=-webkit-mask-image:url(img/icons/megaphone.png);mask-image:url(img/icons/megaphone.png)></i>", "pin--new") }).addTo(m); $("#rinfo").textContent = `✓ Lugar marcado (${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)})`; });
  $("#rtipos").addEventListener("click", e => { const b = e.target.closest(".opt"); if (!b) return; tipo = b.dataset.t; $$(".opt", $("#rtipos")).forEach(x => x.classList.toggle("on", x === b)); });
  const estados = ["Recibido", "Asignado a cuadrilla", "En proceso", "Resuelto"];
  const showMis = () => { const l = store.get("reclamos", []); $("#rmis").innerHTML = l.length ? l.slice().reverse().map(r => `<a href="#" data-n="${r.n}"><span><i class=ic style=-webkit-mask-image:url(img/icons/document.png);mask-image:url(img/icons/document.png)></i></span>${r.n} · ${r.tipo}</a>`).join("") : '<p style="color:var(--gris);font-size:.9rem;margin:0">Todavía no enviaste reclamos.</p>'; $$("[data-n]", $("#rmis")).forEach(a => a.addEventListener("click", e => { e.preventDefault(); seguir(a.dataset.n); })); };
  const seguir = n => {
    const r = store.get("reclamos", []).find(x => x.n === n.trim().toUpperCase());
    if (!r) { $("#rsegOut").innerHTML = '<p style="color:var(--rojo);font-weight:700">No encontramos ese número.</p>'; return; }
    const e = Math.min(3, Math.floor((Date.now() - r.t) / 60000)); // avanza 1 estado por minuto (demo)
    $("#rsegOut").innerHTML = `<b>${r.n}</b> · ${r.tipo}<ol class="steps" style="margin-top:.8rem">${estados.map((s, i) => `<li style="${i > e ? "opacity:.35" : ""}"><div><b>${s}</b></div></li>`).join("")}</ol>`;
  };
  $("#rseg").addEventListener("submit", e => { e.preventDefault(); seguir(e.target.n.value); });
  $("#rform").addEventListener("submit", e => {
    e.preventDefault(); const f = e.target;
    if (!tipo) return toast("Elegí el tipo de reclamo");
    if (!pos) return toast("Marcá el lugar en el mapa");
    const ok = f.desc.value.trim().length > 5; f.desc.closest(".field").classList.toggle("invalid", !ok); if (!ok) return;
    const r = { n: "R-" + Math.floor(Math.random() * 900000 + 100000), tipo, desc: f.desc.value, lat: pos.lat, lng: pos.lng, t: Date.now() };
    store.set("reclamos", [...store.get("reclamos", []), r]);
    openModal(`<div style="text-align:center"><div class="success-ic">✓</div><h2>Reclamo recibido</h2><p>Tu número de seguimiento es</p><div class="ticket__code">${r.n}</div><p style="color:var(--gris);margin-top:1rem">Te avisaremos cuando cambie de estado.</p><button class="btn btn--primary" data-close>Entendido</button></div>`);
    f.reset(); tipo = ""; $$(".opt", $("#rtipos")).forEach(x => x.classList.remove("on")); showMis(); seguir(r.n);
  });
  showMis();
};

/* ---------- Noticias, agenda, servicios, municipio, contacto ---------- */
pages.noticias = () => {
  const cats = ["Todas", ...new Set(NOTICIAS.map(n => n.cat))]; let c = "Todas";
  main.innerHTML = phead("Noticias", "Lo que pasa en Pilar.", [["Noticias"]], "<i class=ic style=-webkit-mask-image:url(img/icons/news.png);mask-image:url(img/icons/news.png)></i>") + `<section class="section" style="padding-top:2rem"><div class="wrap"><div class="chips" id="nch" style="margin-bottom:1.5rem">${cats.map(x => `<button class="chip ${x === c ? "on" : ""}" data-c="${x}">${x}</button>`).join("")}</div><div class="grid g3" id="nl"></div></div></section>`;
  const draw = () => $("#nl").innerHTML = NOTICIAS.filter(n => c === "Todas" || n.cat === c).map(newsCard).join("");
  $("#nch").addEventListener("click", e => { const b = e.target.closest(".chip"); if (!b) return; c = b.dataset.c; $$(".chip", $("#nch")).forEach(x => x.classList.toggle("on", x === b)); draw(); });
  draw();
};
pages.noticia = (q, id) => {
  const n = NOTICIAS.find(x => x.id == id); if (!n) return pages.notfound();
  main.innerHTML = phead(n.titulo, n.bajada, [["Noticias", "#/noticias"], [n.cat]]) + `<div class="wrap layout"><article class="panel prose"><div class="news__img" style="background:${n.color};border-radius:12px;margin-bottom:1.4rem">${n.icon}</div><time style="color:var(--gris);font-weight:800">${fmtFecha(n.fecha)}</time><p style="margin-top:1rem">${n.cuerpo}</p><p>${n.cuerpo}</p></article>
  <aside class="aside"><div class="card card__pad side-list"><h3 style="font-size:1rem">Más noticias</h3>${NOTICIAS.filter(x => x.id !== n.id).slice(0, 4).map(x => `<a href="#/noticias/${x.id}"><span>${x.icon}</span>${x.titulo}</a>`).join("")}</div></aside></div>`;
};
pages.agenda = () => { main.innerHTML = phead("Agenda de eventos", "Actividades culturales, deportivas y comunitarias.", [["Turismo"], ["Agenda"]], "<i class=ic style=-webkit-mask-image:url(img/icons/calendar.png);mask-image:url(img/icons/calendar.png)></i>") + `<section class="section" style="padding-top:2rem"><div class="wrap grid g2">${AGENDA.map(eventCard).join("")}</div></section>`; };
pages.servicio = (q, id) => {
  const s = SERVICIOS[id]; if (!s) return pages.notfound();
  main.innerHTML = phead(s.titulo, s.texto, [["Servicios"], [s.titulo]], s.icon, s.foto ? { src: `img/secciones/${s.foto.n}.jpg`, alt: s.foto.alt, pos: s.foto.pos } : null) + `<div class="wrap layout"><div class="panel"><h2><i><i class=ic style=-webkit-mask-image:url(img/icons/pin.png);mask-image:url(img/icons/pin.png)></i></i>Información</h2>${s.items.map(i => `<div class="kv" style="padding:.8rem 0;border-bottom:1px solid var(--linea)"><i>•</i><div><b>${i[0]}</b><br><span style="color:var(--gris)">${i[1]}</span></div></div>`).join("")}
  <div class="note note--info"><span><i class=ic style=-webkit-mask-image:url(img/icons/maintenance.png);mask-image:url(img/icons/maintenance.png)></i></span><div>Sección modelo: lista para completar con información oficial.</div></div></div>
  <aside class="aside"><div class="cta-box"><h3>¿Algo no funciona?</h3><p>Hacé tu reclamo y seguí su estado online.</p><a class="btn btn--sun btn--block" href="#/reclamos"><i class=ic style=-webkit-mask-image:url(img/icons/megaphone.png);mask-image:url(img/icons/megaphone.png)></i> Hacer un reclamo</a></div></aside></div>`;
};
/* ---------- Historia de Pilar (fuente: Wikipedia, CC BY-SA 4.0) ---------- */
const HIST = {
  datos: [["1876", "Año de fundación"], ["18.539", "Habitantes (Censo 2022)"], ["10,8 km²", "Superficie"], ["330 m", "Altitud sobre el nivel del mar"], ["45 km", "Al sudeste de Córdoba capital"], ["Pilarense", "Gentilicio"]],
  hitos: [
    ["Antes de 1573", "Tierra de comechingones y sanavirones", "Las márgenes del río Segundo estaban habitadas por comechingones y sanavirones. En la zona hay importantes yacimientos arqueológicos con herramientas y artesanías de estas culturas. Sus habitantes llamaban al paraje <b>Umarasacate</b>."],
    ["Siglo XVI", "Llegan los conquistadores", "Hay pruebas de un caserío en el lugar cuando llegaron los primeros españoles. Se cree que parte de la expedición que fundó Córdoba recorrió estas tierras rumbo al océano Atlántico. Poco después fueron repartidas entre compañeros de armas de Jerónimo Luis de Cabrera, fundador de Córdoba."],
    ["Siglo XVII", "La merced de Umeresacat", "Las tierras se otorgaron en merced, por dos vidas, a Juan Martín Ximénez de Betancur (m. 1643), vecino de Córdoba del Tucumán, mencionado como I Señor del Mayorazgo de Umeresacat. Comprendían el antiguo asiento indígena sobre la costa del río, en el camino entre Córdoba y Santa Fe. La segunda vida recayó en su hijo, el alférez Juan Martín de Betancur."],
    ["14 de agosto de 1819", "Belgrano acampa en Pilar", "El general Manuel Belgrano y su ejército acamparon a metros de la localidad. La capilla que alguna vez le sirvió de asilo lo recuerda con numerosas placas, y cada 20 de junio se le rinden honores."],
    ["1876", "Fundación de Pilar", "Se funda la localidad, que toma el nombre de la Virgen del Pilar, su patrona."],
    ["Siglo XX", "Restauración de la capilla histórica", "A principios del siglo se restaura la capilla Nuestra Señora del Pilar, hoy símbolo de la ciudad y presente en su escudo."],
    ["Hoy", "Una ciudad que crece junto al río", "Pilar forma con Río Segundo, separadas solo por el río Xanaes, el aglomerado urbano Río Segundo–Pilar. Su ubicación sobre la Ruta Nacional 9 atrajo industrias alimentarias y cerealeras al parque industrial municipal."],
  ],
  censos: [[1980, 7026], [1991, 9172], [2001, 12488], [2010, 14809], [2022, 18539]],
  lluvia: [112.5, 112.1, 97.5, 64.9, 23.9, 7.0, 6.1, 8.1, 28.1, 76.3, 98.9, 118.4],
  temp: [23.7, 22.1, 20.6, 17.3, 13.7, 10.6, 9.6, 12.0, 14.9, 18.2, 21.1, 23.3],
  escuelas: {
    "Primera infancia": ["Sala Cuna Suyai"],
    "Primarias": ["Escuela Juan Bautista Bustos", "Centro Educativo Zenón López", "Centro Educativo María Josefa González Casero", "Instituto Católico Nuestra Señora del Pilar"],
    "Secundarias": ["I.P.E.A. y M. N.º 243 Eduardo Olivera", "Instituto Secundario Pellegrini", "Instituto Provincial de Enseñanza Lagunilla", "Instituto Nuestra Señora del Pilar", "CENMA N.º 161 Anexo Pilar", "IPEM N.º 436 (ex IPEM N.º 156 José Manuel Estrada, Anexo Pilar)"],
  },
  medios: [["FM TGUA Rock", "106.5 MHz"], ["FM Top Pilar", "97.7 MHz"], ["SSQH Digital", "Diario digital"]],
};
function historiaHTML() {
  const max = Math.max(...HIST.censos.map(c => c[1])), maxLl = Math.max(...HIST.lluvia);
  const meses = ["E", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
  return `
  <section class="section section--lila anchor" id="historia"><div class="wrap">
    <div class="hist-intro">
      <div><span class="kicker">Nuestra ciudad</span><h2>Historia de Pilar</h2>
        <p class="prose">Pilar es una ciudad del departamento Río Segundo, en la provincia de Córdoba, a unos 45 kilómetros al sudeste de la capital. Está a la vera de la Ruta Nacional 9 y la separa de la vecina Río Segundo solo el curso del río Segundo o Xanaes. Con ella forma un único aglomerado urbano.</p></div>
      <div class="hist-datos">${HIST.datos.map(d => `<div><b>${d[0]}</b><span>${d[1]}</span></div>`).join("")}</div>
    </div>

    <h3 class="hist-h">Línea de tiempo</h3>
    <ol class="timeline">${HIST.hitos.map((h, i) => `<li class="tl" style="--d:${i * 80}ms"><span class="tl__when">${h[0]}</span><div class="tl__card"><h4>${h[1]}</h4><p>${h[2]}</p></div></li>`).join("")}</ol>

    <div class="grid g2 hist-cards">
      <article class="card card__pad"><span class="kicker">Toponimia</span><h3>De Umarasacate a Pilar</h3>
        <p>El nombre primitivo del lugar fue <b>Umarasacate</b> (también <i>Umarsacate</i> o <i>Umeresacat</i>), una voz de origen sanavirón. El sufijo <b>-sacat</b> designa un pueblo o asiento indígena, como en Sinsacate, Salsacate o la vecina Costa Sacate.</p>
        <p style="margin:0">La denominación actual honra a la <b>Virgen del Pilar</b>, patrona de la localidad, cuya fiesta se celebra el <b>12 de octubre</b>.</p></article>
      <article class="card card__pad"><span class="kicker">Población</span><h3>Una ciudad que crece</h3>
        <p>En el Censo 2022 Pilar tenía <b>18.539 habitantes</b>, un <b>20,3 % más</b> que en 2010.</p>
        <div class="bars">${HIST.censos.map(c => `<div class="bar"><span>${c[0]}</span><div><i style="width:${(c[1] / max * 100).toFixed(1)}%"></i></div><b>${c[1].toLocaleString("es-AR")}</b></div>`).join("")}</div>
        <small style="color:var(--gris)">Fuente: censos nacionales del INDEC.</small></article>
    </div>

    <article class="card card__pad hist-clima"><div class="hist-clima__head"><div><span class="kicker">Clima</span><h3>Templado, con veranos lluviosos</h3>
      <p>Temperatura media anual de <b>17,3 °C</b> y <b>753,8 mm</b> de lluvia por año, concentrada entre octubre y marzo.</p></div>
      <div class="hist-clima__kpi"><div><b>24,2 °C</b><span>Máxima media</span></div><div><b>11,6 °C</b><span>Mínima media</span></div><div><b>42,5 °C</b><span>Récord máximo</span></div><div><b>−7,3 °C</b><span>Récord mínimo</span></div></div></div>
      <div class="rain" role="img" aria-label="Lluvia media mensual en milímetros">${HIST.lluvia.map((v, i) => `<div class="rain__m" title="${v.toLocaleString("es-AR")} mm · ${HIST.temp[i].toLocaleString("es-AR")} °C"><small>${Math.round(v)}</small><div><i style="height:${(v / maxLl * 100).toFixed(1)}%"></i></div><span>${meses[i]}</span></div>`).join("")}</div>
      <small style="color:var(--gris)">Lluvia media mensual (mm). Estación Pilar Observatorio, período 1991–2020. Fuente: Servicio Meteorológico Nacional.</small></article>

    <div class="grid g2 hist-cards">
      <details class="acc"><summary>Instituciones educativas</summary><div>${Object.entries(HIST.escuelas).map(([n, l]) => `<p style="margin:.2rem 0 .3rem"><b>${n}</b></p><ul class="hist-list">${l.map(x => `<li>${x}</li>`).join("")}</ul>`).join("")}</div></details>
      <details class="acc"><summary>Medios de comunicación</summary><div><ul class="hist-list">${HIST.medios.map(m => `<li><b>${m[0]}</b> · ${m[1]}</li>`).join("")}</ul></div></details>
    </div>
    <p class="hist-src">Fuente: artículo <a href="https://es.wikipedia.org/wiki/Pilar_(C%C3%B3rdoba)" target="_blank" rel="noopener">«Pilar (Córdoba)»</a> de Wikipedia, adaptado bajo licencia <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</p>
  </div></section>`;
}
pages.municipio = () => {
  main.innerHTML = phead("Municipio", "Conocé quiénes trabajan para la ciudad y accedé a la información pública.", [["Municipio"]], "<i class=ic style=-webkit-mask-image:url(img/icons/city-hall.png);mask-image:url(img/icons/city-hall.png)></i>", { src: "img/secciones/municipio.jpg", alt: "Fachada del Palacio Municipal de Pilar", caption: "Palacio Municipal · Pilar, Córdoba" }) + `
  <section class="section anchor" id="intendencia" style="padding-top:2.5rem"><div class="wrap grid g2" style="align-items:center">
    <div><span class="kicker">Intendencia</span><h2>Nombre del Intendente</h2><p class="prose">Mensaje institucional del intendente para los vecinos. Este espacio se completa con la biografía, los ejes de gestión y los canales de contacto directo.</p><a class="btn btn--primary" href="#/contacto">Escribir a Intendencia</a></div>
    <div class="card" style="aspect-ratio:4/3;display:grid;place-items:center;background:var(--violeta)"><img src="img/logo-blanco.png" alt="" style="width:70%"></div></div></section>
  <section class="section section--lila anchor" id="gabinete"><div class="wrap"><span class="kicker">Equipo</span><h2>Gabinete</h2><div class="grid g4" style="margin-top:1.5rem">
    ${["Gobierno", "Hacienda", "Obras y Servicios Públicos", "Desarrollo Social", "Salud", "Cultura y Turismo", "Deportes", "Ambiente"].map(a => `<div class="card person"><div class="avatar">${a[0]}</div><b>Secretaría de ${a}</b><br><small>Nombre del funcionario</small></div>`).join("")}</div></div></section>
  <section class="section anchor" id="concejo"><div class="wrap grid g2">
    <div><span class="kicker">Poder legislativo</span><h2>Concejo Deliberante</h2><p>Sesiones ordinarias cada 15 días. Las sesiones son públicas.</p><a class="btn btn--ghost" href="#" onclick="return false">Ver ordenanzas</a></div>
    <div class="anchor" id="boletin"><span class="kicker">Normativa</span><h2>Boletín Oficial</h2><div class="card">${["Ordenanza 1234/2026 – Presupuesto 2027", "Decreto 210/2026 – Feriado local", "Ordenanza 1229/2026 – Guía comercial digital", "Resolución 88/2026 – Tarifaria"].map(d => `<div class="doc"><span><i class=ic style=-webkit-mask-image:url(img/icons/document.png);mask-image:url(img/icons/document.png)></i></span><div><b>${d}</b><br><small>PDF · ejemplo</small></div><button class="btn btn--ghost btn--sm" onclick="this.textContent='✓'">Descargar</button></div>`).join("")}</div></div></div></section>
  ${historiaHTML()}
  <section class="section anchor" id="transparencia"><div class="wrap"><span class="kicker">Gobierno abierto</span><h2>Transparencia</h2><div class="grid g4" style="margin-top:1.2rem">${[["<i class=ic style=-webkit-mask-image:url(img/icons/bar-chart.png);mask-image:url(img/icons/bar-chart.png)></i>", "Presupuesto"], ["<i class=ic style=-webkit-mask-image:url(img/icons/receipt.png);mask-image:url(img/icons/receipt.png)></i>", "Compras y licitaciones"], ["<i class=ic style=-webkit-mask-image:url(img/icons/user-group-man-man.png);mask-image:url(img/icons/user-group-man-man.png)></i>", "Personal"], ["<i class=ic style=-webkit-mask-image:url(img/icons/documents.png);mask-image:url(img/icons/documents.png)></i>", "Declaraciones juradas"]].map(x => `<div class="card tcard"><div class="tcard__ic">${x[0]}</div><h3>${x[1]}</h3><p>Información pública disponible para consulta.</p></div>`).join("")}</div></div></section>`;
};
pages.contacto = () => {
  main.innerHTML = phead("Contacto", "Estamos para ayudarte. Escribinos o acercate al Palacio Municipal.", [["Contacto"]], "<i class=ic style=-webkit-mask-image:url(img/icons/mail.png);mask-image:url(img/icons/mail.png)></i>") + `
  <div class="wrap layout"><div class="panel"><h2><i><i class=ic style=-webkit-mask-image:url(img/icons/mail.png);mask-image:url(img/icons/mail.png)></i></i>Envianos tu consulta</h2>
    <form class="form" id="cform" novalidate><div class="row"><div class="field"><label>Nombre *</label><input class="input" name="n" required><span class="err">Obligatorio</span></div><div class="field"><label>Correo *</label><input class="input" type="email" name="e" required><span class="err">Correo inválido</span></div></div>
    <div class="field"><label>Área</label><select class="input" name="a">${["Intendencia", "Trámites", "Comercio", "Obras", "Salud", "Cultura", "Otro"].map(a => `<option>${a}</option>`).join("")}</select></div>
    <div class="field"><label>Mensaje *</label><textarea class="input" name="m" rows="4" required></textarea><span class="err">Escribí tu mensaje</span></div><button class="btn btn--primary">Enviar</button></form>
    <div class="where__map" id="cmap" style="margin-top:1.5rem;height:280px"></div></div>
    <aside class="aside"><div class="card card__pad side-list"><h3 style="font-size:1rem">Teléfonos útiles <span class="demo">ejemplo</span></h3>
      ${[["<i class=ic style=-webkit-mask-image:url(img/icons/city-hall.png);mask-image:url(img/icons/city-hall.png)></i>", "Palacio Municipal", "(03572) 000-000"], ["<i class=ic style=-webkit-mask-image:url(img/icons/ambulance.png);mask-image:url(img/icons/ambulance.png)></i>", "Emergencias", "107"], ["<i class=ic style=-webkit-mask-image:url(img/icons/fire-truck.png);mask-image:url(img/icons/fire-truck.png)></i>", "Bomberos", "100"], ["<i class=ic style=-webkit-mask-image:url(img/icons/police-badge.png);mask-image:url(img/icons/police-badge.png)></i>", "Policía", "101"], ["<i class=ic style=-webkit-mask-image:url(img/icons/hospital.png);mask-image:url(img/icons/hospital.png)></i>", "Dispensario", "(03572) 000-001"], ["<i class=ic style=-webkit-mask-image:url(img/icons/water.png);mask-image:url(img/icons/water.png)></i>", "Defensa Civil", "103"]].map(t => `<a href="tel:${t[2].replace(/\D/g, "")}"><span>${t[0]}</span><div>${t[1]}<br><small style="color:var(--gris)">${t[2]}</small></div></a>`).join("")}</div></aside></div>`;
  const m = makeMap($("#cmap"), { center: [PALACIO.lat, PALACIO.lng], zoom: 16 });
  if (m) L.marker([PALACIO.lat, PALACIO.lng], { icon: pinIcon("<i class=ic style=-webkit-mask-image:url(img/icons/city-hall.png);mask-image:url(img/icons/city-hall.png)></i>") }).addTo(m).bindPopup("<b>Palacio Municipal</b>");
  $("#cform").addEventListener("submit", e => { e.preventDefault(); let ok = true; $$("[required]", e.target).forEach(i => { const v = i.checkValidity() && i.value.trim(); i.closest(".field").classList.toggle("invalid", !v); if (!v) ok = false; }); if (ok) { e.target.reset(); toast("¡Mensaje enviado! Te responderemos a la brevedad."); } });
};
pages.notfound = () => { main.innerHTML = `<div class="wrap empty" style="padding:6rem 1rem"><b><i class=ic style=-webkit-mask-image:url(img/icons/route.png);mask-image:url(img/icons/route.png)></i></b><h2>No encontramos esta página</h2><p>Puede que se haya movido.</p><a class="btn btn--primary" href="#/">Volver al inicio</a></div>`; };

/* ---------- Router ---------- */
function route() {
  maps.forEach(m => m.remove()); maps = [];
  closeNav(); closeSearch(); closeModal();
  const raw = location.hash.slice(1) || "/";
  const [pathQ, anchor] = raw.split("#");
  const [path, qs] = pathQ.split("?");
  const q = Object.fromEntries(new URLSearchParams(qs || ""));
  const parts = path.split("/").filter(Boolean);
  const [a, b] = parts;
  if (!a) pages.home();
  else if (a === "tramites" && b) pages.tramite(q, b);
  else if (a === "tramites") pages.tramites(q);
  else if (a === "turnos") pages.turnos(q);
  else if (a === "comercios") pages.comercios(q);
  else if (a === "reclamos") pages.reclamos(q);
  else if (a === "noticias" && b) pages.noticia(q, b);
  else if (a === "noticias") pages.noticias(q);
  else if (a === "agenda") pages.agenda();
  else if (a === "servicio") pages.servicio(q, b);
  else if (a === "municipio") pages.municipio();
  else if (a === "contacto") pages.contacto();
  else pages.notfound();
  // menú activo
  $$(".nav__link").forEach(l => l.classList.remove("active"));
  const key = { tramites: 1, turnos: 1, municipio: 0, servicio: 2, reclamos: 2, comercios: 3, agenda: 4, noticias: 5, contacto: 6 }[a];
  if (key !== undefined) $$(".nav__list > .nav__item")[key]?.querySelector(".nav__link").classList.add("active");
  const tls = $$(".tl", main); if (tls.length) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .2 }); tls.forEach(t => io.observe(t)); }
  if (anchor) setTimeout(() => document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" }), 80);
  else window.scrollTo(0, 0);
  const h1 = $("h1", main); document.title = (h1 && a ? h1.textContent + " · " : "") + "Municipalidad de Pilar · Córdoba";
}
window.addEventListener("hashchange", route);
route();

/* ---------- Asistente virtual (reglas simples) ---------- */
const chat = $("#chat"), cb = $("#chatBody");
const say = (html, who = "bot") => { const d = document.createElement("div"); d.className = "msg msg--" + who; d.innerHTML = html; cb.appendChild(d); cb.scrollTop = cb.scrollHeight; };
const quick = () => say(`<div class="qr">${["Sacar turno", "Pasaporte", "Pagar tasas", "Hacer un reclamo", "Registrar comercio", "Teléfonos"].map(x => `<button>${x}</button>`).join("")}</div>`);
function openChat() { chat.hidden = false; if (!cb.children.length) { say("¡Hola! Soy el asistente de la Municipalidad de Pilar. ¿En qué te puedo ayudar?"); quick(); } $("#chatInput").focus(); }
$("#fab").addEventListener("click", () => chat.hidden ? openChat() : (chat.hidden = true));
$("#chatClose").addEventListener("click", () => (chat.hidden = true));
cb.addEventListener("click", e => { const b = e.target.closest(".qr button"); if (b) answer(b.textContent); if (e.target.closest("a")) chat.hidden = window.innerWidth < 640; });
$("#chatForm").addEventListener("submit", e => { e.preventDefault(); const v = $("#chatInput").value.trim(); if (v) { answer(v); $("#chatInput").value = ""; } });
function answer(txt) {
  say(esc(txt), "me"); const n = norm(txt);
  const rules = [
    [/turno/, 'Podés sacar tu turno en <a href="#/turnos">Turnos online</a>. Si ya tenés uno, lo ves en <a href="#/turnos?ver=mis">Mis turnos</a>.'],
    [/pasaporte/, 'Para el pasaporte necesitás tu DNI vigente y turno. Mirá requisitos y costos en <a href="#/tramites/pasaporte">Pasaporte</a>.'],
    [/dni|documento/, 'Toda la info del DNI está en <a href="#/tramites/dni">DNI</a>.'],
    [/licencia|carnet|registro de conducir/, 'Mirá <a href="#/tramites/licencia-de-conducir">Licencia de conducir</a>.'],
    [/tasa|pagar|pago|deuda/, 'Podés pagar online desde <a href="#/tramites/tasas-municipales">Pago de tasas</a>.'],
    [/reclamo|bache|luz|luminaria|basura|residuo/, 'Hacé tu reclamo con ubicación en el mapa desde <a href="#/reclamos">Reclamos</a>.'],
    [/comercio|negocio|local|registrar/, 'Podés buscar comercios o registrar el tuyo en la <a href="#/comercios">Guía comercial</a>. <a href="#/comercios?alta=1">Registrar mi comercio</a>.'],
    [/telefono|contacto|llamar|emergencia/, 'Emergencias 107 · Bomberos 100 · Policía 101. Más teléfonos en <a href="#/contacto">Contacto</a>.'],
    [/horario|atencion/, 'El Palacio Municipal atiende de lunes a viernes de 7 a 13 hs.'],
    [/hola|buen/, '¡Hola! Contame qué trámite necesitás.'],
  ];
  const r = rules.find(([re]) => re.test(n));
  setTimeout(() => { say(r ? r[1] : `No estoy seguro. Probá buscarlo: <a href="#" onclick="return false" data-s="${esc(txt)}">buscar “${esc(txt)}”</a>`); if (!r) { const a = cb.lastChild.querySelector("[data-s]"); a.addEventListener("click", () => openSearch(a.dataset.s)); } quick(); }, 350);
}
})();
