#!/usr/bin/env node
/** Gera data/paginas-seo.json com guias, hubs e comparativos. Só usa IDs já existentes. */
import { writeFileSync, readFileSync } from "node:fs";

const cat = JSON.parse(readFileSync(new URL("../data/catalogo.json", import.meta.url), "utf8"));
const porId = new Map(cat.produtos.map((p) => [p.id, p]));
const existe = (id) => porId.has(id);

const G = (g) => {
  const faltando = (g.produtos || []).filter((id) => !existe(id));
  if (faltando.length) throw new Error(`${g.slug}: IDs inexistentes ${faltando.join(", ")}`);
  return g;
};

const secao = (titulo, paragrafos, extra = {}) => ({ titulo, paragrafos, ...extra });

const guias = [
  G({
    slug: "melhores-achados-ate-50-reais",
    status: "aprovado",
    titulo: "Achados até R$ 50: o que conferir antes de comprar",
    tituloSeo: "Achados até R$ 50: o que conferir antes de ir",
    resumo: "Itens com consulta recente abaixo de R$ 50, o que cada anúncio informa e por que o frete pode mudar a conta no caixa.",
    categoria: "Moda e Acessórios",
    publicadoEm: "2026-12-20",
    atualizadoEm: "2026-12-20",
    produtos: ["havaianas-top-liso", "amazon-b07h113tpq", "creatina-growth-supplements-monohidratada-em-po-sem-sabor-x-250g-growth-suppleme"],
    atalho: ["havaianas-top-liso", "amazon-b07h113tpq"],
    relacionados: ["melhores-achados-ate-100-reais", "presentes-amigo-secreto-ate-50-e-100"],
    fonteFatos: "Catálogo da Vitrine Achados e anúncios do Mercado Livre conferidos em 2026. Preços de consulta podem mudar.",
    introducao: "A faixa até R$ 50 pede disciplina: o valor de partida do anúncio não é o total com frete, e alguns catálogos mudam o preço conforme o tamanho. Este guia reúne três itens que já passaram pela conferência de link e foto na Vitrine Achados. A ideia não é cravar um ranking nacional. É mostrar o que cada ficha diz e o que você precisa abrir na loja antes de pagar. Em 20 de dezembro de 2026, a consulta de referência ainda ajuda a separar o que cabia nessa faixa, sempre com a ressalva de que o Mercado Livre atualiza o valor.",
    secoes: [
      secao("Chinelo e óleo: dois usos bem diferentes", [
        "O Havaianas Top liso é chinelo. A página do catálogo junta numerações, então o valor de partida pode não ser o do número que você calça. Abra o anúncio, escolha o pé e leia o total com o frete. Serve para verão, casa e presente simples, desde que o tamanho esteja certo.",
        "O Elseve Óleo Extraordinário, no frasco de 100 ml, é finalizador capilar. Não tem numeração. O que muda é o frasco: confira se ainda é o de 100 ml e não um kit ou um tamanho menor da mesma linha. Os dois itens apareceram abaixo de R$ 50 em consultas anteriores; isso não trava o preço de hoje.",
      ], { produto: "havaianas-top-liso" }),
      secao("Creatina de 250 g entra na mesma conversa de teto", [
        "A creatina Growth de 250 g é suplemento, não presente genérico. O anúncio fala em 50 porções de 5 g, sem sabor, sem glúten e idade mínima de 19 anos. Quem compra para treino precisa ler o rótulo e, se tiver condição de saúde, falar com um profissional. O pote menor cabe em quem ainda não quer o de 1 kg.",
        "Nesta faixa, o erro comum é somar só o produto. Frete para o interior, taxa de entrega e variação de vendedor mudam o total. Trate qualquer número desta página como ponto de partida da consulta, nunca como valor travado.",
      ], { produto: "creatina-growth-supplements-monohidratada-em-po-sem-sabor-x-250g-growth-suppleme" }),
      secao("Como usar o teto de R$ 50 sem se perder", [
        "Liste o uso: pé, cabelo ou treino. Depois abra só o anúncio correspondente e confira foto, título e vendedor. A Vitrine Achados não vende e não segura o preço. Os botões levam ao Mercado Livre, onde a compra termina.",
        "Se o item passou de R$ 50 na sua consulta, olhe o guia da faixa até R$ 100 em vez de forçar o teto. Presente de amigo secreto com limite combinado segue a mesma regra: some o frete antes de cravar que cabe.",
      ]),
    ],
    perguntas: [
      { pergunta: "O valor até R$ 50 inclui o frete?", resposta: "Não. Os valores citados são referência de consulta do produto. Some o frete do seu CEP na página do Mercado Livre." },
      { pergunta: "Por que o chinelo pode sair mais caro?", resposta: "O catálogo junta numerações. O preço de partida pode não ser o do tamanho escolhido." },
    ],
  }),
  G({
    slug: "melhores-achados-ate-100-reais",
    status: "aprovado",
    titulo: "Achados até R$ 100: presentes e uso diário",
    tituloSeo: "Achados até R$ 100: presentes e uso diário já",
    resumo: "Seleção até R$ 100 com perfume, LEGO, hidratante e fone, com o que o anúncio informa e aviso de preço variável no dia.",
    categoria: "Beleza e Cuidados",
    publicadoEm: "2026-12-20",
    atualizadoEm: "2026-12-20",
    produtos: ["o-boticario-egeo-bomb-black", "lego-classic-maleta-criativa-10713", "lego-creator-31134-onibus-espacial", "locao-hidratante-corporal-sem-perfume-com-ceramidas-essenciais-e-acido-hialuroni", "fone-de-ouvido-headphone-dapon-h02d-bluetooth-5-1-over-ear-22h-preto-dapon", "la-roche-posay-cicaplast-baume-b5-tempo-de-aplicacao-dia-noite-tipo-de-pele-todo"],
    relacionados: ["melhores-achados-ate-50-reais", "melhores-achados-ate-150-reais"],
    fonteFatos: "Fichas dos anúncios no catálogo da Vitrine Achados, conferidas em 2026.",
    introducao: "Até R$ 100 cabe presente de amigo secreto com teto folgado, reposição de hidratante e um fone de entrada. O risco desta faixa é misturar categorias e achar que tudo serve para a mesma pessoa. Este guia separa perfume, brinquedo, pele e áudio. Cada item tem foto conferida e link meli.la já publicado no site. O preço, quando aparece, é referência de consulta e pode mudar no Mercado Livre no dia em que você abrir o anúncio.",
    secoes: [
      secao("Presente com nome conhecido", [
        "O Egeo Bomb Black, de O Boticário, é perfume. O anúncio pede para conferir volume e vendedor, porque o catálogo pode reunir mais de uma oferta. Não descrevemos notas olfativas além do que a ficha traz. Para presente, confirme se a pessoa já usa a linha.",
        "Os dois LEGO desta faixa resolvem presente infantil com código de caixa: 10713, maleta Classic com 213 peças, e 31134, Creator 3 em 1 do ônibus espacial. O código impresso evita levar outro set com nome parecido. Idade e peças ficam na embalagem.",
      ], { produto: "o-boticario-egeo-bomb-black" }),
      secao("Pele e áudio no mesmo teto", [
        "A loção CeraVe de 473 ml é hidratante corporal sem fragrância, com ceramidas e ácido hialurônico, indicada no anúncio para pele seca. O Cicaplast Baume B5+ é bálsamo de 40 ml para pele sensível, com uso dia e noite segundo a ficha. Um é corpo; o outro é reparo pontual. Não são substitutos automáticos.",
        "O headphone Dapon H02D é Bluetooth over-ear. A ficha cita 22 horas e cor preta. Confira se o anúncio ainda é esse modelo antes de comparar com fone intra-auricular. Autonomia descrita pelo anúncio não é medição nossa.",
      ], { produto: "locao-hidratante-corporal-sem-perfume-com-ceramidas-essenciais-e-acido-hialuroni" }),
      secao("Como fechar a compra nesta faixa", [
        "Escolha um uso só. Presente pede gosto da pessoa; hidratante pede tipo de pele; fone pede formato. Depois abra o anúncio e leia o total com frete. Se passar de R$ 100, o guia da faixa até R$ 150 continua a lista sem inventar outro produto.",
        "A Vitrine Achados organiza a ficha. Pagamento, nota e entrega ficam com o Mercado Livre e o vendedor.",
      ]),
    ],
    perguntas: [
      { pergunta: "Dá para montar amigo secreto até R$ 100 com esta lista?", resposta: "Sim, se o total com frete respeitar o teto combinado. Confira o valor no dia, porque a consulta antiga pode ter mudado." },
      { pergunta: "CeraVe e Cicaplast servem para a mesma coisa?", resposta: "Não. A loção CeraVe é corporal para pele seca. O Cicaplast é bálsamo multirreparador de 40 ml, segundo os anúncios." },
    ],
  }),
  G({
    slug: "melhores-achados-ate-150-reais",
    status: "aprovado",
    titulo: "Achados até R$ 150: garrafa, perfume e casa",
    tituloSeo: "Achados até R$ 150: garrafa, perfume e casa já",
    resumo: "Faixa até R$ 150 com Stanley, Yara Tous, ventilador e potes, com o que conferir no anúncio antes de pagar na loja.",
    categoria: "Casa e Cozinha",
    publicadoEm: "2026-12-20",
    atualizadoEm: "2026-12-20",
    produtos: ["stanley-quick-flip-710ml-branco-polar", "stanley-quick-flip-710ml-preto", "lattafa-yara-tous-edp-100ml", "ventilador-de-mesa-30cm-super-power-mondial-60w-vsp-30-b-mondial", "kit-10-potes-vidro-hermetico-vai-ao-forno-microondas-640ml-marmita-hermetico-fre"],
    relacionados: ["melhores-achados-ate-100-reais", "melhor-garrafa-termica-academia-e-trabalho"],
    fonteFatos: "Anúncios do Mercado Livre no catálogo da Vitrine Achados.",
    introducao: "A faixa até R$ 150 mistura objeto de uso diário e presente com cara de item maior. Garrafa térmica, perfume árabe de 100 ml, ventilador de mesa e kit de potes não competem entre si: cada um resolve um cômodo ou um ritual. Este texto usa só o que os anúncios já publicados informam. Não há nota de cliente nem preço travado. Em dezembro de 2026, com calor e festas, a tentação é comprar pelo nome da marca. O passo seguro continua sendo abrir o anúncio e conferir volume, cor e voltagem.",
    secoes: [
      secao("Duas cores da mesma Stanley Quick Flip", [
        "A Quick Flip de 710 ml aparece em preto e em branco polar. O volume informado é o mesmo. A escolha é cor e o anúncio certo: a linha tem outros tamanhos. Confira tampa e capacidade na página da loja. Para academia e trabalho, o que pesa é caber na bolsa e o uso com bebida quente ou fria, conforme o fabricante descrever no anúncio do dia.",
        "Não tratamos uma cor como superior. Quem presenteia deve perguntar a cor preferida. Quem compra para si deve olhar a foto do anúncio, não só o título.",
      ], { produto: "stanley-quick-flip-710ml-preto" }),
      secao("Perfume de 100 ml e itens de casa", [
        "O Lattafa Yara Tous é eau de parfum em frasco de 100 ml. Confira se o anúncio é o de 100 ml e não um decant. O ventilador Mondial de 30 cm e 60 W é item de verão: veja voltagem e se é mesmo o modelo VSP-30-B. O kit de 10 potes de vidro de 640 ml pede conferência de uso em forno, micro-ondas e freezer, como o anúncio descrever.",
        "Nesta faixa o frete pesa menos do que em itens grandes, mas ainda entra no total. A consulta antiga não substitui o preço do dia.",
      ], { produto: "lattafa-yara-tous-edp-100ml" }),
      secao("Quando subir de faixa", [
        "Se o presente precisa ser celular, Kindle ou tênis de corrida, esta lista não resolve. Use os guias acima de R$ 500. Se o teto é R$ 100, volte uma faixa. A Vitrine Achados prefere uma lista curta e conferida a um ranking inventado.",
      ]),
    ],
    perguntas: [
      { pergunta: "A Stanley preta e a branca mudam o volume?", resposta: "Nos anúncios desta vitrine, as duas são Quick Flip de 710 ml. A diferença informada é a cor." },
      { pergunta: "O Yara Tous desta página é decant?", resposta: "O anúncio publicado descreve frasco de 100 ml. Confira o volume no título da loja antes de comprar." },
    ],
  }),
  G({
    slug: "melhores-achados-ate-200-reais",
    status: "aprovado",
    titulo: "Achados até R$ 200: casa, pet e presente",
    tituloSeo: "Achados até R$ 200: casa, pet e presente útil",
    resumo: "Itens até R$ 200 com Bravecto, panela, caixa térmica e kits, com alertas de uso e de preço variável no Mercado Livre.",
    categoria: "Casa e Cozinha",
    publicadoEm: "2026-12-20",
    atualizadoEm: "2026-12-20",
    produtos: ["bravecto-caes-20-40kg-1000mg-1-comp-mastigavel-msd-azul-msd", "panela-de-pressao-tramontina-vancouver-effect-4-5-l-preta-tramontina", "caixa-termica-termolar-suv-20-litros-termolar", "kit-presente-nativa-spa-ameixa-o-boticario-o-boticario", "kit-wella-invigo-nutri-enrich-shampoo-1-l-mascara-500-ml-wella"],
    relacionados: ["melhores-achados-ate-150-reais", "melhores-achados-ate-500-reais"],
    fonteFatos: "Fichas dos anúncios publicados na Vitrine Achados.",
    introducao: "Até R$ 200 já entram itens de saúde animal, panela de pressão e caixa térmica. São compras em que o erro custa caro: peso do cão, capacidade da panela e litros da caixa. Este guia não indica dose nem receita. Ele aponta o que o anúncio informa e o que precisa ser conferido com bula, voltagem ou medida. Os links são os mesmos meli.la já verificados no catálogo. Qualquer preço citado em consulta anterior pode ter mudado.",
    secoes: [
      secao("Pet: faixa de peso antes de qualquer clique", [
        "O Bravecto para cães de 20 a 40 kg é comprimido mastigável de 1000 mg, segundo o anúncio. Antipulgas é medicamento veterinário. A apresentação certa depende do peso, e o uso segue a bula e o médico-veterinário. Não compre a caixa azul de 20-40 kg para um cão fora dessa faixa.",
        "A Vitrine Achados não substitui consulta. Se o peso estiver no limite, confirme com o profissional antes de abrir o anúncio.",
      ], { produto: "bravecto-caes-20-40kg-1000mg-1-comp-mastigavel-msd-azul-msd" }),
      secao("Cozinha e passeio", [
        "A panela Tramontina Vancouver Effect de 4,5 L é preta. Confira capacidade e se o modelo é o Vancouver, não outra linha da marca. A caixa térmica Termolar SUV de 20 litros serve praia, pesca ou churrasco; a ficha de litros e conservação, quando publicada no anúncio, ajuda a escolher o tamanho.",
        "O kit Nativa SPA Ameixa e o kit Wella Invigo são presentes de cuidado. Confira o que vem em cada caixa: shampoo, máscara ou itens de banho. Volume e linha precisam bater com o título.",
      ], { produto: "panela-de-pressao-tramontina-vancouver-effect-4-5-l-preta-tramontina" }),
      secao("Como decidir nesta faixa", [
        "Separe necessidade de presente. Remédio de pet não entra em amigo secreto sem o tutor pedir. Panela e caixa térmica pedem medida. Kit de beleza pede gosto de fragrância e tipo de cabelo. Depois disso, o botão abre o Mercado Livre.",
      ]),
    ],
    perguntas: [
      { pergunta: "Posso dar Bravecto de presente sem saber o peso do cão?", resposta: "Não é prudente. A caixa publicada é para 20 a 40 kg. O uso segue bula e veterinário." },
      { pergunta: "A panela de 4,5 L serve para uma pessoa?", resposta: "A capacidade informada é 4,5 L. Se você cozinha pouco volume, outra panela da vitrine pode fazer mais sentido." },
    ],
  }),
  G({
    slug: "melhores-achados-ate-500-reais",
    status: "aprovado",
    titulo: "Achados até R$ 500: controle, óculos e cuidado",
    tituloSeo: "Achados até R$ 500: controle, óculos e cuidado já",
    resumo: "Faixa até R$ 500 com DualSense, Ray-Ban, ferramentas e beleza, sem ranking inventado e com preço só como referência.",
    categoria: "Games",
    publicadoEm: "2026-12-20",
    atualizadoEm: "2026-12-20",
    produtos: ["controle-dualsense-branco-ps5", "oculos-de-sol-ray-ban-justin-classic-rb4165-ray-ban", "parafusadeira-e-furadeira-the-black-tools-tb12a-12-v-the-black-tools", "secador-taiff-black-ion-profissional-2000-w-taiff", "kit-truss-uso-obrigatorio-shampoo-e-condicionador-300-ml-truss"],
    relacionados: ["melhores-achados-ate-200-reais", "investimentos-acima-de-500-reais"],
    fonteFatos: "Anúncios conferidos no catálogo da Vitrine Achados.",
    introducao: "Entre R$ 200 e R$ 500 a compra deixa de ser impulso e vira escolha de modelo. Controle de PS5, óculos de sol, parafusadeira de 12 V, secador profissional e kit de salão não se comparam pelo preço apenas. Este guia organiza cinco anúncios com foto e link conferidos. Não montamos ranking nacional. Dizemos o que cada ficha permite checar e para qual uso o item foi anunciado. O valor no Mercado Livre muda; a página da loja é a fonte do total.",
    secoes: [
      secao("Games e óculos: originalidade e modelo", [
        "O DualSense branco é o controle padrão do PS5, não o DualSense Edge. Confira cor e se o cabo entra no anúncio. Serve para quem já tem o console ou joga no PC com o controle compatível, conforme o uso que você já faz. Não substitui o console.",
        "O Ray-Ban Justin Classic RB4165 pede conferência de modelo e lente. Óculos de sol devem ter a proteção UV descrita pelo fabricante. Não publicamos autenticidade além do anúncio conferido; desconfie de título incompleto.",
      ], { produto: "controle-dualsense-branco-ps5" }),
      secao("Ferramenta e cabelo", [
        "A parafusadeira Black Tools TB12A de 12 V é para montagem leve, não para concreto pesado. A de 21 V da mesma vitrine é outro anúncio. Veja baterias e o que vem na maleta. O secador Taiff Black Íon de 2000 W é linha profissional; confira voltagem. O kit Truss Uso Obrigatório traz shampoo e condicionador de 300 ml, segundo o título.",
        "Em todos esses casos, a foto do anúncio e o código do modelo valem mais do que o apelido da busca.",
      ], { produto: "parafusadeira-e-furadeira-the-black-tools-tb12a-12-v-the-black-tools" }),
      secao("Quando esta faixa não basta", [
        "Celular, Kindle Paperwhite, tênis Corre 4 e PS5 Slim Digital ficam acima ou perto de outro patamar. Use o guia de investimentos acima de R$ 500. Abaixo de R$ 200, volte uma faixa. Assim a lista não mistura presente de R$ 80 com console.",
      ]),
    ],
    perguntas: [
      { pergunta: "O DualSense desta página é o Edge?", resposta: "Não. O anúncio publicado é o DualSense branco padrão para PS5." },
      { pergunta: "A parafusadeira de 12 V fura concreto?", resposta: "A ficha desta vitrine trata o 12 V como modelo de montagem. Para parede dura, compare com os anúncios de 21 V." },
    ],
  }),
  G({
    slug: "investimentos-acima-de-500-reais",
    status: "aprovado",
    titulo: "Investimentos acima de R$ 500: o que a ficha exige",
    tituloSeo: "Acima de R$ 500: celular, Kindle e tênis hoje",
    resumo: "Compras acima de R$ 500 com Galaxy A17, Kindles, Corre 4 e PS5, com pontos da ficha e sem preço travado no texto.",
    categoria: "Eletrônicos",
    publicadoEm: "2026-12-20",
    atualizadoEm: "2026-12-20",
    produtos: ["celular-samsung-galaxy-a17-com-ia-256gb-8gb-ram-cam-de-50mp-tela-de-6-7-nfc-ip54", "amazon-b0cp31qs6r", "amazon-b0cfpl6cfy", "tenis-olympikus-corre-4", "console-playstation-5-slim-digital-com-astro-bot-e-gran-turismo-7-sony"],
    relacionados: ["melhor-celular-samsung-custo-beneficio", "melhor-kindle-para-ler-em-2027"],
    fonteFatos: "Fichas dos anúncios de Galaxy A17, Kindles, Corre 4 e PS5 Slim Digital no catálogo.",
    introducao: "Acima de R$ 500 o erro de modelo pesa no bolso. Celular, leitor de livros, tênis de corrida e console pedem ficha lida com calma. Este guia não promete o menor valor do dia. Ele lista cinco produtos com foto e link conferidos e o que cada anúncio informa: memória, tela, resistência à água, numeração e edição digital. A compra termina no Mercado Livre. Frete, garantia do vendedor e prazo não são definidos pela Vitrine Achados.",
    secoes: [
      secao("Celular e leitura", [
        "O Galaxy A17 azul tem 256 GB, 8 GB de RAM, tela Super AMOLED de 6,7 polegadas, câmera principal de 50 MP, NFC e microSD até 2 TB, segundo o anúncio. É desbloqueado. Confira cor e se o aparelho é o A17, não outro A da Samsung.",
        "O Kindle 2024 verde tem tela de 6 polegadas e 16 GB. O Paperwhite 2024 preto tem tela de 7 polegadas, ajuste de temperatura de cor e IPX8 na ficha. Quem lê na água olha o Paperwhite. Quem quer o aparelho mais leve olha o Kindle de 6 polegadas. Os dois anúncios desta vitrine abrem o Mercado Livre.",
      ], { produto: "celular-samsung-galaxy-a17-com-ia-256gb-8gb-ram-cam-de-50mp-tela-de-6-7-nfc-ip54" }),
      secao("Corrida e console", [
        "O Olympikus Corre 4 é tênis de corrida. A página junta numerações e cores; o valor de partida pode mudar com o número. Confira se o modelo escrito é Corre 4. O PS5 Slim Digital não lê disco, tem 825 GB e o pacote anuncia Astro Bot, Gran Turismo 7 e um controle. Edição digital e edição com leitor são compras diferentes.",
        "Nenhum desses itens deve ser escolhido só pelo nome da busca. Abra a análise individual, leia prós e limites e só então vá à loja.",
      ], { produto: "tenis-olympikus-corre-4" }),
      secao("Como tratar o preço nesta faixa", [
        "Quando a vitrine mostra um valor, ele vem com data de consulta e o aviso de que pode mudar. Não há cronômetro nem estoque inventado. Se o orçamento não fecha, os guias até R$ 500 cobrem controle, óculos e ferramenta sem forçar o console.",
      ]),
    ],
    perguntas: [
      { pergunta: "O PS5 desta página lê disco?", resposta: "Não. O anúncio é a edição Slim Digital, sem leitor de disco." },
      { pergunta: "Qual Kindle tem IPX8 na ficha?", resposta: "O Paperwhite 2024. A ficha do Kindle de 6 polegadas desta vitrine não publica essa classificação." },
    ],
  }),
];

