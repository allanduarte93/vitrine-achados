// Vitrine Achados — melhorias progressivas. Sem cookies e sem dados pessoais.
(function () {
  "use strict";
  var css = document.querySelector('link[rel="stylesheet"]');
  var raiz = css ? new URL("../", css.href) : new URL("/", location.href);

  var endpoint = document.body.getAttribute("data-endpoint");
  if (endpoint) {
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest && ev.target.closest("a[data-oferta]");
      if (!a) return;
      var payload = JSON.stringify({
        produto: a.getAttribute("data-produto"),
        loja: a.getAttribute("data-loja"),
        pagina: location.pathname,
        origem: document.referrer ? new URL(document.referrer).hostname : "",
      });
      try {
        if (navigator.sendBeacon) navigator.sendBeacon(endpoint, new Blob([payload], { type: "application/json" }));
        else fetch(endpoint, { method: "POST", body: payload, headers: { "Content-Type": "application/json" }, keepalive: true });
      } catch (e) { /* o clique segue para a loja de qualquer forma */ }
    });
  }

  var barra = document.querySelector(".barra-compra");
  var principal = document.querySelector("#ofertas a[data-oferta], .comp-grade a[data-oferta]");
  if (barra && principal && "IntersectionObserver" in window) {
    barra.classList.add("oculta");
    new IntersectionObserver(function (entradas) {
      var visivel = entradas[0].isIntersecting || entradas[0].boundingClientRect.top > window.innerHeight;
      barra.classList.toggle("oculta", visivel);
      barra.setAttribute("aria-hidden", visivel ? "true" : "false");
      Array.prototype.forEach.call(barra.querySelectorAll("a"), function (a) { a.tabIndex = visivel ? -1 : 0; });
    }).observe(principal);
  }

  var ligarFiltros = function (form) {
    form.hidden = false;
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-filtravel]"));
    cards.forEach(function (c, i) { c.setAttribute("data-ordem", i); });
    var aplicar = function () {
      var marcadas = form.querySelectorAll('input[name="loja"]:checked, input[type="hidden"][name="loja"]');
      var lojas = Array.prototype.map.call(marcadas, function (i) { return i.value; });
      var selCat = form.querySelector('select[name="categoria"]');
      var cat = selCat ? selCat.value : "";
      var selFaixa = form.querySelector('select[name="faixa"]');
      var faixa = selFaixa ? selFaixa.value : "";
      var selPerfil = form.querySelector('select[name="perfil"]');
      var perfil = selPerfil ? selPerfil.value : "";
      var ordem = form.querySelector('select[name="ordem"]').value;
      var visiveis = 0;
      cards.forEach(function (c) {
        var temLoja = (c.getAttribute("data-lojas") || "").split(" ").some(function (l) { return lojas.indexOf(l) > -1; });
        var temCat = !cat || c.getAttribute("data-categoria") === cat;
        var temFaixa = !faixa || c.getAttribute("data-faixa") === faixa;
        var temPerfil = !perfil || (c.getAttribute("data-perfil") || "").split(" ").indexOf(perfil) > -1;
        c.hidden = !(temLoja && temCat && temFaixa && temPerfil);
        if (!c.hidden) visiveis++;
      });
      cards.slice().sort(function (a, b) {
        if (ordem === "nome") return a.getAttribute("data-nome").localeCompare(b.getAttribute("data-nome"), "pt-BR");
        return a.getAttribute("data-ordem") - b.getAttribute("data-ordem");
      }).forEach(function (c) { c.parentNode.appendChild(c); });
      var cont = form.querySelector("[data-contagem]");
      if (cont) cont.textContent = visiveis + (visiveis === 1 ? " produto" : " produtos");
      var vazio = document.querySelector("[data-filtro-vazio]");
      if (vazio) vazio.hidden = visiveis !== 0;
    };
    form.addEventListener("change", aplicar);
    aplicar();
    return aplicar;
  };
  Array.prototype.forEach.call(document.querySelectorAll("[data-filtros]"), ligarFiltros);

  var norm = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
  var escapar = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var indicePromise = null;
  var carregarIndice = function () {
    if (!indicePromise) indicePromise = fetch(new URL("busca.json", raiz)).then(function (r) { return r.json(); });
    return indicePromise;
  };

  var campoTopo = document.getElementById("q");
  var caixaSug = document.getElementById("busca-sugestoes");
  if (campoTopo && caixaSug) {
    var pintar = function (termo) {
      var palavras = norm(termo).split(/\s+/).filter(Boolean);
      if (!palavras.length) { caixaSug.hidden = true; caixaSug.innerHTML = ""; return; }
      carregarIndice().then(function (dados) {
        var hits = [];
        (dados.produtos || []).forEach(function (p) {
          var alvo = norm([p.nome, p.nomeCurto, p.marca, p.categoria].join(" "));
          if (palavras.every(function (w) { return alvo.indexOf(w) > -1; })) hits.push({ tipo: "Análise", titulo: p.nomeCurto || p.nome, url: p.url });
        });
        (dados.guias || []).forEach(function (g) {
          var alvo = norm([g.titulo, g.resumo].join(" "));
          if (palavras.every(function (w) { return alvo.indexOf(w) > -1; })) hits.push({ tipo: "Guia", titulo: g.titulo, url: g.url });
        });
        (dados.hubs || []).forEach(function (h) {
          if (palavras.every(function (w) { return norm(h.nome).indexOf(w) > -1; })) hits.push({ tipo: "Hub", titulo: h.nome, url: h.url });
        });
        hits = hits.slice(0, 8);
        if (!hits.length) {
          caixaSug.innerHTML = '<p class="busca-vazia">Nada encontrado. Tente outro termo.</p>';
        } else {
          caixaSug.innerHTML = hits.map(function (h) {
            return '<a role="option" href="' + escapar(h.url) + '"><small>' + escapar(h.tipo) + "</small><span>" + escapar(h.titulo) + "</span></a>";
          }).join("");
        }
        caixaSug.hidden = false;
      }).catch(function () { caixaSug.hidden = true; });
    };
    campoTopo.addEventListener("input", function () { pintar(campoTopo.value); });
    campoTopo.addEventListener("focus", function () { if (campoTopo.value.trim()) pintar(campoTopo.value); });
    document.addEventListener("click", function (ev) {
      if (!caixaSug.contains(ev.target) && ev.target !== campoTopo) caixaSug.hidden = true;
    });
  }

  var resultados = document.querySelector("[data-resultados]");
  if (resultados) {
    var params = new URLSearchParams(location.search);
    var termo = (params.get("q") || "").trim();
    var campo = document.getElementById("q2");
    if (campo) campo.value = termo;
    var filtros = document.querySelector("[data-filtros-busca]");
    var ROTULO = { amazon: "Ver preço na Amazon", mercadolivre: "Ver oferta no Mercado Livre", shopee: "Ver preço na Shopee" };
    var rotuloPreco = function (loja) { return ROTULO[loja] || "Ver preço na loja"; };
    var ext = '<svg class="ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>';
    var card = function (p) {
      if (!p.imagem) return "";
      var unica = p.ofertas && p.ofertas.length === 1 ? p.ofertas[0] : null;
      var loja = function (o) { return '<span class="marca-loja ' + escapar(o.loja) + '"><i></i>' + escapar(o.nome) + "</span>"; };
      var acao = unica
        ? '<a class="btn btn-prim btn-loja" href="' + escapar(unica.url) + '" target="_blank" rel="sponsored nofollow noopener" data-oferta data-produto="' + escapar(p.id) + '" data-loja="' + escapar(unica.loja) + '">' + escapar(rotuloPreco(unica.loja)) + '<span class="sr"> (abre em nova aba)</span> ' + ext + "</a>" +
          '<a class="card-detalhes" href="' + escapar(p.url) + '">Ler a análise</a>'
        : '<a class="btn btn-prim" href="' + escapar(p.url) + '">Comparar ' + (p.ofertas || []).length + " lojas</a>";
      var w = p.imagemLargura || 600, h = p.imagemAltura || 600;
      var foto = '<img src="' + escapar(p.imagem) + '" alt="' + escapar(p.nome) + '" width="' + w + '" height="' + h + '" loading="lazy" decoding="async" referrerpolicy="no-referrer">';
      var linkFoto = p.imagemLink
        ? '<a class="card-img" href="' + escapar(p.imagemLink) + '" target="_blank" rel="sponsored nofollow noopener">' + foto + "</a>"
        : '<a class="card-img" href="' + escapar(p.url) + '" tabindex="-1" aria-hidden="true">' + foto + "</a>";
      return '<article class="card com-foto">' + linkFoto +
        '<div class="card-corpo"><span class="card-cat">' + escapar(p.categoria) + '</span><h3><a href="' + escapar(p.url) + '">' + escapar(p.nomeCurto || p.nome) + "</a></h3>" +
        (p.marca ? '<span class="card-marca">' + escapar(p.marca) + "</span>" : "") +
        (p.preco && p.precoEm ? '<span class="card-preco"><strong>' + (p.precoRotulo === "a-partir-de" ? "a partir de " : "") + p.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) + "</strong>" + (p.precoRotulo === "a-partir-de" ? "o preço pode mudar · consultado em " + new Date(p.precoEm).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Sao_Paulo" }) : "consultado em " + new Date(p.precoEm).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" })) + "</span>" : '<span class="card-preco"><small>Confira o preço atualizado no Mercado Livre</small></span>') +
        '<p class="aviso-preco">O preço pode variar no Mercado Livre.</p>' +
        '<p class="card-loja">' + (unica ? loja(unica) + "<span>compra concluída na loja</span>" : (p.ofertas || []).map(loja).join("")) + "</p>" + acao + "</div></article>";
    };
    carregarIndice().then(function (dados) {
      var lista = dados.produtos || [];
      if (!lista.length) {
        resultados.innerHTML = '<p class="vazio">Nossa vitrine está em curadoria: os primeiros produtos com link conferido aparecem aqui em breve.</p>';
        return;
      }
      var palavras = norm(termo).split(/\s+/).filter(Boolean);
      var achados = lista.filter(function (p) {
        var alvo = norm([p.nome, p.nomeCurto, p.marca, p.categoria, p.lojas.join(" ")].join(" "));
        return palavras.every(function (w) { return alvo.indexOf(w) > -1; });
      });
      var guias = (dados.guias || []).filter(function (g) {
        var alvo = norm([g.titulo, g.resumo].join(" "));
        return palavras.length && palavras.every(function (w) { return alvo.indexOf(w) > -1; });
      }).slice(0, 6);
      var mostrar = function () {
        var cat = filtros && filtros.querySelector('select[name="categoria"]') ? filtros.querySelector('select[name="categoria"]').value : "";
        var marcadas = filtros ? Array.prototype.map.call(filtros.querySelectorAll('input[name="loja"]:checked'), function (i) { return i.value; }) : null;
        var temLojas = filtros && filtros.querySelector('input[name="loja"]');
        var ordem = filtros ? filtros.querySelector('select[name="ordem"]').value : "padrao";
        var vis = achados.filter(function (p) {
          if (!p.imagem) return false;
          var okCat = !cat || p.categoriaSlug === cat;
          var okLoja = !temLojas || (p.ofertas || []).some(function (o) { return marcadas.indexOf(o.loja) > -1; });
          return okCat && okLoja;
        }).sort(function (a, b) {
          if (ordem === "nome") return a.nome.localeCompare(b.nome, "pt-BR");
          return Number(!!b.prioritario) - Number(!!a.prioritario) || a.nome.localeCompare(b.nome, "pt-BR");
        });
        var blocoGuias = guias.length ? '<div class="grade-guias busca-guias">' + guias.map(function (g) {
          return '<a class="card-guia" href="' + escapar(g.url) + '"><strong>' + escapar(g.titulo) + "</strong><span>" + escapar(g.resumo) + "</span></a>";
        }).join("") + "</div>" : "";
        if (!vis.length && !guias.length) {
          resultados.innerHTML = '<p class="vazio">Nenhum produto encontrado' + (termo ? " para “" + escapar(termo) + "”" : "") + '. Tente outro termo, ajuste os filtros ou <a href="./">veja todos</a>.</p>';
          return;
        }
        resultados.innerHTML = blocoGuias + '<p class="sub">' + vis.length + (vis.length === 1 ? " produto" : " produtos") + (termo ? " para “" + escapar(termo) + "”" : "") + "</p>" +
          '<div class="grade-prod">' + vis.map(card).join("") + "</div>";
      };
      if (filtros) { filtros.hidden = false; filtros.addEventListener("change", mostrar); }
      mostrar();
    }).catch(function () {
      resultados.innerHTML = '<p class="vazio">Não foi possível carregar a busca agora. Tente novamente em instantes.</p>';
    });
  }
})();
