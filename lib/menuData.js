const CHECK = "Kontrol edilecek";

export const ALLERGENS = [
  { id: "gluten", label: "Gluten", legend: "Gluten içeren tahıllar (buğday, çavdar, arpa, yulaf ve hibritleri)." },
  { id: "kabuklular", label: "Kabuklular", legend: "Kabuklu deniz ürünleri ve bunlardan elde edilen ürünler." },
  { id: "yumurta", label: "Yumurta", legend: "Yumurta ve yumurta ürünleri." },
  { id: "balik", label: "Balık", legend: "Balık ve balık ürünleri." },
  { id: "yer-fistigi", label: "Yer Fıstığı", legend: "Yer fıstığı ve yer fıstığı ürünleri." },
  { id: "soya", label: "Soya", legend: "Soya ve soya ürünleri." },
  { id: "sut", label: "Süt/Laktoz", legend: "Süt ve süt ürünleri (laktoz dahil)." },
  { id: "sert-kabuklu", label: "Sert Kabuklu Meyveler", legend: "Sert kabuklu meyveler (badem, fındık, ceviz, kaju, pikan, brezilya, antep fıstığı, macadamia)." },
  { id: "kereviz", label: "Kereviz", legend: "Kereviz ve kereviz ürünleri." },
  { id: "hardal", label: "Hardal", legend: "Hardal ve hardal ürünleri." },
  { id: "susam", label: "Susam", legend: "Susam tohumu ve susam ürünleri." },
  { id: "sulfit", label: "Sülfitler", legend: "Kükürt dioksit ve sülfitler (10 mg/kg veya 10 mg/L üzeri)." },
  { id: "lupin", label: "Acı Bakla", legend: "Acı bakla (lüpin) ve acı bakla ürünleri." },
  { id: "yumusakcalar", label: "Yumuşakçalar", legend: "Yumuşakçalar ve yumuşakça ürünleri." }
];

export const MENU_LEGAL = {
  vat: "Fiyatlarımıza KDV dahildir.",
  validUntil: "Fiyat Geçerlilik Tarihi: 29.12.2026",
  service: "Servis ücreti / kuver uygulanmamaktadır."
};

export const menuCatalog = {
  source: "https://dolcedemia.my.canva.site",
  sourceNote: "Ürün adları ve fiyatlar Canva menüsünden alınmıştır. Gramaj, içerik ve alerjen bilgisi menüde yer almadığı için kontrol edilecek olarak bırakılmıştır.",
  featuredNames: [
    "SICAK ÇİKOLATA",
    "LATTE",
    "MOCHA",
    "ICE MOCHA",
    "DOLCE SEBASTIAN",
    "COOKIE"
  ],
  categories: [
    {
      id: "tatlilar",
      title: "Tatlılar",
      desc: "Canva menüsündeki tatlılar.",
      img: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80"
    },
    {
      id: "icecekler",
      title: "İçecekler",
      desc: "Çay, kahve, sıcak içecekler ve serinleticiler.",
      img: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=900&q=80"
    },
    {
      id: "sicak-kahveler",
      title: "Sıcak Kahveler",
      desc: "Canva menüsündeki sıcak kahveler.",
      img: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=80"
    },
    {
      id: "soguk-kahveler",
      title: "Soğuk Kahveler",
      desc: "Canva menüsündeki soğuk kahveler.",
      img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80"
    }
  ],
  items: [
    item("tatlilar", "DOLCE SEBASTIAN", [320]),
    item("tatlilar", "BEYAZ ÇIKOLATALI BROWNIE", [300]),
    item("tatlilar", "COOKIE", [120], { portion: "1 ADET" }),
    item("tatlilar", "DOLCE TİRAMİSU", [290]),
    item("tatlilar", "DOLCE CUP", [400]),
    item("tatlilar", "WAFFLE (BARDAK - BOWL)", [230, 350]),
    item("icecekler", "ÇAY", [40, 60]),
    item("icecekler", "BİTKİ ÇAYLARI (IHLAMUR, KIŞ ÇAYI)", [140]),
    item("icecekler", "TÜRK KAHVESİ", [100, 130]),
    item("icecekler", "DİBEK KAHVESİ", [100, 130]),
    item("icecekler", "SICAK ÇİKOLATA", [190]),
    item("icecekler", "SAHLEP", [190]),
    item("icecekler", "SU", [30], { volume: "0.33" }),
    item("icecekler", "SADE SODA", [70]),
    item("icecekler", "CHURCHILL", [80]),
    item("icecekler", "MEYVE SUYU (KARIŞIK)", [120]),
    item("sicak-kahveler", "AMERICANO", [140]),
    item("sicak-kahveler", "LATTE", [150]),
    item("sicak-kahveler", "CARAMEL LATTE", [170]),
    item("sicak-kahveler", "VANILLA LATTE", [170]),
    item("sicak-kahveler", "MOCHA", [170]),
    item("sicak-kahveler", "WHITE MOCHA", [170]),
    item("sicak-kahveler", "SALTED KARAMEL LATTE", [180]),
    item("sicak-kahveler", "COOKIES LATTE", [170]),
    item("sicak-kahveler", "TOFFEENUT LATTE", [170]),
    item("sicak-kahveler", "FİLTRE KAHVE", [160]),
    item("soguk-kahveler", "ICE AMERICANO", [160]),
    item("soguk-kahveler", "ICE LATTE", [170]),
    item("soguk-kahveler", "ICE CARAMEL LATTE", [190]),
    item("soguk-kahveler", "ICE VANILLA LATTE", [190]),
    item("soguk-kahveler", "ICE MOCHA", [190]),
    item("soguk-kahveler", "ICE WHITE MOCHA", [190]),
    item("soguk-kahveler", "ICE SALTED KARAMEL LATTE", [200]),
    item("soguk-kahveler", "ICE COOKIES LATTE", [190]),
    item("soguk-kahveler", "ICE TOFFEENUT LATTE", [190]),
    item("soguk-kahveler", "ICE FİLTRE KAHVE", [160])
  ]
};

