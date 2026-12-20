/**
 * Templates HTML (strings). Tudo renderizado no build: as páginas funcionam e são
 * indexáveis sem JavaScript. O JS só faz busca, filtros e registro de cliques.
 */
import { LOJAS } from "./links.mjs";
import { slugify } from "./catalogo.mjs";
import { imagemValida } from "./imagens.mjs";
import { icone, iconeCategoria, TONS, marcaSvg, heroSvg, comparaSvg } from "./icones.mjs";
import { nomeCurto, perfisDoProduto, faixaPreco, tituloProduto, descricaoProduto, montarRevisao, tituloUnico, descricaoUnica, ATUALIZADO_EM } from "./seo.mjs";

export const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const brl = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const dataHora = (iso) =>
  new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
const dataCurta = (iso) =>
  new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Sao_Paulo" });
const htmlPreco = (o, { forte = true } = {}) => {
  if (!o.estado?.mostrarPreco) return "";
  const ref = o.estado.referencia || o.precoRotulo === "a-partir-de";
  const valor = `${ref ? "a partir de " : ""}${brl(o.preco)}`;
  const quando = ref ? dataCurta(o.precoColetadoEm) : dataHora(o.precoColetadoEm);
  const nota = ref ? `o preço pode mudar · consultado em ${quando}` : `consultado em ${quando}`;
  return forte ? `<strong>${valor}</strong><small>${esc(nota)}</small>` : `${valor} · ${nota}`;
};

export const AVISO_CURTO = "Links de afiliado: podemos receber comissão por compras feitas por eles, sem custo extra para você.";
export const AVISO_AMAZON = "Como Associado da Amazon, ganhamos com compras qualificadas.";
/** Programas de afiliados cuja participação DESTE site foi confirmada (config.afiliados.programasConfirmados). */
export const programasConfirmados = (config) =>
  Object.entries(config.afiliados?.programasConfirmados || {}).filter(([, ok]) => ok === true).map(([loja]) => loja);
const listaLojas = (lojas) => {
  const nomes = lojas.map((l) => LOJAS[l]?.nome || l);
  return nomes.length <= 1 ? nomes.join("") : `${nomes.slice(0, -1).join(", ")} e ${nomes.at(-1)}`;
};
/** Declaração da Amazon: só quando a participação do site no Associados estiver confirmada. */
const ARTIGO = { amazon: "da Amazon", mercadolivre: "do Mercado Livre", shopee: "da Shopee" };
const lojasComArtigo = (lojas) => {
  const n = lojas.map((l) => ARTIGO[l] || l);
  return n.length > 1 ? `${n.slice(0, -1).join(", ")} e ${n.at(-1)}` : n[0] || "";
};
const declaracaoAmazon = (config) => (programasConfirmados(config).includes("amazon") ? AVISO_AMAZON : "");
const fraseProgramas = (config) => {
  const lojas = programasConfirmados(config);
  return lojas.length
    ? `Participamos dos programas de afiliados: ${listaLojas(lojas)}.`
    : "A participação deste site nos programas de afiliados das lojas está em análise. Enquanto não houver aprovação, não publicamos links de afiliado dessas lojas.";
};
const NAO_SOMOS_LOJA = "A Vitrine Achados indica produtos de outras lojas. Não vendemos, não processamos pagamentos e não fazemos entregas: a compra é feita direto no site da loja.";

const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

const bolhaCategoria = (nome, tamanho = 28) => {
  const ic = iconeCategoria(nome);
  const [fundo, traco] = TONS[ic] || TONS.outros;
  return `<span class="bolha" style="background:${fundo};color:${traco}">${icone(ic, { tamanho })}</span>`;
};

const marcaLoja = (loja) => `<span class="marca-loja ${loja}"><i></i>${esc(LOJAS[loja].nome)}</span>`;

const temFoto = (p) => imagemValida(p);

const medida = (n, padrao) => (Number.isInteger(n) && n > 0 && n <= 4000 ? n : padrao);

