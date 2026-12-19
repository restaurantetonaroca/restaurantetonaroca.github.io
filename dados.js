// Cardápio do Tô na Roça.
// local = aparece no cardápio do restaurante; delivery = aparece no delivery; precoDelivery = preço diferente no delivery (opcional).
// preco = preço de venda; custo = quanto custa para fazer (usado no lucro do financeiro).
window.TNR_CONFIG = {
  nome: "Tô na Roça",
  subtitulo: "Comida caseira e petisqueria",
  whatsapp: "5531993379425",
  taxaEntrega: 6,
  pedidoMinimo: 25,
  horario: "Ter a dom, das 11h às 22h",
  siteUrl: "https://restaurantetonaroca.github.io/"
};

// Versão do cardápio: aumente este número a cada mudança feita por aqui.
// Quando o número daqui for maior que o do banco, o cardápio do banco é trocado por este (mantendo os custos já preenchidos no app).
window.TNR_MENU_VERSAO = 6;

// Ordem das categorias no cardápio
window.TNR_CATEGORIAS = ["Prato feito", "Porções", "Cervejas", "Refrigerantes", "Outras bebidas", "Sobremesas"];

// Cardápio REAL (montado aos poucos com o Túlio)
window.TNR_MENU = [
  { id: "batatacheddar", cat: "Porções", nome: "Batata com cheddar e bacon", desc: "Porção", preco: 30.00, delivery: false },
  { id: "tilapia", cat: "Porções", nome: "Tilápia com fritas", desc: "Porção", preco: 69.90, delivery: false },
  { id: "skol600", cat: "Cervejas", nome: "Skol 600 ml", desc: "Garrafa 600 ml", preco: 9.99, delivery: false },
  { id: "brahma600", cat: "Cervejas", nome: "Brahma 600 ml", desc: "Garrafa 600 ml", preco: 11.00, delivery: false },
  { id: "original600", cat: "Cervejas", nome: "Original 600 ml", desc: "Garrafa 600 ml", preco: 12.00, delivery: false },
  { id: "spaten600", cat: "Cervejas", nome: "Spaten 600 ml", desc: "Garrafa 600 ml", preco: 13.00, delivery: false },
  { id: "stella600", cat: "Cervejas", nome: "Stella Artois 600 ml", desc: "Garrafa 600 ml", preco: 14.00, delivery: false },
  { id: "heineken600", cat: "Cervejas", nome: "Heineken 600 ml", desc: "Garrafa 600 ml", preco: 15.00, delivery: false },
  { id: "originallitrinho", cat: "Cervejas", nome: "Original litrinho", desc: "Litrinho", preco: 5.00, delivery: true },
  { id: "brahmadmlitrinho", cat: "Cervejas", nome: "Brahma Duplo Malte litrinho", desc: "Litrinho", preco: 5.00, delivery: true },
  { id: "spatenlatao", cat: "Cervejas", nome: "Spaten latão", desc: "Latão", preco: 8.00, delivery: true },
  { id: "refrilata", cat: "Refrigerantes", nome: "Refrigerante lata", desc: "Lata", preco: 5.50, delivery: true },
  { id: "refri1l", cat: "Refrigerantes", nome: "Refrigerante 1 litro", desc: "Garrafa 1 L", preco: 8.50, delivery: true },
  { id: "refri2l", cat: "Refrigerantes", nome: "Refrigerante 2 litros", desc: "Garrafa 2 L", preco: 13.00, delivery: true },
  { id: "agua", cat: "Outras bebidas", nome: "Água", desc: "", preco: 3.00, delivery: true },
  { id: "sucocopo", cat: "Outras bebidas", nome: "Suco natural (copo)", desc: "Copo", preco: 8.00, delivery: false },
  { id: "sucojarra", cat: "Outras bebidas", nome: "Suco natural (jarra)", desc: "Jarra", preco: 20.00, delivery: false },
  { id: "vinhotaca", cat: "Outras bebidas", nome: "Taça de vinho", desc: "Taça", preco: 10.00, delivery: false }
];
