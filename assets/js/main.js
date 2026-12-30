// Главная страница
// ---- Карусели «Новинки» и «Выбор магазинов»: товары лежат в assets/data/home.json ----
fetch(`${ROOT}assets/data/home.json?v=${DATA_V}`).then((r) => r.json()).then((home) => {
document.querySelectorAll("[data-carousel]").forEach((root) => {
  const track = root.querySelector("[data-track]");
  const dotsBox = root.querySelector("[data-dots]");
  track.innerHTML = home[root.dataset.carousel].map(cardHtml).join("");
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
Req.sync();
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
