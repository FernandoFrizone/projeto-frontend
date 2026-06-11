// js/app.js

const categoriasPTBR = {
  beauty: "Beleza",
  fragrances: "Perfumes",
  furniture: "Móveis",
  groceries: "Supermercado",
  "home-decoration": "Decoração para Casa",
  "kitchen-accessories": "Acessórios de Cozinha",
  laptops: "Notebooks",
  "mens-shirts": "Camisas Masculinas",
  "mens-shoes": "Calçados Masculinos",
  "mens-watches": "Relógios Masculinos",
  "mobile-accessories": "Acessórios para Celular",
  motorcycle: "Motocicletas",
  "skin-care": "Cuidados com a Pele",
  smartphones: "Smartphones",
  "sports-accessories": "Artigos Esportivos",
  sunglasses: "Óculos de Sol",
  tablets: "Tablets",
  tops: "Roupas Superiores",
  vehicle: "Veículos",
  "womens-bags": "Bolsas Femininas",
  "womens-dresses": "Vestidos Femininos",
  "womens-jewellery": "Joias Femininas",
  "womens-shoes": "Calçados Femininos",
  "womens-watches": "Relógios Femininos",
};

function traduzirCategoria(slug) {
  return categoriasPTBR[slug] || slug.replace("-", " ");
}
function formatarMoeda(valor) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

let todosProdutos = [];
let exibindoFavoritos = false;
let categoriaAtual = "";
let paginaAtual = 1;
const ITENS_POR_PAGINA = 12;
let produtosFiltradosGeral = [];

const containerProdutos = document.getElementById("container-produtos");
const inputBusca = document.getElementById("input-busca");
const selectOrdenacao = document.getElementById("select-ordenacao");
const tituloSecao = document.getElementById("titulo-secao");
const infoPaginacao = document.getElementById("info-paginacao");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const homeBanners = document.getElementById("home-banners");

// Ao carregar a página, a tela de "Spinner" já está aparecendo no HTML
document.addEventListener("DOMContentLoaded", async () => {
  // Busca os dados (Isso demora alguns milissegundos dependendo da internet)
  todosProdutos = await fetchProdutos();
  await carregarCategorias();
  atualizarInterface();
  renderizarCarrinho();

  // Depois que a API carregou tudo, a gente esconde o Spinner de forma elegante
  document.getElementById("loading-spinner").classList.add("d-none");
});

