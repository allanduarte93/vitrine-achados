#!/usr/bin/env node
/**
 * Gera o site estático em dist/ a partir do catálogo.
 *
 *   node src/build.mjs [--catalogo data/catalogo.json] [--saida dist] [--config config.json] [--exemplo]
 *
 * Só produtos com pelo menos uma oferta ativa (link válido e verificado) viram página.
 * Páginas sem conteúdo próprio suficiente saem com noindex e ficam fora do sitemap.
 */
import { mkdirSync, writeFileSync, readFileSync, rmSync, cpSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validarCatalogo, somenteConfirmadas, ofertasAtivas, produtoIndexavel, slugify, resumoCatalogo } from "./lib/catalogo.mjs";
import { layout, paginaInicial, paginaCategoria, paginaProduto, paginaBusca, paginaComoFunciona, paginaSobre, paginaAvisoAfiliados, paginaContato, paginaPrivacidade, pagina404, paginaGuias, paginaGuia, paginaHub, paginaComparativo, paginaMapa } from "./lib/render.mjs";
import { HUBS_SEO, COMPARATIVOS, produtoNoHub, nomeCurto, perfisDoProduto, faixaPreco } from "./lib/seo.mjs";
import { LOJAS } from "./lib/links.mjs";
import { canonicalizarCategoria } from "./lib/categorias.mjs";
import { aplicarRegistroImagens, imagemValida } from "./lib/imagens.mjs";
import { aplicarImagensAmazonNoCatalogo, asinsSemFoto, buscarImagensAmazon } from "./lib/amazon-imagens.mjs";
import { avaliarGuias } from "./lib/guias.mjs";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export const lerJson = (caminho) => JSON.parse(readFileSync(resolve(RAIZ, caminho), "utf8"));

