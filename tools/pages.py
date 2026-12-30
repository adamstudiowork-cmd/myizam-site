#!/usr/bin/env python3
"""Собирает HTML-страницы сайта: общая шапка и подвал + содержимое из tools/content/*.html.
Запуск из корня репозитория: python3 tools/pages.py"""
import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
V = "5"
WA = "https://wa.me/996557962295"
WA_PRICE = WA + "?text=%D0%97%D0%B4%D1%80%D0%B0%D0%B2%D1%81%D1%82%D0%B2%D1%83%D0%B9%D1%82%D0%B5!%20%D0%9F%D1%80%D0%B8%D1%88%D0%BB%D0%B8%D1%82%D0%B5%2C%20%D0%BF%D0%BE%D0%B6%D0%B0%D0%BB%D1%83%D0%B9%D1%81%D1%82%D0%B0%2C%20%D0%BF%D1%80%D0%B0%D0%B9%D1%81."

NAV = [("Ванны", "vanny"), ("Душевые", "dushevye"), ("Смесители", "smesiteli"), ("Санфаянс", "sanfayans"), ("Мебель", "mebel-i-zerkala"), ("Комплектующие", "komplektuyuschie")]
INFO = [("Бренды", "brands"), ("Магазинам", "partners"), ("О нас", "about"), ("Контакты", "contacts")]
MENU = [("Для ванной", [("Ванны", "vanny"), ("Экраны и каркасы", "ekrany"), ("Душевые ограждения", "ograzhdeniya"), ("Душевые поддоны", "poddony"), ("Трапы", "trapy"), ("Смесители", "smesiteli"), ("Раковины", "rakoviny"), ("Мебель для ванной", "mebel"), ("Зеркала", "zerkala"), ("Сифоны", "sifony"), ("Полотенцесушители", "polotentsesushiteli"), ("Аксессуары", "aksessuary")]),
        ("Для туалета", [("Унитазы", "unitazy"), ("Инсталляции", "installyatsii"), ("Клавиши смыва", "klavishi"), ("Арматура для бачка", "armatura"), ("Гофры и подключение", "gofry")]),
        ("Для кухни и дома", [("Кухонные мойки", "mojki"), ("Мебель для кухни", "kuhnya"), ("Конвекторы, люки и водоотвод", "chugun")])]

def head(title, desc, r):
    return f'''<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Montserrat:wght@900&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="{r}assets/css/style.css?v={V}">
  <link rel="stylesheet" href="{r}assets/css/catalog.css?v={V}">
</head>
<body data-root="{r}">
'''

def header(r):
    home = r or "./"
    nav = "\n".join(f'      <a href="{r}catalog/?c={s}" data-nav="{s}">{n}</a>' for n, s in NAV)
    info = "\n".join(f'        <a href="{r}info/#{s}">{n}</a>' for n, s in INFO)
    menu = "\n".join(f'      <div class="menu__col"><p class="menu__title">{t}</p>' + "".join(f'<a href="{r}catalog/?c={s}">{n}</a>' for n, s in l) + "</div>" for t, l in MENU)
    minfo = "".join(f'<a href="{r}info/#{s}">{n}</a>' for n, s in INFO + [("Клуб Мыйзам", "club"), ("Как заказать", "order")])
    return f'''
  <!-- Шапка -->
  <header class="header">
    <nav class="header__nav header__nav--left" aria-label="Каталог">
{nav}
    </nav>

    <a href="{home}" class="logo" aria-label="Мыйзам — на главную">МЫЙЗАМ</a>

    <div class="header__right">
      <nav class="header__nav" aria-label="Разделы">
{info}
        <a href="{r}info/#club" class="header__club">Клуб Мыйзам</a>
      </nav>
      <div class="header__icons">
        <button class="icon-btn" type="button" data-search-open aria-label="Поиск"><img src="{r}assets/icons/search.svg" width="22" height="22" alt=""></button>
        <a href="{r}request/" class="icon-btn icon-btn--badge" data-request-link aria-label="Список запроса">
          <img src="{r}assets/icons/request-list.svg" width="22" height="22" alt="">
          <span class="badge-count" hidden>0</span>
        </a>
        <a href="{r}info/#club" class="icon-btn header__user" aria-label="Клуб Мыйзам"><img src="{r}assets/icons/user.svg" width="22" height="22" alt=""></a>
      </div>
    </div>

    <button class="burger" type="button" aria-label="Открыть меню" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>

    <div class="menu" id="menu">
      <a href="{r}catalog/" class="menu__all">Весь каталог</a>
{menu}
      <div class="menu__col"><p class="menu__title">Мыйзам</p>{minfo}</div>
    </div>

    <form class="search" action="{r}catalog/" method="get" role="search" hidden>
      <img src="{r}assets/icons/search.svg" width="22" height="22" alt="">
      <input class="search__input" type="search" name="q" placeholder="Название, бренд или артикул" aria-label="Поиск по каталогу" autocomplete="off">
      <button class="search__close" type="button" data-search-close aria-label="Закрыть поиск"><span></span><span></span></button>
      <div class="search__drop" data-search-drop hidden></div>
    </form>
  </header>
'''

