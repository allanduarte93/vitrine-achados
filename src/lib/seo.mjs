/**
 * SEO editorial: títulos, descrições, nomes curtos, perfis de uso e texto de análise.
 * Só usa fatos já presentes no catálogo. Não inventa nota, preço garantido nem teste pessoal.
 */
import { slugify } from "./catalogo.mjs";

export const ATUALIZADO_EM = "2026-12-20";

const CORTES = [
  [/la roche-posay cicaplast baume b5.*/i, "Cicaplast Baume B5+"],
  [/loção hidratante corporal.*cerave.*/i, "CeraVe Loção 473 ml"],
  [/creatina growth supplements.*250g/i, "Creatina Growth 250 g"],
  [/proteina max titanium whey.*/i, "Whey Max Titanium 1 kg"],
  [/kit 10 potes.*640ml.*/i, "Kit 10 potes de vidro 640 ml"],
  [/ventilador de mesa 30cm.*mondial.*/i, "Ventilador Mondial 30 cm"],
  [/celular samsung galaxy a17.*/i, "Samsung Galaxy A17"],
  [/fone de ouvido headphone dapon.*/i, "Headphone Dapon H02D"],
  [/patinete infantil 3 rodas.*/i, "Patinete infantil 3 rodas"],
  [/bravecto cães 20-40kg.*/i, "Bravecto cães 20-40 kg"],
  [/elseve óleo extraordinário.*/i, "Elseve Óleo Extraordinário"],
  [/escova secadora britania soft.*/i, "Escova secadora Britânia Soft"],
  [/colônia cebolinha.*25 ml$/i, "Colônia Cebolinha 25 ml"],
  [/whey black skull 100 hd baunilha.*/i, "Whey Black Skull baunilha"],
  [/whey black skull 100 hd chocolate.*/i, "Whey Black Skull chocolate"],
  [/secador de cabelo mondial scn-01.*/i, "Secador Mondial SCN-01"],
  [/secador taiff black íon.*/i, "Secador Taiff Black Íon"],
  [/escova rotativa mondial erb-01.*/i, "Escova rotativa Mondial"],
  [/escova secadora britania bec02pr.*/i, "Escova secadora Britânia 4 em 1"],
  [/philips oneblade qp1425.*/i, "Philips OneBlade QP1425"],
  [/cortador mondial super groom 6.*/i, "Cortador Mondial Super Groom 6"],
  [/aparador mondial super groom 10.*/i, "Aparador Mondial Super Groom 10"],
  [/kit 3 colônias cebolinha.*/i, "Kit 3 colônias Cebolinha"],
  [/ilia secreto deo parfum.*/i, "Ilía Secreto Natura"],
  [/secador philco psc3500.*/i, "Secador Philco 4 em 1"],
  [/caixa térmica termolar suv 20.*/i, "Caixa térmica Termolar 20 L"],
  [/creatina monohidratada dark lab 1 kg.*/i, "Creatina Dark Lab 1 kg"],
  [/parafusadeira de impacto the black tools tb-21px.*/i, "Parafusadeira 21 V Black Tools"],
  [/parafusadeira e furadeira the black tools tb12a.*/i, "Parafusadeira 12 V Black Tools"],
  [/xiaomi smart band 9 active.*/i, "Xiaomi Smart Band 9 Active"],
  [/perfume rabanne 1 million.*/i, "Rabanne 1 Million 100 ml"],
  [/organizador de maquiagem giratório.*/i, "Organizador de maquiagem 360"],
  [/tênis olympikus delta.*/i, "Olympikus Delta preto"],
  [/nivea demaquilante bifásico.*/i, "Nivea demaquilante 125 ml"],
  [/água micelar bifásica l.oreal.*/i, "Água micelar L'Oréal 200 ml"],
  [/basic whey growth supplements.*/i, "Basic Whey Growth 1 kg"],
  [/kit 7 organizadores de mala.*/i, "Kit 7 organizadores de mala"],
  [/necessaire organizadora de maquiagem.*/i, "Necessaire de maquiagem"],
  [/bolsa de bordo feminina.*/i, "Bolsa de bordo rosa"],
  [/kit 10 potes herméticos de vidro starhouse.*/i, "Potes Starhouse 370 ml"],
  [/panela de pressão tramontina vancouver.*/i, "Panela Tramontina 4,5 L"],
  [/parafusadeira e furadeira de impacto wap.*/i, "Parafusadeira WAP 21 V"],
  [/jogo de soquetes stels 57.*/i, "Soquetes Stels 57 peças"],
  [/balança corporal bluetooth epsilon.*/i, "Balança Epsilon Bluetooth"],
  [/mochila térmica para notebook.*/i, "Mochila térmica Matein"],
  [/kit wella invigo nutri-enrich.*/i, "Kit Wella Invigo Nutri-Enrich"],
  [/kit truss uso obrigatório.*/i, "Kit Truss Uso Obrigatório"],
  [/umidificador ultrassônico dellamed.*/i, "Umidificador Dellamed 2,3 L"],
  [/espelho vildrex roma.*/i, "Espelho Vildrex 70 x 50 cm"],
  [/jogo de chaves de fenda e philips.*/i, "Jogo de chaves Lotus 12 peças"],
  [/kit lavagem automotiva vonixx.*/i, "Kit Vonixx shampoo e cera"],
  [/balança digital de cozinha bahrein.*/i, "Balança de cozinha Bahrein"],
  [/kit presente nativa spa ameixa.*/i, "Kit Nativa SPA Ameixa"],
  [/óculos de sol ray-ban justin.*/i, "Ray-Ban Justin Classic"],
  [/jogo de panelas tramontina solar.*/i, "Panelas Tramontina Solar"],
  [/kit 4 cestos organizadores.*/i, "Cestos organizadores cinza"],
  [/jogo stop de palavras.*/i, "Jogo Stop de palavras"],
  [/jogo de toalhas buddemeyer.*/i, "Toalhas Buddemeyer 4 peças"],
  [/umidificador ultrassônico g-tech.*/i, "Umidificador G-Tech 3 L"],
  [/console playstation 5 slim digital.*/i, "PS5 Slim Digital"],
  [/kindle 16 gb \(modelo 2024\).*matcha.*/i, "Kindle 2024 verde"],
  [/kindle paperwhite 16 gb.*/i, "Kindle Paperwhite 2024"],
  [/o boticário egeo bomb black/i, "Egeo Bomb Black"],
  [/lattafa yara tous.*/i, "Lattafa Yara Tous 100 ml"],
  [/stanley quick flip 710 ml, preto/i, "Stanley Quick Flip preto"],
  [/stanley quick flip 710 ml, branco polar/i, "Stanley Quick Flip branco"],
  [/controle dualsense branco.*/i, "DualSense branco PS5"],
  [/lego classic maleta criativa.*/i, "LEGO Classic 10713"],
  [/lego creator 3 em 1 ônibus espacial.*/i, "LEGO Creator 31134"],
  [/havaianas top liso/i, "Havaianas Top liso"],
  [/tênis olympikus corre 4/i, "Olympikus Corre 4"],
];

