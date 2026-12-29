"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MenuCard } from "@/components/MenuBits";

function isExternal(href) {
  return /^https?:\/\//i.test(href || "");
}

export default function SiteApp({ site }) {
  const menu = site.menu;
  const [menuOpen, setMenuOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [filter, setFilter] = useState(null);
  const [query, setQuery] = useState("");
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [pillarIndex, setPillarIndex] = useState(0);
  const galleryStageRef = useRef(null);
  const pillarTrackRef = useRef(null);
  const galleryTimer = useRef(null);
  const galleryIndexRef = useRef(0);
  const touchX = useRef(0);
  galleryIndexRef.current = galleryIndex;

  const featured = useMemo(
    () =>
      (menu.featuredNames || [])
        .map((name) => (menu.items || []).find((item) => item.name === name))
        .filter(Boolean),
    [menu]
  );

  const activeCategory = (menu.categories || []).find((cat) => cat.id === filter);
  const visibleItems = (menu.items || [])
    .filter((item) => (filter ? item.cat === filter : false))
    .filter((item) => (item.name + " " + item.desc).toLocaleLowerCase("tr").includes((query || "").toLocaleLowerCase("tr")));
  const showingItems = Boolean(filter);

  const marqueeItems = [...(site.marquee || []), ...(site.marquee || [])];

  function showCategoryHome() {
    setFilter(null);
    setQuery("");
    const fullMenu = document.getElementById("fullMenu");
    if (fullMenu) fullMenu.scrollTop = 0;
  }

  function openCategory(catId) {
    setFilter(catId);
    setQuery("");
    const fullMenu = document.getElementById("fullMenu");
    if (fullMenu) fullMenu.scrollTop = 0;
  }

  function openFullMenu() {
    showCategoryHome();
    setMenuOpen(true);
    document.body.classList.add("menu-open");
  }

  function closeFullMenu() {
    setMenuOpen(false);
    document.body.classList.remove("menu-open");
    if (location.hash === "#tam-menu") history.replaceState(null, "", "#menu");
  }

  function showGallery(index) {
    const slides = site.gallery.slides || [];
    if (!slides.length) return;
    setGalleryIndex((index + slides.length) % slides.length);
  }

  function startGallery() {
    stopGallery();
    galleryTimer.current = setInterval(() => {
      setGalleryIndex((current) => {
        const total = site.gallery.slides.length || 1;
        return (current + 1) % total;
      });
    }, 4500);
  }

  function stopGallery() {
    if (galleryTimer.current) clearInterval(galleryTimer.current);
  }

  function showPillar(index) {
    const track = pillarTrackRef.current;
    const cards = track ? [...track.querySelectorAll(".pillar")] : [];
    if (!cards.length) return;
    const next = (index + cards.length) % cards.length;
    const card = cards[next];
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: "smooth" });
    setPillarIndex(next);
  }

  useEffect(() => {
    document.body.classList.add("on-home");
    return () => {
      document.body.classList.remove("on-home", "menu-open");
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const nav = document.getElementById("nav");
      const toTop = document.getElementById("toTop");
      if (nav) nav.classList.toggle("scrolled", window.scrollY > 20);
      if (toTop) toTop.classList.toggle("show", window.scrollY > 500);
      document.body.classList.toggle("on-home", window.scrollY < window.innerHeight - 48);
      const ids = ["anasayfa", "hakkimizda", "menu", "galeri", "yorumlar", "konum"];
      let active = "anasayfa";
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 140) active = id;
      });
      document.querySelectorAll(".nav-links a").forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === "#" + active);
      });
    };
    const onResize = () => {
      if (window.innerWidth > 980) setNavOpen(false);
    };
    window.addEventListener("scroll", onScroll);
    window.addEventListener("resize", onResize);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("in");
        });
      },
      { threshold: 0.14 }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [site]);

  useEffect(() => {
    const track = pillarTrackRef.current;
    if (!track) return undefined;
    const sync = () => {
      const cards = [...track.querySelectorAll(".pillar")];
      const mid = track.scrollLeft + track.clientWidth / 2;
      let nearest = 0;
      let best = Infinity;
      cards.forEach((card, i) => {
        const center = card.offsetLeft - track.offsetLeft + card.clientWidth / 2;
        const dist = Math.abs(center - mid);
        if (dist < best) {
          best = dist;
          nearest = i;
        }
      });
      setPillarIndex(nearest);
    };
    const onScroll = () => window.requestAnimationFrame(sync);
    track.addEventListener("scroll", onScroll, { passive: true });
    showPillar(0);
    return () => track.removeEventListener("scroll", onScroll);
  }, [site.pillars.items]);

  useEffect(() => {
    startGallery();
    const stage = galleryStageRef.current;
    const onKey = (event) => {
      if (document.body.classList.contains("menu-open")) return;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.85 && rect.bottom > 80;
      if (!inView) return;
      if (event.key === "ArrowRight") showGallery(galleryIndexRef.current + 1);
      if (event.key === "ArrowLeft") showGallery(galleryIndexRef.current - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      stopGallery();
      document.removeEventListener("keydown", onKey);
    };
  }, [site.gallery.slides.length]);

  useEffect(() => {
    const fitMapFrame = () => {
      const frame = document.querySelector(".map-frame");
      const iframe = frame && frame.querySelector("iframe");
      if (!frame || !iframe) return;
      const width = Math.max(frame.clientWidth, 1);
      const height = Math.max(frame.clientHeight, 1);
      iframe.style.setProperty("width", width + "px", "important");
      iframe.style.setProperty("height", height + "px", "important");
      iframe.setAttribute("width", String(width));
      iframe.setAttribute("height", String(height));
    };
    fitMapFrame();
    window.addEventListener("resize", fitMapFrame);
    window.addEventListener("orientationchange", fitMapFrame);
    let observer;
    if (window.ResizeObserver) {
      const mapFrame = document.querySelector(".map-frame");
      if (mapFrame) {
        observer = new ResizeObserver(fitMapFrame);
        observer.observe(mapFrame);
      }
    }
    return () => {
      window.removeEventListener("resize", fitMapFrame);
      window.removeEventListener("orientationchange", fitMapFrame);
      if (observer) observer.disconnect();
    };
  }, [site.location.mapSrc]);

  useEffect(() => {
    const hide = () => {
      setTimeout(() => {
        const preloader = document.getElementById("preloader");
        if (preloader) preloader.classList.add("hide");
      }, 450);
    };
    if (document.readyState === "complete") hide();
    else window.addEventListener("load", hide);
    return () => window.removeEventListener("load", hide);
  }, []);

  useEffect(() => {
    const openFromHash = () => {
      setMenuOpen(true);
      document.body.classList.add("menu-open");
    };
    const onHash = () => {
      if (location.hash === "#tam-menu") openFromHash();
      else if (menuOpen) closeFullMenu();
    };
    const onKey = (event) => {
      if (event.key === "Escape" && menuOpen) {
        if (filter) showCategoryHome();
        else closeFullMenu();
      }
    };
    window.addEventListener("hashchange", onHash);
    document.addEventListener("keydown", onKey);
    if (location.hash === "#tam-menu") openFromHash();
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, filter]);

  return (
    <>
      <div className="preloader" id="preloader">
        <img src={site.brand.logo} alt="Dolce de Mia logo" />
      </div>

      <header className="nav" id="nav">
        <a className="brand" href={site.brand.homeHref}>
          <img src={site.brand.logo} alt={site.brand.logoAlt} />
          <div>
            <strong>{site.brand.name}</strong>
            <span>{site.brand.tagline}</span>
          </div>
        </a>
        <button className="menu-toggle" id="menuToggle" aria-label="Menüyü aç" onClick={() => setNavOpen((open) => !open)}>
          ☰
        </button>
        <nav className={`nav-links${navOpen ? " open" : ""}`} id="navLinks">
          {(site.nav || []).map((item) => (
            <a key={item.href + item.label} href={item.href} onClick={() => setNavOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <div className="home" id="anasayfa">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">{site.hero.eyebrow}</div>
            <h1>
              {site.hero.titleBefore}
              <em>{site.hero.titleEm}</em>
            </h1>
            <p>{site.hero.text}</p>
            <div className="hero-actions">
              <a className="btn btn-gold" href={site.hero.primaryHref}>
                {site.hero.primaryLabel}
              </a>
              <a className="btn btn-line" href={site.hero.secondaryHref}>
                {site.hero.secondaryLabel}
              </a>
            </div>
          </div>
          <div className="hero-photo" role="img" aria-label={site.hero.photoAlt}></div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            {marqueeItems.map((item, index) => (
              <span key={item + index}>{item}</span>
            ))}
          </div>
        </div>
      </div>

      <section className="about" id="hakkimizda">
        <div className="about-grid">
          <div className="about-copy reveal">
            <div className="section-head">
              <div className="eyebrow" style={{ color: "var(--mocha)" }}>
                {site.about.eyebrow}
              </div>
              <h2>{site.about.title}</h2>
            </div>
            <div className="about-note">
              {(site.about.paragraphs || []).map((text, index) => (
                <p key={index}>{text}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="pillars-section">
        <div className="section-head reveal">
          <div className="eyebrow" style={{ color: "var(--mocha)" }}>
            {site.pillars.eyebrow}
          </div>
          <h2>{site.pillars.title}</h2>
          <p>{site.pillars.text}</p>
        </div>
        <div className="pillars" ref={pillarTrackRef}>
          {(site.pillars.items || []).map((item) => (
            <article className="pillar reveal" key={item.title}>
              <img src={item.img} alt={item.alt} />
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="pillar-controls" id="pillarControls">
          <button type="button" id="pillarPrev" aria-label="Önceki deneyim" onClick={() => showPillar(pillarIndex - 1)}>
            ‹
          </button>
          <div className="pillar-dots" id="pillarDots" aria-label="Deneyim kartları">
            {(site.pillars.items || []).map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={"Deneyim " + (index + 1)}
                className={index === pillarIndex ? "active" : ""}
                onClick={() => showPillar(index)}
              />
            ))}
          </div>
          <button type="button" id="pillarNext" aria-label="Sonraki deneyim" onClick={() => showPillar(pillarIndex + 1)}>
            ›
          </button>
        </div>
      </section>

      <section className="menu-section" id="menu">
        <div className="section-head reveal">
          <div className="eyebrow">{menu.eyebrow}</div>
          <h2>{menu.title}</h2>
          <p>{menu.text}</p>
        </div>
        <div className="menu-grid" id="menuPreview">
          {featured.map((item) => (
            <MenuCard key={item.name} item={item} />
          ))}
        </div>
        <div className="menu-more reveal">
          <button
            className="btn btn-gold"
            id="openFullMenu"
            type="button"
            onClick={() => {
              location.hash = "tam-menu";
              openFullMenu();
            }}
          >
            {menu.moreLabel}
          </button>
        </div>
      </section>

      <div className={`menu-full${menuOpen ? " open" : ""}${showingItems ? " category-open" : ""}`} id="fullMenu" aria-hidden={menuOpen ? "false" : "true"}>
        <div className="menu-full-shell">
          <div className="menu-full-top">
            <div>
              <button className="menu-back" id="menuBack" type="button" hidden={!showingItems} onClick={showCategoryHome}>
                {menu.backLabel}
              </button>
              <div className="eyebrow">{menu.fullEyebrow}</div>
              <h2 id="menuFullTitle">{activeCategory ? activeCategory.title : menu.categoriesTitle}</h2>
              <p className="menu-full-lead" id="menuFullLead">
                {activeCategory ? activeCategory.desc : menu.categoriesLead}
              </p>
            </div>
            <button className="menu-full-close" id="closeFullMenu" type="button" aria-label="Menüyü kapat" onClick={closeFullMenu}>
              ✕
            </button>
          </div>
          <div className="menu-cats" id="menuCategories" hidden={showingItems}>
            {(menu.categories || []).map((cat) => {
              const count = (menu.items || []).filter((item) => item.cat === cat.id).length;
              return (
                <button className="menu-cat" type="button" data-cat={cat.id} key={cat.id} onClick={() => openCategory(cat.id)}>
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
                  onClick={() => openCategory(cat.id)}
                >
                  {cat.title}
                </button>
              ))}
            </div>
            <div className="menu-toolbar">
              <input
                className="menu-search"
                id="menuSearch"
                type="search"
                placeholder={menu.searchPlaceholder}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <div className="menu-grid" id="menuGrid">
              {visibleItems.length ? (
                visibleItems.map((item) => <MenuCard key={item.id || item.name} item={item} />)
              ) : (
                <p className="muted">{menu.emptySearch}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <section className="visit-wrap" id="karsilama">
        <div className="visit-grid">
          <div className="section-head reveal">
            <div className="eyebrow" style={{ color: "var(--mocha)" }}>
              {site.welcome.eyebrow}
            </div>
            <h2>{site.welcome.title}</h2>
            <p>{site.welcome.text}</p>
          </div>
          <img className="visit-photo reveal" src={site.welcome.photo} alt={site.welcome.photoAlt} />
        </div>
      </section>

      <section className="gallery" id="galeri">
        <div className="section-head reveal">
          <div className="eyebrow" style={{ color: "var(--mocha)" }}>
            {site.gallery.eyebrow}
          </div>
          <h2>{site.gallery.title}</h2>
          <p>{site.gallery.text}</p>
        </div>
        <div className="gallery-shell reveal" id="galleryShell">
          <div
            className="gallery-stage"
            id="galleryStage"
            ref={galleryStageRef}
            onMouseEnter={stopGallery}
            onMouseLeave={startGallery}
            onTouchStart={(event) => {
              touchX.current = event.changedTouches[0].clientX;
              stopGallery();
            }}
            onTouchEnd={(event) => {
              const dx = event.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 40) showGallery(galleryIndex + (dx < 0 ? 1 : -1));
              startGallery();
            }}
          >
            {(site.gallery.slides || []).map((slide, index) => (
              <article className={`gallery-slide${index === galleryIndex ? " active" : ""}`} key={slide.img + index}>
                <img src={slide.img} alt={slide.alt} />
                <div className="gallery-caption">
                  <strong>{slide.title}</strong>
                  <span>{slide.text}</span>
                </div>
              </article>
            ))}
          </div>
          <button
            className="gallery-btn prev"
            id="galleryPrev"
            type="button"
            aria-label="Önceki görsel"
            onClick={() => {
              showGallery(galleryIndex - 1);
              startGallery();
            }}
          >
            ‹
          </button>
          <button
            className="gallery-btn next"
            id="galleryNext"
            type="button"
            aria-label="Sonraki görsel"
            onClick={() => {
              showGallery(galleryIndex + 1);
              startGallery();
            }}
          >
            ›
          </button>
        </div>
        <div className="gallery-controls">
          <button
            className="gallery-btn prev"
            id="galleryPrevMobile"
            type="button"
            aria-label="Önceki görsel"
            onClick={() => {
              showGallery(galleryIndex - 1);
              startGallery();
            }}
          >
            ‹
          </button>
          <div className="gallery-dots" id="galleryDots" aria-label="Galeri sayfaları">
            {(site.gallery.slides || []).map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={"Görsel " + (index + 1)}
                className={index === galleryIndex ? "active" : ""}
                onClick={() => showGallery(index)}
              />
            ))}
          </div>
          <button
            className="gallery-btn next"
            id="galleryNextMobile"
            type="button"
            aria-label="Sonraki görsel"
            onClick={() => {
              showGallery(galleryIndex + 1);
              startGallery();
            }}
          >
            ›
          </button>
        </div>
      </section>

      <section className="reviews" id="yorumlar">
        <div className="section-head reveal">
          <div className="eyebrow" style={{ color: "var(--mocha)" }}>
            {site.reviews.eyebrow}
          </div>
          <h2>{site.reviews.title}</h2>
          <p>{site.reviews.text}</p>
        </div>
        <div className="google-bar reveal">
          <div className="g-logo">
            <div className="g-mark">G</div>
            <div>
              <strong>{site.reviews.googleName}</strong>
              <div className="muted" style={{ color: "var(--bark)", fontSize: "1.02rem" }}>
                {site.reviews.googlePlace}
              </div>
            </div>
          </div>
          <a className="btn btn-dark" href={site.reviews.searchHref} target="_blank" rel="noopener">
            {site.reviews.searchLabel}
          </a>
        </div>
        <div className="empty-reviews reveal">
          <h3>{site.reviews.emptyTitle}</h3>
          <p>{site.reviews.emptyText}</p>
          <a className="btn btn-gold" href={site.reviews.mapsHref} target="_blank" rel="noopener">
            {site.reviews.mapsLabel}
          </a>
        </div>
      </section>

      <section className="location" id="konum">
        <div className="section-head reveal">
          <div className="eyebrow" style={{ color: "var(--mocha)" }}>
            {site.location.eyebrow}
          </div>
          <h2>{site.location.title}</h2>
          <p>{site.location.text}</p>
        </div>
        <div className="loc-grid">
          <div className="loc-info reveal">
            <h3>{site.location.name}</h3>
            <div className="info-row">
              <span>{site.location.addressLabel}</span>
              {site.location.address}
            </div>
            <div className="info-row">
              <span>{site.location.conceptLabel}</span>
              {site.location.concept}
            </div>
            <div className="info-row">
              <span>{site.location.statusLabel}</span>
              {site.location.status}
            </div>
            <div className="info-row">
              <span>{site.location.instagramLabel}</span>
              <a href={site.links.instagram} target="_blank" rel="noopener">
                {site.location.instagramHandle}
              </a>
            </div>
            <div className="info-row">
              <span>{site.location.hoursLabel}</span>
              {site.location.hours}
            </div>
            <div style={{ marginTop: 22 }}>
              <a className="btn btn-gold" href={site.location.directionsHref} target="_blank" rel="noopener">
                {site.location.directionsLabel}
              </a>
            </div>
          </div>
          <div className="map-frame reveal">
            <iframe
              className="map"
              title={site.location.mapTitle}
              width="100%"
              height="340"
              referrerPolicy="no-referrer-when-downgrade"
              src={site.location.mapSrc}
            ></iframe>
          </div>
        </div>
      </section>

      <section className="insta">
        <div className="reveal">
          <div className="eyebrow" style={{ justifyContent: "center" }}>
            {site.insta.eyebrow}
          </div>
          <h2>{site.insta.title}</h2>
          <p>{site.insta.text}</p>
          <a className="btn btn-gold" href={site.insta.buttonHref} target="_blank" rel="noopener">
            {site.insta.buttonLabel}
          </a>
        </div>
      </section>

      <footer>
        <div className="foot">
          <div>
            <strong>{site.footer.name}</strong>
            <p>{site.footer.text}</p>
          </div>
          <div className="foot-col">
            <span>{site.footer.pagesTitle}</span>
            {(site.footer.pages || []).map((item) => (
              <a key={item.href + item.label} href={item.href}>
                {item.label}
              </a>
            ))}
          </div>
          <div className="foot-col">
            <span>{site.footer.visitTitle}</span>
            {(site.footer.visitLines || []).map((line, index) => (
              <p key={index}>{line}</p>
            ))}
            <a href={site.footer.mapsHref} target="_blank" rel="noopener">
              {site.footer.mapsLabel}
            </a>
          </div>
          <div className="foot-col">
            <span>{site.footer.socialTitle}</span>
            {(site.footer.socialLinks || []).map((item) => (
              <a
                key={item.href + item.label}
                href={item.href}
                {...(item.external || isExternal(item.href) ? { target: "_blank", rel: "noopener" } : {})}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
        <div className="copy">{site.footer.copy}</div>
      </footer>

      <div className="float-actions">
        <a className="float-insta" href={site.links.instagram} target="_blank" rel="noopener" aria-label="Instagram">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7.5 3h9A4.5 4.5 0 0 1 21 7.5v9A4.5 4.5 0 0 1 16.5 21h-9A4.5 4.5 0 0 1 3 16.5v-9A4.5 4.5 0 0 1 7.5 3zm0 1.8A2.7 2.7 0 0 0 4.8 7.5v9a2.7 2.7 0 0 0 2.7 2.7h9a2.7 2.7 0 0 0 2.7-2.7v-9a2.7 2.7 0 0 0-2.7-2.7h-9zm9.15 1.35a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1zM12 8.1A3.9 3.9 0 1 1 8.1 12 3.9 3.9 0 0 1 12 8.1zm0 1.8A2.1 2.1 0 1 0 14.1 12 2.1 2.1 0 0 0 12 9.9z" />
          </svg>
        </a>
      </div>
      <button
        className="to-top"
        id="toTop"
        aria-label="Yukarı çık"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        ↑
      </button>
    </>
  );
}
