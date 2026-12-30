// Общее для всех страниц: данные каталога, список запроса, шапка, поиск, карточка товара.
const ROOT = document.body.dataset.root || "";
const WA = "https://wa.me/996557962295";
const DATA_V = "1";

const CATS = [
  ["vanny", "Ванны"], ["ekrany", "Экраны и каркасы для ванн"], ["ograzhdeniya", "Душевые ограждения"], ["poddony", "Душевые поддоны"],
  ["trapy", "Трапы"], ["smesiteli", "Смесители"], ["unitazy", "Унитазы"], ["rakoviny", "Раковины"], ["mebel", "Мебель для ванной"],
  ["zerkala", "Зеркала"], ["installyatsii", "Инсталляции"], ["klavishi", "Клавиши смыва"], ["armatura", "Арматура для бачка"],
  ["sifony", "Сифоны"], ["gofry", "Гофры и подключение унитаза"], ["mojki", "Кухонные мойки"], ["kuhnya", "Мебель для кухни"],
  ["polotentsesushiteli", "Полотенцесушители"], ["aksessuary", "Аксессуары"], ["chugun", "Конвекторы, люки и водоотвод"],
];
const CAT_NAME = Object.fromEntries(CATS);
// Разделы меню объединяют несколько категорий
const GROUPS = {
  "dushevye": ["Душевые", ["ograzhdeniya", "poddony", "trapy"]],
  "sanfayans": ["Санфаянс", ["unitazy", "rakoviny"]],
  "mebel-i-zerkala": ["Мебель и зеркала", ["mebel", "zerkala", "kuhnya"]],
  "komplektuyuschie": ["Комплектующие", ["sifony", "armatura", "gofry", "installyatsii", "klavishi"]],
  "dlya-vannoy": ["Для ванной", ["vanny", "ekrany", "ograzhdeniya", "poddony", "trapy", "smesiteli", "rakoviny", "mebel", "zerkala", "sifony", "polotentsesushiteli", "aksessuary"]],
  "dlya-tualeta": ["Для туалета", ["unitazy", "installyatsii", "klavishi", "armatura", "gofry"]],
  "dlya-kuhni": ["Для кухни", ["mojki", "smesiteli", "kuhnya"]],
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a > 1 && a < 5 && (b < 12 || b > 14) ? few : many; };
const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