export const nomeCurto = (p) => {
  if (p?.nomeCurto) return p.nomeCurto;
  const nome = String(p?.nome || "");
  for (const [re, curto] of CORTES) if (re.test(nome)) return curto;
  return nome.length > 42 ? `${nome.slice(0, 40).trim()}…` : nome;
};

const PERFIS_POR_ID = {
  "tenis-olympikus-corre-4": ["corrida", "presente", "verao"],
  "tenis-olympikus-delta-masculino-preto-olympikus": ["corrida", "presente"],
  "havaianas-top-liso": ["verao", "presente", "amigo-secreto"],
  "amazon-b0cp31qs6r": ["leitura", "presente"],
  "amazon-b0cfpl6cfy": ["leitura", "presente"],
  "controle-dualsense-branco-ps5": ["games", "presente"],
  "console-playstation-5-slim-digital-com-astro-bot-e-gran-turismo-7-sony": ["games", "presente"],
  "o-boticario-egeo-bomb-black": ["perfume", "presente", "amigo-secreto"],
  "lattafa-yara-tous-edp-100ml": ["perfume", "presente"],
  "perfume-rabanne-1-million-masculino-edt-100-ml-rabanne": ["perfume", "presente"],
  "ilia-secreto-deo-parfum-feminino-natura-50-ml-natura": ["perfume", "presente"],
  "stanley-quick-flip-710ml-preto": ["casa", "academia", "presente"],
  "stanley-quick-flip-710ml-branco-polar": ["casa", "academia", "presente"],
  "lego-classic-maleta-criativa-10713": ["infantil", "presente"],
  "lego-creator-31134-onibus-espacial": ["infantil", "presente", "amigo-secreto"],
  "patinete-infantil-3-rodas-com-led-dobravel-menino-menina": ["infantil", "presente"],
  "locao-hidratante-corporal-sem-perfume-com-ceramidas-essenciais-e-acido-hialuroni": ["beleza", "presente"],
  "la-roche-posay-cicaplast-baume-b5-tempo-de-aplicacao-dia-noite-tipo-de-pele-todo": ["beleza"],
  "amazon-b07h113tpq": ["beleza", "amigo-secreto"],
  "celular-samsung-galaxy-a17-com-ia-256gb-8gb-ram-cam-de-50mp-tela-de-6-7-nfc-ip54": ["tecnologia", "presente"],
  "xiaomi-smart-band-9-active-preta-xiaomi": ["tecnologia", "corrida", "presente"],
  "kit-presente-nativa-spa-ameixa-o-boticario-o-boticario": ["beleza", "presente"],
};