const imagemProduto = (p, _tamanho = 64, { prioridade = false } = {}) => {
  if (!temFoto(p)) return "";
  const carga = prioridade ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<img src="${esc(p.imagem)}" alt="${esc(p.nome)}" width="${medida(p.imagemLargura, 600)}" height="${medida(p.imagemAltura, 600)}" ${carga} decoding="async" referrerpolicy="no-referrer">`;
};

// Conteúdo da Amazon (foto da Creators API) só pode apontar para a página do produto na Amazon.
const ofertaDaFoto = (p, ativas) => (p.imagemLinkLoja ? (ativas || []).find((o) => o.loja === p.imagemLinkLoja && o.url) : null);

const ancoraFoto = (p, ativas, detalhe, miolo) => {
  const ext = ofertaDaFoto(p, ativas);
  if (ext) {
    return `<a class="card-img" href="${esc(ext.url)}" target="_blank" rel="sponsored nofollow noopener">${miolo}<span class="sr">Foto do anúncio na ${esc(LOJAS[ext.loja]?.nome || "loja")} (abre em nova aba)</span></a>`;
  }
  return `<a class="card-img" href="${detalhe}" tabindex="-1" aria-hidden="true">${miolo}</a>`;
};

/* ---------------- Layout ---------------- */

export const layout = ({ config, titulo, descricao, caminho, conteudo, jsonld = [], indexavel = true, exemplo = false, categorias = [], temGuias = false, temMapa = false, hubs = [], lojas = [], ogType = "website" }) => {
  const url = `${config.siteUrl}${caminho}`;
  titulo = tituloUnico(titulo);
  descricao = descricaoUnica(descricao);
  const robots = indexavel && !exemplo ? "index, follow" : "noindex, follow";
  const og = `${config.siteUrl}/assets/og-image.png`;
  const navCategorias = categorias.length
    ? `<nav class="cab-cats" aria-label="Categorias"><div class="container trilho">${categorias
        .map((c) => `<a class="chip-cat" href="/categoria/${c.slug}/">${icone(iconeCategoria(c.nome), { tamanho: 18 })}${esc(c.nome)}</a>`)
        .join("")}</div></nav>`
    : `<div class="cab-cats"><div class="container faixa-confianca">
        <span>${icone("check", { tamanho: 16 })}Links conferidos antes de publicar</span>
        <span>${icone("check", { tamanho: 16 })}Compra feita no site da loja</span>
        <span>${icone("check", { tamanho: 16 })}Sem custo extra para você</span>
      </div></div>`;
  return `<!doctype html>
<html lang="${esc(config.idioma || "pt-BR")}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${esc(url)}">
<link rel="alternate" type="application/atom+xml" title="${esc(config.nomeSite)}: novidades" href="/feed.xml">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:site_name" content="${esc(config.nomeSite)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(config.nomeSite)}">
<meta property="og:locale" content="pt_BR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(descricao)}">
<meta name="twitter:image" content="${esc(og)}">
<meta name="twitter:url" content="${esc(url)}">
<meta name="theme-color" content="#14215a">
${config.verificacao?.google ? `<meta name="google-site-verification" content="${esc(config.verificacao.google)}">` : ""}
${config.verificacao?.bing ? `<meta name="msvalidate.01" content="${esc(config.verificacao.bing)}">` : ""}
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/assets/site.webmanifest">
<link rel="preload" href="/assets/fonts/plus-jakarta-sans-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css">
${jsonld.map(jsonLd).join("\n")}
${config.metricas?.cloudflareToken && !exemplo ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${esc(JSON.stringify({ token: config.metricas.cloudflareToken }))}'></script>` : ""}
</head>
<body data-endpoint="${esc(config.endpointCliques || "")}">
${exemplo ? `<div class="faixa-exemplo">PRÉ-VISUALIZAÇÃO COM DADOS FICTÍCIOS — não publicar</div>` : ""}
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${lojas.length ? `<div class="faixa-pub"><div class="container"><strong>Publicidade</strong> <span class="pub-longo">Este site tem links de afiliado ${esc(lojasComArtigo(lojas))}: podemos ganhar comissão, sem custo extra para você.</span><span class="pub-curto">Links de afiliado: podemos ganhar comissão, sem custo extra.</span> <a href="/aviso-de-afiliados/">Saiba mais</a></div></div>` : ""}
<header class="cab">
  <div class="container cab-topo">
    <a class="logo" href="/" aria-label="${esc(config.nomeSite)}: página inicial">${marcaSvg(40)}<span class="logo-txt"><b>vitrine</b><span>achados</span></span></a>
    <form class="busca" action="/busca/" method="get" role="search" data-busca-instantanea>
      <label class="sr" for="q">Buscar produtos e guias</label>
      <input id="q" name="q" type="search" placeholder="Busque produto ou guia" autocomplete="off" enterkeyhint="search" aria-autocomplete="list" aria-controls="busca-sugestoes">
      <button type="submit" aria-label="Buscar">${icone("busca", { tamanho: 20 })}</button>
      <div id="busca-sugestoes" class="busca-sugestoes" hidden role="listbox" aria-label="Sugestões da busca"></div>
    </form>
    <nav class="cab-links" aria-label="Atalhos">
      ${temGuias ? `<a href="/guias/" aria-label="Guias de compra">${icone("lupaCheck", { tamanho: 18 })}<span>Guias</span></a>` : ""}
      ${temMapa ? `<a href="/mapa/" aria-label="Mapa editorial">${icone("lupaCheck", { tamanho: 18 })}<span>Mapa</span></a>` : ""}
      <a href="/sobre/" aria-label="Sobre e metodologia">${icone("info", { tamanho: 18 })}<span>Sobre</span></a>
    </nav>
  </div>
  ${navCategorias}
</header>
<main id="conteudo">
${conteudo}
</main>
<footer class="rodape">
  <div class="container">
    <div class="rodape-grade">
      <div>
        <a class="logo" href="/">${marcaSvg(36)}<span class="logo-txt"><b>vitrine</b><span>achados</span></span></a>
        <p>${esc(NAO_SOMOS_LOJA)}</p>
      </div>
      <div>
        <h3>Navegue</h3>
        <ul>
          <li><a href="/">Início</a></li>
          <li><a href="/busca/">Buscar produtos</a></li>
          <li><a href="/como-funciona/">Como funciona</a></li>
          ${temGuias ? `<li><a href="/guias/">Guias de compra</a></li>` : ""}
          ${(categorias.some((c) => c.total > 0) ? categorias.filter((c) => c.total > 0) : categorias).map((c) => `<li><a href="/categoria/${c.slug}/">${esc(c.nome)}</a></li>`).join("")}
        </ul>
      </div>
      <div>
        <h3>Institucional</h3>
        <ul>
          <li><a href="/sobre/">Sobre e metodologia</a></li>
          ${temMapa ? `<li><a href="/mapa/">Mapa editorial</a></li>` : ""}
          ${hubs.slice(0, 4).map((h) => `<li><a href="/hubs/${esc(h.slug)}/">${esc(h.nome)}</a></li>`).join("")}
          <li><a href="/aviso-de-afiliados/">Aviso de afiliados</a></li>
          <li><a href="/contato/">Contato</a></li>
          <li><a href="/privacidade/">Privacidade</a></li>
        </ul>
      </div>
      <div>
        <h3>Transparência</h3>
        <p>${esc(AVISO_CURTO)} ${esc(declaracaoAmazon(config))} Preços e disponibilidade são definidos pelas lojas e podem mudar a qualquer momento.</p>
      </div>
    </div>
    <div class="rodape-base">
      <span>© ${new Date().getFullYear()} ${esc(config.nomeSite)}. ${esc(listaLojas(lojas.length ? lojas : ["amazon", "mercadolivre", "shopee"]))} ${(lojas.length || 3) > 1 ? "são marcas de seus respectivos donos" : "é marca de seu dono"}; não temos vínculo oficial com ${(lojas.length || 3) > 1 ? "essas lojas" : "essa loja"}${programasConfirmados(config).length ? " além dos programas de afiliados" : ""}.</span>
    </div>
  </div>
</footer>
<script src="/assets/app.js" defer></script>
</body>
</html>
`;
};

/* ---------------- Componentes ---------------- */

const rotuloPreco = (loja) => LOJAS[loja]?.rotuloBotao || "Ver preço na loja";

/** Mesmo rótulo, rel e target em card, ficha, guia e barra fixa. */
const botaoOferta = (o, produtoId, { classe = "btn-prim btn-loja", dados = "", iconeTamanho = 16 } = {}) =>
  `<a class="btn ${classe}" href="${esc(o.url)}" target="_blank" rel="sponsored nofollow noopener" data-oferta${dados} data-produto="${esc(produtoId)}" data-loja="${o.loja}">${esc(rotuloPreco(o.loja))}<span class="sr"> (abre em nova aba)</span> ${icone("externo", { tamanho: iconeTamanho })}</a>`;

const menorPrecoExibido = (ativas) => {
  const com = ativas.filter((o) => o.estado.mostrarPreco);
  if (!com.length) return null;
  return com.reduce((a, b) => (b.preco < a.preco ? b : a));
};

// Card só com foto válida. Sem imagem, não há card.
export const cardProduto = (p, ativas) => {
  if (!temFoto(p)) return "";
  const menor = menorPrecoExibido(ativas);
  const unica = ativas.length === 1 ? ativas[0] : null;
  const detalhe = `/produto/${p.id}/`;
  const acao = unica
    ? botaoOferta(unica, p.id)
    : `<a class="btn btn-prim" href="${detalhe}">Comparar ${ativas.length} lojas</a>`;
  const resumo = (p.pontosChave || []).slice(0, 2);
  const faixa = faixaPreco(menor?.preco);
  return `<article class="card com-foto" data-filtravel data-produto="${esc(p.id)}" data-lojas="${ativas.map((o) => o.loja).join(" ")}" data-preco="${menor ? menor.preco : ""}" data-faixa="${esc(faixa)}" data-perfil="${esc(perfisDoProduto(p).join(" "))}" data-nome="${esc(p.nome.toLowerCase())}" data-categoria="${esc(slugify(p.categoria))}">
  ${ancoraFoto(p, ativas, detalhe, `${imagemProduto(p, 40, { compacto: true })}${ativas.length > 1 ? `<span class="selo-lojas">${icone("comparar", { tamanho: 14 })}${ativas.length} lojas</span>` : ""}`)}
  <div class="card-corpo">
    <span class="card-cat">${esc(p.categoria)}</span>
    <h3><a href="${detalhe}">${esc(nomeCurto(p))}</a></h3>
    ${p.marca ? `<span class="card-marca">${esc(p.marca)}</span>` : ""}
    ${resumo.length ? `<ul class="card-pontos">${resumo.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    ${menor ? `<span class="card-preco">${htmlPreco(menor)}</span>` : `<span class="card-preco"><small>Confira o preço atualizado no Mercado Livre</small></span>`}
    <p class="aviso-preco">O preço pode variar no Mercado Livre.</p>
    <p class="card-loja">${unica ? `${marcaLoja(unica.loja)}<span>compra concluída na loja</span>` : `${ativas.map((o) => marcaLoja(o.loja)).join("")}`}</p>
    ${acao}
    ${unica ? `<a class="card-detalhes" href="${detalhe}">Ler a análise</a>` : ""}
  </div>
</article>`;
};

const separarPorFoto = (itens) => [itens.filter(({ p }) => temFoto(p)), itens.filter(({ p }) => !temFoto(p))];

// Só a grade com foto. Produto sem imagem não vira card nem lista.
const vitrineMista = (itens) => {
  const com = separarPorFoto(itens)[0];
  return com.length ? `<div class="grade-prod${com.length % 3 === 0 && com.length % 4 !== 0 ? " grade-3" : ""}" data-grade>${com.map(({ p, ativas }) => cardProduto(p, ativas)).join("")}</div>` : "";
};

const COMPROMISSOS = [
  "Só publicamos ofertas com link de afiliado conferido antes de entrar no site.",
  "Não exibimos avaliações, notas, números de vendas ou descontos: esses dados ficam na loja.",
  "Preço só aparece quando foi consultado recentemente, sempre com data. Na Amazon, o preço é sempre conferido na própria loja.",
  "A comparação entre lojas só é feita quando confirmamos que é o mesmo produto.",
];

const blocoComoFunciona = () => `<ol class="passos">
  <li class="passo"><span class="bolha">${icone("lupaCheck", { tamanho: 26 })}</span><h3>Selecionamos e conferimos</h3><p>Escolhemos produtos procurados e checamos o link, o anúncio e a loja antes de publicar.</p></li>
  <li class="passo"><span class="bolha">${icone("comparar", { tamanho: 26 })}</span><h3>Você confere</h3><p>Leia o resumo e os pontos principais tirados do anúncio oficial e, quando o mesmo item está em mais de uma loja, compare onde comprar.</p></li>
  <li class="passo"><span class="bolha">${icone("loja", { tamanho: 26 })}</span><h3>Compra na loja</h3><p>O botão leva direto à página do produto na loja. Preço final, pagamento e entrega são conferidos e feitos com a loja.</p></li>
</ol>`;

const trilhaInterna = (nome) => `<div class="container"><nav class="trilha" aria-label="Trilha"><a href="/">Início</a> › <span>${esc(nome)}</span></nav></div>`;
const jsonLdTrilha = (config, nome, caminho) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Início", item: `${config.siteUrl}/` },
    { "@type": "ListItem", position: 2, name: nome, item: `${config.siteUrl}${caminho}` },
  ],
});

const cabPagina = ({ titulo, sub, icn = "info", tom = ["#ffe7dc", "#c2410c"] }) => `<section class="cab-pagina"><div class="container cab-pagina-in">
  <span class="bolha" style="background:${tom[0]};color:${tom[1]}">${icone(icn, { tamanho: 30 })}</span>
  <div><h1>${titulo}</h1>${sub ? `<p>${sub}</p>` : ""}</div>
</div></section>`;

/* ---------------- Páginas ---------------- */

