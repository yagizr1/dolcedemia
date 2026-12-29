"use client";

import { useEffect, useMemo, useState } from "react";

const sections = [
  { id: "genel", label: "Genel" },
  { id: "marka", label: "Marka" },
  { id: "anasayfa", label: "Anasayfa" },
  { id: "hakkimizda", label: "Hakkımızda" },
  { id: "deneyim", label: "Deneyim" },
  { id: "menu", label: "Menü" },
  { id: "karsilama", label: "Karşılama" },
  { id: "galeri", label: "Galeri" },
  { id: "yorumlar", label: "Yorumlar" },
  { id: "konum", label: "Konum" },
  { id: "instagram", label: "Instagram" },
  { id: "footer", label: "Footer" },
  { id: "tema", label: "Tema" }
];

function Field({ label, value, onChange, textarea }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {textarea ? (
        <textarea value={value || ""} onChange={(event) => onChange(event.target.value)} rows={4} />
      ) : (
        <input value={value || ""} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}

function ImageField({ label, value, onChange }) {
  const [busy, setBusy] = useState(false);

  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    const form = new FormData();
    form.append("file", file);
    const response = await fetch("/api/upload", { method: "POST", body: form });
    const data = await response.json();
    setBusy(false);
    if (response.ok) onChange(data.url);
  }

  return (
    <div className="admin-image">
      <Field label={label} value={value} onChange={onChange} />
      {value ? <img src={value} alt="" /> : null}
      <label className="admin-upload">
        {busy ? "Yükleniyor..." : "Fotoğraf yükle"}
        <input type="file" accept="image/*" onChange={upload} hidden />
      </label>
    </div>
  );
}

function setPath(source, path, value) {
  const next = structuredClone(source);
  const keys = path.split(".");
  let cursor = next;
  keys.slice(0, -1).forEach((key) => {
    cursor = cursor[key];
  });
  cursor[keys[keys.length - 1]] = value;
  return next;
}

export default function AdminApp() {
  const [tab, setTab] = useState("ozellestir");
  const [section, setSection] = useState("genel");
  const [site, setSite] = useState(null);
  const [finance, setFinance] = useState({ entries: [] });
  const [status, setStatus] = useState("");
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    type: "gelir",
    category: "Satış",
    description: "",
    amount: ""
  });
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    document.body.classList.add("admin-body");
    Promise.all([fetch("/api/content").then((res) => res.json()), fetch("/api/finance").then((res) => res.json())]).then(
      ([content, money]) => {
        setSite(content);
        setFinance(money);
      }
    );
    return () => document.body.classList.remove("admin-body");
  }, []);

  const totals = useMemo(() => {
    const income = finance.entries.filter((item) => item.type === "gelir").reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const expense = finance.entries.filter((item) => item.type === "gider").reduce((sum, item) => sum + Number(item.amount || 0), 0);
    return { income, expense, net: income - expense };
  }, [finance]);

  function update(path, value) {
    setSite((current) => setPath(current, path, value));
  }

  async function saveSite() {
    setStatus("Kaydediliyor...");
    const response = await fetch("/api/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(site)
    });
    if (!response.ok) {
      setStatus("Kayıt başarısız.");
      return;
    }
    setSite(await response.json());
    setStatus("Site içeriği kaydedildi.");
  }

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  async function saveFinance(event) {
    event.preventDefault();
    const payload = { ...form, amount: Number(form.amount), id: editing };
    const response = await fetch("/api/finance", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) {
      setStatus(data.error || "Kayıt eklenemedi.");
      return;
    }
    setFinance(data);
    setEditing(null);
    setForm({ date: new Date().toISOString().slice(0, 10), type: "gelir", category: "Satış", description: "", amount: "" });
    setStatus("Gelir-gider kaydı güncellendi.");
  }

  async function removeFinance(id) {
    const response = await fetch("/api/finance?id=" + encodeURIComponent(id), { method: "DELETE" });
    setFinance(await response.json());
  }

  if (!site) return <div className="admin-shell">Yükleniyor...</div>;

  return (
    <div className="admin-shell">
      <header className="admin-top">
        <div>
          <strong>Dolce de Mia</strong>
          <span>Yönetim paneli</span>
        </div>
        <div className="admin-top-actions">
          <a href="/" target="_blank" rel="noopener">
            Siteyi Aç
          </a>
          <button type="button" onClick={logout}>
            Çıkış
          </button>
        </div>
      </header>

      <div className="admin-tabs">
        <button type="button" className={tab === "ozellestir" ? "active" : ""} onClick={() => setTab("ozellestir")}>
          Özelleştirme
        </button>
        <button type="button" className={tab === "finans" ? "active" : ""} onClick={() => setTab("finans")}>
          Gelir-Gider
        </button>
      </div>

      {status ? <div className="admin-status">{status}</div> : null}

      {tab === "ozellestir" ? (
        <div className="admin-layout">
          <aside>
            {sections.map((item) => (
              <button key={item.id} type="button" className={section === item.id ? "active" : ""} onClick={() => setSection(item.id)}>
                {item.label}
              </button>
            ))}
          </aside>
          <div className="admin-panel">
            {section === "genel" ? (
              <>
                <Field label="Sayfa başlığı" value={site.meta.title} onChange={(value) => update("meta.title", value)} />
                <Field label="Açıklama" value={site.meta.description} onChange={(value) => update("meta.description", value)} textarea />
                <Field label="Instagram linki" value={site.links.instagram} onChange={(value) => update("links.instagram", value)} />
                <h3>Menü bağlantıları</h3>
                {site.nav.map((item, index) => (
                  <div className="admin-row" key={index}>
                    <Field label="Yazı" value={item.label} onChange={(value) => update(`nav.${index}.label`, value)} />
                    <Field label="Link" value={item.href} onChange={(value) => update(`nav.${index}.href`, value)} />
                  </div>
                ))}
              </>
            ) : null}

            {section === "marka" ? (
              <>
                <Field label="Marka adı" value={site.brand.name} onChange={(value) => update("brand.name", value)} />
                <Field label="Alt yazı" value={site.brand.tagline} onChange={(value) => update("brand.tagline", value)} />
                <Field label="Logo alt metni" value={site.brand.logoAlt} onChange={(value) => update("brand.logoAlt", value)} />
                <Field label="Logo linki" value={site.brand.homeHref} onChange={(value) => update("brand.homeHref", value)} />
                <ImageField label="Logo" value={site.brand.logo} onChange={(value) => update("brand.logo", value)} />
              </>
            ) : null}

            {section === "anasayfa" ? (
              <>
                <Field label="Üst yazı" value={site.hero.eyebrow} onChange={(value) => update("hero.eyebrow", value)} />
                <Field label="Başlık öncesi" value={site.hero.titleBefore} onChange={(value) => update("hero.titleBefore", value)} />
                <Field label="Vurgulu başlık" value={site.hero.titleEm} onChange={(value) => update("hero.titleEm", value)} />
                <Field label="Açıklama" value={site.hero.text} onChange={(value) => update("hero.text", value)} textarea />
                <Field label="Birincil buton" value={site.hero.primaryLabel} onChange={(value) => update("hero.primaryLabel", value)} />
                <Field label="Birincil link" value={site.hero.primaryHref} onChange={(value) => update("hero.primaryHref", value)} />
                <Field label="İkincil buton" value={site.hero.secondaryLabel} onChange={(value) => update("hero.secondaryLabel", value)} />
                <Field label="İkincil link" value={site.hero.secondaryHref} onChange={(value) => update("hero.secondaryHref", value)} />
                <Field label="Fotoğraf alt metni" value={site.hero.photoAlt} onChange={(value) => update("hero.photoAlt", value)} />
                <ImageField label="Anasayfa fotoğrafı" value={site.hero.photo} onChange={(value) => update("hero.photo", value)} />
                <h3>Kayan yazılar</h3>
                {site.marquee.map((item, index) => (
                  <Field key={index} label={"Yazı " + (index + 1)} value={item} onChange={(value) => update(`marquee.${index}`, value)} />
                ))}
                <button
                  type="button"
                  className="admin-ghost"
                  onClick={() => update("marquee", [...site.marquee, "YENİ YAZI"])}
                >
                  Yazı ekle
                </button>
              </>
            ) : null}

            {section === "hakkimizda" ? (
              <>
                <Field label="Üst yazı" value={site.about.eyebrow} onChange={(value) => update("about.eyebrow", value)} />
                <Field label="Başlık" value={site.about.title} onChange={(value) => update("about.title", value)} />
                {site.about.paragraphs.map((text, index) => (
                  <Field key={index} label={"Paragraf " + (index + 1)} value={text} onChange={(value) => update(`about.paragraphs.${index}`, value)} textarea />
                ))}
              </>
            ) : null}

            {section === "deneyim" ? (
              <>
                <Field label="Üst yazı" value={site.pillars.eyebrow} onChange={(value) => update("pillars.eyebrow", value)} />
                <Field label="Başlık" value={site.pillars.title} onChange={(value) => update("pillars.title", value)} />
                <Field label="Açıklama" value={site.pillars.text} onChange={(value) => update("pillars.text", value)} textarea />
                {site.pillars.items.map((item, index) => (
                  <div className="admin-block" key={index}>
                    <Field label="Başlık" value={item.title} onChange={(value) => update(`pillars.items.${index}.title`, value)} />
                    <Field label="Yazı" value={item.text} onChange={(value) => update(`pillars.items.${index}.text`, value)} textarea />
                    <Field label="Alt metin" value={item.alt} onChange={(value) => update(`pillars.items.${index}.alt`, value)} />
                    <ImageField label="Fotoğraf" value={item.img} onChange={(value) => update(`pillars.items.${index}.img`, value)} />
                  </div>
                ))}
              </>
            ) : null}

            {section === "menu" ? (
              <>
                <Field label="Üst yazı" value={site.menu.eyebrow} onChange={(value) => update("menu.eyebrow", value)} />
                <Field label="Başlık" value={site.menu.title} onChange={(value) => update("menu.title", value)} />
                <Field label="Açıklama" value={site.menu.text} onChange={(value) => update("menu.text", value)} textarea />
                <Field label="Tüm menü butonu" value={site.menu.moreLabel} onChange={(value) => update("menu.moreLabel", value)} />
                <Field label="Tam menü üst yazısı" value={site.menu.fullEyebrow} onChange={(value) => update("menu.fullEyebrow", value)} />
                <Field label="Kategori başlığı" value={site.menu.categoriesTitle} onChange={(value) => update("menu.categoriesTitle", value)} />
                <Field label="Kategori açıklaması" value={site.menu.categoriesLead} onChange={(value) => update("menu.categoriesLead", value)} textarea />
                <Field label="Geri butonu" value={site.menu.backLabel} onChange={(value) => update("menu.backLabel", value)} />
                <Field label="Arama yazısı" value={site.menu.searchPlaceholder} onChange={(value) => update("menu.searchPlaceholder", value)} />
                <Field label="Boş arama" value={site.menu.emptySearch} onChange={(value) => update("menu.emptySearch", value)} />
                <Field label="Menü notu" value={site.menu.note} onChange={(value) => update("menu.note", value)} textarea />
                <h3>Öne çıkanlar</h3>
                {site.menu.featuredNames.map((name, index) => (
                  <Field key={index} label={"Ürün " + (index + 1)} value={name} onChange={(value) => update(`menu.featuredNames.${index}`, value)} />
                ))}
                <h3>Kategoriler</h3>
                {site.menu.categories.map((cat, index) => (
                  <div className="admin-block" key={cat.id}>
                    <Field label="Kimlik" value={cat.id} onChange={(value) => update(`menu.categories.${index}.id`, value)} />
                    <Field label="Başlık" value={cat.title} onChange={(value) => update(`menu.categories.${index}.title`, value)} />
                    <Field label="Açıklama" value={cat.desc} onChange={(value) => update(`menu.categories.${index}.desc`, value)} />
                    <ImageField label="Fotoğraf" value={cat.img} onChange={(value) => update(`menu.categories.${index}.img`, value)} />
                  </div>
                ))}
                <button
                  type="button"
                  className="admin-ghost"
                  onClick={() =>
                    update("menu.categories", [
                      ...site.menu.categories,
                      { id: "yeni", title: "Yeni kategori", desc: "", img: "/assets/storefront.jpg" }
                    ])
                  }
                >
                  Kategori ekle
                </button>
                <h3>Ürünler</h3>
                {site.menu.items.map((item, index) => (
                  <div className="admin-block" key={index}>
                    <Field label="Kategori kimliği" value={item.cat} onChange={(value) => update(`menu.items.${index}.cat`, value)} />
                    <Field label="Ad" value={item.name} onChange={(value) => update(`menu.items.${index}.name`, value)} />
                    <Field label="Açıklama" value={item.desc} onChange={(value) => update(`menu.items.${index}.desc`, value)} />
                    <Field label="Fiyat" value={item.price} onChange={(value) => update(`menu.items.${index}.price`, value)} />
                    <Field label="Gramaj / hacim" value={item.gramaj} onChange={(value) => update(`menu.items.${index}.gramaj`, value)} />
                    <Field label="Porsiyon" value={item.portion} onChange={(value) => update(`menu.items.${index}.portion`, value)} />
                    <Field
                      label="Alerjenler"
                      value={Array.isArray(item.allergens) ? item.allergens.join(", ") : ""}
                      onChange={(value) =>
                        update(
                          `menu.items.${index}.allergens`,
                          value.trim() ? value.split(",").map((part) => part.trim()).filter(Boolean) : null
                        )
                      }
                    />
                    <button
                      type="button"
                      className="admin-ghost"
                      onClick={() => update("menu.items", site.menu.items.filter((_, itemIndex) => itemIndex !== index))}
                    >
                      Ürünü sil
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="admin-ghost"
                  onClick={() =>
                    update("menu.items", [...site.menu.items, { cat: site.menu.categories[0]?.id || "tatlilar", name: "Yeni ürün", desc: "Kontrol edilecek", price: "0,00 ₺", gramaj: "Kontrol edilecek", portion: null, allergens: null }])
                  }
                >
                  Ürün ekle
                </button>
              </>
            ) : null}

            {section === "karsilama" ? (
              <>
                <Field label="Üst yazı" value={site.welcome.eyebrow} onChange={(value) => update("welcome.eyebrow", value)} />
                <Field label="Başlık" value={site.welcome.title} onChange={(value) => update("welcome.title", value)} />
                <Field label="Yazı" value={site.welcome.text} onChange={(value) => update("welcome.text", value)} textarea />
                <Field label="Fotoğraf alt metni" value={site.welcome.photoAlt} onChange={(value) => update("welcome.photoAlt", value)} />
                <ImageField label="Fotoğraf" value={site.welcome.photo} onChange={(value) => update("welcome.photo", value)} />
              </>
            ) : null}

            {section === "galeri" ? (
              <>
                <Field label="Üst yazı" value={site.gallery.eyebrow} onChange={(value) => update("gallery.eyebrow", value)} />
                <Field label="Başlık" value={site.gallery.title} onChange={(value) => update("gallery.title", value)} />
                <Field label="Açıklama" value={site.gallery.text} onChange={(value) => update("gallery.text", value)} textarea />
                {site.gallery.slides.map((slide, index) => (
                  <div className="admin-block" key={index}>
                    <Field label="Başlık" value={slide.title} onChange={(value) => update(`gallery.slides.${index}.title`, value)} />
                    <Field label="Yazı" value={slide.text} onChange={(value) => update(`gallery.slides.${index}.text`, value)} />
                    <Field label="Alt metin" value={slide.alt} onChange={(value) => update(`gallery.slides.${index}.alt`, value)} />
                    <ImageField label="Fotoğraf" value={slide.img} onChange={(value) => update(`gallery.slides.${index}.img`, value)} />
                    <button
                      type="button"
                      className="admin-ghost"
                      onClick={() => update("gallery.slides", site.gallery.slides.filter((_, slideIndex) => slideIndex !== index))}
                    >
                      Görseli sil
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="admin-ghost"
                  onClick={() =>
                    update("gallery.slides", [
                      ...site.gallery.slides,
                      { img: "/assets/storefront.jpg", alt: "Yeni görsel", title: "Yeni", text: "" }
                    ])
                  }
                >
                  Görsel ekle
                </button>
              </>
            ) : null}

            {section === "yorumlar" ? (
              <>
                <Field label="Üst yazı" value={site.reviews.eyebrow} onChange={(value) => update("reviews.eyebrow", value)} />
                <Field label="Başlık" value={site.reviews.title} onChange={(value) => update("reviews.title", value)} />
                <Field label="Açıklama" value={site.reviews.text} onChange={(value) => update("reviews.text", value)} textarea />
                <Field label="Google adı" value={site.reviews.googleName} onChange={(value) => update("reviews.googleName", value)} />
                <Field label="Google yer" value={site.reviews.googlePlace} onChange={(value) => update("reviews.googlePlace", value)} />
                <Field label="Arama butonu" value={site.reviews.searchLabel} onChange={(value) => update("reviews.searchLabel", value)} />
                <Field label="Arama linki" value={site.reviews.searchHref} onChange={(value) => update("reviews.searchHref", value)} />
                <Field label="Boş başlık" value={site.reviews.emptyTitle} onChange={(value) => update("reviews.emptyTitle", value)} />
                <Field label="Boş yazı" value={site.reviews.emptyText} onChange={(value) => update("reviews.emptyText", value)} textarea />
                <Field label="Harita butonu" value={site.reviews.mapsLabel} onChange={(value) => update("reviews.mapsLabel", value)} />
                <Field label="Harita linki" value={site.reviews.mapsHref} onChange={(value) => update("reviews.mapsHref", value)} />
              </>
            ) : null}

            {section === "konum" ? (
              <>
                <Field label="Üst yazı" value={site.location.eyebrow} onChange={(value) => update("location.eyebrow", value)} />
                <Field label="Başlık" value={site.location.title} onChange={(value) => update("location.title", value)} />
                <Field label="Açıklama" value={site.location.text} onChange={(value) => update("location.text", value)} textarea />
                <Field label="İsim" value={site.location.name} onChange={(value) => update("location.name", value)} />
                <Field label="Adres etiketi" value={site.location.addressLabel} onChange={(value) => update("location.addressLabel", value)} />
                <Field label="Adres" value={site.location.address} onChange={(value) => update("location.address", value)} />
                <Field label="Konsept etiketi" value={site.location.conceptLabel} onChange={(value) => update("location.conceptLabel", value)} />
                <Field label="Konsept" value={site.location.concept} onChange={(value) => update("location.concept", value)} />
                <Field label="Durum etiketi" value={site.location.statusLabel} onChange={(value) => update("location.statusLabel", value)} />
                <Field label="Durum" value={site.location.status} onChange={(value) => update("location.status", value)} />
                <Field label="Instagram etiketi" value={site.location.instagramLabel} onChange={(value) => update("location.instagramLabel", value)} />
                <Field label="Instagram adı" value={site.location.instagramHandle} onChange={(value) => update("location.instagramHandle", value)} />
                <Field label="Saat etiketi" value={site.location.hoursLabel} onChange={(value) => update("location.hoursLabel", value)} />
                <Field label="Saatler" value={site.location.hours} onChange={(value) => update("location.hours", value)} />
                <Field label="Yol tarifi butonu" value={site.location.directionsLabel} onChange={(value) => update("location.directionsLabel", value)} />
                <Field label="Yol tarifi linki" value={site.location.directionsHref} onChange={(value) => update("location.directionsHref", value)} />
                <Field label="Harita başlığı" value={site.location.mapTitle} onChange={(value) => update("location.mapTitle", value)} />
                <Field label="Harita gömme linki" value={site.location.mapSrc} onChange={(value) => update("location.mapSrc", value)} textarea />
              </>
            ) : null}

            {section === "instagram" ? (
              <>
                <Field label="Üst yazı" value={site.insta.eyebrow} onChange={(value) => update("insta.eyebrow", value)} />
                <Field label="Başlık" value={site.insta.title} onChange={(value) => update("insta.title", value)} />
                <Field label="Yazı" value={site.insta.text} onChange={(value) => update("insta.text", value)} textarea />
                <Field label="Buton yazısı" value={site.insta.buttonLabel} onChange={(value) => update("insta.buttonLabel", value)} />
                <Field label="Buton linki" value={site.insta.buttonHref} onChange={(value) => update("insta.buttonHref", value)} />
                <ImageField label="Arka plan fotoğrafı" value={site.insta.photo} onChange={(value) => update("insta.photo", value)} />
              </>
            ) : null}

            {section === "footer" ? (
              <>
                <Field label="İsim" value={site.footer.name} onChange={(value) => update("footer.name", value)} />
                <Field label="Yazı" value={site.footer.text} onChange={(value) => update("footer.text", value)} textarea />
                <Field label="Sayfalar başlığı" value={site.footer.pagesTitle} onChange={(value) => update("footer.pagesTitle", value)} />
                {site.footer.pages.map((item, index) => (
                  <div className="admin-row" key={index}>
                    <Field label="Yazı" value={item.label} onChange={(value) => update(`footer.pages.${index}.label`, value)} />
                    <Field label="Link" value={item.href} onChange={(value) => update(`footer.pages.${index}.href`, value)} />
                  </div>
                ))}
                <Field label="Ziyaret başlığı" value={site.footer.visitTitle} onChange={(value) => update("footer.visitTitle", value)} />
                {site.footer.visitLines.map((line, index) => (
                  <Field key={index} label={"Ziyaret satırı " + (index + 1)} value={line} onChange={(value) => update(`footer.visitLines.${index}`, value)} />
                ))}
                <Field label="Harita yazısı" value={site.footer.mapsLabel} onChange={(value) => update("footer.mapsLabel", value)} />
                <Field label="Harita linki" value={site.footer.mapsHref} onChange={(value) => update("footer.mapsHref", value)} />
                <Field label="Sosyal başlık" value={site.footer.socialTitle} onChange={(value) => update("footer.socialTitle", value)} />
                {site.footer.socialLinks.map((item, index) => (
                  <div className="admin-row" key={index}>
                    <Field label="Yazı" value={item.label} onChange={(value) => update(`footer.socialLinks.${index}.label`, value)} />
                    <Field label="Link" value={item.href} onChange={(value) => update(`footer.socialLinks.${index}.href`, value)} />
                  </div>
                ))}
                <Field label="Telif" value={site.footer.copy} onChange={(value) => update("footer.copy", value)} />
              </>
            ) : null}

            {section === "tema" ? (
              Object.keys(site.theme).map((key) => (
                <Field key={key} label={key} value={site.theme[key]} onChange={(value) => update(`theme.${key}`, value)} />
              ))
            ) : null}

            <button type="button" className="admin-save" onClick={saveSite}>
              Değişiklikleri Kaydet
            </button>
          </div>
        </div>
      ) : (
        <div className="admin-finance">
          <div className="admin-stats">
            <div>
              <span>Gelir</span>
              <strong>{totals.income.toLocaleString("tr-TR")} ₺</strong>
            </div>
            <div>
              <span>Gider</span>
              <strong>{totals.expense.toLocaleString("tr-TR")} ₺</strong>
            </div>
            <div>
              <span>Net</span>
              <strong>{totals.net.toLocaleString("tr-TR")} ₺</strong>
            </div>
          </div>
          <form className="admin-panel" onSubmit={saveFinance}>
            <div className="admin-row">
              <label className="admin-field">
                <span>Tarih</span>
                <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
              </label>
              <label className="admin-field">
                <span>Tür</span>
                <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
                  <option value="gelir">Gelir</option>
                  <option value="gider">Gider</option>
                </select>
              </label>
            </div>
            <div className="admin-row">
              <Field label="Kategori" value={form.category} onChange={(value) => setForm({ ...form, category: value })} />
              <Field label="Tutar" value={form.amount} onChange={(value) => setForm({ ...form, amount: value })} />
            </div>
            <Field label="Açıklama" value={form.description} onChange={(value) => setForm({ ...form, description: value })} />
            <button type="submit" className="admin-save">
              {editing ? "Kaydı Güncelle" : "Kayıt Ekle"}
            </button>
          </form>
          <div className="admin-table">
            {finance.entries.map((entry) => (
              <article key={entry.id}>
                <div>
                  <strong>
                    {entry.type === "gelir" ? "Gelir" : "Gider"} · {entry.category}
                  </strong>
                  <p>
                    {entry.date} · {entry.description || "Açıklama yok"}
                  </p>
                </div>
                <div className="admin-table-actions">
                  <span>{Number(entry.amount).toLocaleString("tr-TR")} ₺</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(entry.id);
                      setForm({
                        date: entry.date,
                        type: entry.type,
                        category: entry.category,
                        description: entry.description,
                        amount: String(entry.amount)
                      });
                    }}
                  >
                    Düzenle
                  </button>
                  <button type="button" onClick={() => removeFinance(entry.id)}>
                    Sil
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