const PERFIS_POR_CATEGORIA = {
  "Beleza e Cuidados": ["beleza"],
  "Saúde e Bem-estar": ["saude"],
  "Casa e Cozinha": ["casa"],
  Eletrônicos: ["tecnologia"],
  Games: ["games"],
  "Esporte e Lazer": ["corrida"],
  "Bebês e Infantil": ["infantil"],
  "Moda e Acessórios": ["moda"],
  Ferramentas: ["casa"],
  Pets: ["casa"],
};

export const perfisDoProduto = (p) => {
  const base = new Set([...(PERFIS_POR_ID[p.id] || []), ...(PERFIS_POR_CATEGORIA[p.categoria] || [])]);
  const tipo = `${p.tipo || ""} ${p.nome || ""}`.toLowerCase();
  if (/perfume|colônia|deo parfum|eau de/.test(tipo)) base.add("perfume");
  if (/kindle|leitor/.test(tipo)) base.add("leitura");
  if (/garrafa|stanley/.test(tipo)) base.add("academia");
  if (/lego|brinquedo|patinete/.test(tipo)) base.add("infantil");
  if (/tênis|corrida/.test(tipo)) base.add("corrida");
  return [...base];
};

export const faixaPreco = (preco) => {
  if (typeof preco !== "number" || preco <= 0) return "consultar";
  if (preco <= 50) return "ate-50";
  if (preco <= 100) return "ate-100";
  if (preco <= 150) return "ate-150";
  if (preco <= 200) return "ate-200";
  if (preco <= 500) return "ate-500";
  return "acima-500";
};

const encaixar = (texto, min, max) => {
  let t = String(texto || "").replace(/\s+/g, " ").trim();
  if (t.length > max) {
    t = t.slice(0, max);
    const corte = Math.max(t.lastIndexOf(" "), t.lastIndexOf(","), t.lastIndexOf("."));
    if (corte >= min) t = t.slice(0, corte);
    t = t.replace(/[.,;:]+$/, "");
  }
  return t;
};

export const tituloUnico = (principal, complemento = "") => {
  const base = String(principal || "").trim();
  const extra = String(complemento || "").trim();
  let t = extra ? `${base} ${extra}` : base;
  if (t.length < 50 && extra) t = `${base}: ${extra}`;
  if (t.length < 50) t = `${t} | Vitrine Achados`;
  if (t.length < 50) t = `${t} no Brasil`;
  if (t.length < 50) t = `${t} · guias e análises`;
  if (t.length > 60) t = encaixar(t, 50, 60);
  if (t.length < 50) t = `${t} 2026`.slice(0, 60);
  return t;
};

export const descricaoUnica = (texto) => {
  let t = String(texto || "").replace(/\s+/g, " ").trim();
  const reforco = " Confira o preço atualizado no Mercado Livre; o valor pode variar conforme o anúncio e o frete.";
  while (t.length < 140) t = `${t}${reforco}`.trim();
  return encaixar(t, 140, 160);
};

export const tituloProduto = (p) => tituloUnico(`${nomeCurto(p)} vale a pena?`, "análise");
export const descricaoProduto = (p) =>
  descricaoUnica(
    `${nomeCurto(p)} vale a pena? Análise factual com o que o anúncio informa, para quem faz sentido e onde comprar com link conferido.`
  );