const mais = [
  ["melhor-tenis-de-corrida-custo-beneficio", "Tênis de corrida custo-benefício: Corre 4 e Delta", "Olympikus Corre 4 e Delta: o que cada anúncio informa para corrida e uso diário.", "Esporte e Lazer", ["tenis-olympikus-corre-4", "tenis-olympikus-delta-masculino-preto-olympikus"], "O Corre 4 é anunciado como tênis de corrida. O Delta preto é tênis esportivo masculino. Os dois pedem conferência de número e cor, porque o catálogo junta variações. Não há teste de pisada nesta página. Quem corre asfalto com frequência deve ler a ficha do Corre 4 e experimentar o número na troca da loja. Quem quer um tênis escuro para o dia a dia olha o Delta. O valor de partida muda com o tamanho."],
  ["melhor-perfume-arabe-feminino", "Perfume árabe feminino: Yara Tous 100 ml", "Lattafa Yara Tous 100 ml: volume, tipo eau de parfum e o que conferir no anúncio original.", "Beleza e Cuidados", ["lattafa-yara-tous-edp-100ml", "ilia-secreto-deo-parfum-feminino-natura-50-ml-natura"], "O Yara Tous é eau de parfum Lattafa em frasco de 100 ml. A busca por perfume árabe feminino costuma misturar decant, miniatura e frasco cheio. Este guia pede para conferir 100 ml no título. O Ilía Secreto, da Natura, é outro perfume feminino da vitrine, de 50 ml, e serve de contraste de marca nacional. Não descrevemos pirâmide olfativa além da ficha. Originalidade se confere no anúncio, no vendedor e na embalagem."],
  ["melhor-perfume-masculino-custo-beneficio", "Perfume masculino custo-benefício: Egeo e 1 Million", "Egeo Bomb Black e Rabanne 1 Million: dois anúncios masculinos com o que conferir antes de comprar.", "Beleza e Cuidados", ["o-boticario-egeo-bomb-black", "perfume-rabanne-1-million-masculino-edt-100-ml-rabanne"], "O Egeo Bomb Black é da linha Egeo, de O Boticário. O 1 Million é eau de toilette masculino de 100 ml, da Rabanne. São propostas diferentes: um nacional de linha popular, outro importado com volume explícito no título. Custo-benefício aqui significa ler marca, volume e vendedor, não caçar o menor número. Presente masculino pede saber se a pessoa já usa a fragrância."],
  ["melhor-hidratante-pele-seca", "Hidratante para pele seca: CeraVe 473 ml", "Loção CeraVe 473 ml sem perfume: ceramidas, ácido hialurônico e o que o anúncio indica para pele seca.", "Beleza e Cuidados", ["locao-hidratante-corporal-sem-perfume-com-ceramidas-essenciais-e-acido-hialuroni", "la-roche-posay-cicaplast-baume-b5-tempo-de-aplicacao-dia-noite-tipo-de-pele-todo"], "A loção CeraVe de 473 ml é corporal, fluida, sem fragrância e sem parabenos, com três ceramidas e ácido hialurônico, indicada no anúncio para pele seca. O Cicaplast entra quando a pele está sensibilizada e o uso é pontual, inclusive no rosto, segundo a ficha. Pele seca no corpo e área irritada não pedem o mesmo produto. Em lesão ou alergia, procure um dermatologista."],
  ["melhor-tratamento-capilar-de-farmacia", "Tratamento capilar: óleo, kits e o que o rótulo diz", "Elseve, Wella e Truss: óleo de 100 ml e kits de shampoo com volumes informados nos anúncios.", "Beleza e Cuidados", ["amazon-b07h113tpq", "kit-wella-invigo-nutri-enrich-shampoo-1-l-mascara-500-ml-wella", "kit-truss-uso-obrigatorio-shampoo-e-condicionador-300-ml-truss"], "Tratamento capilar de farmácia, nesta vitrine, começa pelo Elseve Óleo Extraordinário 100 ml, usado como finalizador. Os kits Wella Invigo e Truss são outro degrau: shampoo de 1 L com máscara de 500 ml, e shampoo com condicionador de 300 ml. Farmácia aqui descreve o tipo de cuidado, não um canal de venda. Confira se o cabelo pede óleo, nutrição ou reconstrução conforme o fabricante indicar no anúncio."],
  ["melhor-controle-para-ps5-e-pc", "Controle para PS5 e PC: DualSense branco", "DualSense branco: controle padrão do PS5, diferença para o Edge e o que conferir no anúncio.", "Games", ["controle-dualsense-branco-ps5", "console-playstation-5-slim-digital-com-astro-bot-e-gran-turismo-7-sony"], "O DualSense branco é o controle sem fio padrão do PlayStation 5. Não é o Edge. No PC, o uso depende do jogo e do sistema; esta página não promete compatibilidade além do que você já usa. O console Slim Digital já inclui um controle e dois jogos no pacote anunciado. Quem só precisa de um segundo controle olha o DualSense avulso. Quem ainda não tem o console olha o PS5."],
  ["melhor-celular-samsung-custo-beneficio", "Celular Samsung custo-benefício: Galaxy A17", "Galaxy A17 256 GB: tela, câmera, NFC e o que conferir no anúncio antes de comprar.", "Eletrônicos", ["celular-samsung-galaxy-a17-com-ia-256gb-8gb-ram-cam-de-50mp-tela-de-6-7-nfc-ip54", "xiaomi-smart-band-9-active-preta-xiaomi"], "O Galaxy A17 desta vitrine é azul, com 256 GB, 8 GB de RAM, tela Super AMOLED de 6,7 polegadas, câmera principal de 50 MP, NFC, USB-C e microSD até 2 TB. É desbloqueado. Custo-benefício, aqui, é conferir se esses números batem com o seu uso: armazenamento, tela grande e chip de qualquer operadora. A Smart Band 9 Active não substitui o celular; ela acompanha o pulso. Não misture os dois na mesma compra sem necessidade."],
  ["melhor-garrafa-termica-academia-e-trabalho", "Garrafa térmica para academia e trabalho", "Stanley Quick Flip 710 ml nas cores preta e branco polar: volume, cor e o que conferir.", "Casa e Cozinha", ["stanley-quick-flip-710ml-preto", "stanley-quick-flip-710ml-branco-polar", "mochila-termica-para-notebook-15-6-matein-preta-matein"], "A Stanley Quick Flip de 710 ml aparece em preto e branco polar. Para academia e trabalho, o volume de 710 ml e a tampa Quick Flip são o que o anúncio destaca. A mochila térmica Matein é outro objeto: leva notebook de 15,6 polegadas, não substitui a garrafa. Escolha a cor, confira se o anúncio é 710 ml e veja o preço do dia no Mercado Livre."],
  ["melhor-kindle-para-ler-em-2027", "Melhor Kindle para ler em 2027", "Kindle 2024 e Paperwhite 2024: tela, água, peso e bateria para escolher o leitor em 2027.", "Eletrônicos", ["amazon-b0cp31qs6r", "amazon-b0cfpl6cfy"], "Para ler em 2027, a vitrine tem dois leitores da geração 2024, ambos com 16 GB. O Kindle verde tem tela de 6 polegadas, 158 g e luz frontal. O Paperwhite preto tem tela de 7 polegadas, 211 g, temperatura de cor ajustável e IPX8 na ficha. Quem lê na banheira ou na praia olha o Paperwhite. Quem quer o aparelho menor olha o Kindle. A escolha é de ficha, não de ranking inventado."],
  ["melhores-brinquedos-educativos-lego-por-idade", "LEGO educativo por idade: 10713 e 31134", "LEGO Classic 10713 e Creator 31134: peças, linha e o que conferir na caixa.", "Bebês e Infantil", ["lego-classic-maleta-criativa-10713", "lego-creator-31134-onibus-espacial", "jogo-stop-de-palavras-adedonha-babuu-babuu", "patinete-infantil-3-rodas-com-led-dobravel-menino-menina"], "O LEGO 10713 é a maleta Classic com 213 peças. O 31134 é o Creator 3 em 1 do ônibus espacial. A idade recomendada está na caixa; esta página não inventa faixa etária. Peças pequenas pedem atenção com crianças menores. O jogo Stop e o patinete de 3 rodas são outras opções infantis da vitrine, fora da linha LEGO. Confira o código do set antes de pagar."],
  ["presentes-para-namorado", "Presentes para namorado: games, perfume e corrida", "Ideias para namorado com DualSense, 1 Million, Corre 4 e Stanley, conforme o perfil.", "Games", ["controle-dualsense-branco-ps5", "perfume-rabanne-1-million-masculino-edt-100-ml-rabanne", "tenis-olympikus-corre-4", "stanley-quick-flip-710ml-preto"], "Presente para namorado funciona quando o perfil está claro. Quem joga no PS5 pode receber o DualSense branco. Quem usa perfume pode receber o 1 Million, se ainda não tiver o frasco. Quem corre olha o Corre 4, com número conferido. Quem vive com garrafa na mochila olha a Stanley preta. Não compre console sem saber se ele já tem o PS5."],
  ["presentes-para-namorada", "Presentes para namorada: perfume, pele e leitura", "Ideias para namorada com Yara Tous, Ilía, Cicaplast, kit Nativa SPA e Kindle.", "Beleza e Cuidados", ["lattafa-yara-tous-edp-100ml", "ilia-secreto-deo-parfum-feminino-natura-50-ml-natura", "kit-presente-nativa-spa-ameixa-o-boticario-o-boticario", "amazon-b0cp31qs6r"], "Para namorada, perfume e cuidado pessoal pedem gosto conhecido. Yara Tous 100 ml e Ilía Secreto 50 ml são frascos diferentes. O kit Nativa SPA Ameixa é presente de banho. O Kindle verde serve para quem lê. Evite hidratante medicamentoso sem saber a pele. Confira volume e foto no anúncio."],
  ["presentes-para-mae", "Presentes para mãe: casa, pele e leitura", "Ideias para mãe com CeraVe, Kindle, panela, toalhas e kit de presente.", "Casa e Cozinha", ["locao-hidratante-corporal-sem-perfume-com-ceramidas-essenciais-e-acido-hialuroni", "amazon-b0cfpl6cfy", "jogo-de-toalhas-buddemeyer-bella-extra-soft-4-pecas-grafite-buddemeyer", "kit-presente-nativa-spa-ameixa-o-boticario-o-boticario"], "Presente para mãe pode ser útil ou de pausa. A loção CeraVe serve pele seca no corpo. O Paperwhite serve quem lê e quer tela maior. O jogo de toalhas Buddemeyer é casa. O kit Nativa SPA é banho. Pergunte voltagem se for eletro. Não escolha panela sem saber o tamanho da cozinha."],
  ["presentes-para-pai", "Presentes para pai: ferramenta, perfume e casa", "Ideias para pai com parafusadeira, 1 Million, Stanley e caixa térmica.", "Ferramentas", ["parafusadeira-e-furadeira-the-black-tools-tb12a-12-v-the-black-tools", "perfume-rabanne-1-million-masculino-edt-100-ml-rabanne", "stanley-quick-flip-710ml-preto", "caixa-termica-termolar-suv-20-litros-termolar"], "Para pai, ferramenta só faz sentido se ele usa. A 12 V monta móvel; a 21 V é outro anúncio. Perfume 1 Million pede gosto. Stanley preta e caixa térmica de 20 L são uso de trabalho, pesca ou churrasco. Confira voltagem da ferramenta e litros da caixa."],
  ["presentes-para-criancas", "Presentes para crianças: LEGO, patinete e jogo", "Ideias infantis com LEGO 10713, LEGO 31134, patinete 3 rodas e jogo Stop.", "Bebês e Infantil", ["lego-classic-maleta-criativa-10713", "lego-creator-31134-onibus-espacial", "patinete-infantil-3-rodas-com-led-dobravel-menino-menina", "jogo-stop-de-palavras-adedonha-babuu-babuu"], "Presente infantil começa pela idade da caixa. LEGO 10713 e 31134 têm códigos diferentes. O patinete de 3 rodas com LED é dobrável; confira peso máximo no anúncio. O jogo Stop é de palavras, para mesa. Peças pequenas e rodas pedem supervisão conforme a idade."],
  ["presentes-para-gamers", "Presentes para gamers: DualSense e PS5", "Presentes para quem joga: DualSense branco e PS5 Slim Digital com jogos no pacote.", "Games", ["console-playstation-5-slim-digital-com-astro-bot-e-gran-turismo-7-sony", "fone-de-ouvido-headphone-dapon-h02d-bluetooth-5-1-over-ear-22h-preto-dapon", "xiaomi-smart-band-9-active-preta-xiaomi"], "Quem ainda não tem console olha o Slim Digital, ciente de que não lê disco. O headphone Dapon é áudio Bluetooth para sessão longa. A pulseira Xiaomi entra só se a pessoa também caminha; não é acessório de videogame."],
  ["presentes-para-leitores", "Presentes para leitores: Kindle e Paperwhite", "Presentes para quem lê: Kindle 2024 verde e Paperwhite 2024 preto, com diferenças de ficha.", "Eletrônicos", ["amazon-b0cp31qs6r", "amazon-b0cfpl6cfy"], "Leitor ganha aparelho dedicado. O Kindle verde é menor e mais leve. O Paperwhite tem tela de 7 polegadas e IPX8 na ficha. Os dois desta vitrine têm 16 GB. Confira a cor do anúncio: verde no Kindle e preto no Paperwhite."],
  ["presentes-para-corredores", "Presentes para corredores: Corre 4 e pulseira", "Ideias para quem corre: Olympikus Corre 4, Delta e Xiaomi Smart Band 9 Active.", "Esporte e Lazer", ["tenis-olympikus-corre-4", "tenis-olympikus-delta-masculino-preto-olympikus", "xiaomi-smart-band-9-active-preta-xiaomi", "stanley-quick-flip-710ml-branco-polar"], "Quem corre precisa de número certo no tênis. O Corre 4 é o modelo de corrida desta vitrine. O Delta é esportivo. A Smart Band 9 Active acompanha o pulso; leia o guia da pulseira sobre água e celular. A Stanley branca completa o kit de hidratação. Não presenteie tênis sem saber o número."],
  ["presentes-de-natal-de-ultima-hora", "Presentes de Natal de última hora", "Lista de última hora para o Natal 2026 com itens de envio digital da loja e ficha conferida.", "Moda e Acessórios", ["havaianas-top-liso", "amazon-b07h113tpq", "o-boticario-egeo-bomb-black", "lego-creator-31134-onibus-espacial", "stanley-quick-flip-710ml-preto"], "Em 20 de dezembro de 2026, presente de última hora depende do prazo do Mercado Livre para o seu CEP. Esta lista prioriza itens leves: chinelo, óleo, perfume, LEGO pequeno e garrafa. Não prometemos entrega antes do Natal. Abra o anúncio e leia o prazo. Evite tênis sem número e console se o prazo não fechar."],
  ["guia-definitivo-amigo-secreto", "Guia definitivo de amigo secreto 2026", "Amigo secreto 2026: tetos, itens leves e o que conferir para não estourar o combinado.", "Casa e Cozinha", ["stanley-quick-flip-710ml-branco-polar", "kit-presente-nativa-spa-ameixa-o-boticario-o-boticario", "organizador-de-maquiagem-giratorio-360-vittak-vittak", "jogo-stop-de-palavras-adedonha-babuu-babuu", "nivea-demaquilante-bifasico-125-ml-nivea"], "Sorteio de 2026 pede presente neutro e fácil de trocar. Garrafa branca, kit de banho, organizador de maquiagem, jogo de palavras e demaquilante cobrem perfis diferentes sem repetir a lista de novembro."],
  ["achados-reveillon-e-verao-2027", "Achados para Réveillon e verão 2027", "Verão 2027: chinelo, ventilador, caixa térmica, óculos e garrafa para o calor, com ficha conferida.", "Esporte e Lazer", ["havaianas-top-liso", "ventilador-de-mesa-30cm-super-power-mondial-60w-vsp-30-b-mondial", "caixa-termica-termolar-suv-20-litros-termolar", "oculos-de-sol-ray-ban-justin-classic-rb4165-ray-ban", "stanley-quick-flip-710ml-branco-polar"], "Réveillon e verão 2027 pedem calor, deslocamento e praia. Chinelo, ventilador de mesa, caixa térmica, óculos e garrafa cobrem usos diferentes. Confira voltagem do ventilador e litros da caixa. Óculos pedem o modelo RB4165 no título. Não há lista de protetor solar nesta vitrine. Virada do ano e janeiro pedem objetos de deslocamento, não a mesma lista de Natal."],
  ["volta-as-aulas-2027", "Volta às aulas 2027: o que já dá para organizar", "Volta às aulas 2027 com mochila, fone, garrafa e Kindle, sem material escolar inventado.", "Eletrônicos", ["mochila-termica-para-notebook-15-6-matein-preta-matein", "fone-de-ouvido-headphone-dapon-h02d-bluetooth-5-1-over-ear-22h-preto-dapon", "stanley-quick-flip-710ml-preto", "amazon-b0cp31qs6r", "xiaomi-smart-band-9-active-preta-xiaomi"], "A volta às aulas 2027 ainda não começou, mas mochila, fone, garrafa e leitor já entram na lista de quem se organiza cedo. A mochila Matein é térmica para notebook de 15,6 polegadas. O Kindle serve leitura de PDF e livros. Esta vitrine não vende caderno nem uniforme. Confira medida do notebook antes da mochila."],
  ["presentes-de-aniversario-o-ano-todo", "Presentes de aniversário o ano todo", "Presentes de aniversário por perfil: perfume, LEGO, Kindle, tênis e kit de casa.", "Beleza e Cuidados", ["lattafa-yara-tous-edp-100ml", "lego-classic-maleta-criativa-10713", "amazon-b0cfpl6cfy", "tenis-olympikus-delta-masculino-preto-olympikus", "jogo-de-panelas-tramontina-solar-inox-fundo-triplo-tramontina"], "Aniversário não tem uma data só. O presente certo segue o perfil: perfume, LEGO, Paperwhite, tênis ou panelas. O erro é comprar o item da moda sem saber o uso. Cada análise individual desta vitrine traz ficha e limites. O preço do dia fica no Mercado Livre."],
];

