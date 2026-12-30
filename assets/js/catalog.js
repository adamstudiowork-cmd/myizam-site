// Каталог: фильтры, сортировка, поиск. Состояние хранится в адресе страницы.
const PAGE = 24;
const SUB = {
  vanny: "Акриловые, стальные и чугунные", dushevye: "Ограждения, поддоны и трапы", sanfayans: "Унитазы и раковины",
  "mebel-i-zerkala": "Тумбы, пеналы, шкафы и зеркала", komplektuyuschie: "Сифоны, арматура, гофры и инсталляции",
  trapy: "Линейные и точечные", sifony: "Для раковин, моек, ванн и душевых поддонов", installyatsii: "Отдельно, с клавишей и с унитазом",
};
const params = new URLSearchParams(location.search);
const split = (k) => (params.get(k) || "").split("|").filter(Boolean);
const state = {
  c: params.get("c") || "", q: (params.get("q") || "").trim(),
  g: new Set(split("g")), t: new Set(split("t")), b: new Set(split("b")), k: new Set(split("k")),
  min: Number(params.get("min")) || null, max: Number(params.get("max")) || null,
  sort: params.get("sort") || "", shown: PAGE,
};
if (state.c && !CAT_NAME[state.c] && !GROUPS[state.c]) state.c = "";
const isGroup = !CAT_NAME[state.c];
const title = state.q ? `Поиск: ${state.q}` : CAT_NAME[state.c] || GROUPS[state.c]?.[0] || "Каталог сантехники";
const FACETS = [["g", "Категория", (p) => [CAT_NAME[p.c]]], ["t", "Тип", (p) => [p.t]], ["b", "Бренд", (p) => [p.b || "Другие"]], ["k", "Цвет", (p) => p.k]];

const box = $("[data-filters]"), grid = $("[data-grid]"), more = $("[data-more]");
let base = [], range = null;

document.title = `${title} — Мыйзам`;
$("[data-title]").textContent = title;
$("[data-sub]").textContent = state.q ? "" : SUB[state.c] || (state.c ? "" : "Ванны, душевые, санфаянс, мебель и комплектующие");
$("[data-crumbs]").innerHTML = `<a href="${ROOT}">Главная</a><i></i>` + (state.c || state.q ? `<a href="${ROOT}catalog/">Каталог</a><i></i><span>${esc(title)}</span>` : "<span>Каталог</span>");
const parent = Object.keys(GROUPS).slice(0, 4).find((g) => GROUPS[g][1].includes(state.c));
$(`[data-nav="${state.c}"], [data-nav="${parent}"]`)?.classList.add("is-active");
$("[data-sort]").value = state.sort;

const inRange = (p) => (state.min == null && state.max == null) || p.l.some((x) => x >= (state.min ?? 0) && x <= (state.max ?? 1e4));
const pass = (p, skip) => FACETS.every(([key, , get]) => key === skip || !state[key].size || get(p).some((v) => state[key].has(v))) && (skip === "l" || inRange(p));

function saveUrl() {
  const u = new URLSearchParams();
  if (state.c) u.set("c", state.c);
  if (state.q) u.set("q", state.q);
  for (const [k] of FACETS) if (state[k].size) u.set(k, [...state[k]].join("|"));
  if (state.min != null) u.set("min", state.min);
  if (state.max != null) u.set("max", state.max);
  if (state.sort) u.set("sort", state.sort);
  history.replaceState(null, "", `?${u}`);
}