const lista = (arr) => (arr || []).filter(Boolean);

export const montarRevisao = (p) => {
  const curto = nomeCurto(p);
  const pontos = lista(p.pontosChave);
  const tipo = p.tipo || p.categoria || "produto";
  const marca = p.marca ? ` da marca ${p.marca}` : "";
  const desc = (p.descricao || "").trim();
  const paraQuem = [];
  const naoIndicado = [];
  const cat = p.categoria || "";
  if (/perfume|colônia|deo parfum/i.test(`${tipo} ${p.nome}`)) {
    paraQuem.push("Quem procura um frasco para uso próprio ou para presente e aceita conferir volume e vendedor no anúncio.");
    naoIndicado.push("Quem precisa sentir a fragrância antes: o site não descreve notas olfativas além do que o anúncio informa.");
  } else if (/kindle|leitor/i.test(`${tipo} ${p.nome}`)) {
    paraQuem.push("Quem lê com frequência e quer um aparelho dedicado, sem as distrações do celular.");
    naoIndicado.push("Quem espera um tablet colorido para vídeo: a ficha descreve leitor de livros.");
  } else if (/tênis|corrida/i.test(`${tipo} ${p.nome}`)) {
    paraQuem.push("Quem corre ou caminha e precisa conferir número e cor na página da loja.");
    naoIndicado.push("Quem não puder conferir a numeração: o catálogo junta tamanhos e o valor de partida pode mudar.");
  } else if (/lego|brinquedo|patinete|jogo/i.test(`${tipo} ${p.nome}`)) {
    paraQuem.push("Quem busca um presente infantil e vai conferir a idade indicada e o código do conjunto.");
    naoIndicado.push("Crianças fora da faixa etária do fabricante, quando essa faixa estiver no anúncio.");
  } else if (/garrafa|stanley/i.test(`${tipo} ${p.nome}`)) {
    paraQuem.push("Quem quer uma garrafa para academia, trabalho ou deslocamento e confere volume e cor.");
    naoIndicado.push("Quem procura outro volume da mesma linha: este anúncio descreve o tamanho citado na ficha.");
  } else if (cat === "Beleza e Cuidados") {
    paraQuem.push("Quem já conhece a linha e quer conferir tamanho, indicação de uso e loja antes de comprar.");
    naoIndicado.push("Quem tem lesão, alergia ou condição de pele sem orientação profissional.");
  } else if (cat === "Saúde e Bem-estar") {
    paraQuem.push("Quem compara rótulo, peso e porções e segue a orientação da embalagem.");
    naoIndicado.push("Quem busca medicamento ou promessa de resultado: suplemento não substitui acompanhamento profissional.");
  } else if (cat === "Games") {
    paraQuem.push("Quem joga no ecossistema citado no anúncio e confere o que vem na caixa.");
    naoIndicado.push("Quem precisa de leitor de disco ou de outro modelo da mesma linha.");
  } else {
    paraQuem.push(`Quem procura ${tipo.toLowerCase()}${marca} e quer ler a ficha antes de abrir a loja.`);
    naoIndicado.push("Quem precisa de um modelo, voltagem ou tamanho diferente do descrito neste anúncio.");
  }
  const pros = pontos.slice(0, 5);
  const contras = [
    "Preço, frete e prazo mudam no Mercado Livre e precisam ser conferidos no dia da compra.",
    "A Vitrine Achados não testa o produto em laboratório: o texto organiza o que o anúncio informa.",
  ];
  if (/catálogo|numeração|cor|tamanho|volume/i.test(desc)) {
    contras.push("O anúncio pode reunir variação de cor, tamanho ou vendedor; confira o título antes de pagar.");
  }
  const perguntas = lista(p.perguntas).length
    ? p.perguntas
    : [
        {
          pergunta: `${curto} vale a pena?`,
          resposta: `Vale quando o uso combina com a ficha: ${pontos[0] || tipo}. Confira preço, frete e o vendedor no Mercado Livre, porque o valor pode mudar.`,
        },
        {
          pergunta: `Onde comprar ${curto} original?`,
          resposta: `O botão desta página abre o anúncio conferido no Mercado Livre. Confira marca, modelo e o que vem na caixa antes de concluir a compra.`,
        },
        {
          pergunta: `O preço desta página é o valor final?`,
          resposta: "Não. Quando aparece um valor, ele é referência de consulta e pode mudar. O total com frete fica na página da loja.",
        },
      ];
  return {
    curto,
    visao: desc || `${curto} é um ${tipo.toLowerCase()}${marca}, com link conferido no Mercado Livre.`,
    paraQuem,
    naoIndicado,
    pros,
    contras,
    perguntas: perguntas.slice(0, 6),
    tabela: pontos.map((ponto, i) => [`Ponto ${i + 1}`, ponto]),
  };
};

