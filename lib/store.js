import { promises as fs } from "fs";
import path from "path";
import { defaultSite, mergeSite } from "./defaults";
import { applyMenuCatalog } from "./menuData";

const dataDir = path.join(process.cwd(), "data");
const sitePath = path.join(dataDir, "site.json");
const financePath = path.join(dataDir, "finance.json");

async function ensureDir() {
  await fs.mkdir(dataDir, { recursive: true });
}

export async function readSite() {
  try {
    const raw = await fs.readFile(sitePath, "utf8");
    return applyMenuCatalog(mergeSite(JSON.parse(raw)));
  } catch {
    return applyMenuCatalog(mergeSite(defaultSite));
  }
}

export async function writeSite(site) {
  await ensureDir();
  const merged = mergeSite(site);
  await fs.writeFile(sitePath, JSON.stringify(merged, null, 2), "utf8");
  return merged;
}

export async function readFinance() {
  try {
    const raw = await fs.readFile(financePath, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.entries) ? parsed : { entries: [] };
  } catch {
    return { entries: [] };
  }
}

export async function writeFinance(finance) {
  await ensureDir();
  const next = { entries: Array.isArray(finance.entries) ? finance.entries : [] };
  await fs.writeFile(financePath, JSON.stringify(next, null, 2), "utf8");
  return next;
}
