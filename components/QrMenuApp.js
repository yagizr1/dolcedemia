"use client";

import { useMemo, useState } from "react";
import { MenuCard } from "@/components/MenuBits";

export default function QrMenuApp({ site }) {
  const menu = site.menu;
  const [filter, setFilter] = useState(null);
  const [query, setQuery] = useState("");

  const activeCategory = (menu.categories || []).find((cat) => cat.id === filter);
  const showingItems = Boolean(filter);
  const visibleItems = useMemo(
    () =>
      (menu.items || [])
        .filter((item) => (filter ? item.cat === filter : false))
        .filter((item) => (item.name + " " + item.desc).toLocaleLowerCase("tr").includes((query || "").toLocaleLowerCase("tr"))),
    [menu, filter, query]
  );

  function showCategoryHome() {
    setFilter(null);
    setQuery("");
  }

  return (
    <div className="menu-full open qr-menu-page" id="fullMenu">
      <div className="menu-full-shell">
        <div className="menu-full-top">
          <div>
            <button className="menu-back" type="button" hidden={!showingItems} onClick={showCategoryHome}>
              {menu.backLabel}
            </button>
            <div className="eyebrow">{menu.fullEyebrow}</div>
            <h2>{activeCategory ? activeCategory.title : menu.categoriesTitle}</h2>
            <p className="menu-full-lead">{activeCategory ? activeCategory.desc : menu.categoriesLead}</p>
          </div>
          <a className="menu-full-close qr-home-link" href="/" aria-label="Siteye dön">
            ←
          </a>
        </div>
        <div className="menu-cats" hidden={showingItems}>
          {(menu.categories || []).map((cat) => {
            const count = (menu.items || []).filter((item) => item.cat === cat.id).length;
            return (
              <button className="menu-cat" type="button" key={cat.id} onClick={() => { setFilter(cat.id); setQuery(""); }}>
                <img src={cat.img} alt={cat.title} />
                <div>
                  <strong>{cat.title}</strong>
                  <span>{cat.desc}</span>
                  <em>{count} ürün</em>
                </div>
              </button>
            );
          })}
        </div>
        <div id="menuCategoryView" hidden={!showingItems}>
          <div className="menu-cat-chips" role="group" aria-label="Kategori filtresi">
            {(menu.categories || []).map((cat) => (
              <button
                type="button"
                key={cat.id}
                className={`allergen-chip${filter === cat.id ? " active" : ""}`}
                onClick={() => { setFilter(cat.id); setQuery(""); }}
              >
                {cat.title}
              </button>
            ))}
          </div>
          <div className="menu-toolbar">
            <input
              className="menu-search"
              type="search"
              placeholder={menu.searchPlaceholder}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="menu-grid">
            {visibleItems.length ? (
              visibleItems.map((item) => <MenuCard key={item.id || item.name} item={item} />)
            ) : (
              <p className="muted">{menu.emptySearch}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
