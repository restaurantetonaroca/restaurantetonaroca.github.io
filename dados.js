// Cardápio do Tô na Roça.
// local = aparece no cardápio do restaurante; delivery = aparece no delivery; precoDelivery = preço diferente no delivery (opcional).
// preco = preço de venda; custo = quanto custa para fazer (usado no lucro do financeiro).
window.TNR_CONFIG = {
  nome: "Tô na Roça",
  subtitulo: "Comida caseira e petisqueria",
  whatsapp: "5531993379425",
  taxaEntrega: 0, // 0 = a combinar pelo WhatsApp
  forcar: { versao: 1, taxaEntrega: 0 }, // aplica uma vez no banco (taxa passou a ser a combinar)
  pedidoMinimo: 25,
  horario: "Ter a dom, das 11h às 22h",
  siteUrl: "https://restaurantetonaroca.github.io/",
  almoco: { // almoço do dia de exemplo (sábado 19/12); a equipe troca na aba Almoço
    titulo: "Almoço de sábado",
    obs: "Bife de boi: + R$ 3,00",
    delivery: true,
    foto: "almoco-hoje.jpg",
    opcoes: [
      { nome: "Parmegiana de frango", desc: "Parmegiana de frango, macarrão, arroz, feijão e salada" },
      { nome: "Bife de boi ou porco", desc: "Bife de boi ou porco, batata frita, arroz, feijão e salada" }
    ],
    tamanhos: [{ nome: "500g", preco: 20, custo: 0 }, { nome: "750g", preco: 25, custo: 0 }],
    adicionais: [{ nome: "Bife de boi (adicional)", preco: 3 }]
  },
  catsOff: ["Hambúrgueres", "Combos"] // começa assim só até alguém mexer em Ajustes > Cardápios disponíveis agora
};

// Versão do cardápio: aumente este número a cada mudança feita por aqui.
// Quando o número daqui for maior que o do banco, o cardápio do banco é trocado por este (mantendo os custos já preenchidos no app).
window.TNR_MENU_VERSAO = 9;

// Ordem das categorias no cardápio
window.TNR_CATEGORIAS = ["Festival de buteco", "Prato feito", "Hambúrgueres", "Combos", "Porções", "Cervejas", "Refrigerantes", "Outras bebidas", "Sobremesas"];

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
  { id: "copopepsi", cat: "Refrigerantes", nome: "Copo de refrigerante Pepsi", desc: "Copo", preco: 4.00, delivery: false },
  { id: "copoguarana", cat: "Refrigerantes", nome: "Copo de refrigerante Guaraná", desc: "Copo", preco: 4.00, delivery: false },
  { id: "agua", cat: "Outras bebidas", nome: "Água", desc: "", preco: 3.00, delivery: true },
  { id: "sucocopo", cat: "Outras bebidas", nome: "Suco natural (copo)", desc: "Copo", preco: 8.00, delivery: false },
  { id: "sucojarra", cat: "Outras bebidas", nome: "Suco natural (jarra)", desc: "Jarra", preco: 20.00, delivery: false },
  { id: "vinhotaca", cat: "Outras bebidas", nome: "Taça de vinho", desc: "Taça", preco: 10.00, delivery: false },
  { id: "xburguer", cat: "Hambúrgueres", nome: "X Burguer", desc: "Pão, carne de hambúrguer, queijo, alface, tomate e maionese temperada", preco: 12.99 },
  { id: "xeggburguer", cat: "Hambúrgueres", nome: "X Egg Burguer", desc: "Pão, carne de hambúrguer, queijo, ovo, alface, tomate e maionese temperada", preco: 14.99 },
  { id: "xbacon", cat: "Hambúrgueres", nome: "X Bacon", desc: "Pão, carne de hambúrguer, bacon, presunto, queijo, alface, tomate e maionese temperada", preco: 16.99 },
  { id: "xfrango", cat: "Hambúrgueres", nome: "X Frango", desc: "Pão, hambúrguer de frango, queijo, presunto, alface, tomate e maionese temperada", preco: 19.99 },
  { id: "xeggbacon", cat: "Hambúrgueres", nome: "X Egg Bacon", desc: "Pão, carne de hambúrguer, bacon, presunto, queijo, ovo, alface, tomate e maionese temperada", preco: 19.99 },
  { id: "cheddarsupremo", cat: "Hambúrgueres", nome: "Cheddar Supremo", desc: "Pão, cheddar, carne de hambúrguer, bacon, presunto, queijo, ovo, alface e tomate", preco: 21.99 },
  { id: "xtudo", cat: "Hambúrgueres", nome: "X Tudo", desc: "Pão, cheddar, 2 carnes de hambúrguer, bacon, presunto, 2 queijos, ovo, alface e tomate", preco: 24.99 },
  { id: "xtonaroca", cat: "Hambúrgueres", nome: "X Tô na Roça", desc: "Pão, 1 hambúrguer de carne, 1 hambúrguer de frango, cebola caramelizada, cheddar, presunto, bacon, alface, tomate e maionese temperada", preco: 27.99 },
  { id: "combo1", cat: "Combos", nome: "Combo 1", desc: "2 X Burguer + batata com cheddar e bacon", preco: 45.99 },
  { id: "combo2", cat: "Combos", nome: "Combo 2", desc: "2 X Bacon + batata com cheddar e bacon", preco: 49.90 },
  { id: "combo3", cat: "Combos", nome: "Combo 3", desc: "2 X Tudo + batata com cheddar e bacon + anéis de cebola", preco: 64.99 },
  { id: "conviteantecipado", cat: "Festival de buteco", nome: "Convite antecipado", desc: "Porções à vontade. Bebidas à parte", preco: 32.00, delivery: false, convite: true },
  { id: "convitenahora", cat: "Festival de buteco", nome: "Convite na hora", desc: "Porções à vontade. Bebidas à parte", preco: 34.99, delivery: false, convite: true }
];