// ---- Данные ----
let catalogPromise;
function loadCatalog() {
  catalogPromise ??= fetch(`${ROOT}assets/data/catalog.json?v=${DATA_V}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  return catalogPromise;
}
const imgUrl = (i) => `${ROOT}assets/img/c/${i.slice(0, -2)}.webp`;
const imgFit = (i) => i.slice(-1); // c — предметное фото целиком, f — интерьерное, обрезаем по рамке
const productUrl = (id) => `${ROOT}product/?id=${id}`;
const waLink = (text) => `${WA}?text=${encodeURIComponent(text)}`;

// ---- Список запроса (хранится в браузере) ----
const Req = {
  key: "myizam-request",
  get() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch { return {}; } },
  save(v) { try { localStorage.setItem(this.key, JSON.stringify(v)); } catch { /* приватный режим */ } this.sync(); },
  has(id) { return Object.keys(this.get()).some((k) => k.split(":")[0] === String(id)); },
  set(k, q) { const v = this.get(); if (q > 0) v[k] = Math.min(q, 9999); else delete v[k]; this.save(v); },
  add(k, q = 1) { this.set(k, (this.get()[k] || 0) + q); },
  drop(id) { const v = this.get(); Object.keys(v).forEach((k) => { if (k.split(":")[0] === String(id)) delete v[k]; }); this.save(v); },
  sync() {
    const n = Object.keys(this.get()).length;
    $$(".badge-count").forEach((b) => { b.textContent = n > 99 ? "99+" : n; b.hidden = !n; });
    $$("[data-request-link]").forEach((a) => a.setAttribute("aria-label", n ? `Список запроса, ${n} ${plural(n, "товар", "товара", "товаров")}` : "Список запроса"));
    $$(".card__add").forEach((b) => {
      const on = this.has(b.dataset.id);
      b.classList.toggle("is-added", on);
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? "Убрать из списка запроса" : "Добавить в список запроса");
    });
  },
};
document.addEventListener("click", (e) => {
  const b = e.target.closest(".card__add");
  if (!b) return;
  e.preventDefault();
  Req.has(b.dataset.id) ? Req.drop(b.dataset.id) : Req.add(b.dataset.id);
});
window.addEventListener("storage", () => Req.sync());
window.addEventListener("pageshow", () => Req.sync());

// ---- Карточка товара ----
const metaOf = (p) => [p.b, (p.t && !/^(С|Для|Над) /.test(p.t) && p.c === "vanny" ? `${p.t} ванны` : CAT_NAME[p.c])].filter(Boolean).map((s, i) => (i ? s.toLowerCase() : s)).join(" · ");
function cardHtml(p) {
  const i = p.i[0];
  const line = [p.s, p.a].filter(Boolean).join(" · ");
  return `
    <article class="card">
      <div class="card__photo">
        <a href="${productUrl(p.id)}" class="card__photo-link${imgFit(i) === "c" ? " card__photo-link--contain" : ""}" tabindex="-1" aria-hidden="true"><img src="${imgUrl(i)}" alt="" loading="lazy" decoding="async"></a>
        ${p.w ? '<span class="card__badge">NEW</span>' : ""}
        <button class="card__add" type="button" data-id="${p.id}" aria-label="Добавить в список запроса" aria-pressed="false"></button>
      </div>
      <div class="card__body">
        <p class="card__price">Цена по запросу</p>
        <p class="card__meta">${esc(metaOf(p))}</p>
        <a href="${productUrl(p.id)}" class="card__name">${esc(p.n)}</a>
        ${line ? `<p class="card__size">${esc(line)}</p>` : ""}
      </div>
    </article>`;
}

// ---- Поиск ----
const norm = (s) => String(s).toLowerCase().replace(/ё/g, "е").replace(/(\d)\s*[xх×*]\s*(?=\d)/g, "$1x").replace(/[«»"'().,/]/g, " ").replace(/\s+/g, " ").trim();
const stem = (w) => (/\d/.test(w) || w.length < 5 ? w : w.slice(0, Math.max(4, w.length - 2)));
function searchCatalog(list, q) {
  const words = norm(q).split(" ").filter(Boolean).map(stem);
  if (!words.length) return list;
  return list.filter((p) => {
    p._h ??= norm([p.n, p.b, p.a, CAT_NAME[p.c], p.t, p.s].join(" "));
    return words.every((w) => p._h.includes(w));
  });
}

const header = $(".header");
const burger = $(".burger");
const closeMenu = () => { header.classList.remove("is-open"); document.body.classList.remove("no-scroll"); burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Открыть меню"); };
burger?.addEventListener("click", () => {
  const open = header.classList.toggle("is-open");
  document.body.classList.toggle("no-scroll", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
});
$$(".menu a").forEach((a) => a.addEventListener("click", closeMenu));

const search = $(".search");
if (search) {
  const input = $(".search__input", search);
  const drop = $("[data-search-drop]", search);
  const close = () => { search.hidden = true; drop.hidden = true; };
  $("[data-search-open]").addEventListener("click", () => { closeMenu(); search.hidden = false; input.focus(); loadCatalog().catch(() => {}); });
  $("[data-search-close]").addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { close(); closeMenu(); } });
  document.addEventListener("click", (e) => { if (!search.hidden && !e.target.closest(".search, [data-search-open]")) close(); });
  search.addEventListener("submit", (e) => { if (!input.value.trim()) e.preventDefault(); });
  let timer;
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const q = input.value.trim();
      if (q.length < 2) { drop.hidden = true; return; }
      let list;
      try { list = searchCatalog(await loadCatalog(), q); } catch { return; }
      if (q !== input.value.trim()) return;
      drop.innerHTML = list.slice(0, 6).map((p) => `<a class="search__hit" href="${productUrl(p.id)}"><img src="${imgUrl(p.i[0])}" alt=""><span>${esc(p.n)}<small>${esc(metaOf(p))}</small></span></a>`).join("")
        + (list.length ? `<a class="search__all" href="${ROOT}catalog/?q=${encodeURIComponent(q)}">Показать все: ${num(list.length)}</a>` : `<p class="search__none">Ничего не нашли. Попробуйте название короче или артикул.</p>`);
      drop.hidden = false;
    }, 120);
  });
}

Req.sync();