// --- NOVO: Função para exibir Toasts (Balõezinhos de Notificação) ---
function mostrarToast(mensagem, corBootstrap) {
  const container = document.getElementById("toast-container");

  // Cria o HTML do balãozinho
  const toast = document.createElement("div");
  toast.className = `toast align-items-center text-bg-${corBootstrap} border-0 show shadow-lg mb-2`;
  toast.setAttribute("role", "alert");
  toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body fw-bold fs-6">${mensagem}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;

  // Adiciona na tela
  container.appendChild(toast);

  // Destrói o elemento depois de 3 segundos para não acumular memória
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

async function carregarCategorias() {
  const categorias = await fetchCategorias();
  const sidebar = document.getElementById("lista-categorias-sidebar");

  const optionTodas = document.createElement("a");
  optionTodas.className = "list-group-item list-group-item-action fw-bold";
  optionTodas.textContent = "Todas as Categorias";
  optionTodas.onclick = () => aplicarFiltroCategoriaSidebar("");
  sidebar.appendChild(optionTodas);

  categorias.forEach((cat) => {
    const valorCategoria = cat.slug || cat;
    const nomeTraduzido = traduzirCategoria(valorCategoria);

    const link = document.createElement("a");
    link.className = "list-group-item list-group-item-action text-capitalize";
    link.textContent = nomeTraduzido;
    link.onclick = () => aplicarFiltroCategoriaSidebar(valorCategoria);
    sidebar.appendChild(link);
  });
}

function aplicarFiltroCategoriaSidebar(valorCategoria) {
  categoriaAtual = valorCategoria;
  paginaAtual = 1;
  inputBusca.value = "";
  exibindoFavoritos = false;
  document.getElementById("btn-todos").classList.add("d-none");
  document.getElementById("btn-favoritos").classList.remove("d-none");

  atualizarInterface();
  voltarParaLista();

  const offcanvasEl = document.getElementById("sidebarCategorias");
  const offcanvas = bootstrap.Offcanvas.getInstance(offcanvasEl);
  if (offcanvas) offcanvas.hide();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function atualizarInterface() {
  let listaAtual = exibindoFavoritos ? getFavoritos() : todosProdutos;

  const termo = inputBusca.value.toLowerCase();
  if (termo)
    listaAtual = listaAtual.filter((p) =>
      p.title.toLowerCase().includes(termo),
    );
  if (categoriaAtual)
    listaAtual = listaAtual.filter((p) => p.category === categoriaAtual);

  const ordem = selectOrdenacao.value;
  if (ordem === "asc") listaAtual.sort((a, b) => a.price - b.price);
  else if (ordem === "desc") listaAtual.sort((a, b) => b.price - a.price);

  produtosFiltradosGeral = listaAtual;

  const totalPaginas = Math.ceil(
    produtosFiltradosGeral.length / ITENS_POR_PAGINA,
  );
  if (paginaAtual > totalPaginas && totalPaginas > 0)
    paginaAtual = totalPaginas;
  if (totalPaginas === 0) paginaAtual = 1;

  const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA;
  const fim = inicio + ITENS_POR_PAGINA;
  const produtosPagina = produtosFiltradosGeral.slice(inicio, fim);

  const isHome =
    !termo && !categoriaAtual && !exibindoFavoritos && paginaAtual === 1;
  if (isHome) {
    homeBanners.classList.remove("d-none");
    tituloSecao.innerText = "Recomendações para Você";
  } else {
    homeBanners.classList.add("d-none");
    if (exibindoFavoritos) tituloSecao.innerText = "Meus Produtos Favoritos ⭐";
    else if (categoriaAtual)
      tituloSecao.innerText = `Categoria: ${traduzirCategoria(categoriaAtual)}`;
    else if (termo) tituloSecao.innerText = `Resultados para "${termo}"`;
    else tituloSecao.innerText = "Todos os Produtos";
  }

  renderProdutos(produtosPagina);
  atualizarBotoesPaginacao(totalPaginas);
}

function renderProdutos(produtos) {
  containerProdutos.innerHTML = "";
  if (produtos.length === 0) {
    containerProdutos.innerHTML =
      '<div class="col-12 text-center mt-5"><h4 class="text-muted">Nenhum produto encontrado.</h4></div>';
    return;
  }

  produtos.forEach((produto) => {
    const favoritado = isFavorito(produto.id);
    const card = document.createElement("div");
    card.className = "col-md-3 mb-4";

    card.innerHTML = `
            <div class="card h-100 shadow-sm produto-card-link bg-white border-0">
                <div onclick="abrirProduto(${produto.id})" style="cursor:pointer">
                    <img src="${produto.thumbnail}" class="card-img-top p-3 bg-light" alt="${produto.title}" style="height: 200px; object-fit: contain;">
                    <div class="card-body pb-0">
                        <span class="text-muted small text-capitalize d-block mb-1">${traduzirCategoria(produto.category)}</span>
                        <h6 class="card-title text-truncate fw-bold" title="${produto.title}">${produto.title}</h6>
                        <h4 class="card-text text-dark mb-3">${formatarMoeda(produto.price)}</h4>
                    </div>
                </div>
                
                <div class="card-footer bg-white border-0 pt-0 mt-auto d-flex flex-column gap-2">
                    <div class="d-flex justify-content-between">
                        <button class="btn btn-sm ${favoritado ? "btn-warning" : "btn-outline-secondary text-dark"} w-100" onclick="acaoFavorito(${produto.id})">
                            ${favoritado ? "⭐ Favorito" : "☆ Favoritar"}
                        </button>
                    </div>
                    <button class="btn btn-warning btn-sm w-100 rounded-pill shadow-sm fw-bold" onclick="acaoAdicionarCarrinho(${produto.id})">
                        Adicionar ao Carrinho
                    </button>
                </div>
            </div>
        `;
    containerProdutos.appendChild(card);
  });
}

function acaoFavorito(id) {
  const produto =
    todosProdutos.find((p) => p.id === id) ||
    getFavoritos().find((p) => p.id === id);
  if (produto) {
    toggleFavorito(produto);
    atualizarInterface();

    // NOVO: Chama o Toast em vez de não dar feedback nenhum
    if (isFavorito(produto.id)) {
      mostrarToast("⭐ Produto guardado nos favoritos!", "warning");
    } else {
      mostrarToast("Produto removido dos favoritos.", "secondary");
    }
  }
}

function acaoAdicionarCarrinho(id) {
  const produto =
    todosProdutos.find((p) => p.id === id) ||
    getFavoritos().find((p) => p.id === id);
  if (produto) {
    adicionarAoCarrinho(produto);
    renderizarCarrinho();

    // NOVO: Chama o Toast de sucesso em vez de abrir aquela janela lateral chata
    mostrarToast("🛒 Adicionado ao carrinho com sucesso!", "success");
  }
}

function atualizarBotoesPaginacao(totalPaginas) {
  infoPaginacao.innerText = `Página ${paginaAtual} de ${totalPaginas || 1}`;
  btnPrev.disabled = paginaAtual === 1;
  btnNext.disabled = paginaAtual >= totalPaginas || totalPaginas === 0;
}

btnPrev.addEventListener("click", () => {
  if (paginaAtual > 1) {
    paginaAtual--;
    atualizarInterface();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});
btnNext.addEventListener("click", () => {
  paginaAtual++;
  atualizarInterface();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

[inputBusca, selectOrdenacao].forEach((elemento) => {
  elemento.addEventListener("input", () => {
    paginaAtual = 1;
    atualizarInterface();
  });
});

document.getElementById("btn-favoritos").addEventListener("click", (e) => {
  exibindoFavoritos = true;
  e.target.classList.add("d-none");
  document.getElementById("btn-todos").classList.remove("d-none");
  paginaAtual = 1;
  atualizarInterface();
  voltarParaLista();
});
document.getElementById("btn-todos").addEventListener("click", (e) => {
  exibindoFavoritos = false;
  e.target.classList.add("d-none");
  document.getElementById("btn-favoritos").classList.remove("d-none");
  paginaAtual = 1;
  atualizarInterface();
  voltarParaLista();
});

// --- CARRINHO E CHECKOUT (SIMULADO / MOCK) ---
function renderizarCarrinho() {
  const carrinho = getCarrinho();
  const divItens = document.getElementById("itens-carrinho");
  const spanContador = document.getElementById("contador-carrinho");
  const spanTotal = document.getElementById("total-carrinho");

  divItens.innerHTML = "";
  let total = 0;
  let totalItens = 0;

  if (carrinho.length === 0) {
    divItens.innerHTML =
      '<p class="text-muted mt-3 p-3 text-center">Seu carrinho está vazio.</p>';
  } else {
    carrinho.forEach((item) => {
      total += item.price * item.quantidade;
      totalItens += item.quantidade;
      divItens.innerHTML += `
                <div class="d-flex align-items-center mb-3 border-bottom pb-3 px-2">
                    <img src="${item.thumbnail}" style="width: 50px; height: 50px; object-fit: contain;" class="me-2 bg-light rounded">
                    <div class="flex-grow-1">
                        <h6 class="mb-0 fs-6 text-truncate" style="max-width: 130px;" title="${item.title}">${item.title}</h6>
                        <small class="text-success fw-bold">${formatarMoeda(item.price)}</small>
                    </div>
                    <div class="d-flex align-items-center mx-2 border rounded">
                        <button class="btn btn-sm btn-light px-2 py-0 border-end" onclick="alterarQtdUI(${item.id}, -1)">-</button>
                        <span class="px-2 small fw-bold">${item.quantidade}</span>
                        <button class="btn btn-sm btn-light px-2 py-0 border-start" onclick="alterarQtdUI(${item.id}, 1)">+</button>
                    </div>
                    <button class="btn btn-sm btn-outline-danger border-0" onclick="removerDoCarrinhoUI(${item.id})">🗑️</button>
                </div>
            `;
    });
  }
  spanContador.innerText = totalItens;
  spanTotal.innerText = formatarMoeda(total);
}

window.alterarQtdUI = function (id, delta) {
  alterarQuantidadeProduto(id, delta);
  renderizarCarrinho();
};
window.removerDoCarrinhoUI = function (id) {
  removerDoCarrinho(id);
  renderizarCarrinho();
};

// NOVO: Esta função agora abre o Modal em vez de finalizar direto
window.abrirCheckout = function () {
  const carrinho = getCarrinho();
  if (carrinho.length === 0) {
    alert("Adicione produtos ao carrinho primeiro.");
    return;
  }

  // Calcula o total para exibir no botão verde do Modal
  const total = carrinho.reduce(
    (acc, item) => acc + item.price * item.quantidade,
    0,
  );
  document.getElementById("checkout-total-exibicao").innerText =
    formatarMoeda(total);

  // Fecha a aba lateral do carrinho
  const offcanvasEl = document.getElementById("offcanvasCarrinho");
  const offcanvas = bootstrap.Offcanvas.getInstance(offcanvasEl);
  if (offcanvas) offcanvas.hide();

  // Abre o Modal com o formulário
  const modal = new bootstrap.Modal(document.getElementById("modalCheckout"));
  modal.show();
};

// NOVO: O interceptador do formulário de pagamento (O Mock)
document
  .getElementById("form-checkout")
  .addEventListener("submit", function (event) {
    // 1. O método preventDefault impede que a página recarregue (não tenta enviar para um backend)
    event.preventDefault();

    // 2. Cria um código falso de pedido
    const numPedido = Math.floor(Math.random() * 1000000);

    // 3. Esconde o modal
    const modalEl = document.getElementById("modalCheckout");
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();

    // 4. Limpa a memória do navegador e atualiza a interface
    limparCarrinho();
    renderizarCarrinho();

    // 5. Dá o feedback final de Sucesso!
    alert(
      `🎉 PAGAMENTO APROVADO!\n\nDados do formulário validados com sucesso no Front-End.\nO seu número de pedido é: #${numPedido}\nObrigado por comprar na Digital Click!`,
    );

    // Volta pra tela principal
    irParaHome();

    // Limpa os campos do formulário para a próxima compra
    document.getElementById("form-checkout").reset();
  });

window.finalizarCompraImediata = function () {
  // Atalho apenas para o botão secundário na página do produto
  adicionarAoCarrinho(todosProdutos[0]); // Simulação rápida
  abrirCheckout();
};

function abrirProduto(id) {
  const produto =
    todosProdutos.find((p) => p.id === id) ||
    getFavoritos().find((p) => p.id === id);
  if (!produto) return;

  document.getElementById("view-lista-produtos").classList.add("d-none");
  document.getElementById("view-detalhe-produto").classList.remove("d-none");

  const imgPrincipal = document.getElementById("detalhe-imagem");
  imgPrincipal.src =
    produto.images && produto.images.length > 0
      ? produto.images[0]
      : produto.thumbnail;

  const galeria = document.getElementById("detalhe-galeria");
  galeria.innerHTML = "";

  if (produto.images && produto.images.length > 1) {
    produto.images.forEach((imgSrc, index) => {
      const imgMini = document.createElement("img");
      imgMini.src = imgSrc;
      imgMini.className = `miniatura-galeria ${index === 0 ? "ativa" : ""}`;
      imgMini.onclick = () => {
        imgPrincipal.src = imgSrc;
        document
          .querySelectorAll(".miniatura-galeria")
          .forEach((el) => el.classList.remove("ativa"));
        imgMini.classList.add("ativa");
      };
      galeria.appendChild(imgMini);
    });
  }

  document.getElementById("detalhe-titulo").innerText = produto.title;
  document.getElementById("detalhe-marca").innerText =
    `Marca: ${produto.brand || "Genérica"}`;
  const ratingStar = produto.rating
    ? `⭐⭐⭐⭐⭐ ${produto.rating} / 5`
    : "Sem avaliações";
  document.getElementById("detalhe-rating").innerText = ratingStar;
  document.getElementById("detalhe-preco").innerText = formatarMoeda(
    produto.price,
  );
  document.getElementById("detalhe-descricao").innerText = produto.description;

  document.getElementById("btn-add-carrinho-detalhe").onclick = () => {
    acaoAdicionarCarrinho(produto.id);
  };

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function voltarParaLista() {
  document.getElementById("view-detalhe-produto").classList.add("d-none");
  document.getElementById("view-lista-produtos").classList.remove("d-none");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function irParaHome() {
  document.getElementById("input-busca").value = "";
  document.getElementById("select-ordenacao").value = "";
  categoriaAtual = "";
  paginaAtual = 1;
  exibindoFavoritos = false;
  document.getElementById("btn-todos").classList.add("d-none");
  document.getElementById("btn-favoritos").classList.remove("d-none");
  atualizarInterface();
  voltarParaLista();
}