export const build = ({ catalogoPath = "data/catalogo.json", saida = "dist", configPath = "config.json", guiasPath = "data/guias.json", categoriasPath = "data/categorias.json", exemplo = false, agora = new Date(), imagensAmazon = null } = {}) => {
  const config = lerJson(configPath);
  // Overrides por ambiente (usados no workflow de publicação, sem editar config.json).
  if (process.env.SITE_URL) config.siteUrl = process.env.SITE_URL;
  if (process.env.AMAZON_TAG) config.afiliados = { ...config.afiliados, amazonTag: process.env.AMAZON_TAG };
  if (process.env.ENDPOINT_CLIQUES !== undefined) config.endpointCliques = process.env.ENDPOINT_CLIQUES;
  if (process.env.CF_WEB_ANALYTICS_TOKEN) config.metricas = { ...config.metricas, cloudflareToken: process.env.CF_WEB_ANALYTICS_TOKEN };
  config.siteUrl = String(config.siteUrl || "").replace(/\/+$/, "");
  // Subcaminho (ex.: usuario.github.io/repositorio): prefixa links internos "/...".
  const base = new URL(config.siteUrl).pathname.replace(/\/+$/, "");
  const comBase = (html) => (base ? html.replace(/(href|src|action)="\/(?!\/)/g, `$1="${base}/`) : html);
  const publicacao = process.env.SOMENTE_CONFIRMADOS === "1";
  const lido = lerJson(catalogoPath);
  const recortado = publicacao ? somenteConfirmadas(lido, config) : lido;
  // Fotos: o registro ao lado do catálogo (data/imagens.json) decide o que pode aparecer.
  const registroPath = catalogoPath.replace(/catalogo\.json$/, "imagens.json");
  const registro = registroPath !== catalogoPath && existsSync(resolve(RAIZ, registroPath)) ? lerJson(registroPath) : null;
  const fotos = registro ? aplicarRegistroImagens(recortado, registro, config, { publicacao }) : { catalogo: recortado, avisos: [] };
  const { erros, avisos } = validarCatalogo(fotos.catalogo, config, agora);
  if (erros.length) {
    const e = new Error(`Catálogo com ${erros.length} erro(s):\n- ${erros.join("\n- ")}`);
    e.erros = erros;
    throw e;
  }
  // URL da Creators API entra só na memória deste build. Não é gravada em data/imagens.json.
  const catalogo = aplicarImagensAmazonNoCatalogo(fotos.catalogo, imagensAmazon);

  const out = resolve(RAIZ, saida);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });

  const escrever = (rel, html) => {
    const f = join(out, rel);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, comBase(html));
  };

  const canonicas = config.categoriasVitrine || [];
  const comOfertaAtiva = catalogo.produtos
    .map((p0) => {
      const p = { ...p0, categoria: canonicalizarCategoria(p0.categoria, canonicas) };
      const ativas = ofertasAtivas(p, config, agora);
      const inativas = p.ofertas.filter((o) => !ativas.some((a) => a.loja === o.loja));
      return { p, ativas, inativas, indexavel: produtoIndexavel(p, config, agora) };
    })
    .filter((x) => x.ativas.length > 0)
    .sort((a, b) => Number(!!b.p.prioritario) - Number(!!a.p.prioritario) || a.p.nome.localeCompare(b.p.nome, "pt-BR"));
  // Sem imagem válida não há página, card, busca nem lista. O anúncio não aparece.
  const omitidosSemFoto = comOfertaAtiva.filter((x) => !imagemValida(x.p)).map((x) => ({ id: x.p.id, nome: x.p.nome, lojas: [...new Set(x.ativas.map((o) => o.loja))] }));
  const itens = comOfertaAtiva.filter((x) => imagemValida(x.p));

  const catMap = new Map();
  itens.forEach((x) => {
    const slug = slugify(x.p.categoria);
    if (!catMap.has(slug)) catMap.set(slug, { slug, nome: x.p.categoria, itens: [] });
    catMap.get(slug).itens.push(x);
  });
  const comProdutos = [...catMap.values()].map((c) => ({ ...c, total: c.itens.length, indexavel: c.itens.some((x) => x.indexavel) }));
  // Vitrine sem nenhum produto (versão institucional): as categorias planejadas aparecem "em curadoria", noindex.
  // Com produtos publicados, a navegação comercial mostra só categorias abastecidas (nada de página vazia).
  const vazias = comProdutos.length
    ? []
    : canonicas.map((nome) => ({ slug: slugify(nome), nome, itens: [], total: 0, indexavel: false }));
  const ordem = (c) => {
    const i = canonicas.findIndex((n) => slugify(n) === c.slug);
    return i === -1 ? canonicas.length : i;
  };
  const categorias = [...comProdutos, ...vazias].sort((a, b) => ordem(a) - ordem(b) || a.nome.localeCompare(b.nome, "pt-BR"));
  const navCats = categorias.map(({ slug, nome, total }) => ({ slug, nome, total }));

  // Guias: o texto permanece; produto sem foto sai da lista do guia. Se nenhum citado
  // continuar publicado, o guia inteiro fica de fora (não aponta para página que não existe).
  const porId = new Map(itens.map((x) => [x.p.id, x]));
  const guiasDados = !exemplo && existsSync(resolve(RAIZ, guiasPath)) ? lerJson(guiasPath).guias || [] : [];
  const seoPath = "data/paginas-seo.json";
  const seoDados = !exemplo && existsSync(resolve(RAIZ, seoPath)) ? lerJson(seoPath) : { guias: [], hubs: [] };
  const guiasSeo = (seoDados.guias || []).map((g) => ({ ...g }));
  const guiasComFoto = [...guiasDados, ...guiasSeo].map((g) => ({
    ...g,
    produtos: (g.produtos || []).filter((id) => porId.has(id)),
    ...(Array.isArray(g.atalho) ? { atalho: g.atalho.filter((id) => porId.has(id)) } : {}),
  }));
  const avaliados = avaliarGuias(guiasComFoto, {
    publicados: new Set(porId.keys()),
    descricoes: itens.map((x) => x.p.descricao || "").filter(Boolean),
    agora,
  });
  const guias = avaliados.aprovados;
  const guiasRejeitados = avaliados.rejeitados.map((g) => {
    const original = guiasDados.find((x) => x.slug === g.slug);
    if (!original?.produtos?.length || guiasComFoto.find((x) => x.slug === g.slug)?.produtos?.length) return g;
    return { ...g, motivos: g.motivos.map((m) => (m === "nenhum produto citado" ? `sem foto válida: ${original.produtos.join(", ")}` : m)) };
  });
  const avisosGuias = avaliados.avisos;
  const textosCategoria = !exemplo && existsSync(resolve(RAIZ, categoriasPath)) ? lerJson(categoriasPath).categorias || {} : {};
  const guiasDoProduto = (id) => guias.filter((g) => g.produtos.includes(id));

  const lojasPublicadas = [...new Set(itens.flatMap((x) => x.ativas.map((o) => o.loja)))];
  const hubsPublicados = !exemplo
    ? HUBS_SEO.map((h) => {
        const meta = (seoDados.hubs || []).find((x) => x[0] === h.slug);
        return { ...h, nome: meta?.[1] || h.nome, resumo: meta?.[2] || h.nome, itens: itens.filter((x) => produtoNoHub(x.p, h)) };
      }).filter((h) => h.itens.length)
    : [];
  const comparativosPublicados = !exemplo
    ? COMPARATIVOS.filter((c) => porId.has(c.a) && porId.has(c.b))
    : [];
  const hojeBuild = agora.toISOString().slice(0, 10);
  const paginas = []; // {caminho, indexavel, lastmod, priority}
  const render = (caminho, pagina, indexavel = true) => {
    const html = layout({ config, caminho, indexavel, exemplo, categorias: navCats, temGuias: guias.length > 0, temMapa: itens.length > 0 && !exemplo, hubs: hubsPublicados, lojas: lojasPublicadas, ...pagina });
    escrever(caminho === "/" ? "index.html" : `${caminho.replace(/^\//, "")}index.html`, html);
    const priority = caminho === "/" ? "1.0" : caminho.startsWith("/hubs/") || caminho === "/mapa/" ? "0.9" : caminho.startsWith("/guias/") || caminho.startsWith("/comparar/") ? "0.8" : caminho.startsWith("/produto/") || caminho.startsWith("/categoria/") ? "0.7" : "0.4";
    paginas.push({ caminho, indexavel: indexavel && !exemplo, lastmod: hojeBuild, priority });
  };

  const destaquesHome = config.destaquesHome
    ? { ...config.destaquesHome, itens: (config.destaquesHome.itens || []).map(({ id, guia }) => { const x = porId.get(id); return x && x.ativas.length ? { ...x, guia: guias.find((g) => g.slug === guia) || null } : null; }).filter(Boolean) }
    : null;
  render("/", paginaInicial({ config, destaques: itens.filter((x) => x.p.prioritario).slice(0, 10), categorias, todos: itens.filter((x) => !x.p.prioritario), guias, destaquesHome }));
  categorias.forEach((c) => render(`/categoria/${c.slug}/`, paginaCategoria({ config, categoria: c, itens: c.itens, outras: categorias.filter((o) => o.slug !== c.slug), intro: textosCategoria[c.slug] || null, guias: guias.filter((g) => g.produtos.some((id) => slugify(porId.get(id).p.categoria) === c.slug)) }), c.indexavel));
  itens.forEach((x) => {
    const relacionados = (catMap.get(slugify(x.p.categoria))?.itens || []).filter((r) => r.p.id !== x.p.id).slice(0, 4);
    // Completa com produtos de outras categorias (com foto primeiro) para nunca terminar a página sem próximos passos.
    const outros = itens
      .filter((r) => r.p.id !== x.p.id && !relacionados.includes(r) && r.p.imagem && r.p.imagemPermitida)
      .slice(0, 4); // sempre uma linha cheia de fotos (4 no desktop, 2x2 no celular)
    render(`/produto/${x.p.id}/`, paginaProduto({ config, p: x.p, ativas: x.ativas, inativas: x.inativas, relacionados, outros, guias: guiasDoProduto(x.p.id) }), x.indexavel);
  });
  guias.forEach((g) => render(`/guias/${g.slug}/`, paginaGuia({ config, guia: { ...g, secoes: (g.secoes || []).map((sec) => (typeof sec.guia === "string" ? { ...sec, guia: ((o) => (o ? { slug: o.slug, titulo: o.titulo } : null))(guias.find((o) => o.slug === sec.guia)) } : sec)) }, itens: g.produtos.map((id) => porId.get(id)).filter(Boolean), outrosGuias: [...(g.relacionados || []).map((sl) => guias.find((o) => o.slug === sl)).filter(Boolean), ...guias.filter((o) => o.slug !== g.slug && !(g.relacionados || []).includes(o.slug))].slice(0, 4) })));
  if (guias.length) render("/guias/", paginaGuias({ config, guias }));
  hubsPublicados.forEach((h) => render(`/hubs/${h.slug}/`, paginaHub({ config, hub: h, itens: h.itens, guias: guias.filter((g) => g.produtos.some((id) => h.itens.some((x) => x.p.id === id))).slice(0, 4), outros: hubsPublicados.filter((o) => o.slug !== h.slug) })));
  comparativosPublicados.forEach((c) => render(`/comparar/${c.slug}/`, paginaComparativo({ config, comp: c, a: porId.get(c.a), b: porId.get(c.b) })));
  if (itens.length && !exemplo) render("/mapa/", paginaMapa({ config, hubs: hubsPublicados, comparativos: comparativosPublicados, guias, produtos: itens }));
  render("/como-funciona/", paginaComoFunciona({ config }));
  render("/busca/", paginaBusca({ config, categorias: navCats.filter((c) => c.total > 0), ...(lojasPublicadas.length ? { lojas: lojasPublicadas } : {}) }), false);
  render("/sobre/", paginaSobre({ config }));
  render("/aviso-de-afiliados/", paginaAvisoAfiliados({ config }));
  render("/contato/", paginaContato({ config }));
  render("/privacidade/", paginaPrivacidade({ config }), false);
  writeFileSync(join(out, "404.html"), comBase(layout({ config, caminho: "/404", indexavel: false, exemplo, categorias: navCats, temGuias: guias.length > 0, ...pagina404({ config }) })));

  const hoje = agora.toISOString().slice(0, 10);
  const urls = paginas.filter((x) => x.indexavel);
  writeFileSync(
    join(out, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${config.siteUrl}${u.caminho}</loc><lastmod>${u.lastmod || hoje}</lastmod><priority>${u.priority || "0.5"}</priority></url>`)
      .join("\n")}\n</urlset>\n`
  );
  // Feed Atom: guias e páginas de produto indexáveis (mais recentes primeiro).
  const xml = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const iso = (d) => new Date(d || agora).toISOString();
  const entradas = [
    ...guias.map((g) => ({ titulo: g.titulo, url: `${config.siteUrl}/guias/${g.slug}/`, resumo: g.resumo, atualizado: g.atualizadoEm, publicado: g.publicadoEm || g.atualizadoEm })),
    ...itens.filter((x) => x.indexavel).map((x) => ({ titulo: x.p.nome, url: `${config.siteUrl}/produto/${x.p.id}/`, resumo: (x.p.descricao || "").slice(0, 280), atualizado: x.p.atualizadoEm, publicado: x.p.atualizadoEm })),
  ].sort((a, b) => new Date(b.atualizado || 0) - new Date(a.atualizado || 0));
  const feedAtualizado = entradas.length ? iso(entradas[0].atualizado) : iso(agora);
  if (!exemplo) {
    writeFileSync(
      join(out, "feed.xml"),
      `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="pt-BR">\n  <title>${xml(config.nomeSite)}: novidades</title>\n  <subtitle>Guias de compra e produtos com links conferidos.</subtitle>\n  <link href="${config.siteUrl}/feed.xml" rel="self" type="application/atom+xml"/>\n  <link href="${config.siteUrl}/" rel="alternate" type="text/html"/>\n  <id>${config.siteUrl}/</id>\n  <updated>${feedAtualizado}</updated>\n  <author><name>${xml(config.nomeSite)}</name></author>\n${entradas
        .map((e) => `  <entry>\n    <title>${xml(e.titulo)}</title>\n    <link href="${e.url}" rel="alternate" type="text/html"/>\n    <id>${e.url}</id>\n    <published>${iso(e.publicado)}</published>\n    <updated>${iso(e.atualizado)}</updated>\n    <summary>${xml(e.resumo)}</summary>\n  </entry>`)
        .join("\n")}\n</feed>\n`
    );
  }
  writeFileSync(
    join(out, "robots.txt"),
    exemplo ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\n\nSitemap: ${config.siteUrl}/sitemap.xml\n`
  );
  cpSync(resolve(RAIZ, "assets"), join(out, "assets"), { recursive: true });
  // Arquivos servidos na raiz do site (verificação do Search Console, chave do IndexNow).
  if (!exemplo && existsSync(resolve(RAIZ, "static"))) cpSync(resolve(RAIZ, "static"), out, { recursive: true });
  const indice = itens.map(({ p, ativas }) => {
    const comPreco = ativas.filter((o) => o.estado.mostrarPreco);
    return {
      id: p.id,
      nome: p.nome,
      nomeCurto: nomeCurto(p),
      marca: p.marca || "",
      categoria: p.categoria,
      perfis: perfisDoProduto(p),
      faixa: faixaPreco(comPreco.length ? Math.min(...comPreco.map((o) => o.preco)) : null),
      lojas: ativas.map((o) => LOJAS[o.loja].nome),
      categoriaSlug: slugify(p.categoria),
      ...(p.tipo ? { tipo: p.tipo } : {}),
      pontos: (p.pontosChave || []).filter(Boolean).slice(0, 2),
      // Ofertas publicadas (mesmos links de afiliado das páginas), para o botão direto na busca.
      ofertas: ativas.map((o) => ({ loja: o.loja, nome: LOJAS[o.loja].nome, url: o.url })),
      ...(p.prioritario ? { prioritario: true } : {}),
      preco: comPreco.length ? Math.min(...comPreco.map((o) => o.preco)) : null,
      // Preço só com a data da consulta (mesma regra das páginas).
      ...(comPreco.length ? (() => { const m = comPreco.reduce((a, b) => (b.preco < a.preco ? b : a)); return { precoEm: m.precoColetadoEm, ...(m.estado.referencia ? { precoRotulo: "a-partir-de" } : {}) }; })() : {}),
      url: `${base}/produto/${p.id}/`,
      imagem: p.imagem,
      ...(Number.isInteger(p.imagemLargura) ? { imagemLargura: p.imagemLargura } : {}),
      ...(Number.isInteger(p.imagemAltura) ? { imagemAltura: p.imagemAltura } : {}),
      ...(p.imagemLinkLoja ? { imagemLink: ativas.find((o) => o.loja === p.imagemLinkLoja)?.url } : {}),
    };
  });
  writeFileSync(join(out, "busca.json"), JSON.stringify({
    base,
    produtos: indice,
    guias: guias.map((g) => ({ slug: g.slug, titulo: g.titulo, resumo: g.resumo, url: `${base}/guias/${g.slug}/` })),
    hubs: hubsPublicados.map((h) => ({ slug: h.slug, nome: h.nome, url: `${base}/hubs/${h.slug}/` })),
  }));

  return {
    paginas: paginas.length,
    indexaveis: urls.length,
    produtosPublicados: itens.length,
    categorias: categorias.length,
    guias: guias.length,
    guiasRejeitados,
    avisos: [...fotos.avisos, ...avisos, ...avisosGuias],
    omitidosSemFoto,
    resumo: resumoCatalogo(catalogo, config, agora),
    saida: out,
  };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = (nome, padrao) => {
    const i = process.argv.indexOf(nome);
    return i > -1 ? process.argv[i + 1] : padrao;
  };
  try {
    const catalogoPath = arg("--catalogo", "data/catalogo.json");
    const configPath = arg("--config", "config.json");
    const exemplo = process.argv.includes("--exemplo");
    let imagensAmazon = null;
    if (!exemplo) {
      const config = lerJson(configPath);
      if (process.env.AMAZON_TAG) config.afiliados = { ...config.afiliados, amazonTag: process.env.AMAZON_TAG };
      const lido = lerJson(catalogoPath);
      const publicacao = process.env.SOMENTE_CONFIRMADOS === "1";
      const base = publicacao ? somenteConfirmadas(lido, config) : lido;
      const registroPath = catalogoPath.replace(/catalogo\.json$/, "imagens.json");
      const registro = registroPath !== catalogoPath && existsSync(resolve(RAIZ, registroPath)) ? lerJson(registroPath) : null;
      const asins = asinsSemFoto(base, registro, config, { publicacao });
      const fotosAmazon = await buscarImagensAmazon({ asins, partnerTag: config.afiliados?.amazonTag });
      fotosAmazon.avisos.forEach((a) => console.log(`aviso: ${a}`));
      if (Object.keys(fotosAmazon.mapa).length) console.log(`Amazon: ${Object.keys(fotosAmazon.mapa).length} foto(s) por hotlink da Creators API nesta publicação (republicar em até 24 horas).`);
      imagensAmazon = fotosAmazon.mapa;
    }
    const r = build({
      catalogoPath,
      saida: arg("--saida", "dist"),
      configPath,
      exemplo,
      imagensAmazon,
    });
    r.avisos.forEach((a) => console.log(`aviso: ${a}`));
    console.log(`\n${r.paginas} páginas geradas (${r.indexaveis} indexáveis) em ${r.saida}`);
    console.log(`Produtos publicados: ${r.produtosPublicados}/${r.resumo.produtos} · categorias: ${r.categorias}`);
    if (r.omitidosSemFoto?.length) {
      console.log(`Fora da vitrine, sem foto válida (${r.omitidosSemFoto.length}):`);
      r.omitidosSemFoto.forEach((p) => console.log(`  - ${p.nome} [${p.lojas.join(", ")}] ${p.id}`));
    }
    console.log(`Ofertas ativas por loja: ${JSON.stringify(r.resumo.porLoja)}`);
    console.log(`Guias publicados: ${r.guias}`);
    r.guiasRejeitados.forEach((g) => console.log(`guia NÃO publicado: ${g.slug} — ${g.motivos.join("; ")}`));
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
