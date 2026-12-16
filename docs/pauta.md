# Pauta de conteúdo (motor orgânico)

Fila priorizada de guias e respostas. Origem: pesquisa de 20–21/10/2026 em resultados
de busca brasileiros (sem volumes inventados; demanda medida qualitativamente pela
quantidade de páginas, editoras e fóruns tratando o tema).

Regras para qualquer conteúdo novo (o build barra o que não cumprir — `src/lib/guias.mjs`):
- só fatos do anúncio oficial, do fabricante ou de fonte citada em `fontes`;
- nada de "testamos", preço, desconto, nota, "mais vendido" ou promessa absoluta;
- mínimo 350 palavras, 2+ seções, resumo de 80–180 caracteres, `status: "aprovado"`;
- não repetir descrições de produto nem outros guias (sobreposição > 35% é barrada);
- medicamento veterinário: só o que está na bula/anúncio, sempre remetendo ao veterinário.

| # | Pauta | Situação | Por quê |
|---|---|---|---|
| 1 | Fire TV Stick HD novo: o que precisa, apps, Vega OS, sem apps de fora da loja | **Publicado** (`fire-tv-stick-hd-o-que-saber`) | Modelo novo, intenção alta, portais cobrem pouco a parte prática |
| 2 | Echo Dot × Fire TV Stick + Alexa+ | **Publicado/atualizado** (`echo-dot-ou-fire-tv-stick`) | Alexa+ chegou ao Brasil em 06/2026 |
| 3 | Sanduicheira Cadence Click: bivolt?, potência, consumo, limpeza | **Publicado** (`sanduicheira-cadence-click-127v`) | Concorrência fraca, dúvidas objetivas |
| 4 | CeraVe × Cicaplast + FAQ (perfume, bebês, uso conjunto) | **Publicado/ampliado** | Demanda confirmada, farmácias dominam |
| 5 | Echo Dot 5ª geração × Echo Dot Max × Echo Pop | Pendente — só quando os outros modelos estiverem no catálogo com link conferido. Reavaliada em 18/11/2026: **não publicada** — o catálogo só tem o Echo Dot (amazon-b09b8vgcr8); Echo Dot Max e Echo Pop não estão em `data/catalogo.json`, e um comparativo sem os produtos publicados não ajuda a decidir a compra | Muita demanda; precisa dos produtos publicados |
| 6 | Potes Electrolux 12 peças: micro-ondas, freezer, lava-louças | **Publicado** (`potes-electrolux-12-pecas-micro-ondas-freezer`, 04/11) — fontes: [Electrolux — ficha do conjunto de 12 potes de plástico](https://content.electrolux.com.br/brasil/electrolux/conjunto-potes-hermeticos-de-plastico-12unid/index.html?v=BaYTg4), [Loja oficial Electrolux — 12 unidades cinza](https://loja.electrolux.com.br/potes-hermeticos-de-plastico-cinza-com-12-unidades/p). Fatos usados: micro-ondas até 3 min sem tampa, não usar na função grelhar, freezer até -20 °C, geladeira, lava-louças, polipropileno livre de BPA, anel de silicone, registro de data, empilháveis. Ressalvas: as páginas oficiais não citam o código A23122901 (a loja usa a referência 41046086) e divergem na lista de medidas, por isso o guia não lista medidas por pote nem capacidades; não há informação oficial sobre forno, e o guia diz isso. Elseve (pauta 8) ficou para depois: nenhuma página oficial da L'Oréal Paris encontrada nesta execução | Perguntas objetivas, quase sem concorrência |
| 7 | Bravecto comprimido: o que diz o fabricante (faixa de peso, 12 semanas, contraindicações) | **Publicado** (`bravecto-comprimido-o-que-diz-o-fabricante`, 28/10) — fontes: [MSD Saúde Animal — Bravecto](https://www.msd-saude-animal.com.br/produto/bravecto/), [br.bravecto.com — comprimidos](https://br.bravecto.com/bravecto-comprimidos-caes/), [br.bravecto.com — perguntas frequentes](https://br.bravecto.com/perguntas-frequentes/). Faixas de peso só das duas apresentações do catálogo (250 mg e 1000 mg); sem orientação de dose, sem reações adversas (não constam nas páginas oficiais lidas; o guia remete à bula da caixa e ao veterinário) | Demanda alta; risco: não dar orientação de dose |
| 8 | Elseve Óleo Extraordinário: úmido ou seco, proteção térmica | **Publicado** (`elseve-oleo-extraordinario-umido-ou-seco`, 11/11) — fontes: [L'Oréal Paris Brasil — página do produto](https://www.loreal-paris.com.br/elseve/oleo-extraordinario/oleo-extraordinario), [L'Oréal Paris Brasil — linha Óleo Extraordinário](https://www.loreal-paris.com.br/cuidados-com-o-cabelo/elseve/oleo-extraordinario) (o domínio oficial é `loreal-paris.com.br`, com hífen; por isso a busca de 04/11 não achou). Fatos usados: molhado ou seco, 3 a 4 pressões, sem enxágue, antes da escova ou como finalizador, protege até 230 °C (usar antes do calor), 6 óleos de flores, se adapta a todos os tipos (linha posicionada para cabelos secos), usos sugeridos (pré-shampoo, umectação, misturado a máscara/condicionador/creme de pentear). Fora do guia de propósito: alegações de marketing ("10x mais nutrição", "72 horas", "nº 1 do mundo") e a nota da página. As páginas não trazem ingredientes nem advertências: o guia remete à embalagem | Concorrência fraca; fatos do anúncio confirmam 230 °C |
| 9 | Xiaomi Smart Band 9 Active: funciona com iPhone? pode nadar? o que ela mede | **Publicado** (`xiaomi-smart-band-9-active-iphone-natacao-bateria`, 09/12) — fontes: [Xiaomi Brasil — visão geral](https://www.mi.com/br/product/xiaomi-smart-band-9-active/), [Xiaomi Brasil — especificações](https://www.mi.com/br/product/xiaomi-smart-band-9-active/specs/), [Xiaomi — FAQ oficial (inglês)](https://www.mi.com/global/support/faq/details/KA-512710/). Fatos usados: Android 8.0+/iOS 12.0+, Mi Fitness, BT 5.3; limitações no iOS (sem resposta a SMS, ícones padrão, app pode ser fechado em segundo plano); recusa mas não atende chamadas; 5 ATM (ISO 22810:2010) só piscina/água rasa, não banho quente/sauna/mergulho, resistência diminui com o tempo; 300 mAh, até 18 dias típico / 9 intenso / ~6 com todo o monitoramento (FAQ); recarga < 2 h; FC, SpO2, sono, estresse, ciclo — não é dispositivo médico; GPS/NFC não citados. **Divergência:** a descrição do catálogo ("segundo o anúncio": 200 mAh, cerca de uma semana) não bate com a ficha da Xiaomi (300 mAh, até 18 dias); o guia informa a ficha e pede para conferir o nome do modelo no anúncio. Reconferir o anúncio MLB47320998 e corrigir a descrição do catálogo se o anúncio trouxer 300 mAh. Fora do guia: a frase da FAQ sobre carregador compatível com REDMI Smart Band 2 (incoerente) | Dúvidas objetivas de compatibilidade e água; a Xiaomi tem página oficial em português |
| 10 | Umidificador G-Tech Allergy Free Dual × Dellamed Umi Pop: capacidade, limpeza, uso com água | Pendente (registrada em 02/12/2026) — ambos publicados (ML). Demanda: comparativos e "revisões" em sites brasileiros (ex.: "Allergy Free ou Dual?"). Em 16/12/2026 uma busca só trouxe farmácias, comparadores e resenhas, nenhuma página do fabricante. Falta achar página/manual **oficial** de cada fabricante antes de escrever; resenhas de terceiros não servem de fonte | Comparação direta entre dois produtos do catálogo |
| 11 | Philips OneBlade QP1425: molhado ou seco, troca de lâmina, pente ajustável | **Publicado** (`philips-oneblade-qp1425-molhado-seco-lamina`, 16/12) — fontes, todas da Philips Brasil: [página do QP1425/10](https://www.philips.com.br/c-p/QP1425_10/oneblade-face), [QP220/51](https://www.philips.com.br/c-p/QP220_51/oneblade-lamina-substituivel), [QP630/51](https://www.philips.com.br/c-p/QP630_51/lamina-substituivel-oneblade), artigos de suporte sobre uso molhado, tomada, troca de lâmina, limpeza e corpo, e página da garantia estendida (links no guia). Ressalvas: o manual em PDF não pôde ser aberto nesta execução; autonomia (30 min) e medida do pente (1 a 5 mm) vêm só do anúncio e estão atribuídas a ele; tempo de recarga e conteúdo exato da caixa não constam na página oficial, e o guia diz isso. As páginas da Philips divergem na garantia ("3 anos" × "até 3 anos" com registro): o guia informa as duas | Produto já citado em 2 guias de Black Friday, sem guia próprio |
| — | Omo 5 L e Logitech M170 | Respondidos como perguntas frequentes na página do produto | Demanda fraca em português |

**Execução semanal de 18/11/2026:** nenhum guia novo. A única pauta pendente (5) depende de produtos
que não estão no catálogo, e não há outra pauta pendente na fila. Para a próxima semana, é preciso
acrescentar pautas novas (com demanda verificada) ou conferir e cadastrar Echo Dot Max e Echo Pop.

**Execução semanal de 25/11/2026:** nenhum guia novo. A pauta 5 continua bloqueada: desde 22/11 (#2)
nenhum anúncio da Amazon aparece na vitrine (0 de 13 ofertas ativas, sem foto até a Creators API),
então Echo Dot, Echo Dot Max e Echo Pop não estão publicados. Não há outra pauta pendente na fila.
Build local (`SOMENTE_CONFIRMADOS=1`): 58/73 produtos, 10 guias publicados, 6 guias barrados por falta
de foto (Kindle, Echo × Fire TV, Fire TV Stick, Cadence, Galaxy A17, Elseve). Para voltar a publicar,
é preciso (a) pautas novas com demanda verificada sobre produtos do Mercado Livre já publicados, ou
(b) a credencial da Creators API para os produtos da Amazon voltarem ao site.

**Execução semanal de 02/12/2026:** nenhum guia novo. No início da execução não havia pauta pendente
com produtos publicados (a 5 segue bloqueada: 0 de 13 ofertas da Amazon ativas). Em vez de escrever
sobre tema escolhido na hora, foram registradas as pautas 9–11 (produtos do Mercado Livre já publicados,
fontes oficiais localizadas ou a localizar) para a próxima execução. Build local
(`SOMENTE_CONFIRMADOS=1`): 71/82 produtos, 18 guias publicados, 3 barrados por falta de foto
(Echo × Fire TV, Fire TV Stick, Cadence). `npm test`: 46/46.

**Execução semanal de 09/12/2026:** 1 guia novo (pauta 9, Smart Band 9 Active), só com fatos das páginas
oficiais da Xiaomi. Pautas 10 e 11 seguem pendentes (falta conferir página/manual oficial). Build local
(`SOMENTE_CONFIRMADOS=1`): 71/82 produtos, 19 guias publicados, 3 barrados por falta de foto
(Echo × Fire TV, Fire TV Stick, Cadence). `npm test`: 46/46.

**Execução semanal de 16/12/2026:** 1 guia novo (pauta 11, OneBlade QP1425/10). Pauta 10 segue sem fonte oficial
e a 5 segue bloqueada; a próxima execução precisa de pautas novas. Build local (`SOMENTE_CONFIRMADOS=1`):
71/82 produtos, 20 guias publicados, 3 barrados por falta de foto (Echo × Fire TV, Fire TV Stick, Cadence).
`npm test`: 46/46. O workflow "Conferir site público" falha desde 29/11 só na busca por "hidratante" (acha 1 produto).

Quando Shopee e Mercado Livre forem autorizados, os produtos dessas lojas entram no
build automaticamente (`programasConfirmados`), e esta pauta ganha os temas deles.