export const HUBS_SEO = [
  { slug: "tecnologia-e-celulares", nome: "Tecnologia e celulares", categorias: ["Eletrônicos"], tipos: ["Smartphone", "Fone de ouvido Bluetooth", "Pulseira inteligente"], ids: ["celular-samsung-galaxy-a17-com-ia-256gb-8gb-ram-cam-de-50mp-tela-de-6-7-nfc-ip54", "fone-de-ouvido-headphone-dapon-h02d-bluetooth-5-1-over-ear-22h-preto-dapon", "xiaomi-smart-band-9-active-preta-xiaomi"] },
  { slug: "leitura-e-kindle", nome: "Leitura e Kindle", categorias: ["Eletrônicos"], tipos: ["Leitor de livros digitais"], ids: ["amazon-b0cp31qs6r", "amazon-b0cfpl6cfy"] },
  { slug: "games-e-playstation", nome: "Games e PlayStation", categorias: ["Games"], ids: ["console-playstation-5-slim-digital-com-astro-bot-e-gran-turismo-7-sony", "controle-dualsense-branco-ps5"] },
  { slug: "perfumes", nome: "Perfumes", categorias: ["Beleza e Cuidados"], tipos: ["Perfume", "Eau de parfum", "Perfume feminino", "Perfume masculino", "Colônia infantil", "Kit de colônias infantis"], ids: ["o-boticario-egeo-bomb-black", "lattafa-yara-tous-edp-100ml", "perfume-rabanne-1-million-masculino-edt-100-ml-rabanne", "ilia-secreto-deo-parfum-feminino-natura-50-ml-natura", "colonia-cebolinha-turma-da-monica-jequiti-25-ml-jequiti", "kit-3-colonias-cebolinha-turma-da-monica-jequiti-25-ml-jequiti"] },
  { slug: "beleza-e-skincare", nome: "Beleza e skincare", categorias: ["Beleza e Cuidados"], ids: [] },
  { slug: "esporte-e-corrida", nome: "Esporte e corrida", categorias: ["Esporte e Lazer"], ids: ["tenis-olympikus-corre-4", "tenis-olympikus-delta-masculino-preto-olympikus", "xiaomi-smart-band-9-active-preta-xiaomi"] },
  { slug: "garrafas-termicas-e-casa", nome: "Garrafas térmicas e casa", categorias: ["Casa e Cozinha"], ids: ["stanley-quick-flip-710ml-preto", "stanley-quick-flip-710ml-branco-polar"] },
  { slug: "brinquedos-e-lego", nome: "Brinquedos e LEGO", categorias: ["Bebês e Infantil"], ids: ["lego-classic-maleta-criativa-10713", "lego-creator-31134-onibus-espacial", "patinete-infantil-3-rodas-com-led-dobravel-menino-menina", "jogo-stop-de-palavras-adedonha-babuu-babuu"] },
  { slug: "moda-e-calcados", nome: "Moda e calçados", categorias: ["Moda e Acessórios", "Esporte e Lazer"], ids: ["havaianas-top-liso", "tenis-olympikus-corre-4", "tenis-olympikus-delta-masculino-preto-olympikus", "oculos-de-sol-ray-ban-justin-classic-rb4165-ray-ban"] },
];

export const produtoNoHub = (p, hub) => {
  if (hub.ids?.includes(p.id)) return true;
  if (hub.slug === "beleza-e-skincare") {
    return p.categoria === "Beleza e Cuidados" && !/perfume|colônia|deo parfum|eau de/i.test(`${p.tipo || ""} ${p.nome}`);
  }
  if (hub.slug === "garrafas-termicas-e-casa") return p.categoria === "Casa e Cozinha";
  if (hub.tipos?.length) return hub.tipos.includes(p.tipo);
  return hub.categorias?.includes(p.categoria);
};

