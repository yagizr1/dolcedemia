import SiteApp from "@/components/SiteApp";
import { readSite } from "@/lib/store";
import "./site.css";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const site = await readSite();
  return {
    title: site.meta.title,
    description: site.meta.description
  };
}

function cssUrl(value) {
  return `url("${String(value || "").replace(/"/g, "")}")`;
}

export default async function HomePage() {
  const site = await readSite();
  const theme = site.theme || {};
  const vars = `
    :root {
      --cream: ${theme.cream || "#f4ede3"};
      --ivory: ${theme.ivory || "#faf6f0"};
      --paper: ${theme.paper || "#fffdf9"};
      --espresso: ${theme.espresso || "#1a100c"};
      --cocoa: ${theme.cocoa || "#2c1a14"};
      --bark: ${theme.bark || "#4a3228"};
      --mocha: ${theme.mocha || "#6b4a3a"};
      --caramel: ${theme.caramel || "#c4a574"};
      --gold: ${theme.gold || "#d4bc8a"};
      --mist: ${theme.mist || "#e8ddd0"};
      --text: ${theme.text || "#2a1c16"};
      --muted: ${theme.muted || "#7a6558"};
      --hero-photo: ${cssUrl(site.hero?.photo || "/assets/storefront.jpg")};
      --insta-photo: ${cssUrl(site.insta?.photo || "/assets/storefront.jpg")};
    }
  `;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: vars }} />
      <SiteApp site={site} />
    </>
  );
}
