"use client";

import {
  ALLERGENS,
  MENU_LEGAL,
  allergenLabels,
  formatGramaj,
  formatPrices
} from "@/lib/menuData";

export function LegalBar({ legal = MENU_LEGAL }) {
  return (
    <div className="menu-legal" role="note">
      <p>{legal.vat}</p>
      <p>{legal.validUntil}</p>
      <p>{legal.service}</p>
    </div>
  );
}

export function MenuCard({ item }) {
  const labels = allergenLabels(item);

  return (
    <article className="menu-item">
      <div>
        <h3>{item.name}</h3>
        <p className="menu-gramaj">Gramaj / hacim: {formatGramaj(item)}</p>
        <p>{item.desc || "Kontrol edilecek"}</p>
        <div className="allergen-tags" aria-label="Alerjenler">
          {labels.length ? (
            labels.map((label) => (
              <span className="allergen-tag" key={label}>
                {label}
              </span>
            ))
          ) : (
            <span className="allergen-tag pending">Alerjen: Kontrol edilecek</span>
          )}
        </div>
      </div>
      <div className="price">{item.price || formatPrices(item.prices)}</div>
    </article>
  );
}

export function AllergenLegend({ allergens = ALLERGENS }) {
  return (
    <section className="allergen-legend" aria-labelledby="alerjen-lejant">
      <h3 id="alerjen-lejant">Alerjen lejantı</h3>
      <p>14 temel alerjen aşağıda listelenmiştir. Ürün kartındaki etiketler menü kaynağında doğrulanana kadar “Kontrol edilecek” olarak gösterilir.</p>
      <ol>
        {allergens.map((entry) => (
          <li key={entry.id}>
            <strong>{entry.label}.</strong> {entry.legend}
          </li>
        ))}
      </ol>
    </section>
  );
}
