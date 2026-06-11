# 📦 Digital Click - Catálogo de Produtos Interativo

Este é o projeto semestral de Front-End, focado na construção de uma aplicação web robusta, consumindo a API pública [DummyJSON](https://dummyjson.com/products). O projeto simula a experiência de um e-commerce real (estilo Amazon).

## 🚀 Tecnologias Utilizadas

* **HTML5** (Semântica e Estruturação)
* **CSS3 & Bootstrap 5** (Layout responsivo e componentes UI)
* **JavaScript Vanilla** (Lógica, manipulação de DOM e Fetch API)
* **LocalStorage** (Persistência de dados no navegador)

## 🎯 Funcionalidades Principais (Requisitos Obrigatórios Atendidos)

- [x] Listagem dinâmica de produtos em cards.
- [x] Busca e filtro em tempo real pelo título do produto.
- [x] Sistema de Favoritos com indicação visual.
- [x] Persistência de Favoritos utilizando `localStorage`.
- [x] Visão exclusiva para produtos favoritados.

## ⭐ Extensões e Bônus Implementados

Além do escopo inicial, a aplicação foi escalada para incluir:
- **Navegação SPA:** Tela de detalhes do produto rica com galeria de imagens.
- **Carrinho de Compras:** Adição de itens, controle de quantidade e cálculo de totais.
- **Mock de Checkout:** Formulário de simulação de pagamento com validações nativas do HTML5.
- **Paginação e Ordenação:** Produtos divididos por páginas e ordenáveis por preço.
- **Vitrine Home:** Banners de destaque dinâmicos para categorias.
- **UX Avançada:** Loading spinners ao carregar a API e Toasts (notificações) flutuantes.
- **Internacionalização:** Adaptação e formatação de valores para BRL (R$) e tradução automática do catálogo.

## 📂 Estrutura do Projeto

\`\`\`text
/projeto
├── index.html       # Estrutura principal
├── style.css        # Estilos customizados da vitrine e cards
├── README.md        # Documentação do projeto
└── js/
    ├── app.js       # Lógica principal de UI, filtros e regras de negócio
    ├── api.js       # Comunicação com a DummyJSON usando async/await
    └── storage.js   # Operações de CRUD no LocalStorage
\`\`\`

## 👨‍💻 Desenvolvido por
Alan Edilson Pacheco Avila 823130809
Diego Matheus Silva Santos 823144748
Levi Silva Neto 823149916
Nicolas Teixeira dos Santos 824147201
Fernando Frizone Alves Junior 82319688