// Card de destaque da home: foto, 2 pontos do anúncio e botão de compra claro (sem preço nem desconto:
// o valor muda a toda hora e é conferido na loja). Usa a URL de afiliado da oferta ativa, sem reescrever.
export const cardDestaqueHome = (p, ativas, guia) => {
  if (!temFoto(p)) return "";
  const detalhe = `/produto/${p.id}/`;
  const pontos = (p.pontosChave || []).slice(0, 2);
  const menor = menorPrecoExibido(ativas);
  return `<article class="card card-bf com-foto" data-produto="${esc(p.id)}">
  ${ancoraFoto(p, ativas, detalhe, imagemProduto(p, 40, { compacto: true }))}
  <div class="card-corpo">
    <span class="card-cat">${esc(p.categoria)}</span>
    <h3><a href="${detalhe}">${esc(p.nomeCurto || p.nome)}</a></h3>
    ${menor ? `<span class="card-preco">${htmlPreco(menor)}</span>` : ""}
    ${pontos.length ? `<ul class="card-pontos">${pontos.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    ${ativas.map((o) => botaoOferta(o, p.id, { classe: "btn-prim btn-loja", dados: " data-destaque-home" })).join("")}
    ${guia ? `<a class="card-detalhes" href="/guias/${esc(guia.slug)}/">Ler o guia antes de comprar</a>` : `<a class="card-detalhes" href="${detalhe}">Detalhes do produto</a>`}
  </div>
</article>`;
};

export const paginaInicial = ({ config, destaques, categorias, todos, guias = [], destaquesHome = null }) => {
  const vitrine = [...destaques, ...todos].filter(({ p }) => temFoto(p)).sort((x, y) => Number(!!y.p.prioritario) - Number(!!x.p.prioritario) || x.p.nome.localeCompare(y.p.nome, "pt-BR"));
  const temProdutos = vitrine.length > 0;
  const umaLoja = new Set(vitrine.flatMap((x) => x.ativas.map((o) => o.loja))).size === 1;
  const comOferta = categorias.filter((c) => c.total > 0);

  const idsTopo = new Set((destaquesHome?.itens || []).map(({ p }) => p.id));
  const todasComFoto = vitrine.filter(({ p }) => !idsTopo.has(p.id));
  // Home enxuta: até 12 produtos com foto, alternando categorias. O restante fica na busca e nas categorias.
  const porCategoria = new Map();
  todasComFoto.forEach((x) => { const k = x.p.categoria || ""; if (!porCategoria.has(k)) porCategoria.set(k, []); porCategoria.get(k).push(x); });
  const comFotoItens = [];
  // Com destaques no topo, a vitrine com foto encolhe para manter a home em até 18 produtos.
  const limiteFotos = idsTopo.size ? 6 : 12;
  for (let rodada = 0; comFotoItens.length < limiteFotos && rodada < todasComFoto.length; rodada++) {
    for (const lista of porCategoria.values()) { if (lista[rodada] && comFotoItens.length < limiteFotos) comFotoItens.push(lista[rodada]); }
  }
  const temAmazon = vitrine.filter(({ p }) => temFoto(p)).some(({ ativas }) => ativas.some((o) => o.loja === "amazon"));
  const secaoVitrine = temProdutos
    ? `${comFotoItens.length ? `<section class="secao secao-vitrine" aria-labelledby="t-destaques"><div class="container">
  <div class="secao-cab"><div><h2 id="t-destaques">Destaques da vitrine</h2><p>Fotos dos anúncios oficiais, link conferido e compra direto na loja.</p></div><a class="btn btn-sec" href="/busca/">Buscar e filtrar os ${vitrine.length} ${icone("seta", { tamanho: 18 })}</a></div>
  <div class="grade-prod grade-destaque">${comFotoItens.map(({ p, ativas }) => cardProduto(p, ativas)).join("")}</div>
</div></section>` : ""}
<div class="container"><p class="aviso-botoes aviso-vitrine">${esc(AVISO_CURTO)} ${temAmazon ? esc(declaracaoAmazon(config)) : ""}</p></div>`
    : `<section class="secao" aria-labelledby="t-curadoria"><div class="container">
  <div class="secao-cab"><div><p class="sobretitulo">Vitrine</p><h2 id="t-curadoria">Vitrine em curadoria</h2><p>Os primeiros achados entram aqui assim que cada link for conferido. Preferimos uma vitrine menor e verdadeira a uma cheia de ofertas sem checagem.</p></div></div>
  <div class="curadoria">
    <div class="curadoria-txt">
      <h3>O que cada produto precisa ter para aparecer</h3>
      <p>Nenhum produto entra na vitrine sem passar por estes critérios:</p>
      <ul class="criterios">
        <li>${icone("check", { tamanho: 16 })}Link de afiliado oficial, aberto e conferido</li>
        <li>${icone("check", { tamanho: 16 })}Anúncio e loja de destino identificados</li>
        <li>${icone("check", { tamanho: 16 })}Mesmo produto confirmado antes de comparar lojas</li>
        <li>${icone("check", { tamanho: 16 })}Informações tiradas do anúncio, sem notas inventadas</li>
      </ul>
    </div>
    <div class="curadoria-arte" aria-hidden="true"><div class="pilha">
      <div class="pilha-item">${bolhaCategoria("Eletrônicos", 22)}<div><b>Link conferido</b><small>loja de destino identificada</small></div><span class="ok">${icone("check", { tamanho: 20 })}</span></div>
      <div class="pilha-item">${bolhaCategoria("Casa e Cozinha", 22)}<div><b>Mesmo produto</b><small>modelo e versão confirmados</small></div><span class="ok">${icone("check", { tamanho: 20 })}</span></div>
      <div class="pilha-item">${bolhaCategoria("Beleza e Cuidados", 22)}<div><b>Dados do anúncio</b><small>sem avaliações inventadas</small></div><span class="ok">${icone("check", { tamanho: 20 })}</span></div>
    </div></div>
  </div>
</div></section>`;

  // Categorias com produtos primeiro; as vazias aparecem como "Em curadoria" (nunca com contagem de ofertas).
  const tiles = [...comOferta, ...categorias.filter((c) => c.total === 0)].map((c) =>
    `<a class="cat" href="/categoria/${c.slug}/">${bolhaCategoria(c.nome, 30)}<strong>${esc(c.nome)}</strong>${
      c.total > 0 ? `<small>${c.total} ${c.total === 1 ? "produto" : "produtos"}</small>` : `<span class="tag-curadoria">Em curadoria</span>`
    }</a>`);

  // Só cita as lojas com oferta ativa na vitrine; sem produtos, as três em que trabalhamos.
  const ativasHome = new Set(vitrine.flatMap((x) => x.ativas.map((o) => o.loja)));
  const lojasHero = ["amazon", "mercadolivre", "shopee"].filter((l) => !ativasHome.size || ativasHome.has(l));
  const listaHero = lojasComArtigo(lojasHero);

  // Comparação entre lojas só faz sentido com mais de uma loja publicada (ou na versão institucional, como explicação).
  const secaoCompara = temProdutos ? "" : `<section class="secao" aria-labelledby="t-compara"><div class="container compara">
  <div>
    <p class="sobretitulo">Comparação</p>
    <h2 id="t-compara">Mesmo produto, lojas diferentes</h2>
    <p>Quando um produto está em mais de uma loja, mostramos todas lado a lado, com a loja de destino sempre identificada.</p>
    <ul class="compara-lista">
      <li>${icone("check", { tamanho: 20 })}<span>Só comparamos quando confirmamos que é exatamente o mesmo item.</span></li>
      <li>${icone("check", { tamanho: 20 })}<span>Preços do Mercado Livre e da Shopee aparecem com a data da consulta.</span></li>
      <li>${icone("check", { tamanho: 20 })}<span>Na Amazon, o preço é sempre conferido na própria loja.</span></li>
    </ul>
  </div>
  <figure class="cartao-compara" style="margin:0">
    <div class="cartao-compara-topo">${comparaSvg()}<div style="flex:1;display:grid;gap:8px"><span class="linha-skel" style="width:80%"></span><span class="linha-skel" style="width:50%"></span></div></div>
    ${["amazon", "mercadolivre", "shopee"].map((l) => `<div class="linha-loja"><div style="display:grid;gap:6px">${marcaLoja(l)}<span class="linha-skel" style="width:110px"></span></div><span class="botao-ilustra loja-${l}" aria-hidden="true">botão da loja</span></div>`).join("")}
    <figcaption class="rotulo-ilustrativo">Exemplo ilustrativo de como a comparação aparece</figcaption>
  </figure>
</div></section>`;
  const secaoGuias = guias.length
    ? `<section class="secao" aria-labelledby="t-guias"><div class="container">
  <div class="secao-cab"><div><p class="sobretitulo">Guias</p><h2 id="t-guias">Antes de comprar</h2><p>Comparativos feitos com as informações dos anúncios, para ajudar na escolha.</p></div><a class="btn btn-sec" href="/guias/">Todos os guias ${icone("seta", { tamanho: 18 })}</a></div>
  <div class="grade-guias">${guias.map(cardGuia).join("")}</div>
</div></section>`
    : "";

  const conteudoInstitucional = `
<section class="hero"><div class="container hero-grade">
  <div>
    <span class="selo-topo">${icone("etiqueta", { tamanho: 18 })}Portal de descoberta de produtos</span>
    <h1>Os achados mais procurados, <em>em um só lugar</em>.</h1>
    <p class="hero-sub">Encontre produtos populares ${listaHero}${umaLoja ? ", leia o essencial de cada um" : ", veja em quais lojas estão disponíveis"} e vá direto para a oferta. A gente indica; você compra na loja.</p>
    <div class="hero-acoes">
      <a class="btn btn-prim" href="${temProdutos ? "#t-destaques" : "#t-categorias"}">${temProdutos ? "Ver achados" : "Ver categorias"} ${icone("seta", { tamanho: 18 })}</a>
      <a class="btn btn-sec" href="/como-funciona/">Como funciona</a>
    </div>
    <div class="hero-lojas"><span>Indicamos ofertas de</span>${lojasHero.map(marcaLoja).join("")}</div>
  </div>
  <div>${heroSvg()}</div>
</div></section>

<div class="container"><div class="beneficios">
  <div class="beneficio"><span class="bolha">${icone("escudo", { tamanho: 24 })}</span><div><strong>Links conferidos</strong><span>Só publicamos ofertas com link verificado.</span></div></div>
  <div class="beneficio"><span class="bolha">${icone(umaLoja ? "lupaCheck" : "comparar", { tamanho: 24 })}</span><div>${umaLoja ? "<strong>Informação do anúncio</strong><span>Resumo e pontos principais tirados do anúncio oficial.</span>" : "<strong>Compare lojas</strong><span>Veja onde o mesmo produto está disponível.</span>"}</div></div>
  <div class="beneficio"><span class="bolha">${icone("loja", { tamanho: 24 })}</span><div><strong>Compra na loja</strong><span>Pagamento e entrega direto com a loja.</span></div></div>
  <div class="beneficio"><span class="bolha">${icone("cofre", { tamanho: 24 })}</span><div><strong>Sem custo extra</strong><span>Você paga o mesmo preço da loja.</span></div></div>
</div></div>

${secaoVitrine}

${secaoGuias}

<section class="secao" aria-labelledby="t-categorias"><div class="container">
  <div class="secao-cab"><div><p class="sobretitulo">Explore</p><h2 id="t-categorias">Categorias populares</h2><p>${!comOferta.length ? "As categorias que estamos preparando. Os produtos entram em cada uma assim que o link for conferido." : comOferta.length < categorias.length ? "Navegue pelas categorias. As marcadas como “Em curadoria” ainda não têm produtos com link conferido." : "Navegue pelas categorias com produtos conferidos."}</p></div></div>
  <div class="grade-cats">${tiles.join("")}</div>
</div></section>

${secaoCompara}

<section class="secao" aria-labelledby="t-como"><div class="container">
  <div class="secao-cab"><div><p class="sobretitulo">Simples assim</p><h2 id="t-como">Como funciona</h2></div><a class="btn btn-sec" href="/como-funciona/">Saiba mais ${icone("seta", { tamanho: 18 })}</a></div>
  ${blocoComoFunciona()}
</div></section>

<section class="secao"><div class="container"><div class="faixa-transparencia">
  <span class="bolha">${icone("escudo", { tamanho: 28 })}</span>
  <div><h2>Transparência em primeiro lugar</h2><p>${esc(NAO_SOMOS_LOJA)} Quando você compra por um link do site, podemos receber uma comissão da loja, sem custo extra para você.</p></div>
  <a class="btn btn-sec" href="/aviso-de-afiliados/">Aviso de afiliados</a>
</div></div></section>`;

  const comFoto = vitrine.filter(({ p }) => temFoto(p)).length;
  const conteudoComercial = `
<section class="hero hero-compacto"><div class="container hero-grade">
  <div>
    <h1>Reviews e achados conferidos. <em>Você compra direto na loja.</em></h1>
    <p class="hero-sub">Portal editorial com análises, comparativos e guias. Produtos ${listaHero} com link oficial verificado${comFoto ? ", fotos autorizadas" : ""} e o essencial de cada anúncio. Pagamento e entrega são feitos pela loja.</p>
    <div class="hero-acoes">
      <a class="btn btn-prim" href="${destaquesHome?.itens?.length ? "#t-bf" : comFotoItens.length ? "#t-destaques" : "#t-categorias"}">Ver os achados ${icone("seta", { tamanho: 18 })}</a>
      ${guias.length ? `<a class="btn btn-sec" href="/guias/">Guias de compra</a>` : ""}
    </div>
    <ul class="hero-confianca">
      <li>${icone("escudo", { tamanho: 18 })}Links oficiais conferidos</li>
      <li>${icone("loja", { tamanho: 18 })}Compra e entrega pela loja</li>
      <li>${icone("cofre", { tamanho: 18 })}Sem custo extra para você</li>
    </ul>
    <div class="hero-lojas"><span>Lojas:</span>${lojasHero.map(marcaLoja).join("")}</div>
  </div>
  ${comFotoItens.length >= 4
    ? `<div class="hero-fotos">${comFotoItens.slice(0, 4).map(({ p }) => `<a href="/produto/${p.id}/" class="hero-foto" tabindex="-1" aria-hidden="true"><img src="${esc(p.imagem)}" alt="" width="300" height="300" decoding="async" referrerpolicy="no-referrer"></a>`).join("")}</div>`
    : `<div class="hero-arte-box" aria-hidden="true">${heroSvg()}</div>`}
</div></section>

${destaquesHome?.itens?.length ? `<section class="secao secao-bf" aria-labelledby="t-bf"><div class="container">
  <div class="secao-cab"><div><p class="bf-quando">${esc(destaquesHome.quando || "")}</p><h2 id="t-bf">${esc(destaquesHome.titulo)}</h2><p>${esc(destaquesHome.texto)}</p></div></div>
  ${(destaquesHome.guias || []).length ? `<ul class="natal-guias">${destaquesHome.guias.map((g) => `<li><a class="btn btn-sec" href="/guias/${esc(g.slug)}/">${esc(g.rotulo)} ${icone("seta", { tamanho: 16 })}</a></li>`).join("")}</ul>` : ""}
  <div class="grade-prod grade-bf">${destaquesHome.itens.map(({ p, ativas, guia }) => cardDestaqueHome(p, ativas, guia)).join("")}</div>
  <p class="aviso-botoes">${esc(AVISO_CURTO)}${destaquesHome.itens.some(({ ativas }) => ativas.some((o) => o.loja === "amazon")) ? ` ${esc(declaracaoAmazon(config))}` : ""}</p>
</div></section>` : ""}

<section class="secao" aria-labelledby="t-filtrar"><div class="container">
  <div class="secao-cab"><div><p class="sobretitulo">Descoberta</p><h2 id="t-filtrar">Filtrar a vitrine</h2><p>Categoria, faixa de preço de referência, perfil de uso e ordem. O valor pode variar no Mercado Livre.</p></div><a class="btn btn-sec" href="/busca/">Ver os ${vitrine.length} na busca ${icone("seta", { tamanho: 18 })}</a></div>
  ${barraFiltros(comFotoItens.length ? comFotoItens : vitrine.slice(0, 12), { categorias: true })}
  <div class="grade-prod" data-grade-filtro>${(comFotoItens.length ? comFotoItens : vitrine.slice(0, 12)).map(({ p, ativas }) => cardProduto(p, ativas)).join("")}</div>
  <p class="vazio" data-filtro-vazio hidden>Nenhum produto desta seleção combina com os filtros. Ajuste a faixa ou abra a busca.</p>
</div></section>

${secaoGuias}

<section class="secao" aria-labelledby="t-metodo"><div class="container">
  <div class="faixa-transparencia">
    <span class="bolha">${icone("escudo", { tamanho: 28 })}</span>
    <div><h2>Como escolhemos os achados</h2><p>Só entra produto com foto verificada e link de afiliado conferido. Não publicamos nota de cliente nem preço travado. Atualizado em ${ATUALIZADO_EM.split("-").reverse().join("/")}.</p></div>
    <a class="btn btn-sec" href="/sobre/">Sobre e metodologia</a>
  </div>
</div></section>

<section class="secao" aria-labelledby="t-categorias"><div class="container">
  <div class="secao-cab"><div><h2 id="t-categorias">Categorias populares</h2><p>Navegue pelas categorias com produtos conferidos.</p></div></div>
  <div class="grade-cats">${tiles.join("")}</div>
</div></section>

<section class="secao" aria-labelledby="t-como"><div class="container">
  <div class="secao-cab"><div><h2 id="t-como">Como funciona</h2><p>${esc(NAO_SOMOS_LOJA)}</p></div><a class="btn btn-sec" href="/como-funciona/">Saiba mais ${icone("seta", { tamanho: 18 })}</a></div>
  ${blocoComoFunciona()}
</div></section>`;
  const conteudo = temProdutos ? conteudoComercial : conteudoInstitucional;

  return {
    titulo: "Reviews e achados conferidos | Vitrine Achados",
    descricao: descricaoUnica(`Reviews, comparativos e guias de compra ${listaHero}, com foto do anúncio, link conferido e aviso claro de afiliado. Preço pode variar na loja.`),
    conteudo,
    jsonld: [
      { "@context": "https://schema.org", "@type": "WebSite", name: config.nomeSite, url: `${config.siteUrl}/`, inLanguage: "pt-BR",
        potentialAction: { "@type": "SearchAction", target: `${config.siteUrl}/busca/?q={search_term_string}`, "query-input": "required name=search_term_string" } },
      { "@context": "https://schema.org", "@type": "Organization", name: config.nomeSite, url: `${config.siteUrl}/`, logo: `${config.siteUrl}/assets/icon-512.png` },
      ...(destaquesHome?.itens?.length
        ? [{
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: destaquesHome.titulo,
            itemListElement: destaquesHome.itens.map(({ p }, i) => ({ "@type": "ListItem", position: i + 1, name: p.nome, url: `${config.siteUrl}/produto/${p.id}/` })),
          }]
        : []),
    ],
  };
};

// Filtros no navegador: loja, categoria (opcional) e ordenação só por critérios verificáveis.
// Sem ordenação por preço: preços valem 24h, a Amazon não exibe preço e cada produto tem uma loja só.
const barraFiltros = (itens, { categorias = false } = {}) => {
  const lojas = [...new Set(itens.flatMap(({ ativas }) => ativas.map((o) => o.loja)))];
  const cats = categorias ? [...new Map(itens.map(({ p }) => [slugify(p.categoria), p.categoria])).entries()] : [];
  return `<form class="barra-filtros" data-filtros hidden>
  ${cats.length > 1 ? `<label class="filtro-cat">Categoria <select name="categoria"><option value="">Todas</option>${cats.map(([slug, nome]) => `<option value="${esc(slug)}">${esc(nome)}</option>`).join("")}</select></label>` : ""}
  <label>Faixa <select name="faixa"><option value="">Todas</option><option value="ate-50">Até R$ 50</option><option value="ate-100">Até R$ 100</option><option value="ate-150">Até R$ 150</option><option value="ate-200">Até R$ 200</option><option value="ate-500">Até R$ 500</option><option value="acima-500">Acima de R$ 500</option><option value="consultar">Consultar na loja</option></select></label>
  <label>Perfil <select name="perfil"><option value="">Todos</option><option value="presente">Presente</option><option value="leitura">Leitura</option><option value="games">Games</option><option value="corrida">Corrida</option><option value="perfume">Perfume</option><option value="beleza">Beleza</option><option value="infantil">Infantil</option><option value="casa">Casa</option><option value="verao">Verão</option></select></label>
  ${lojas.length > 1 ? `<fieldset class="filtro-lojas"><legend class="sr">Lojas</legend>${lojas.map((l) => `<label class="chip-filtro"><input type="checkbox" name="loja" value="${l}" checked> ${esc(LOJAS[l].nome)}</label>`).join("")}</fieldset>` : lojas.map((l) => `<input type="hidden" name="loja" value="${l}">`).join("")}
  <label>Ordenar <select name="ordem"><option value="padrao">Destaques</option><option value="nome">Nome (A-Z)</option></select></label>
  <span class="contagem" data-contagem aria-live="polite">${itens.length} ${itens.length === 1 ? "produto" : "produtos"}</span>
</form>`;
};

export const paginaCategoria = ({ config, categoria, itens, outras = [], intro = null, guias = [] }) => {
  const ic = iconeCategoria(categoria.nome);
  if (!itens.length) {
    const vizinhas = outras.filter((o) => o.total > 0).slice(0, 6);
    return {
      titulo: `${categoria.nome}: em curadoria | ${config.nomeSite}`,
      descricao: `A categoria ${categoria.nome.toLowerCase()} da ${config.nomeSite} está em curadoria: ainda não há produtos com link conferido.`,
      conteudo: `
${cabPagina({ titulo: esc(categoria.nome), sub: "Categoria em curadoria: ainda não há produtos com link conferido aqui.", icn: ic, tom: TONS[ic] })}
<div class="container">
  <nav class="trilha" aria-label="Trilha"><a href="/">Início</a> › <span>${esc(categoria.nome)}</span></nav>
  <div class="curadoria" style="margin-top:8px">
    <div class="curadoria-txt">
      <h2 style="font-size:24px">Estamos conferindo os produtos desta categoria</h2>
      <p>Só publicamos um produto depois de conferir o link, o anúncio e a loja. Por isso esta página ainda não tem ofertas.</p>
      <ul class="criterios">
        <li>${icone("check", { tamanho: 16 })}Link de afiliado oficial, aberto e conferido</li>
        <li>${icone("check", { tamanho: 16 })}Loja de destino identificada</li>
        <li>${icone("check", { tamanho: 16 })}Informações tiradas do anúncio, sem notas inventadas</li>
      </ul>
      <p style="margin-top:18px"><a class="btn btn-sec" href="/busca/">${icone("busca", { tamanho: 18 })} Buscar produtos</a></p>
    </div>
    <div class="curadoria-arte" aria-hidden="true"><span class="bolha" style="width:140px;height:140px;border-radius:40px;display:grid;place-items:center;background:${(TONS[ic] || TONS.outros)[0]};color:${(TONS[ic] || TONS.outros)[1]}">${icone(ic, { tamanho: 64 })}</span></div>
  </div>
  ${vizinhas.length ? `<section class="secao" aria-labelledby="t-outras"><div class="secao-cab"><h2 id="t-outras">Categorias com produtos</h2></div><div class="grade-cats">${vizinhas
    .map((o) => `<a class="cat" href="/categoria/${o.slug}/">${bolhaCategoria(o.nome, 30)}<strong>${esc(o.nome)}</strong><small>${o.total} ${o.total === 1 ? "produto" : "produtos"}</small></a>`)
    .join("")}</div></section>` : ""}
</div>`,
      jsonld: [],
    };
  }
  const conteudo = `
${cabPagina({ titulo: esc(categoria.nome), sub: `${itens.length} ${itens.length === 1 ? "produto" : "produtos"} com link conferido em ${esc(categoria.nome.toLowerCase())}. ${new Set(itens.flatMap(({ ativas }) => ativas.map((o) => o.loja))).size > 1 ? "Compare as lojas disponíveis" : "Veja o essencial de cada um"} e vá direto para a oferta.`, icn: ic, tom: TONS[ic] })}
<div class="container">
  <nav class="trilha" aria-label="Trilha"><a href="/">Início</a> › <span>${esc(categoria.nome)}</span></nav>
  ${intro && intro.paragrafos?.length ? `<section class="cat-intro" aria-label="Sobre a categoria">${intro.paragrafos.map((t) => `<p>${esc(t)}</p>`).join("")}</section>` : ""}
  ${barraFiltros(itens)}
  ${vitrineMista(itens, { tituloLista: `Mais em ${categoria.nome}` })}
  <p class="aviso-botoes">${esc(AVISO_CURTO)}</p>
  ${intro && intro.dicas?.length ? `<section class="secao texto" aria-labelledby="t-dicas"><h2 id="t-dicas">${esc(intro.tituloDicas || "Antes de escolher")}</h2><ul class="pontos">${intro.dicas.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
  ${guias.length ? `<section class="secao" aria-labelledby="t-guias-cat"><div class="secao-cab"><h2 id="t-guias-cat">Guias de ${esc(categoria.nome.toLowerCase())}</h2></div><div class="grade-guias">${guias.map(cardGuia).join("")}</div></section>` : ""}
</div>`;
  return {
    titulo: tituloUnico(`${categoria.nome}: análises`, "e achados"),
    descricao: descricaoUnica(intro?.descricao || `Produtos de ${categoria.nome.toLowerCase()} com foto conferida, análise factual e link verificado. O preço pode variar no Mercado Livre.`),
    conteudo,
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${config.siteUrl}/` },
          { "@type": "ListItem", position: 2, name: categoria.nome, item: `${config.siteUrl}/categoria/${categoria.slug}/` },
        ],
      },
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: itens.map(({ p }, i) => ({ "@type": "ListItem", position: i + 1, url: `${config.siteUrl}/produto/${p.id}/`, name: p.nome })),
      },
    ],
  };
};

export const paginaProduto = ({ config, p, ativas, inativas, relacionados, guias = [], outros = [] }) => {
  const catSlug = slugify(p.categoria);
  const comparaveis = p.mesmoProdutoConfirmado === true ? ativas.filter((o) => o.estado.mostrarPreco) : [];
  const menor = comparaveis.length >= 2 ? Math.min(...comparaveis.map((o) => o.preco)) : null;
  const linhas = ativas
    .map((o) => {
      const preco = o.estado.mostrarPreco
        ? htmlPreco(o)
        : `<span class="sem-preco">Preço, frete e prazo na página da loja</span>`;
      const destaque = menor !== null && o.preco === menor ? `<span class="tag-menor">Menor preço consultado</span>` : "";
      return `<li class="oferta oferta-${o.loja}">
  <div class="oferta-loja">${marcaLoja(o.loja)} ${destaque}</div>
  <div class="oferta-preco">${preco}</div>
  ${botaoOferta(o, p.id, { classe: `btn-${o.loja}`, iconeTamanho: 18 })}
  <p class="oferta-onde">Você conclui a compra no site ${esc(ARTIGO[o.loja] || loja.nome)}.</p>
</li>`;
    })
    .join("\n");
  const emVerificacao = inativas.length
    ? `<p class="em-verificacao">Também em verificação: ${inativas.map((o) => esc(LOJAS[o.loja]?.nome || o.loja)).join(", ")}.</p>`
    : "";
  const aviso = ativas.length > 1 && p.mesmoProdutoConfirmado !== true
    ? `<p class="nota">As ofertas podem ser de versões ou tamanhos diferentes. Confira o modelo na página da loja antes de comprar.</p>`
    : "";
  const tabela = comparaveis.length >= 2
    ? `<section aria-labelledby="t-tab"><h2 id="t-tab">Comparação entre lojas</h2><table class="tabela-compara"><thead><tr><th>Loja</th><th>Preço consultado</th><th>Data da consulta</th></tr></thead><tbody>${comparaveis
        .sort((a, b) => a.preco - b.preco)
        .map((o) => `<tr><td>${esc(LOJAS[o.loja].nome)}</td><td>${brl(o.preco)}</td><td>${esc(dataHora(o.precoColetadoEm))}</td></tr>`)
        .join("")}</tbody></table><p class="nota">Preços consultados nas lojas; podem mudar a qualquer momento.</p></section>`
    : "";
  const pontos = (p.pontosChave || []).filter(Boolean);
  const revisao = montarRevisao(p);
  const perguntas = revisao.perguntas;
  const descricao = (p.descricao || "").trim();
  const metaDesc = descricaoProduto(p);
  const fotoLoja = ofertaDaFoto(p, ativas);
  const fotoHtml = imagemProduto(p, 80, { prioridade: true });
  const blocoFoto = temFoto(p)
    ? `<div class="produto-img">${fotoLoja ? `<a href="${esc(fotoLoja.url)}" target="_blank" rel="sponsored nofollow noopener">${fotoHtml}<span class="sr">Abrir a página do produto na loja</span></a>` : fotoHtml}<span class="foto-fonte">Foto: ${esc(p.imagemFonte || "loja")}</span></div>`
    : "";

  const conteudo = `
<div class="container">
  <nav class="trilha" aria-label="Trilha"><a href="/">Início</a> › <a href="/categoria/${catSlug}/">${esc(p.categoria)}</a><span class="trilha-atual"> › ${esc(p.nome)}</span></nav>
  <article class="produto-grade">
    ${blocoFoto}
    <div class="produto-info">
      ${temFoto(p) ? `<span class="card-cat">${esc(p.categoria)}</span>` : ""}
      <h1>${esc(p.nome)}</h1>
      <p class="produto-meta">${p.marca ? `<span>Marca: <strong>${esc(p.marca)}</strong></span>` : ""}<span class="ok">${icone("escudo", { tamanho: 16 })}${ativas.length} ${ativas.length === 1 ? "loja com link conferido" : "lojas com link conferido"}</span></p>
      <section class="ofertas" id="ofertas" aria-labelledby="t-onde">
        <h2 id="t-onde" class="ofertas-tit">${ativas.length > 1 ? `Disponível em ${ativas.length} lojas` : `Onde comprar`}</h2>
        <ul class="lista-ofertas">${linhas}</ul>
        ${aviso}
        ${emVerificacao}
        <ul class="garantias">
          <li>${icone("externo", { tamanho: 18 })}<span>O botão abre a página oficial do produto na loja, em nova aba.</span></li>
          <li>${icone("cadeado", { tamanho: 18 })}<span>A ${esc(config.nomeSite)} recomenda produtos: não vende nem processa pagamentos. Pagamento, entrega e trocas são com a loja.</span></li>
          <li>${icone("cofre", { tamanho: 18 })}<span>${esc(AVISO_CURTO)} ${ativas.some((o) => o.loja === "amazon") ? esc(declaracaoAmazon(config)) : ""}</span></li>
        </ul>
      </section>
    </div>
  </article>
  <div class="texto">
    <p class="guia-meta">Análise atualizada em ${ATUALIZADO_EM.split("-").reverse().join("/")} · ficha do anúncio, sem nota de cliente</p>
    ${descricao ? `<section aria-labelledby="t-sobre"><h2 id="t-sobre">${esc(revisao.curto)} vale a pena?</h2><p>${esc(revisao.visao)}</p></section>` : ""}
    ${pontos.length ? `<section aria-labelledby="t-pontos"><h2 id="t-pontos">Ficha e características conhecidas</h2><ul class="pontos">${pontos.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>` : ""}
    ${revisao.tabela.length ? `<section aria-labelledby="t-tab-ficha"><h2 id="t-tab-ficha">Tabela da ficha</h2><div class="tabela-rolagem" tabindex="0" role="region" aria-label="Ficha do produto"><table class="tabela-compara"><thead><tr><th>Item</th><th>O que o anúncio informa</th></tr></thead><tbody>${revisao.tabela.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
    <section class="pros-contras" aria-labelledby="t-pros">
      <h2 id="t-pros">Prós e contras</h2>
      <div class="pros-contras-grade">
        <div class="caixa-pros"><h3>Prós</h3><ul>${revisao.pros.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div class="caixa-contras"><h3>Contras</h3><ul>${revisao.contras.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      </div>
    </section>
    <section class="para-quem" aria-labelledby="t-para">
      <h2 id="t-para">Para quem vale a pena</h2>
      <ul>${revisao.paraQuem.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <h2>Para quem não é indicado</h2>
      <ul>${revisao.naoIndicado.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    </section>
    ${tabela}
    ${perguntas.length ? `<section aria-labelledby="t-faq"><h2 id="t-faq">Perguntas frequentes</h2><div class="faq">${perguntas.map((q) => `<details><summary>${esc(q.pergunta)}</summary><p>${esc(q.resposta)}</p></details>`).join("")}</div></section>` : ""}
    <p class="aviso-preco">Confira o preço atualizado no Mercado Livre. O valor pode variar.</p>
    <p class="fonte">Informações conferidas a partir dos anúncios das lojas${p.fonte ? ` (${esc(p.fonte)})` : ""}. Confirme detalhes, preço e frete na loja antes de comprar.</p>
  </div>
  ${guias.length ? `<section class="secao" aria-labelledby="t-guias-rel"><div class="secao-cab"><h2 id="t-guias-rel">Guias que citam este produto</h2></div><div class="grade-guias">${guias.map(cardGuia).join("")}</div></section>` : ""}
  ${relacionados.length ? `<section class="secao" aria-labelledby="t-rel"><div class="secao-cab"><h2 id="t-rel">Mais em ${esc(p.categoria)}</h2><a class="btn btn-sec" href="/categoria/${catSlug}/">Ver categoria ${icone("seta", { tamanho: 18 })}</a></div>${vitrineMista(relacionados, { tituloLista: "Também nesta categoria" })}</section>` : ""}
  ${outros.length ? `<section class="secao" aria-labelledby="t-outros"><div class="secao-cab"><h2 id="t-outros">Outros achados</h2><a class="btn btn-sec" href="/busca/">Ver todos ${icone("seta", { tamanho: 18 })}</a></div>${vitrineMista(outros, { tituloLista: "Mais recomendações" })}</section>` : ""}
</div>
<div class="barra-compra" aria-label="Comprar">
  <span class="barra-compra-txt">${ativas.length === 1 ? `Compra concluída ${esc(ARTIGO[ativas[0].loja] ? `no site ${ARTIGO[ativas[0].loja]}` : "na loja")}` : `Disponível em ${ativas.length} lojas`}</span>
  ${ativas.length === 1
    ? botaoOferta(ativas[0], p.id, { classe: `btn-${ativas[0].loja}`, dados: " data-barra" })
    : `<a class="btn btn-prim" href="#ofertas">Ver lojas</a>`}
</div>`;

  const jsonld = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: `${config.siteUrl}/` },
        { "@type": "ListItem", position: 2, name: p.categoria, item: `${config.siteUrl}/categoria/${catSlug}/` },
        { "@type": "ListItem", position: 3, name: p.nome, item: `${config.siteUrl}/produto/${p.id}/` },
      ],
    },
  ];
  if (perguntas.length) {
    jsonld.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: perguntas.map((q) => ({ "@type": "Question", name: q.pergunta, acceptedAnswer: { "@type": "Answer", text: q.resposta } })),
    });
  }
  // Product com o que a página mostra. Preço só quando está visível; sem nota, avaliação ou review.
  const comPreco = ativas.filter((o) => o.estado.mostrarPreco);
  const produtoLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.nome,
    ...(descricao ? { description: descricao } : {}),
    ...(p.marca ? { brand: { "@type": "Brand", name: p.marca } } : {}),
    ...(temFoto(p) ? { image: p.imagem.startsWith("http") ? p.imagem : `${config.siteUrl}${p.imagem}` } : {}),
    category: p.categoria,
  };
  if (comPreco.length) {
    produtoLd.offers = comPreco.map((o) => ({
      "@type": "Offer",
      price: o.preco.toFixed(2),
      priceCurrency: "BRL",
      url: o.url,
      seller: { "@type": "Organization", name: LOJAS[o.loja].nome },
    }));
  }
  jsonld.push(produtoLd);
  jsonld.push({
    "@context": "https://schema.org",
    "@type": "Review",
    itemReviewed: { "@type": "Product", name: p.nome },
    author: { "@type": "Organization", name: config.nomeSite, url: `${config.siteUrl}/` },
    reviewBody: revisao.visao,
    datePublished: (p.atualizadoEm || ATUALIZADO_EM).slice(0, 10),
    publisher: { "@type": "Organization", name: config.nomeSite },
  });
  return { titulo: tituloProduto(p), descricao: metaDesc, ogType: "article", conteudo, jsonld };
};