def footer(r):
    cat = "".join(f'<a href="{r}catalog/?c={s}">{n if n != "Мебель" else "Мебель для ванной"}</a>' for n, s in NAV)
    buy = "".join(f'<a href="{r}info/#{s}">{n}</a>' for n, s in [("О нас", "about"), ("Как заказать", "order"), ("Оплата и доставка", "delivery"), ("Гарантия", "warranty"), ("Ответы на вопросы", "faq")])
    return f'''
  <!-- Подвал -->
  <footer class="footer">
    <div class="footer__top">
      <div class="footer__brand">
        <a href="{r or "./"}" class="footer__logo" aria-label="Мыйзам — на главную">МЫЙЗАМ</a>
        <p>ОсОО «Мыйзам Консалт»<br>Поставщик сантехники с 20-летним опытом<br>г. Бишкек, ул. Ибраимова, 253А</p>
      </div>
      <nav class="footer__col" aria-label="Каталог"><p>Каталог</p>{cat}</nav>
      <nav class="footer__col" aria-label="Покупателям"><p>Покупателям</p>{buy}<a href="{r}request/">Список запроса</a></nav>
      <div class="footer__col"><p>Контакты</p><a href="tel:+996557962295">+996 557 962 295</a><a href="{WA}" target="_blank" rel="noopener">Написать в WhatsApp</a><a href="{r}info/#contacts">Адрес</a><a href="{r}info/#partners">Магазинам</a><a href="{r}info/#club">Клуб Мыйзам</a></div>
      <div class="footer__price"><p>Пришлём прайс<br>в WhatsApp</p><a href="{WA_PRICE}" target="_blank" rel="noopener" class="btn btn--slate">Запросить прайс</a></div>
    </div>
    <div class="footer__bottom"><span>© 2026 Мыйзам — все права защищены</span><span>Фото и характеристики товаров предоставлены заводами-поставщиками</span></div>
  </footer>
'''

STEPS = '''
    <section class="steps" aria-label="Как заказать">
      <div class="steps__card"><p class="steps__num">1</p><h3>Соберите список запроса</h3><p>Добавляйте товары кнопкой «+» и укажите нужное количество.</p></div>
      <div class="steps__card"><p class="steps__num">2</p><h3>Получите цены</h3><p>Менеджер ответит по каждой позиции: цена, наличие, аналоги.</p></div>
      <div class="steps__card"><p class="steps__num">3</p><h3>Согласуйте отгрузку</h3><p>Сроки и условия доставки обсудим отдельно по вашему заказу.</p></div>
    </section>
'''

PAGES = {
    "index.html": ("", "home", "Мыйзам — сантехника, которую выбирают магазины страны", "Более 20 лет поставляем ванны, душевые, санфаянс и мебель магазинам Кыргызстана. Склад в Бишкеке, партнёрские цены для Клуба Мыйзам.", ["main"]),
    "catalog/index.html": ("../", "catalog", "Каталог сантехники — Мыйзам", "Ванны, душевые, санфаянс, мебель, инсталляции, трапы и сифоны от заводов-поставщиков. Цены по запросу, склад в Бишкеке.", ["catalog"]),
    "product/index.html": ("../", "product", "Товар — Мыйзам", "Карточка товара: фото, размеры и характеристики. Цена по запросу.", ["product"]),
    "request/index.html": ("../", "request", "Список запроса — Мыйзам", "Соберите список товаров и отправьте менеджеру в WhatsApp, чтобы получить цены и наличие.", ["request"]),
    "info/index.html": ("../", "info", "О компании, заказ и доставка — Мыйзам", "Как заказать, оплата и доставка, гарантия, бренды, Клуб Мыйзам и контакты.", []),
}
for path, (r, name, title, desc, js) in PAGES.items():
    body = (ROOT / "tools/content" / f"{name}.html").read_text()
    body = body.replace("{{r}}", r).replace("{{wa}}", WA).replace("{{wa_price}}", WA_PRICE).replace("{{steps}}", STEPS)
    scripts = "".join(f'  <script src="{r}assets/js/{j}.js?v={V}"></script>\n' for j in ["core"] + js)
    (ROOT / path).write_text(head(title, desc, r) + header(r) + "\n  <main>\n" + body.rstrip() + "\n  </main>\n" + footer(r) + "\n" + scripts + "</body>\n</html>\n")
    print(path)
