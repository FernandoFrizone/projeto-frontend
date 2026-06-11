// js/storage.js

// Usando localStorage pra não perder os dados se o professor der F5 na página
const CHAVE_FAVORITOS = "produtos_favoritos";
const CHAVE_CARRINHO = "carrinho_compras";

// --- FAVORITOS ---
function getFavoritos() {
  // Pega a string do localstorage e converte de volta pra array (se tiver null, retorna array vazio)
  return JSON.parse(localStorage.getItem(CHAVE_FAVORITOS)) || [];
}

function salvarFavoritos(favoritos) {
  localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(favoritos));
}

function toggleFavorito(produto) {
  let favoritos = getFavoritos();
  const index = favoritos.findIndex((fav) => fav.id === produto.id);

  // Se não achou na array, adiciona. Se achou, remove. Lógica simples e funciona.
  if (index === -1) {
    favoritos.push(produto);
  } else {
    favoritos.splice(index, 1);
  }
  salvarFavoritos(favoritos);
}

function isFavorito(id) {
  return getFavoritos().some((fav) => fav.id === id);
}

// --- CARRINHO ---
function getCarrinho() {
  return JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || [];
}

function salvarCarrinho(carrinho) {
  localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
}

function adicionarAoCarrinho(produto) {
  let carrinho = getCarrinho();
  const itemExistente = carrinho.find((item) => item.id === produto.id);

  // Se o cara já adicionou, só aumenta a qtd. Se não, joga o produto inteiro com qtd 1.
  if (itemExistente) {
    itemExistente.quantidade += 1;
  } else {
    carrinho.push({ ...produto, quantidade: 1 });
  }
  salvarCarrinho(carrinho);
}

function removerDoCarrinho(id) {
  let carrinho = getCarrinho();
  carrinho = carrinho.filter((item) => item.id !== id);
  salvarCarrinho(carrinho);
}

// Ajusta os botões de + e - do carrinho
function alterarQuantidadeProduto(id, delta) {
  let carrinho = getCarrinho();
  const item = carrinho.find((i) => i.id === id);
  if (item) {
    item.quantidade += delta;
    // Se baixar de 1, arranca do carrinho logo
    if (item.quantidade <= 0) {
      carrinho = carrinho.filter((i) => i.id !== id);
    }
  }
  salvarCarrinho(carrinho);
}

// Limpa tudo depois de "pagar"
function limparCarrinho() {
  localStorage.removeItem(CHAVE_CARRINHO);
}