export const COMPARATIVOS = [
  { slug: "kindle-2024-vs-kindle-paperwhite", a: "amazon-b0cp31qs6r", b: "amazon-b0cfpl6cfy", titulo: "Kindle 2024 vs Kindle Paperwhite", foco: "tela, água, peso e bateria descritos nas fichas" },
  { slug: "egeo-bomb-black-vs-lattafa-yara", a: "o-boticario-egeo-bomb-black", b: "lattafa-yara-tous-edp-100ml", titulo: "Egeo Bomb Black vs Lattafa Yara", foco: "marca, volume informado e tipo de frasco" },
  { slug: "stanley-quick-flip-preto-vs-branco", a: "stanley-quick-flip-710ml-preto", b: "stanley-quick-flip-710ml-branco-polar", titulo: "Stanley Quick Flip preto vs branco", foco: "mesmo volume de 710 ml, cores diferentes" },
  { slug: "lego-10713-vs-lego-31134", a: "lego-classic-maleta-criativa-10713", b: "lego-creator-31134-onibus-espacial", titulo: "LEGO 10713 vs LEGO 31134", foco: "maleta Classic e Creator 3 em 1" },
  { slug: "cerave-vs-cicaplast-baume-b5", a: "locao-hidratante-corporal-sem-perfume-com-ceramidas-essenciais-e-acido-hialuroni", b: "la-roche-posay-cicaplast-baume-b5-tempo-de-aplicacao-dia-noite-tipo-de-pele-todo", titulo: "CeraVe vs Cicaplast Baume B5+", foco: "loção corporal e bálsamo multirreparador" },
  { slug: "dualsense-vs-ps5-slim-digital", a: "controle-dualsense-branco-ps5", b: "console-playstation-5-slim-digital-com-astro-bot-e-gran-turismo-7-sony", titulo: "DualSense vs PS5 Slim Digital", foco: "controle avulso e console com jogos" },
  { slug: "olympikus-corre-4-vs-delta", a: "tenis-olympikus-corre-4", b: "tenis-olympikus-delta-masculino-preto-olympikus", titulo: "Olympikus Corre 4 vs Delta", foco: "tênis de corrida e tênis esportivo" },
  { slug: "galaxy-a17-vs-xiaomi-band-9", a: "celular-samsung-galaxy-a17-com-ia-256gb-8gb-ram-cam-de-50mp-tela-de-6-7-nfc-ip54", b: "xiaomi-smart-band-9-active-preta-xiaomi", titulo: "Galaxy A17 vs Smart Band 9 Active", foco: "celular e pulseira: usos diferentes" },
  { slug: "creatina-growth-250g-vs-dark-lab-1kg", a: "creatina-growth-supplements-monohidratada-em-po-sem-sabor-x-250g-growth-suppleme", b: "creatina-monohidratada-dark-lab-1-kg-dark-lab", titulo: "Creatina Growth 250 g vs Dark Lab 1 kg", foco: "peso do pote e o que o rótulo informa" },
  { slug: "secador-mondial-vs-taiff-black-ion", a: "secador-de-cabelo-mondial-scn-01-2000-w-mondial", b: "secador-taiff-black-ion-profissional-2000-w-taiff", titulo: "Secador Mondial vs Taiff Black Íon", foco: "potência informada e proposta de cada anúncio" },
  { slug: "umidificador-dellamed-vs-gtech", a: "umidificador-ultrassonico-dellamed-umi-pop-2-3-l-bivolt-dellamed", b: "umidificador-ultrassonico-g-tech-allergy-free-dual-3-l-g-tech", titulo: "Umidificador Dellamed vs G-Tech", foco: "capacidade e o que cada ficha descreve" },
  { slug: "havaianas-top-vs-olympikus-delta", a: "havaianas-top-liso", b: "tenis-olympikus-delta-masculino-preto-olympikus", titulo: "Havaianas Top vs Olympikus Delta", foco: "chinelo de verão e tênis esportivo" },
];

export const caminhoProduto = (id) => `/produto/${id}/`;
export const caminhoHub = (slug) => `/hubs/${slug}/`;
export const caminhoComparativo = (slug) => `/comparar/${slug}/`;
export const caminhoGuia = (slug) => `/guias/${slug}/`;

export const slugifySeo = slugify;