function item(cat, name, prices, extra = {}) {
  return {
    id: slug(name),
    cat,
    name,
    desc: extra.desc ?? CHECK,
    prices,
    price: formatPrices(prices),
    portion: extra.portion ?? null,
    gramaj: extra.gramaj ?? extra.volume ?? CHECK,
    allergens: extra.allergens ?? null
  };
}

function slug(name) {
  return String(name)
    .toLocaleLowerCase("tr")
    .replace(/[^a-z0-9ğüşıöç]+/gi, "-")
    .replace(/^-|-$/g, "");
}

export function formatPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return CHECK;
  return (
    amount.toLocaleString("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }) + " ₺"
  );
}

export function formatPrices(prices) {
  if (!Array.isArray(prices) || !prices.length) return CHECK;
  return prices.map(formatPrice).join(" / ");
}

export function formatGramaj(item) {
  if (item?.portion && (!item.gramaj || item.gramaj === CHECK)) {
    return item.portion + " · Gramaj: " + CHECK;
  }
  if (item?.portion && item.gramaj && item.gramaj !== CHECK) {
    return item.portion + " · " + item.gramaj;
  }
  return item?.gramaj || CHECK;
}

export function allergenLabels(item) {
  if (!Array.isArray(item?.allergens) || !item.allergens.length) return [];
  return item.allergens
    .map((id) => ALLERGENS.find((entry) => entry.id === id)?.label)
    .filter(Boolean);
}

export function itemHasAllergen(item, allergenId) {
  return Array.isArray(item?.allergens) && item.allergens.includes(allergenId);
}

export function applyMenuCatalog(site) {
  const menu = site?.menu || {};
  return {
    ...site,
    menu: {
      ...menu,
      featuredNames: menuCatalog.featuredNames,
      categories: menuCatalog.categories,
      items: menuCatalog.items,
      legal: MENU_LEGAL,
      allergens: ALLERGENS,
      sourceNote: menuCatalog.sourceNote,
      text: "Canva menüsündeki tatlılar, içecekler ve kahveler. Gramaj, içerik ve alerjen bilgisi kontrol edilecek.",
      note: menuCatalog.sourceNote
    }
  };
}
