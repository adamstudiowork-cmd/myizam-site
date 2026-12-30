// Список запроса: количество, контакты и отправка в WhatsApp. Данные никуда не уходят, пока человек сам не отправит сообщение.
const root = $("[data-request]");
const FORM = "myizam-contact";
loadCatalog().then((all) => {
  const byId = new Map(all.map((p) => [String(p.id), p]));
  const rows = () => Object.entries(Req.get()).map(([k, q]) => { const [i, len] = k.split(":"); return { k, q, len, p: byId.get(i) }; }).filter((r) => r.p);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(FORM)) || {}; } catch { /* */ }

  function message() {
    const f = $("form", root), v = (n) => f.elements[n].value.trim();
    const list = rows().map((r, i) => `${i + 1}. ${r.p.n}${r.p.a && !r.p.n.includes(r.p.a) ? `, арт. ${r.p.a}` : ""}${r.len ? `, длина ${r.len} см` : ""}: ${r.q} шт.`);
    return ["Здравствуйте! Прошу цены и наличие по списку:", "", ...list, "", ...[v("name") && `Имя: ${v("name")}`, v("shop") && `Магазин: ${v("shop")}`, v("phone") && `Телефон: ${v("phone")}`, v("note") && `Комментарий: ${v("note")}`].filter(Boolean)].join("\n").trim();
  }
  function render() {
    const list = rows();
    if (!list.length) {
      root.innerHTML = `<div class="empty"><h2>Список пока пуст</h2><p>Добавляйте товары кнопкой «+» в каталоге, они появятся здесь.</p><a class="btn btn--slate" href="${ROOT}catalog/">Перейти в каталог</a></div>`;
      return;
    }
    root.innerHTML = `
      <div class="req__list">${list.map(({ k, q, len, p }) => `
        <article class="line" data-k="${k}">
          <a href="${productUrl(p.id)}" class="line__img"><img src="${imgUrl(p.i[0])}" alt="" loading="lazy"></a>
          <div class="line__text"><p class="card__meta">${esc(metaOf(p))}</p><a href="${productUrl(p.id)}">${esc(p.n)}</a><p class="card__size">${esc([len ? `Длина ${len} см` : p.s, p.a].filter(Boolean).join(" · "))}</p></div>
          <div class="qty"><button type="button" data-q="-1" aria-label="Меньше"><img src="${ROOT}assets/icons/minus-16.svg" alt=""></button><input type="number" inputmode="numeric" min="1" max="9999" value="${q}" aria-label="Количество"><button type="button" data-q="1" aria-label="Больше"><img src="${ROOT}assets/icons/plus-16.svg" alt=""></button></div>
          <button class="line__x" type="button" data-x aria-label="Убрать из списка"><span></span><span></span></button>
        </article>`).join("")}
        <button class="link" type="button" data-clear>Очистить список</button>
      </div>
      <form class="req__form">
        <h2>${list.length} ${plural(list.length, "позиция", "позиции", "позиций")} в списке</h2>
        <label>Имя<input name="name" autocomplete="name"></label>
        <label>Магазин или компания<input name="shop" autocomplete="organization"></label>
        <label>Телефон<input name="phone" type="tel" autocomplete="tel" placeholder="+996"></label>
        <label>Комментарий<textarea name="note" rows="3" placeholder="Срок, адрес, пожелания"></textarea></label>
        <button class="btn btn--slate" type="submit">Отправить в WhatsApp</button>
        <button class="btn btn--outline" type="button" data-copy>Скопировать список</button>
        <p class="req__hint">Откроется WhatsApp с готовым сообщением, останется нажать «Отправить».</p>
      </form>`;
    const f = $("form", root);
    ["name", "shop", "phone", "note"].forEach((n) => { f.elements[n].value = saved[n] || ""; });
  }
  root.addEventListener("input", (e) => {
    const f = e.target.closest("form");
    if (f) { saved[e.target.name] = e.target.value; try { localStorage.setItem(FORM, JSON.stringify(saved)); } catch { /* */ } }
  });
  root.addEventListener("change", (e) => { const l = e.target.closest(".line"); if (l) { const v = Math.max(1, parseInt(e.target.value, 10) || 1); e.target.value = v; Req.set(l.dataset.k, v); } });
  root.addEventListener("click", async (e) => {
    const l = e.target.closest(".line"), q = e.target.closest("[data-q]");
    if (l && q) { const i = $("input", l); i.value = Math.max(1, (parseInt(i.value, 10) || 1) + Number(q.dataset.q)); Req.set(l.dataset.k, Number(i.value)); }
    if (l && e.target.closest("[data-x]")) { Req.set(l.dataset.k, 0); render(); }
    if (e.target.closest("[data-clear]")) { const b = e.target; if (b.dataset.sure) { Req.save({}); render(); } else { b.dataset.sure = 1; b.textContent = "Нажмите ещё раз, чтобы очистить"; } }
    const c = e.target.closest("[data-copy]");
    if (c) { c.textContent = (await copy(message())) ? "Список скопирован" : "Не получилось скопировать"; }
  });
  async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }
  root.addEventListener("submit", async (e) => {
    e.preventDefault();
    const url = waLink(message());
    // Очень длинный список WhatsApp по ссылке не примет: копируем его, человек вставит в чат сам
    if (url.length > 7000) {
      if (!(await copy(message()))) { $(".req__hint", root).textContent = "Список слишком длинный для ссылки. Скопируйте его кнопкой ниже и вставьте в чат."; return; }
      $(".req__hint", root).textContent = "Список большой, поэтому мы его скопировали. Вставьте его в чат WhatsApp.";
      location.href = waLink("Здравствуйте! Прошу цены и наличие по списку:");
      return;
    }
    window.open(url, "_blank", "noopener");
  });
  render();
}).catch(() => { root.innerHTML = '<div class="empty"><h2>Список не загрузился</h2><p>Проверьте интернет и обновите страницу.</p></div>'; });
