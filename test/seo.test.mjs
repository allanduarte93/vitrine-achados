import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "../src/build.mjs";

for (const v of ["SITE_URL", "AMAZON_TAG", "ENDPOINT_CLIQUES", "SOMENTE_CONFIRMADOS", "AMAZON_CREATORS_CREDENTIAL_ID", "AMAZON_CREATORS_CREDENTIAL_SECRET", "AMAZON_CREATORS_VERSION"]) delete process.env[v];

const varrerHtml = (d, acc = []) => {
  readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? varrerHtml(join(d, e.name), acc) : e.name.endsWith(".html") && acc.push(join(d, e.name))));
  return acc;
};

test("SEO público: fotos, links internos, meta, canonical, JSON-LD e sitemap", () => {
  const saida = mkdtempSync(join(tmpdir(), "vitrine-seo-"));
  process.env.SOMENTE_CONFIRMADOS = "1";
  try {
    const r = build({ catalogoPath: "data/catalogo.json", saida, agora: new Date("2026-12-20T12:00:00-03:00") });
    assert.ok(r.paginas >= 45, `páginas geradas: ${r.paginas}`);
    const htmls = varrerHtml(saida);
    const paginas = new Set(htmls.map((f) => f.slice(saida.length).replace(/index\.html$/, "").replace(/\\/g, "/")));
    const catalogo = JSON.parse(readFileSync("data/catalogo.json", "utf8"));
    const urlsCatalogo = new Set(catalogo.produtos.flatMap((p) => p.ofertas.map((o) => o.url)));
    const imagensOk = new Set(JSON.parse(readFileSync(join(saida, "busca.json"), "utf8")).produtos.map((p) => p.imagem));

    for (const arquivo of htmls) {
      const html = readFileSync(arquivo, "utf8");
      const rel = arquivo.slice(saida.length).replace(/\\/g, "/");
      if (rel === "/404.html" || /^\/google/.test(rel) || !/<link rel="canonical"/.test(html)) continue;
      assert.match(html, /<title>[^<]{10,}<\/title>/, `${rel}: title`);
      assert.match(html, /<meta name="description" content="[^"]{20,}"/, `${rel}: description`);
      assert.match(html, /<link rel="canonical" href="https:\/\/allanduarte93\.github\.io\/vitrine-achados\//, `${rel}: canonical`);
      assert.match(html, /property="og:title"/, `${rel}: og:title`);
      assert.match(html, /property="og:description"/, `${rel}: og:description`);
      assert.match(html, /property="og:url"/, `${rel}: og:url`);
      assert.match(html, /property="og:image"/, `${rel}: og:image`);
      assert.match(html, /name="twitter:card"/, `${rel}: twitter`);
      const blocos = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
      for (const [, json] of blocos) JSON.parse(json);
      if (!/noindex/.test(html) && rel !== "/index.html") {
        assert.ok(blocos.some(([, json]) => JSON.parse(json)["@type"] === "BreadcrumbList"), `${rel}: BreadcrumbList`);
      }
      const cards = html.match(/<article class="card[^"]*"[\s\S]*?<\/article>/g) || [];
      for (const card of cards) assert.match(card, /<img src="https:[^"]+"/, `${rel}: card sem foto`);
      for (const m of html.matchAll(/<img src="(https:[^"]+)"/g)) {
        if (!m[1].includes("/assets/")) assert.ok(imagensOk.has(m[1]) || /mlstatic|susercontent/.test(m[1]), `${rel}: imagem fora do índice ${m[1]}`);
      }
      for (const m of html.matchAll(/href="(\/vitrine-achados)?(\/[^"]*)"/g)) {
        const href = m[2];
        if (href.startsWith("/assets/") || href.startsWith("/feed.xml") || href.startsWith("/busca.json")) continue;
        if (href.startsWith("/busca/?")) continue;
        const caminho = href.split("#")[0].split("?")[0];
        if (caminho === "/") continue;
        if (caminho.endsWith(".xml") || caminho.endsWith(".txt") || caminho.endsWith(".png") || caminho.endsWith(".svg") || caminho.endsWith(".webmanifest")) continue;
        const alvo = caminho.endsWith("/") ? caminho : `${caminho}/`;
        assert.ok(existsSync(join(saida, alvo, "index.html")) || existsSync(join(saida, caminho.slice(1))), `${rel}: link interno quebrado ${href}`);
      }
      for (const m of html.matchAll(/href="(https:\/\/meli\.la\/[^"]+)"/g)) {
        assert.ok(urlsCatalogo.has(m[1]), `${rel}: link meli.la inventado ${m[1]}`);
      }
    }

    const sitemap = readFileSync(join(saida, "sitemap.xml"), "utf8");
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.equal(locs.length, r.indexaveis);
    assert.match(sitemap, /<lastmod>/);
    assert.match(sitemap, /<priority>/);
    for (const loc of locs) {
      const caminho = loc.replace("https://allanduarte93.github.io/vitrine-achados", "") || "/";
      const arquivo = caminho === "/" ? join(saida, "index.html") : join(saida, caminho, "index.html");
      assert.ok(existsSync(arquivo), `sitemap sem arquivo: ${loc}`);
    }
    assert.match(readFileSync(join(saida, "robots.txt"), "utf8"), /Sitemap: https:\/\/allanduarte93\.github\.io\/vitrine-achados\/sitemap\.xml/);
    assert.ok(existsSync(join(saida, "mapa", "index.html")));
    assert.ok(existsSync(join(saida, "hubs", "perfumes", "index.html")));
    assert.ok(existsSync(join(saida, "comparar", "kindle-2024-vs-kindle-paperwhite", "index.html")));
    const home = readFileSync(join(saida, "index.html"), "utf8");
    assert.match(home, /"@type":"WebSite"/);
    assert.match(home, /SearchAction/);
    assert.doesNotMatch(home, /Black Friday/);
    const produto = readFileSync(join(saida, "produto", "amazon-b0cp31qs6r", "index.html"), "utf8");
    assert.match(produto, /Prós e contras/);
    assert.match(produto, /Para quem vale a pena/);
    assert.match(produto, /"@type":"Review"/);
    assert.doesNotMatch(produto, /aggregateRating|ratingValue/);
    void paginas;
  } finally {
    delete process.env.SOMENTE_CONFIRMADOS;
    rmSync(saida, { recursive: true, force: true });
  }
});