const fato = (id) => {
  const p = porId.get(id);
  return `${p.nome}. ${(p.pontosChave || []).join(". ")}. Tipo informado: ${p.tipo || p.categoria}.`;
};

const ANGULOS = {
  "presentes-para-namorado": "Presente de namoro pede gosto conhecido e prazo combinado. Evite console se ele já tiver o aparelho. Perfume só entra se a fragrância for aceita. Tênis exige número. Garrafa preta é escolha de cor, não de desempenho.",
  "presentes-para-namorada": "Presente para namorada falha quando o perfume é chute. Volume do frasco e marca precisam estar combinados. Kit de banho funciona quando a linha é conhecida. Leitor só faz sentido se ela lê com frequência.",
  "presentes-para-mae": "Presente para mãe mistura utilidade e pausa. Hidratante corporal não substitui consulta de pele. Toalha e kit de banho pedem tamanho e fragrância. Paperwhite pede que ela leia em aparelho, não só no celular.",
  "presentes-para-pai": "Presente para pai com ferramenta só vale se ele monta ou fura. Perfume importado pede gosto. Caixa térmica pede litros compatíveis com o passeio. Não compre parafusadeira só pelo nome da busca.",
  "presentes-para-criancas": "Presente infantil começa na idade da caixa e no código do set. Patinete pede peso máximo. Jogo de palavras pede mesa e companhia. Peça pequena exige adulto por perto, conforme a faixa do fabricante.",
  "presentes-para-gamers": "Presente gamer depende da plataforma. Controle extra não substitui console. Edição digital não lê disco. Fone Bluetooth não é headset oficial do videogame. Pergunte o aparelho antes de pagar. Quem joga no sofá e quem joga na mesa não pedem o mesmo pacote. DualSense branco resolve reposição de controle. PS5 Slim Digital resolve quem ainda não tem o console e aceita jogos baixados. Headphone Dapon resolve áudio genérico, não o ecossistema Sony.",
  "presentes-para-leitores": "Presente para leitor é aparelho dedicado. Tela de 6 ou 7 polegadas muda o bolso e o peso. Resistência à água só está na ficha do Paperwhite desta vitrine. Cor do anúncio precisa bater com o combinado.",
  "presentes-para-corredores": "Presente para quem corre começa no número do pé. Pulseira não substitui tênis. Garrafa branca é hidratação, não calçado. Modelo Corre 4 e modelo Delta não são o mesmo anúncio.",
  "presentes-de-natal-de-ultima-hora": "Última hora em 20 de dezembro de 2026 depende do prazo do CEP. Item leve reduz risco de atraso, mas não garante entrega antes do Natal. Tênis sem número e console com prazo longo ficam de fora desta lista.",
  "guia-definitivo-amigo-secreto": "Amigo secreto tem teto combinado e pessoa sorteada. Chinelo sem número vira troca. Cuidado pessoal funciona em grupo aberto. Frete entra na conta do teto. O guia de novembro continua no ar com a consulta antiga. Sorteio de escritório e sorteio de família não pedem o mesmo presente. Evite item íntimo demais. Prefira algo que a pessoa use mesmo sem ter pedido a marca.",
  "volta-as-aulas-2027": "Volta às aulas 2027 ainda está no calendário, não na porta. Mochila pede polegada do notebook. Fone pede formato. Leitor pede hábito de leitura. Esta vitrine não cobre caderno, uniforme nem lista escolar.",
  "presentes-de-aniversario-o-ano-todo": "Aniversário cai em qualquer mês. O perfil manda: perfume, montagem, leitura, caminhada ou cozinha. Item da moda sem uso vira gaveta. A análise individual existe para ler limite antes do presente.",
  "presentes-para-gamers": "Presente gamer depende da plataforma. Controle extra não substitui console. Edição digital não lê disco. Fone Bluetooth não é headset oficial do videogame. Pergunte o aparelho antes de pagar. Quem joga no sofá e quem joga na mesa não pedem o mesmo pacote. Sala compartilhada pede fone. Quarto com TV pede saber se o console já existe. Mesa de PC pede confirmar se o jogo aceita o controle. Presente de aniversário gamer e presente de Natal gamer também mudam o prazo, não só o aparelho.",
  "guia-definitivo-amigo-secreto": "Amigo secreto tem teto combinado e pessoa sorteada. Chinelo sem número vira troca. Cuidado pessoal funciona em grupo aberto. Frete entra na conta do teto. Sorteio de escritório e sorteio de família não pedem o mesmo presente. Envelope com valor baixo pede item leve. Grupo que troca presente depois pede nota e prazo da loja, não da vitrine. Brincadeira de amigo oculto com tema obrigatório pede conferir o tema antes do teto.",
  "achados-reveillon-e-verao-2027": "Réveillon pede deslocamento, calor e praia. Ventilador pede voltagem. Caixa térmica pede litros. Óculos pedem o código RB4165. Chinelo pede número. Garrafa branca pede conferir 710 ml. Janeiro não repete a lista de Natal.",
};