const opened = new Set();
function renderFilters() {
  let html = "";
  for (const [key, name, get] of FACETS) {
    if (key === "g" && !isGroup) continue;
    if (key === "t" && isGroup && !state.t.size) continue;
    const all = new Map(), cnt = new Map();
    base.forEach((p) => get(p).forEach((v) => v && all.set(v, (all.get(v) || 0) + 1)));
    if (all.size < 2 && !state[key].size) continue;
    base.forEach((p) => pass(p, key) && get(p).forEach((v) => v && cnt.set(v, (cnt.get(v) || 0) + 1)));
    const order = key === "g" ? CATS.map((x) => x[1]) : null;
    const vals = [...all.keys()].sort((a, b) => (order ? order.indexOf(a) - order.indexOf(b) : (a === "Другие") - (b === "Другие") || all.get(b) - all.get(a) || a.localeCompare(b, "ru")));
    const lim = key === "g" ? 20 : 8, open = opened.has(key);
    html += `<fieldset class="filter"><legend>${name}</legend>` + vals.map((v, i) => `<label class="check"${i >= lim && !open && !state[key].has(v) ? " hidden" : ""}><input type="checkbox" data-f="${key}" value="${esc(v)}"${state[key].has(v) ? " checked" : ""}${!cnt.get(v) && !state[key].has(v) ? " disabled" : ""}><i></i><span>${esc(v)}</span><em>${cnt.get(v) || 0}</em></label>`).join("")
      + (vals.length > lim && !open ? `<button class="link" type="button" data-open="${key}">Показать все (${vals.length})</button>` : "") + "</fieldset>";
  }
  if (range) {
    const lo = state.min ?? range[0], hi = state.max ?? range[1];
    html += `<fieldset class="filter"><legend>${range[2]}</legend>
      <div class="range" style="--a:${((lo - range[0]) / (range[1] - range[0])) * 100}%;--b:${((hi - range[0]) / (range[1] - range[0])) * 100}%">
        <input type="range" min="${range[0]}" max="${range[1]}" value="${lo}" data-r="min" aria-label="${range[2]}, от"><input type="range" min="${range[0]}" max="${range[1]}" value="${hi}" data-r="max" aria-label="${range[2]}, до"></div>
      <div class="range__in"><input type="number" inputmode="numeric" value="${lo}" data-n="min" aria-label="${range[2]}, от"><span>–</span><input type="number" inputmode="numeric" value="${hi}" data-n="max" aria-label="${range[2]}, до"></div></fieldset>`;
  }
  const any = FACETS.some(([k]) => state[k].size) || state.min != null || state.max != null;
  box.innerHTML = `<div class="filters__head"><b>Фильтры</b><button type="button" data-filters-close aria-label="Закрыть фильтры"><span></span><span></span></button></div>${html}`
    + (any ? '<button class="link" type="button" data-reset>Сбросить фильтры</button>' : "")
    + '<button class="btn btn--slate filters__apply" type="button" data-filters-close></button>';
  box.classList.toggle("is-empty", !html);
}

// Порядок по умолчанию: сначала новинки, дальше бренды и типы вперемешку, чтобы страница не состояла из одинаковых товаров
function mix(all) {
  // z: 1 — комплектующие, 2 — распродажа завода; показываем их после основных товаров
  return [0, 1, 2].flatMap((z) => mixOne(all.filter((p) => (p.z || 0) === z)));
}
function mixOne(list) {
  const q = new Map();
  list.forEach((p) => { const k = `${p.c}|${p.t}|${p.b}`; if (!q.has(k)) q.set(k, []); q.get(k).push(p); });
  // внутри бренда сначала разные модели, потом их остальные размеры
  const rows = [...q.values()].map((r) => {
    const n = new Map();
    return r.map((p) => { const k = p.i[0], v = n.get(k) || 0; n.set(k, v + 1); return [v, p]; }).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  }), out = [];
  for (let i = 0; out.length < list.length; i++) rows.forEach((r) => r[i] && out.push(r[i]));
  return out;
}

