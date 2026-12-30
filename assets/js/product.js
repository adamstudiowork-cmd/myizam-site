// Страница товара
const id = Number(new URLSearchParams(location.search).get("id"));
const main = $("[data-product]"), extra = $("[data-extra]");
const lc = (s) => s.toLowerCase();

function miniCard(p) {
  return `<article class="mini"><a href="${productUrl(p.id)}" class="mini__img"><img src="${imgUrl(p.i[0])}" alt="" loading="lazy"></a>
    <div><p class="card__meta">${esc(metaOf(p))}</p><a href="${productUrl(p.id)}" class="mini__name">${esc(p.n)}</a><p class="mini__price">Цена по запросу</p></div>
    <button class="card__add card__add--grey" type="button" data-id="${p.id}" aria-label="Добавить в список запроса"></button></article>`;
}

// К ванне: каркас и экраны той же модели; к ванне, раковине, поддону и мойке: сифоны
function kitFor(p, all) {
  const out = [];
  if (p.b === "Метакам" && p.c === "vanny") {
    const model = lc(p.n).replace(/акриловая ванна|бел\S*|ч[её]рн\S*|\d+|[«»,]/g, "").trim();
    const black = /ч[её]рн/i.test(p.n);
    const own = all.filter((x) => x.c === "ekrany" && x.b === "Метакам" && lc(x.n).replace(/.*ванн[ыу]/, "").replace(/бел\S*|ч[её]рн\S*|[«»,]/g, "").trim() === model && (black || !/ч[её]рн/i.test(x.n)));
    ["Каркасы", "Экраны под ванну", "Торцевые экраны"].forEach((t) => { const x = own.find((y) => y.t === t); if (x) out.push(x); });
  }
  const type = { vanny: "Для ванн", rakoviny: "Для раковин", poddony: "Для душевых поддонов", mojki: "Для моек" }[p.c];
  if (type && p.t !== "Комплектующие") {
    const s = all.filter((x) => x.c === "sifony" && x.t === type && /^(мини)?сифон/i.test(x.n));
    for (let k = 0; out.length < 3 && k < s.length && k < 3; k++) out.push(s[Math.floor((k * s.length) / 3)]);
  }
  return out;
}