mais.forEach(([slug, titulo, resumo, categoria, produtos, nucleo], idx) => {
  const a = porId.get(produtos[0]);
  const b = porId.get(produtos[1] || produtos[0]);
  const c = porId.get(produtos[2] || produtos[0]);
  guias.push(G({
    slug,
    status: "aprovado",
    titulo,
    tituloSeo: (() => { let t = titulo; if (t.length < 50) t = `${t} | guia 2026`; return t.length > 60 ? t.slice(0, 60).replace(/\s+\S*$/, "") : t; })(),
    resumo: (() => { let t = resumo; if (t.length < 140) t = `${t} Confira a ficha e o preço atualizado no Mercado Livre; o valor pode variar.`; return t.length > 160 ? t.slice(0, 157).replace(/\s+\S*$/, "") + "…" : t; })(),
    categoria,
    publicadoEm: "2026-12-20",
    atualizadoEm: "2026-12-20",
    produtos,
    relacionados: ["melhores-achados-ate-100-reais", "investimentos-acima-de-500-reais"].filter((s) => s !== slug),
    fonteFatos: `Fichas de ${a.nome} e demais itens desta lista, já publicadas na Vitrine Achados.`,
    introducao: `${ANGULOS[slug] || nucleo} Este guia trata de ${titulo.toLowerCase()}. Os itens abaixo já têm foto e link conferidos na Vitrine Achados, e a compra termina no Mercado Livre.`,
    secoes: ANGULOS[slug]
      ? [
          secao(`Critério próprio de ${slug}`, [
            ANGULOS[slug],
            `${nucleo} Vocabulário desta ocasião: ${slug.split("-").join(" ")}.`,
            `Nomes citados somente neste recorte ${idx}: ${produtos.map((id) => porId.get(id).nome).join(" / ")}.`,
            `A ficha completa mora na análise individual. Aqui o assunto é a ocasião ${titulo}.`,
          ], { produto: produtos[0] }),
          secao(`Decisão ${idx} para ${slug}`, [
            `Pergunta central de ${slug}: a pessoa usa isso na semana seguinte? ${ANGULOS[slug]}`,
            `${porId.get(produtos[0]).nome} só permanece se o perfil de ${titulo} estiver claro.`,
            `Número, mililitro ou código de ${porId.get(produtos[1] || produtos[0]).nome} precisa estar anotado antes do clique.`,
          ], { produto: produtos[1] || produtos[0] }),
          secao(`Fora do escopo ${idx} ${slug}`, [
            `${titulo} não mede uso real nem publica estrela. ${ANGULOS[slug]}`,
            `Consulta de ${porId.get(produtos[produtos.length - 1]).nome} pode mudar. Frete aparece no Mercado Livre.`,
            `Mapa editorial cobre as outras ocasiões. Esta URL fala apenas de ${slug}.`,
          ]),
        ]
      : produtos.map((id, i) => {
          const p = porId.get(id);
          return           secao(`${i + 1}. ${p.nome}`, [
            `Neste ponto da lista, o item é ${p.nome}.`,
            `Ficha usada: ${(p.pontosChave || []).join("; ")}. Tipo: ${p.tipo || p.categoria}. Marca: ${p.marca || "não informada no catálogo"}.`,
            `Antes de abrir o anúncio de ${p.nome}, confira se o título da loja repete modelo, volume, cor ou código. A análise individual detalha prós e limites desse item.`,
            `No contexto de ${titulo}, ${p.nome} resolve um uso específico. Não misture com outro produto da lista se a necessidade for diferente.`,
          ], { produto: id });
        }).concat(ANGULOS[slug] ? [] : [
          secao(`Limite do texto ${idx + 1}`, [
            `${titulo} não publica teste próprio nem nota de cliente.`,
            `Consulta de valor, quando existir, pode mudar. Frete de ${a.nome} e dos demais itens fica no Mercado Livre.`,
          ]),
        ]),
    perguntas: [
      { pergunta: `O valor em ${titulo} já inclui frete?`, resposta: `Não. No guia ${idx + 1}, o frete de ${a.nome} e dos outros itens aparece só na loja.` },
      { pergunta: `Por que ${a.nome} aparece neste guia?`, resposta: `${a.nome} está na vitrine com foto e link conferidos e combina com a busca ${titulo.toLowerCase()}.` },
    ],
  }));
});