/* ---------------- Guias editoriais ---------------- */

const cardGuia = (g) => `<a class="card-guia" href="/guias/${esc(g.slug)}/">
  <span class="card-guia-ic">${icone(iconeCategoria(g.categoria || ""), { tamanho: 26 })}</span>
  <strong>${esc(g.titulo)}</strong>
  <span>${esc(g.resumo)}</span>
  <span class="card-guia-ler">Ler o guia ${icone("seta", { tamanho: 16 })}</span>
</a>`;

export const paginaGuias = ({ config, guias }) => ({
  titulo: `Guias de compra | ${config.nomeSite}`,
  descricao: `Guias e comparativos da ${config.nomeSite} feitos com as informações dos anúncios oficiais, para ajudar a escolher antes de comprar.`,
  conteudo: `${cabPagina({ titulo: "Guias de compra", sub: "Comparativos feitos com as informações dos anúncios oficiais. Sem notas inventadas, sem avaliações de terceiros.", icn: "lupaCheck", tom: ["#e8edff", "#2546b8"] })}
${trilhaInterna("Guias")}
<div class="container secao"><div class="grade-guias">${guias.map(cardGuia).join("")}</div></div>`,
  jsonld: [jsonLdTrilha(config, "Guias", "/guias/")],
});

export const paginaGuia = ({ config, guia, itens, outrosGuias = [] }) => {
  // Seção ligada a um produto do guia (sec.produto = id): foto do anúncio + botão de compra com a mesma URL
  // de afiliado da oferta ativa; sec.guia = slug de um guia existente para aprofundar.
  const blocoProduto = (sec) => {
    const x = sec.produto && itens.find((i) => i.p.id === sec.produto);
    if (!x || !x.ativas.length || !temFoto(x.p)) return "";
    const { p, ativas } = x;
    const ext = ofertaDaFoto(p, ativas);
    return `<div class="guia-prod-inline">
      <a class="gpi-img" href="${ext ? esc(ext.url) : `/produto/${esc(p.id)}/`}"${ext ? ' target="_blank" rel="sponsored nofollow noopener"' : ' tabindex="-1" aria-hidden="true"'}>${imagemProduto(p, 40, { compacto: true })}</a>
      <div class="gpi-corpo"><a class="gpi-nome" href="/produto/${esc(p.id)}/">${esc(p.nomeCurto || p.nome)}</a>
      ${ativas.map((o) => botaoOferta(o, p.id, { classe: `btn-${o.loja} btn-loja`, dados: " data-guia-secao" })).join("")}</div>
    </div>`;
  };
  const linkGuia = (sec) => (sec.guia ? `<p class="gpi-guia"><a href="/guias/${esc(sec.guia.slug)}/">${esc(sec.guia.rotulo || "Leia o guia completo")}: ${esc(sec.guia.titulo)}</a></p>` : "");
  const secoes = (guia.secoes || [])
    .map((sec) => `<section><h2>${esc(sec.titulo)}</h2>${blocoProduto(sec)}${(sec.paragrafos || []).map((t) => `<p>${esc(t)}</p>`).join("")}${
      sec.lista?.length ? `<ul class="pontos">${sec.lista.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}${linkGuia(sec)}</section>`)
    .join("\n");
  const tabela = guia.tabela?.colunas?.length
    ? `<section><h2>${esc(guia.tabela.titulo || "Lado a lado")}</h2><div class="tabela-rolagem" tabindex="0" role="region" aria-label="Tabela (role para os lados se necessário)"><table class="tabela-compara"><thead><tr>${guia.tabela.colunas
        .map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${guia.tabela.linhas
        .map((l) => `<tr>${l.map((c, i) => (i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join("")}</tr>`).join("")}</tbody></table></div></section>`
    : "";
  const url = `${config.siteUrl}/guias/${guia.slug}/`;
  // Atalho de compra logo após a introdução: o leitor que chega pela busca vê a oferta sem rolar a página.
  // Usa as mesmas URLs de afiliado das ofertas ativas (nada é reescrito) e traz o aviso de afiliado junto.
  const ordem = Array.isArray(guia.atalho) ? [...guia.atalho.map((id) => itens.find((i) => i.p.id === id)).filter(Boolean), ...itens] : itens;
  const comOferta = [...new Set(ordem)].filter(({ p, ativas }) => ativas.length && temFoto(p)).slice(0, 3);
  const blocoAtalho = (classeExtra, rotulo) =>
    comOferta.length
      ? `<aside class="guia-atalho${classeExtra}" aria-label="${esc(rotulo)}">
      <p class="guia-atalho-tit">Onde comprar os produtos deste guia</p>
      <ul>${comOferta.map(({ p, ativas }) => `<li><a class="guia-atalho-nome" href="/produto/${esc(p.id)}/">${esc(p.nomeCurto || p.nome)}</a>${ativas
        .map((o) => botaoOferta(o, p.id, { classe: `btn-${o.loja} btn-loja`, dados: " data-atalho" }))
        .join("")}</li>`).join("")}</ul>
      <p class="aviso-botoes">${esc(AVISO_CURTO)}${comOferta.some(({ ativas }) => ativas.some((o) => o.loja === "amazon")) ? ` ${esc(declaracaoAmazon(config))}` : ""}</p>
    </aside>`
      : "";
  const atalho = blocoAtalho("", "Onde comprar");
  const atalhoFim = blocoAtalho(" guia-atalho-fim", "Onde comprar, no final do guia");
  return {
    titulo: guia.tituloSeo || `${guia.titulo} | ${config.nomeSite}`,
    descricao: guia.resumo,
    ogType: "article",
    conteudo: `
<div class="container">
  <nav class="trilha" aria-label="Trilha"><a href="/">Início</a> › <a href="/guias/">Guias</a><span class="trilha-atual"> › ${esc(guia.titulo)}</span></nav>
  <article class="guia">
    <header class="guia-cab">
      <p class="sobretitulo">Guia de compra</p>
      <h1>${esc(guia.titulo)}</h1>
    </header>
    <p class="guia-intro">${esc(guia.introducao)}</p>
    <p class="guia-meta">Atualizado em ${esc(String(guia.atualizadoEm).slice(0, 10).split("-").reverse().join("/"))} · ${esc(guia.fonteFatos || "Informações conferidas nos anúncios oficiais")}</p>
    ${atalho}
    <div class="texto guia-texto">
      ${secoes}
      ${tabela}
      ${guia.perguntas?.length ? `<section aria-labelledby="t-guia-faq"><h2 id="t-guia-faq">Perguntas frequentes</h2><div class="faq">${guia.perguntas.map((q) => `<details><summary>${esc(q.pergunta)}</summary><p>${esc(q.resposta)}</p></details>`).join("")}</div></section>` : ""}
      ${guia.fontes?.length ? `<section aria-labelledby="t-guia-fontes"><h2 id="t-guia-fontes">Fontes consultadas</h2><ul class="fontes">${guia.fontes.map((f) => (f.url ? `<li><a href="${esc(f.url)}" rel="nofollow noopener" target="_blank">${esc(f.titulo)}</a></li>` : `<li>${esc(f.titulo)}</li>`)).join("")}</ul></section>` : ""}
    </div>
    ${atalhoFim}
    ${itens.every(({ p }) => (guia.secoes || []).some((sec) => sec.produto === p.id)) ? "" : `<section class="secao" aria-labelledby="t-guia-prod"><div class="secao-cab"><h2 id="t-guia-prod">Produtos citados neste guia</h2></div>
      <div class="grade-prod">${itens.map(({ p, ativas }) => cardProduto(p, ativas)).join("")}</div>
    </section>`}
    ${outrosGuias.length ? `<section class="secao" aria-labelledby="t-outros-guias"><div class="secao-cab"><h2 id="t-outros-guias">Outros guias</h2></div><div class="grade-guias">${outrosGuias.map(cardGuia).join("")}</div></section>` : ""}
    <p class="fonte">${esc(guia.nota || "Este guia resume o que os fabricantes e as lojas informam nos anúncios. Confirme detalhes, preço e disponibilidade na página da loja antes de comprar.")}</p>
  </article>
</div>`,
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: guia.titulo,
        description: guia.resumo,
        datePublished: guia.publicadoEm || guia.atualizadoEm,
        dateModified: guia.atualizadoEm,
        inLanguage: "pt-BR",
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: config.nomeSite, url: `${config.siteUrl}/` },
        publisher: { "@type": "Organization", name: config.nomeSite, logo: { "@type": "ImageObject", url: `${config.siteUrl}/assets/icon-512.png` } },
        image: `${config.siteUrl}/assets/og-image.png`,
      },
      ...(guia.perguntas?.length
        ? [{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: guia.perguntas.map((q) => ({ "@type": "Question", name: q.pergunta, acceptedAnswer: { "@type": "Answer", text: q.resposta } })),
          }]
        : []),
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${config.siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Guias", item: `${config.siteUrl}/guias/` },
          { "@type": "ListItem", position: 3, name: guia.titulo, item: url },
        ],
      },
    ],
  };
};

export const paginaBusca = ({ config, lojas = ["amazon", "mercadolivre", "shopee"], categorias = [] }) => ({
  titulo: `Buscar produtos | ${config.nomeSite}`,
  descricao: `Busque produtos com links conferidos. ${lojas.length > 1 ? "Lojas" : "Loja"}: ${listaLojas(lojas)}.`,
  jsonld: [jsonLdTrilha(config, "Buscar produtos", "/busca/")],
  conteudo: `${cabPagina({ titulo: "Buscar produtos", sub: "Procure por nome, marca ou categoria entre os produtos com link conferido.", icn: "busca", tom: ["#e8edff", "#2546b8"] })}
${trilhaInterna("Buscar produtos")}
<div class="container" style="padding-top:24px">
  <form class="busca-pagina" action="/busca/" method="get" role="search" data-busca>
    <label class="sr" for="q2">Buscar</label>
    <input id="q2" name="q" type="search" placeholder="Ex.: creatina, mouse sem fio, hidratante" autocomplete="off">
    <button class="btn btn-prim" type="submit">${icone("busca", { tamanho: 18 })} Buscar</button>
  </form>
  <form class="barra-filtros" data-filtros-busca hidden>
    ${categorias.length > 1 ? `<label class="filtro-cat">Categoria <select name="categoria"><option value="">Todas</option>${categorias.map((c) => `<option value="${esc(c.slug)}">${esc(c.nome)}</option>`).join("")}</select></label>` : ""}
    ${lojas.length > 1 ? `<fieldset class="filtro-lojas"><legend class="sr">Lojas</legend>${lojas.map((l) => `<label class="chip-filtro"><input type="checkbox" name="loja" value="${l}" checked> ${esc(LOJAS[l].nome)}</label>`).join("")}</fieldset>` : ""}
    <label>Ordenar <select name="ordem"><option value="padrao">Com foto primeiro</option><option value="nome">Nome (A-Z)</option></select></label>
  </form>
  <div data-resultados aria-live="polite"><noscript><p class="vazio">A busca precisa de JavaScript. Você também pode navegar pelas categorias na página inicial.</p></noscript></div>
  <p class="aviso-botoes">${esc(AVISO_CURTO)} ${lojas.includes("amazon") ? esc(declaracaoAmazon(config)) : ""}</p>
</div>`,
});

export const paginaComoFunciona = ({ config }) => ({
  titulo: `Como funciona | ${config.nomeSite}`,
  descricao: `Como a ${config.nomeSite} seleciona produtos, confere links e compara lojas, e como o site se mantém.`,
  jsonld: [jsonLdTrilha(config, "Como funciona", "/como-funciona/")],
  conteudo: `${cabPagina({ titulo: "Como funciona", sub: "Do achado à loja em três passos, com transparência sobre como o site se mantém.", icn: "lupaCheck" })}
${trilhaInterna("Como funciona")}
<div class="container secao" style="padding-top:32px">
  ${blocoComoFunciona()}
  <div class="texto">
    <h2>Nossos critérios</h2>
    <ul>${COMPROMISSOS.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
    <h2>Quem vende o produto?</h2>
    <p>${esc(NAO_SOMOS_LOJA)}</p>
    <h2>Como o site se mantém</h2>
    <p>${esc(fraseProgramas(config))} ${esc(AVISO_CURTO)} Veja o <a href="/aviso-de-afiliados/">aviso de afiliados</a>.</p>
  </div>
</div>`,
});

export const paginaSobre = ({ config }) => ({
  titulo: tituloUnico("Sobre e metodologia", "Vitrine Achados"),
  descricao: descricaoUnica(`Como a ${config.nomeSite} escolhe os achados, confere links e fotos, e por que não publica nota de cliente nem preço travado.`),
  jsonld: [jsonLdTrilha(config, "Sobre e metodologia", "/sobre/")],
  conteudo: `${cabPagina({ titulo: "Sobre e metodologia", sub: "Portal editorial de reviews e achados: indicamos, você compra na loja.", icn: "etiqueta" })}
${trilhaInterna("Sobre e metodologia")}
<div class="container secao texto" style="padding-top:24px">
  <p>A ${esc(config.nomeSite)} reúne análises, comparativos e guias de produtos com link conferido, para ajudar quem pesquisa no Brasil a decidir com a ficha na mão.</p>
  <h2>Como escolhemos os achados</h2>
  <ul>
    <li>Só publicamos produto com foto verificada e link de afiliado conferido.</li>
    <li>O texto organiza o que o anúncio informa. Não inventamos teste pessoal nem nota de cliente.</li>
    <li>Preço, quando aparece, é referência de consulta e pode variar no Mercado Livre.</li>
    <li>Produto sem foto aprovada fica fora da vitrine, da busca e das listas.</li>
  </ul>
  <h2>O que fazemos</h2>
  <ul>
    <li>Selecionamos produtos procurados e conferimos cada link antes de publicar.</li>
    <li>Escrevemos análises, comparativos e guias com os fatos da ficha.</li>
    <li>Mostramos a loja de destino com o nome escrito no botão.</li>
  </ul>
  <h2>O que não fazemos</h2>
  <p>${esc(NAO_SOMOS_LOJA)} Também não publicamos avaliações, notas ou números de vendas, e não temos parceria oficial com as lojas${programasConfirmados(config).length ? " além dos programas de afiliados" : ""}.</p>
  <h2>Nossos critérios</h2>
  <ul>${COMPROMISSOS.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
  <h2>Como o site se mantém</h2>
  <p>Quando você compra por um link do site, a loja pode nos pagar uma comissão, sem custo extra para você. Detalhes no <a href="/aviso-de-afiliados/">aviso de afiliados</a>.</p>
  <h2>Fale com a gente</h2>
  <p>Encontrou um link quebrado ou uma informação desatualizada? Veja a página de <a href="/contato/">contato</a>.</p>
</div>`,
});

export const paginaAvisoAfiliados = ({ config }) => ({
  titulo: `Aviso de afiliados | ${config.nomeSite}`,
  descricao: `Como a ${config.nomeSite} trabalha com links de afiliado e como isso afeta você.`,
  jsonld: [jsonLdTrilha(config, "Aviso de afiliados", "/aviso-de-afiliados/")],
  conteudo: `${cabPagina({ titulo: "Aviso de afiliados", sub: "Transparência sobre como ganhamos dinheiro.", icn: "escudo", tom: ["#e3f6ec", "#0f7a4a"] })}
${trilhaInterna("Aviso de afiliados")}
<div class="container secao texto" style="padding-top:24px">
  <div class="caixa">
    <p style="margin-top:0">${esc(AVISO_CURTO)}</p>
    ${declaracaoAmazon(config) ? `<p><strong>${esc(declaracaoAmazon(config))}</strong></p>` : ""}
    <p style="margin-bottom:0">${esc(fraseProgramas(config))}</p>
  </div>
  <h2>O que isso significa para você</h2>
  <ul>
    <li>O preço que você paga é o mesmo da loja: a comissão sai da margem da loja, não do seu bolso.</li>
    <li>Os botões de compra levam direto à página do produto na loja. A compra, o pagamento, a entrega e as trocas são feitos com a loja.</li>
    <li>A comissão não muda o que publicamos: só entram produtos com link conferido, e não exibimos avaliações, notas ou números de vendas.</li>
    <li>Preços, frete e disponibilidade são definidos pelas lojas e podem mudar a qualquer momento. Sempre confira na loja antes de finalizar.</li>
  </ul>
  <p>Os links de afiliado ficam marcados no código da página como patrocinados (<code>rel="sponsored"</code>).</p>
</div>`,
});

export const paginaContato = ({ config }) => {
  const c = config.contato || {};
  const cartoes = [
    c.email ? `<div class="cartao-contato"><span class="bolha">${icone("mensagem", { tamanho: 22 })}</span><div><strong>E-mail</strong><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></div></div>` : "",
    c.url ? `<div class="cartao-contato"><span class="bolha">${icone("mensagem", { tamanho: 22 })}</span><div><strong>Mensagem pública</strong><a href="${esc(c.url)}" rel="noopener">${esc(c.url.replace(/^https?:\/\//, ""))}</a></div></div>` : "",
  ].join("");
  return {
    titulo: `Contato | ${config.nomeSite}`,
    descricao: `Como falar com a ${config.nomeSite}.`,
    jsonld: [jsonLdTrilha(config, "Contato", "/contato/")],
    conteudo: `${cabPagina({ titulo: "Contato", sub: "Avise sobre links quebrados, informações desatualizadas ou fale sobre parcerias.", icn: "mensagem", tom: ["#e8edff", "#2546b8"] })}
${trilhaInterna("Contato")}
<div class="container secao texto" style="padding-top:24px">
  <div class="cartoes-contato">${cartoes}</div>
  <h2>Sobre pedidos e entregas</h2>
  <p>${esc(NAO_SOMOS_LOJA)} Para pedidos, pagamentos, entregas e trocas, fale com a loja onde a compra foi feita.</p>
</div>`,
  };
};

export const paginaPrivacidade = ({ config }) => ({
  titulo: `Privacidade | ${config.nomeSite}`,
  descricao: `Política de privacidade da ${config.nomeSite}.`,
  jsonld: [jsonLdTrilha(config, "Privacidade", "/privacidade/")],
  conteudo: `${cabPagina({ titulo: "Privacidade", sub: "O que coletamos (quase nada) e como tratamos.", icn: "cadeado", tom: ["#eef1f5", "#3b4a63"] })}
${trilhaInterna("Privacidade")}
<div class="container secao texto" style="padding-top:24px">
  <h2>Resumo</h2>
  <ul>
    <li>Não usamos cookies de rastreamento nem exibimos anúncios.</li>
    <li>Não pedimos cadastro nem dados pessoais.</li>
    <li>A busca do site roda no seu navegador; o termo buscado não é enviado para nós.</li>
  </ul>
  <h2>Medição de audiência</h2>
  ${config.metricas?.cloudflareToken
    ? `<p>Usamos o Cloudflare Web Analytics para contar visitas e páginas vistas de forma agregada. Ele não usa cookies, não cria identificador do visitante e não segue você em outros sites. Usamos esses números só para saber quais produtos e páginas interessam mais.</p>`
    : `<p>No momento, o site não mede a audiência.</p>`}
  <h2>Cliques nos botões de loja</h2>
  ${config.endpointCliques
    ? `<p>Quando você clica em um botão de loja, registramos de forma anônima qual produto e qual loja foram clicados, a página de origem e a data. Não guardamos seu IP nem identificadores pessoais. Usamos esses números apenas para saber quais produtos interessam mais.</p>`
    : `<p>O site não registra os cliques dos visitantes. As lojas (Amazon e Mercado Livre) contam os cliques nos links de afiliado nos próprios painéis, sem nos repassar dados pessoais.</p>`}
  <h2>Hospedagem e lojas</h2>
  <p>A hospedagem pode manter registros técnicos de acesso, como em qualquer site. Ao seguir para a Amazon, o Mercado Livre ou a Shopee, valem as políticas de privacidade de cada loja.</p>
</div>`,
});

export const pagina404 = ({ config }) => ({
  titulo: `Página não encontrada | ${config.nomeSite}`,
  descricao: "Página não encontrada.",
  conteudo: `${cabPagina({ titulo: "Página não encontrada", sub: "O endereço pode ter mudado. Que tal começar pela página inicial ou pela busca?", icn: "busca" })}
<div class="container secao"><a class="btn btn-prim" href="/">Ir para o início</a> <a class="btn btn-sec" href="/busca/">Buscar produtos</a></div>`,
});

export const paginaHub = ({ config, hub, itens, guias = [], outros = [] }) => {
  const perguntas = [
    { pergunta: `O que entra no hub ${hub.nome}?`, resposta: `Só produtos com foto verificada e link conferido que combinam com ${hub.nome.toLowerCase()}.` },
    { pergunta: "O preço do hub é o valor final?", resposta: "Não. Quando aparece, é referência de consulta e pode variar no Mercado Livre." },
  ];
  return {
    titulo: tituloUnico(`${hub.nome}: guia e análises`, "2026"),
    descricao: descricaoUnica(`${hub.resumo} Produtos com foto conferida, análises e links verificados. O preço pode variar no Mercado Livre.`),
    conteudo: `${cabPagina({ titulo: esc(hub.nome), sub: esc(hub.resumo), icn: "etiqueta" })}
<div class="container">
  <nav class="trilha" aria-label="Trilha"><a href="/">Início</a> › <a href="/mapa/">Mapa</a> › <span>${esc(hub.nome)}</span></nav>
  <div class="texto"><p>${esc(hub.resumo)} Esta página pilar reúne as análises da vitrine para quem pesquisa ${esc(hub.nome.toLowerCase())} no Brasil. Cada card leva à análise e ao anúncio conferido.</p></div>
  ${barraFiltros(itens, { categorias: true })}
  ${vitrineMista(itens)}
  <p class="aviso-botoes">${esc(AVISO_CURTO)}</p>
  ${guias.length ? `<section class="secao"><div class="secao-cab"><h2>Guias deste tema</h2></div><div class="grade-guias">${guias.map(cardGuia).join("")}</div></section>` : ""}
  ${outros.length ? `<section class="secao"><div class="secao-cab"><h2>Outros hubs</h2></div><ul class="lista-mapa">${outros.map((h) => `<li><a href="/hubs/${esc(h.slug)}/">${esc(h.nome)}</a></li>`).join("")}</ul></section>` : ""}
  <section class="secao"><h2>Perguntas frequentes</h2><div class="faq">${perguntas.map((q) => `<details><summary>${esc(q.pergunta)}</summary><p>${esc(q.resposta)}</p></details>`).join("")}</div></section>
</div>`,
    jsonld: [
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: `${config.siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Mapa editorial", item: `${config.siteUrl}/mapa/` },
        { "@type": "ListItem", position: 3, name: hub.nome, item: `${config.siteUrl}/hubs/${hub.slug}/` },
      ] },
      { "@context": "https://schema.org", "@type": "ItemList", name: hub.nome, itemListElement: itens.map(({ p }, i) => ({ "@type": "ListItem", position: i + 1, name: p.nome, url: `${config.siteUrl}/produto/${p.id}/` })) },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: perguntas.map((q) => ({ "@type": "Question", name: q.pergunta, acceptedAnswer: { "@type": "Answer", text: q.resposta } })) },
    ],
  };
};

export const paginaComparativo = ({ config, comp, a, b }) => {
  const perguntas = [
    { pergunta: `${comp.titulo}: qual escolher?`, resposta: `Depende do uso. Este comparativo organiza ${comp.foco}. Leia as duas análises e confira o anúncio de cada um.` },
    { pergunta: "Os dois links são conferidos?", resposta: "Sim. Cada botão abre o anúncio meli.la já verificado no catálogo." },
  ];
  const linha = (x) => `<div class="comp-lado">${cardProduto(x.p, x.ativas)}<p><a href="/produto/${esc(x.p.id)}/">Ler a análise de ${esc(nomeCurto(x.p))}</a></p></div>`;
  return {
    titulo: tituloUnico(comp.titulo, "comparativo"),
    descricao: descricaoUnica(`${comp.titulo}: ${comp.foco}. Comparativo factual com fotos conferidas e links do Mercado Livre. O preço pode variar.`),
    ogType: "article",
    conteudo: `<div class="container">
  <nav class="trilha" aria-label="Trilha"><a href="/">Início</a> › <a href="/mapa/">Mapa</a> › <span>${esc(comp.titulo)}</span></nav>
  <article class="guia">
    <header class="guia-cab"><p class="sobretitulo">Comparativo</p><h1>${esc(comp.titulo)}</h1></header>
    <p class="guia-intro">Este comparativo coloca lado a lado dois anúncios já conferidos. O foco é ${esc(comp.foco)}. Não há nota de cliente nem vencedor inventado. A escolha depende do uso e do que cada ficha informa.</p>
    <p class="guia-meta">Atualizado em ${ATUALIZADO_EM.split("-").reverse().join("/")}</p>
    <div class="comp-grade">${linha(a)}${linha(b)}</div>
    <div class="texto">
      <h2>Lado a lado</h2>
      <div class="tabela-rolagem" tabindex="0" role="region" aria-label="Comparativo"><table class="tabela-compara"><thead><tr><th>Ponto</th><th>${esc(nomeCurto(a.p))}</th><th>${esc(nomeCurto(b.p))}</th></tr></thead><tbody>
        <tr><th scope="row">Marca</th><td>${esc(a.p.marca || "—")}</td><td>${esc(b.p.marca || "—")}</td></tr>
        <tr><th scope="row">Tipo</th><td>${esc(a.p.tipo || a.p.categoria)}</td><td>${esc(b.p.tipo || b.p.categoria)}</td></tr>
        <tr><th scope="row">Destaque da ficha</th><td>${esc((a.p.pontosChave || [])[0] || "Ver análise")}</td><td>${esc((b.p.pontosChave || [])[0] || "Ver análise")}</td></tr>
        <tr><th scope="row">Segundo ponto</th><td>${esc((a.p.pontosChave || [])[1] || "Ver análise")}</td><td>${esc((b.p.pontosChave || [])[1] || "Ver análise")}</td></tr>
      </tbody></table></div>
      <h2>Como decidir</h2>
      <p>Leia a análise de ${esc(nomeCurto(a.p))} e a de ${esc(nomeCurto(b.p))}. Confira modelo, cor, volume ou código no anúncio. O preço do dia fica no Mercado Livre e pode variar.</p>
      <h2>Perguntas frequentes</h2>
      <div class="faq">${perguntas.map((q) => `<details><summary>${esc(q.pergunta)}</summary><p>${esc(q.resposta)}</p></details>`).join("")}</div>
    </div>
  </article>
</div>
<div class="barra-compra" aria-label="Comprar">
  <span class="barra-compra-txt">Comparativo com links conferidos</span>
  <a class="btn btn-prim" href="/produto/${esc(a.p.id)}/">Ver análises</a>
</div>`,
    jsonld: [
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: `${config.siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Mapa editorial", item: `${config.siteUrl}/mapa/` },
        { "@type": "ListItem", position: 3, name: comp.titulo, item: `${config.siteUrl}/comparar/${comp.slug}/` },
      ] },
      { "@context": "https://schema.org", "@type": "ItemList", name: comp.titulo, itemListElement: [a, b].map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.p.nome, url: `${config.siteUrl}/produto/${x.p.id}/` })) },
      { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: perguntas.map((q) => ({ "@type": "Question", name: q.pergunta, acceptedAnswer: { "@type": "Answer", text: q.resposta } })) },
    ],
  };
};

export const paginaMapa = ({ config, hubs, comparativos, guias, produtos }) => ({
  titulo: tituloUnico("Mapa editorial: guias e análises", "2026"),
  descricao: descricaoUnica("Índice da Vitrine Achados com hubs, comparativos, guias de compra e análises de produto para navegar e rastrear o portal."),
  conteudo: `${cabPagina({ titulo: "Mapa editorial", sub: "Categorias, guias, comparativos e análises em um só índice.", icn: "lupaCheck" })}
<div class="container secao">
  <nav class="trilha" aria-label="Trilha"><a href="/">Início</a> › <span>Mapa editorial</span></nav>
  <section><h2>Hubs de categoria</h2><ul class="lista-mapa">${hubs.map((h) => `<li><a href="/hubs/${esc(h.slug)}/">${esc(h.nome)}</a></li>`).join("")}</ul></section>
  <section><h2>Comparativos</h2><ul class="lista-mapa">${comparativos.map((c) => `<li><a href="/comparar/${esc(c.slug)}/">${esc(c.titulo)}</a></li>`).join("")}</ul></section>
  <section><h2>Guias de compra</h2><ul class="lista-mapa">${guias.map((g) => `<li><a href="/guias/${esc(g.slug)}/">${esc(g.titulo)}</a></li>`).join("")}</ul></section>
  <section><h2>Análises de produto</h2><ul class="lista-mapa">${produtos.map(({ p }) => `<li><a href="/produto/${esc(p.id)}/">${esc(nomeCurto(p))}</a></li>`).join("")}</ul></section>
</div>`,
  jsonld: [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${config.siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Mapa editorial", item: `${config.siteUrl}/mapa/` },
    ] },
  ],
});