function render(keepFilters) {
  const list = base.filter((p) => pass(p));
  const size = (p) => p.l[0] ?? (state.sort === "size-up" ? 1e9 : -1);
  if (state.sort === "name") list.sort((a, b) => a.n.localeCompare(b.n, "ru"));
  if (state.sort === "size-up") list.sort((a, b) => size(a) - size(b));
  if (state.sort === "size-down") list.sort((a, b) => size(b) - size(a));
  if (!keepFilters) renderFilters();
  const n = list.length, word = plural(n, "товар", "товара", "товаров");
  $("[data-count]").textContent = `${num(n)} ${word}`;
  $(".filters__apply", box).textContent = `Показать ${num(n)}`;
  grid.innerHTML = list.slice(0, state.shown).map(cardHtml).join("") || `<div class="empty"><h2>Ничего не нашли</h2><p>Сбросьте часть фильтров или напишите нам: подберём товар по вашему описанию.</p><a class="btn btn--slate" href="${WA}" target="_blank" rel="noopener">Написать в WhatsApp</a></div>`;
  more.hidden = !n;
  $("button", more).hidden = n <= state.shown;
  $("p", more).textContent = `Показано ${num(Math.min(state.shown, n))} из ${num(n)}`;
  Req.sync();
  try { sessionStorage.setItem("catalog-shown:" + location.search, state.shown); } catch { /* */ }
}
const update = (keep) => { state.shown = PAGE; saveUrl(); render(keep); };

box.addEventListener("change", (e) => {
  const el = e.target;
  if (el.dataset.f) {
    el.checked ? state[el.dataset.f].add(el.value) : state[el.dataset.f].delete(el.value);
    update();
    $(`[data-f="${el.dataset.f}"][value="${CSS.escape(el.value)}"]`, box)?.focus({ preventScroll: true });
  } else if (el.dataset.r || el.dataset.n) {
    const k = el.dataset.r || el.dataset.n;
    let v = Math.min(range[1], Math.max(range[0], Number(el.value) || range[k === "min" ? 0 : 1]));
    v = k === "min" ? Math.min(v, state.max ?? range[1]) : Math.max(v, state.min ?? range[0]);
    state[k] = v === range[k === "min" ? 0 : 1] ? null : v;
    update();
  }
});
box.addEventListener("input", (e) => {
  const k = e.target.dataset.r;
  if (!k) return;
  const other = $(`[data-r="${k === "min" ? "max" : "min"}"]`, box);
  if (k === "min" ? +e.target.value > +other.value : +e.target.value < +other.value) e.target.value = other.value;
  $(`[data-n="${k}"]`, box).value = e.target.value;
  e.target.parentElement.style.setProperty(k === "min" ? "--a" : "--b", `${((e.target.value - range[0]) / (range[1] - range[0])) * 100}%`);
});
box.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.open) { opened.add(b.dataset.open); renderFilters(); render(true); }
  if ("reset" in b.dataset) { FACETS.forEach(([k]) => state[k].clear()); state.min = state.max = null; update(); }
  if ("filtersClose" in b.dataset) toggleFilters(false);
});
function toggleFilters(on) { box.classList.toggle("is-open", on); document.body.classList.toggle("no-scroll", on); }
$("[data-filters-open]").addEventListener("click", () => toggleFilters(true));
$("[data-sort]").addEventListener("change", (e) => { state.sort = e.target.value; update(true); });
$("button", more).addEventListener("click", () => {
  const from = state.shown;
  state.shown += PAGE;
  render(true);
  $(".card__name", grid.children[from])?.focus({ preventScroll: true });
});

loadCatalog().then((all) => {
  base = all;
  if (state.c) { const set = CAT_NAME[state.c] ? [state.c] : GROUPS[state.c][1]; base = base.filter((p) => set.includes(p.c)); }
  if (state.q) base = searchCatalog(base, state.q); else base = mix(base);
  if (!isGroup) {
    const L = base.flatMap((p) => p.l);
    if (base.filter((p) => p.l.length).length > base.length * 0.3 && new Set(L).size > 2) range = [Math.min(...L), Math.max(...L), ["vanny", "ekrany", "trapy", "poddony", "ograzhdeniya"].includes(state.c) ? "Длина, см" : "Ширина, см"];
  }
  try { state.shown = Number(sessionStorage.getItem("catalog-shown:" + location.search)) || PAGE; } catch { /* */ }
  render();
}).catch(() => {
  $("[data-count]").textContent = "";
  grid.innerHTML = `<div class="empty"><h2>Каталог не загрузился</h2><p>Проверьте интернет и обновите страницу.</p></div>`;
});
