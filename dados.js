// Cardápio de EXEMPLO. Substituir pelo cardápio real do Tô na Roça.
// local = aparece no cardápio do salão; delivery = aparece no delivery; precoDelivery = preço diferente no delivery (opcional).
// preco = preço de venda; custo = quanto custa para fazer (usado no lucro do financeiro).
window.TNR_CONFIG = {
  nome: "Tô na Roça",
  subtitulo: "Comida caseira e petisqueria",
  whatsapp: "5531993379425",
  taxaEntrega: 6,
  pedidoMinimo: 25,
  horario: "Ter a dom, das 11h às 22h",
  siteUrl: "https://claude.ai/artifact/RTw7P8THBpXPr4LQsUtq2F" // prévia; trocar pelo endereço do site quando for ao ar
};

window.TNR_CATEGORIAS = ["Marmitex", "Pratos caseiros", "Petiscos", "Porções da roça", "Bebidas", "Sobremesas"];

window.TNR_MENU = [
  { id: "marmitexp", cat: "Marmitex", nome: "Marmitex pequena", desc: "Arroz, feijão, carne do dia, salada e farofa", preco: 18.9, custo: 7, local: false },
  { id: "marmitexg", cat: "Marmitex", nome: "Marmitex grande", desc: "Arroz, feijão, 2 carnes, salada e farofa", preco: 24.9, custo: 10, local: false },
  { id: "pf", cat: "Pratos caseiros", nome: "Prato feito da roça", desc: "Arroz, feijão, ovo frito, couve, farofa e carne do dia", preco: 24.9, custo: 9.5 },
  { id: "tropeiro", cat: "Pratos caseiros", nome: "Feijão tropeiro", desc: "Com torresmo, linguiça, couve e ovo", preco: 32.9, custo: 12 },
  { id: "quiabo", cat: "Pratos caseiros", nome: "Frango com quiabo", desc: "Acompanha arroz e angu", preco: 29.9, custo: 11 },
  { id: "costelinha", cat: "Pratos caseiros", nome: "Costelinha com mandioca", desc: "Costelinha suína assada com mandioca cozida", preco: 38.9, custo: 15 },
  { id: "passarinho", cat: "Petiscos", nome: "Frango a passarinho", desc: "Porção com alho frito", preco: 34.9, custo: 13, precoDelivery: 37.9 },
  { id: "torresmo", cat: "Petiscos", nome: "Torresmo de rolo", desc: "Crocante, com limão", preco: 29.9, custo: 10 },
  { id: "carnesol", cat: "Petiscos", nome: "Carne acebolada", desc: "Tiras de carne com cebola na chapa", preco: 44.9, custo: 19, precoDelivery: 47.9 },
  { id: "linguica", cat: "Petiscos", nome: "Linguiça acebolada", desc: "Linguiça caseira com cebola", preco: 32.9, custo: 12 },
  { id: "caldo", cat: "Petiscos", nome: "Caldo de feijão", desc: "Com torresmo e cebolinha", preco: 14.9, custo: 4, delivery: false },
  { id: "batata", cat: "Porções da roça", nome: "Batata frita", desc: "Porção inteira", preco: 24.9, custo: 7 },
  { id: "mandioca", cat: "Porções da roça", nome: "Mandioca frita", desc: "Porção inteira", preco: 22.9, custo: 6 },
  { id: "pastel", cat: "Porções da roça", nome: "Pastel de angu (6 un)", desc: "Recheio de carne", preco: 26.9, custo: 8 },
  { id: "refri", cat: "Bebidas", nome: "Refrigerante lata", desc: "350 ml", preco: 6.5, custo: 3.2 },
  { id: "cerveja", cat: "Bebidas", nome: "Cerveja 600 ml", desc: "Consulte as marcas", preco: 14.9, custo: 8, delivery: false },
  { id: "cervejalata", cat: "Bebidas", nome: "Cerveja lata", desc: "350 ml", preco: 7.5, custo: 4, local: false },
  { id: "suco", cat: "Bebidas", nome: "Suco natural", desc: "Laranja, limão ou maracujá", preco: 9.9, custo: 3 },
  { id: "agua", cat: "Bebidas", nome: "Água mineral", desc: "500 ml", preco: 4.5, custo: 1.5 },
  { id: "doceleite", cat: "Sobremesas", nome: "Doce de leite com queijo", desc: "Queijo minas fresco", preco: 12.9, custo: 4 },
  { id: "pudim", cat: "Sobremesas", nome: "Pudim de leite", desc: "Fatia", preco: 10.9, custo: 3 }
];