Promise.all([loadCatalog(), fetch(`${ROOT}assets/data/specs.json?v=${DATA_V}`).then((r) => r.json())]).then(([all, specs]) => {
  const byId = new Map(all.map((p) => [p.id, p]));
  const p = byId.get(id);
  if (!p) {
    main.innerHTML = `<div class="empty"><h1>Такого товара нет</h1><p>Возможно, ссылка устарела.</p><a class="btn btn--slate" href="${ROOT}catalog/">Перейти в каталог</a></div>`;
    return;
  }
  const x = specs[id] || {};
  const cat = CAT_NAME[p.c];
  document.title = `${p.n} — Мыйзам`;
  $('meta[name="description"]').content = `${p.n}. ${metaOf(p)}. Цена по запросу, склад в Бишкеке.`;
  $("[data-crumbs]").innerHTML = `<a href="${ROOT}">Главная</a><i></i><a href="${ROOT}catalog/">Каталог</a><i></i><a href="${ROOT}catalog/?c=${p.c}">${cat}</a><i></i><span>${esc(p.n)}</span>`;
  const navKey = Object.keys(GROUPS).slice(0, 4).find((g) => GROUPS[g][1].includes(p.c));
  $(`[data-nav="${p.c}"], [data-nav="${navKey}"]`)?.classList.add("is-active");

  // Размеры и цвета: либо соседние товары, либо длины из характеристик
  const links = (name, list) => list ? `<div class="opt"><p>${name}: <b>${esc(list.find((v) => v[1] === id)?.[0] || "")}</b></p><div class="pills">${list.map(([l, i]) => `<a class="pill${i === id ? " is-on" : ""}" href="${productUrl(i)}"${i === id ? ' aria-current="true"' : ""}>${esc(l)}</a>`).join("")}</div></div>` : "";
  const lens = !x.v && p.l.length > 1 && p.l.length < 9 && ["vanny", "poddony", "ograzhdeniya", "ekrany"].includes(p.c) ? p.l : null;
  let len = lens ? lens[Math.floor(lens.length / 2)] : null;
  const lenHtml = lens ? `<div class="opt" data-len><p>Длина: <b>${len} см</b></p><div class="pills">${lens.map((l) => `<button class="pill${l === len ? " is-on" : ""}" type="button" value="${l}" aria-pressed="${l === len}">${l}</button>`).join("")}</div></div>` : "";

  const rows = [p.a && ["Артикул", p.a], p.b && ["Бренд", p.b], ...(x.p || [])].filter(Boolean);
  const acc = (t, body, open) => `<details class="acc"${open ? " open" : ""}><summary>${t}</summary><div>${body}</div></details>`;
  main.innerHTML = `
    <div class="gallery gallery--${Math.min(p.i.length, 2)}">${p.i.map((i, k) => `<button type="button" class="gallery__item${imgFit(i) === "c" ? " gallery__item--c" : ""}" data-zoom="${k}" aria-label="Открыть фото ${k + 1}"><img src="${imgUrl(i)}" alt="${k ? "" : esc(p.n)}"${k > 1 ? ' loading="lazy"' : ""}></button>`).join("")}</div>
    <div class="product__info"><div class="product__stick">
      <div><h1>${esc(p.n)}</h1><p class="product__meta">${esc(metaOf(p))}</p></div>
      <div><p class="product__price">Цена по запросу</p><p class="product__note">Зависит от объёма и состава заказа. Для Клуба Мыйзам действуют партнёрские цены.</p></div>
      ${links("Цвет", x.q)}${links("Размер", x.v)}${lenHtml}
      <div class="buy">
        <div class="qty"><button type="button" data-q="-1" aria-label="Меньше"><img src="${ROOT}assets/icons/minus-16.svg" alt=""></button><input type="number" inputmode="numeric" min="1" max="9999" value="1" aria-label="Количество"><button type="button" data-q="1" aria-label="Больше"><img src="${ROOT}assets/icons/plus-16.svg" alt=""></button></div>
        <button class="btn btn--slate" type="button" data-buy>Добавить в запрос</button>
        <a class="btn btn--outline" data-ask href="#" target="_blank" rel="noopener">Спросить в WhatsApp</a>
      </div>
      ${x.d ? `<p class="product__text">${esc(x.d)}</p>` : ""}
      <div>
        ${rows.length ? acc("Характеристики", `<dl class="specs">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`, true) : ""}
        ${p.c === "vanny" && p.t === "Акриловые" ? acc("Уход", "Мойте мягкой губкой и средством, которое подходит для акрила, и смывайте его не позже чем через 5 минут. Абразивные средства, жёсткие губки и щётки не подходят.") : ""}
        ${acc("Как заказать", `Добавьте товары в список запроса, укажите количество и отправьте список в WhatsApp. Менеджер ответит по каждой позиции: цена, наличие, аналоги.`)}
        ${acc("Доставка", `Отгружаем со склада в Бишкеке. Сроки и условия доставки обсудим отдельно по вашему заказу.`)}
      </div>
    </div></div>`;

  const qty = $(".qty input"), buy = $("[data-buy]"), ask = $("[data-ask]");
  const key = () => (len ? `${id}:${len}` : String(id));
  const paint = () => {
    const have = Req.get()[key()];
    buy.textContent = have ? "В запросе · открыть список" : "Добавить в запрос";
    buy.classList.toggle("is-added", Boolean(have));
    ask.href = waLink(`Здравствуйте! Интересует товар: ${p.n}${p.a ? `, арт. ${p.a}` : ""}${len ? `, длина ${len} см` : ""}\n${location.href}`);
  };
  main.addEventListener("click", (e) => {
    const q = e.target.closest("[data-q]"), l = e.target.closest("[data-len] .pill");
    if (q) qty.value = Math.max(1, (parseInt(qty.value, 10) || 1) + Number(q.dataset.q));
    if (l) {
      len = Number(l.value);
      $$("[data-len] .pill").forEach((b) => { b.classList.toggle("is-on", b === l); b.setAttribute("aria-pressed", String(b === l)); });
      $("[data-len] b").textContent = `${len} см`;
      paint();
    }
  });
  buy.addEventListener("click", () => {
    if (buy.classList.contains("is-added")) { location.href = `${ROOT}request/`; return; }
    Req.add(key(), Math.max(1, parseInt(qty.value, 10) || 1));
    paint();
  });
  paint();
  window.addEventListener("pageshow", paint);

  // Просмотр фото
  const dlg = document.createElement("dialog");
  dlg.className = "zoom";
  dlg.innerHTML = '<button type="button" class="zoom__x" aria-label="Закрыть"><span></span><span></span></button><img alt=""><button type="button" class="zoom__nav zoom__nav--p" aria-label="Предыдущее фото"></button><button type="button" class="zoom__nav zoom__nav--n" aria-label="Следующее фото"></button>';
  document.body.append(dlg);
  let cur = 0;
  const show = (k) => { cur = (k + p.i.length) % p.i.length; $("img", dlg).src = imgUrl(p.i[cur]); };
  $$("[data-zoom]").forEach((b) => b.addEventListener("click", () => { show(Number(b.dataset.zoom)); dlg.showModal(); }));
  dlg.addEventListener("click", (e) => { if (e.target.closest(".zoom__nav--p")) show(cur - 1); else if (e.target.closest(".zoom__nav--n")) show(cur + 1); else dlg.close(); });
  dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
  $$(".zoom__nav", dlg).forEach((b) => { b.hidden = p.i.length < 2; });

  const kit = kitFor(p, all);
  const skip = new Set([id, ...(x.v || []).map((v) => v[1]), ...(x.q || []).map((v) => v[1])]);
  const seen = new Set();
  const like = all.filter((y) => y.c === p.c && !skip.has(y.id))
    .map((y) => [y, (y.t === p.t ? 4 : 0) + (y.b === p.b ? 2 : 0) + (p.l[0] && y.l[0] ? 1 - Math.min(1, Math.abs(p.l[0] - y.l[0]) / 60) : 0) - Math.abs(y.id - id) / 1e5])
    .sort((a, b) => b[1] - a[1]).map((a) => a[0]).filter((y) => !seen.has(y.i[0]) && seen.add(y.i[0])).slice(0, 6);
  extra.innerHTML = (kit.length ? `<section class="block"><h2 class="section-title">Соберите комплект</h2><p class="block__note">Совместимость с вашей моделью подтвердит менеджер.</p><div class="kit">${kit.map(miniCard).join("")}</div></section>` : "")
    + (like.length ? `<section class="block"><div class="products__head"><h2 class="section-title">Смотрите также</h2><a class="btn btn--outline" href="${ROOT}catalog/?c=${p.c}">${p.c.length && cat.length < 16 ? `Все ${lc(cat)}` : "Весь раздел"}</a></div><div class="like">${like.map(cardHtml).join("")}</div></section>` : "");
  Req.sync();
}).catch((e) => {
  console.error(e);
  main.innerHTML = '<div class="empty"><h1>Товар не загрузился</h1><p>Проверьте интернет и обновите страницу.</p></div>';
});
