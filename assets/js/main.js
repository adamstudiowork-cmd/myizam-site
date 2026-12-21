// Товары блока «Новинки на складе»: настоящие позиции и фото с сайтов заводов-поставщиков.
// fit: "contain" — предметное фото на белом фоне (показываем целиком), без него — интерьерное фото (обрезаем по рамке).
const products = [
  { img: "metakam-solo",          isNew: true,  meta: "Метакам · душевые поддоны", name: "Акриловый душевой поддон «Соло» с несъёмным экраном" },
  { img: "santeri-vorotynskiy",   fit: "contain", meta: "Santeri · унитазы",       name: "Унитаз-компакт Santeri «Воротынский» (комфорт), белый" },
  { img: "universal-nostalzhi",   fit: "contain", meta: "Универсал · чугунные ванны", name: "Чугунная ванна «Ностальжи» 170×75" },
  { img: "domino-amur-60",        fit: "contain", meta: "Домино · мебель",          name: "Тумба подвесная под умывальник «Амур 60» Классик" },
  { img: "metakam-touch",         isNew: true,  meta: "Метакам · душевые поддоны", name: "Акриловые душевые поддоны серии «Тач»" },
  { img: "santeri-vizit-40",      fit: "contain", meta: "Santeri · раковины",       name: "Раковина Santeri «Визит-40» с переливом" },
  { img: "metakam-strict",        fit: "contain", meta: "Метакам · акриловые ванны", name: "Акриловая ванна «Стрикт», белая" },
  { img: "aniplast-ec255v",       fit: "contain", meta: "АНИ пласт · сифоны",       name: "Сифон для ванны АНИ пласт EC255V, клик-клак, с переливом" },
  { img: "universal-sibiryachka", fit: "contain", meta: "Универсал · чугунные ванны", name: "Чугунная ванна «Сибирячка» 170×75" },
  { img: "domino-unit-80",        fit: "contain", meta: "Домино · мебель",          name: "Тумба подвесная «Юнит 80» Графо" },
  { img: "santeri-praym",         fit: "contain", meta: "Santeri · унитазы",       name: "Унитаз-компакт Santeri «Прайм» (комфорт), белый" },
  { img: "metakam-grace",         fit: "contain", meta: "Метакам · акриловые ванны", name: "Акриловая ванна «Грейс»" },
];

const items = products;

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function cardHtml(p) {
  return `
    <article class="card">
      <div class="card__photo">
        <a href="#" class="card__photo-link${p.fit === "contain" ? " card__photo-link--contain" : ""}"><img src="assets/img/p/${p.img}.webp" alt="${escapeHtml(p.name)}" loading="lazy"></a>
        ${p.isNew ? '<span class="card__badge">NEW</span>' : ""}
        <button class="card__add" type="button" aria-label="Добавить в список запроса" aria-pressed="false">
          <img src="assets/icons/plus.svg" width="20" height="20" alt="">
        </button>
      </div>
      <div class="card__body">
        <p class="card__price">Цена по запросу</p>
        <p class="card__meta">${escapeHtml(p.meta)}</p>
        <a href="#" class="card__name">${escapeHtml(p.name)}</a>
      </div>
    </article>`;
}

// ---- Карусель ----
document.querySelectorAll("[data-carousel]").forEach((root) => {
  const track = root.querySelector("[data-track]");
  const dotsBox = root.querySelector("[data-dots]");
  track.innerHTML = items.map(cardHtml).join("");
  const cards = [...track.children];
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const pages = () => Math.max(1, Math.round((track.scrollWidth - track.clientWidth) / step()) + 1);

  function renderDots() {
    const n = pages();
    dotsBox.innerHTML = "";
    for (let i = 0; i < n; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "carousel__dot";
      b.setAttribute("aria-label", `Показать позицию ${i + 1}`);
      b.addEventListener("click", () => track.scrollTo({ left: i * step() }));
      dotsBox.appendChild(b);
    }
    dotsBox.hidden = n < 2;
    updateDots();
  }

  function updateDots() {
    const i = Math.round(track.scrollLeft / step());
    [...dotsBox.children].forEach((d, k) => d.classList.toggle("is-active", k === i));
  }

  track.addEventListener("scroll", () => requestAnimationFrame(updateDots), { passive: true });
  window.addEventListener("resize", renderDots);
  renderDots();
});

// ---- «Список запроса»: кнопка «+» на карточке ----
const counter = document.querySelector(".badge-count");
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".card__add");
  if (!btn) return;
  e.preventDefault();
  const added = btn.classList.toggle("is-added");
  btn.setAttribute("aria-pressed", String(added));
  btn.setAttribute("aria-label", added ? "Убрать из списка запроса" : "Добавить в список запроса");
  if (counter) counter.textContent = Math.max(0, Number(counter.textContent) + (added ? 1 : -1));
});

// ---- Мобильное меню ----
const header = document.querySelector(".header");
const burger = document.querySelector(".burger");
burger?.addEventListener("click", () => {
  const open = header.classList.toggle("is-open");
  burger.setAttribute("aria-expanded", String(open));
});

// ---- Лента поставщиков: дублируем список для бесконечной прокрутки ----
const strip = document.querySelector(".brands-strip__track");
if (strip) {
  const clone = strip.firstElementChild.cloneNode(true);
  clone.setAttribute("aria-hidden", "true");
  strip.appendChild(clone);
}

// ---- Правая колонка hero: дублируем группу для бесконечной ленты ----
const sideTrack = document.querySelector(".hero__side-track");
if (sideTrack) {
  const clone = sideTrack.firstElementChild.cloneNode(true);
  clone.setAttribute("aria-hidden", "true");
  clone.querySelectorAll("a").forEach((a) => a.setAttribute("tabindex", "-1"));
  sideTrack.appendChild(clone);
}

// ---- Точки товара: на тач-устройствах карточка открывается по нажатию ----
document.addEventListener("click", (e) => {
  const dot = e.target.closest(".hotspot__dot");
  document.querySelectorAll(".hotspot.is-open").forEach((h) => {
    if (!dot || h !== dot.parentElement) {
      h.classList.remove("is-open");
      h.querySelector(".hotspot__dot").setAttribute("aria-expanded", "false");
    }
  });
  if (dot) {
    const open = dot.parentElement.classList.toggle("is-open");
    dot.setAttribute("aria-expanded", String(open));
  }
});

// На узких экранах сдвигаем мини-карточку, чтобы она не вылезала за край фото
function fitSpotCard(spot) {
  const card = spot.querySelector(".spot-card");
  const box = spot.closest(".hero__media").getBoundingClientRect();
  card.style.transition = "none";
  card.style.setProperty("--shift", "0px");
  const r = card.getBoundingClientRect(); // без анимации, чтобы замер был точным
  const pad = 12;
  let shift = 0;
  if (r.left < box.left + pad) shift = box.left + pad - r.left;
  else if (r.right > box.right - pad) shift = box.right - pad - r.right;
  card.style.setProperty("--shift", `${shift}px`);
  card.getBoundingClientRect();
  card.style.transition = "";
}
document.querySelectorAll(".hotspot").forEach((spot) => {
  ["mouseenter", "focusin", "click"].forEach((ev) => spot.addEventListener(ev, () => fitSpotCard(spot)));
});