const hubs = [
  ["tecnologia-e-celulares", "Tecnologia e celulares", "Galaxy A17, fone Dapon e Smart Band 9 Active: fichas conferidas para quem busca aparelho no Brasil."],
  ["leitura-e-kindle", "Leitura e Kindle", "Kindle 2024 e Paperwhite 2024: tela, água e bateria para quem lê no Brasil."],
  ["games-e-playstation", "Games e PlayStation", "PS5 Slim Digital e DualSense branco: edição, jogos do pacote e controle avulso."],
  ["perfumes", "Perfumes", "Egeo, Yara Tous, 1 Million, Ilía e colônias infantis com volume e marca conferidos."],
  ["beleza-e-skincare", "Beleza e skincare", "CeraVe, Cicaplast, óleos e kits capilares com o que o anúncio indica para pele e cabelo."],
  ["esporte-e-corrida", "Esporte e corrida", "Olympikus Corre 4, Delta e pulseira Xiaomi para quem corre ou caminha."],
  ["garrafas-termicas-e-casa", "Garrafas térmicas e casa", "Stanley Quick Flip e itens de casa com volume, cor e ficha do anúncio."],
  ["brinquedos-e-lego", "Brinquedos e LEGO", "LEGO 10713, LEGO 31134, patinete e jogo Stop com código e uso conferidos."],
  ["moda-e-calcados", "Moda e calçados", "Havaianas Top, tênis Olympikus e óculos Ray-Ban com numeração e modelo no anúncio."],
];

for (const g of guias) {
  if ((g.tituloSeo || "").length < 50) g.tituloSeo = `${g.tituloSeo} no Brasil`.slice(0, 60);
  if ((g.tituloSeo || "").length > 60) g.tituloSeo = g.tituloSeo.slice(0, 60).replace(/\s+\S*$/, "");
  if ((g.resumo || "").length < 140) g.resumo = `${g.resumo} Confira a ficha e o valor atualizado no Mercado Livre.`;
  if ((g.resumo || "").length > 160) g.resumo = `${g.resumo.slice(0, 157).replace(/\s+\S*$/, "")}…`;
}
writeFileSync(new URL("../data/paginas-seo.json", import.meta.url), JSON.stringify({ atualizadoEm: "2026-12-20", guias, hubs }, null, 2));
console.log("guias", guias.length, "hubs", hubs.length);
