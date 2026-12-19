{
// ---------- navegação ----------
const views = ["cardapio", "delivery"];
const route = () => {
  const v = views.includes(location.hash.slice(1)) ? location.hash.slice(1) : "cardapio";
  document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "v-" + v));
  document.querySelectorAll("#tabs a").forEach(a => a.classList.toggle("on", a.dataset.v === v));
  ({ cardapio: rCardapio, delivery: rDelivery })[v]();
  scrollTo(0, 0);
};
addEventListener("hashchange", route);

// ---------- cardápio do cliente ----------
const chips = (el, alvo, filtro) => {
  el.innerHTML = cats(filtro).map(c => `<button data-c="${esc(c)}">${esc(c)}</button>`).join("");
  el.onclick = e => { const c = e.target.dataset.c; if (!c) return; const h = document.querySelector(`#${alvo} h3[data-c="${CSS.escape(c)}"]`); h && h.scrollIntoView({ behavior: "smooth", block: "start" }); };
};
// cartão do almoço do dia (foto, título, opções e preços por tamanho)
const cardAlmoco = delivery => {
  const a = S.cfg.almoco || {}, tams = (a.tamanhos || []).filter(t => num(t.preco) > 0), ops = (a.opcoes || []).filter(o => o.nome);
  return `<div class="almcard${a.foto ? "" : " semfoto"}">${a.foto ? `<img src="${esc(a.foto)}" alt="Almoço do dia">` : ""}<div class="almtxt">
    <h4>${esc(a.titulo || "Almoço do dia")}</h4>
    ${delivery ? "" : ops.map((o, i) => `<p><b>Opção ${i + 1}: ${esc(o.nome)}</b>${o.desc ? `<br>${esc(o.desc)}` : ""}</p>`).join("")}
    ${delivery ? "" : `<div class="tams">${tams.map(t => `<span class="price">${esc(t.nome)} · ${brl(t.preco)}</span>`).join("")}</div>`}
    ${a.obs ? `<p class="obs">${esc(a.obs)}</p>` : ""}</div></div>`;
};
const rCardapio = () => {
  $("horario").textContent = S.cfg.horario || "";
  chips($("chipsCardapio"), "listaCardapio", noSalao);
  $("listaCardapio").innerHTML = cats(noSalao).map(c => `<h3 data-c="${esc(c)}" style="scroll-margin-top:130px">${esc(c)}</h3>` + (c === CAT_ALMOCO ? cardAlmoco(false) :
    menuAtual().filter(m => m.cat === c && noSalao(m)).map(m => `<div class="item"><div><b>${esc(m.nome)}</b><p>${esc(m.desc)}</p></div><span class="price">${brl(m.preco)}</span></div>`).join(""))).join("");
};

// ---------- delivery do cliente ----------
let cart = {};
let ck = { nome: "", telefone: "", tipo: "Entrega", endereco: "", bairro: "", ref: "", pagamento: "Pix", troco: "", obs: "" };
const cartItens = () => Object.entries(cart).filter(([, q]) => q > 0).map(([id, q]) => { const m = menuAtual().find(x => x.id === id); return m && noDelivery(m) && { mid: id, nome: m.nome, preco: precoDel(m), custo: m.custo, qtd: q }; }).filter(Boolean);
const rDelivery = () => {
  chips($("chipsDelivery"), "listaDelivery", noDelivery);
  $("listaDelivery").innerHTML = cats(noDelivery).map(c => `<h3 data-c="${esc(c)}" style="scroll-margin-top:130px">${esc(c)}</h3>` + (c === CAT_ALMOCO ? cardAlmoco(true) : "") +
    menuAtual().filter(m => m.cat === c && noDelivery(m)).map(m => `<div class="item"><div><b>${esc(m.nome)}</b><p>${esc(m.desc)}</p><span class="price">${brl(precoDel(m))}</span></div>
      <div class="qty">${cart[m.id] ? `<button class="min" data-menos="${esc(m.id)}" aria-label="Tirar ${esc(m.nome)}">−</button><span>${cart[m.id]}</span>` : ""}<button data-mais="${esc(m.id)}" aria-label="Adicionar ${esc(m.nome)}">+</button></div></div>`).join("")).join("");
  rCarrinho();
};
$("listaDelivery").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.mais) cart[b.dataset.mais] = (cart[b.dataset.mais] || 0) + 1;
  if (b.dataset.menos) cart[b.dataset.menos] = Math.max(0, (cart[b.dataset.menos] || 0) - 1);
  const y = scrollY; rDelivery(); scrollTo(0, y);
});
const msgWpp = (p) => {
  const L = [`*Pedido Tô na Roça*${p.num ? ` nº ${p.num}` : ""}`, ""];
  p.itens.forEach(i => L.push(`${i.qtd}x ${i.nome} = ${brl(i.preco * i.qtd)}`));
  L.push("", `Subtotal: ${brl(somaItens(p.itens))}`);
  if (p.tipo === "Entrega") L.push(`Entrega: ${p.taxa ? brl(p.taxa) : "a combinar"}`);
  L.push(`*Total: ${brl(totalPedido(p))}*${p.tipo === "Entrega" && !p.taxa ? " + entrega (a combinar)" : ""}`, "", `Nome: ${p.cliente}`, `Telefone: ${p.telefone}`);
  if (p.tipo === "Entrega") { L.push(`Endereço: ${p.endereco} - ${p.bairro}`); if (p.ref) L.push(`Referência: ${p.ref}`); } else L.push("Vou retirar no restaurante");
  L.push(`Pagamento: ${p.pagamento}${p.pagamento === "Dinheiro" && p.troco ? ` (troco para ${brl(p.troco)})` : ""}`);
  if (p.obs) L.push(`Obs.: ${p.obs}`);
  return `https://wa.me/${String(S.cfg.whatsapp).replace(/\D/g, "")}?text=${encodeURIComponent(L.join("\n"))}`;
};
const montaPedido = () => ({ cliente: ck.nome.trim(), telefone: ck.telefone.trim(), tipo: ck.tipo, endereco: ck.endereco.trim(), bairro: ck.bairro.trim(), ref: ck.ref.trim(), pagamento: ck.pagamento, troco: num(ck.troco), obs: ck.obs.trim(), itens: cartItens(), taxa: num(S.cfg.taxaEntrega) });
const faltando = p => {
  if (!p.itens.length) return "Escolha pelo menos um item.";
  if (somaItens(p.itens) < num(S.cfg.pedidoMinimo)) return `O pedido mínimo é ${brl(S.cfg.pedidoMinimo)}.`;
  if (!p.cliente) return "Informe seu nome.";
  if (p.telefone.replace(/\D/g, "").length < 10) return "Informe seu telefone com DDD.";
  if (p.tipo === "Entrega" && (!p.endereco || !p.bairro)) return "Informe endereço e bairro.";
  return "";
};
const rCarrinho = () => {
  const its = cartItens(), sub = somaItens(its), taxa = ck.tipo === "Entrega" ? num(S.cfg.taxaEntrega) : 0;
  const opt = (v, arr) => arr.map(o => `<option${o === v ? " selected" : ""}>${o}</option>`).join("");
  $("carrinho").innerHTML = `<h2>Seu pedido</h2>` + (its.length ? its.map(i => `<div class="line"><span>${i.qtd}x ${esc(i.nome)}</span><b>${brl(i.preco * i.qtd)}</b></div>`).join("") +
    `<div class="line"><span>Subtotal</span><span>${brl(sub)}</span></div>` + (ck.tipo === "Entrega" ? `<div class="line"><span>Entrega</span><span>${taxa ? brl(taxa) : "a combinar pelo WhatsApp"}</span></div>` : "") +
    `<div class="line total"><span>${ck.tipo === "Entrega" && !taxa ? "Total sem a entrega" : "Total"}</span><span>${brl(sub + taxa)}</span></div>` : `<p class="empty">Toque em + para adicionar itens.</p>`) +
    `<form class="checkout" id="ckForm">
      <input id="ckNome" placeholder="Seu nome" value="${esc(ck.nome)}" autocomplete="name">
      <input id="ckTel" placeholder="Telefone com DDD" inputmode="tel" value="${esc(ck.telefone)}" autocomplete="tel">
      <select id="ckTipo">${opt(ck.tipo, ["Entrega", "Retirar no local"])}</select>
      ${ck.tipo === "Entrega" ? `<input id="ckEnd" placeholder="Rua e número" value="${esc(ck.endereco)}" autocomplete="street-address">
      <input id="ckBairro" placeholder="Bairro" value="${esc(ck.bairro)}"><input id="ckRef" placeholder="Ponto de referência (opcional)" value="${esc(ck.ref)}">` : ""}
      <select id="ckPag">${opt(ck.pagamento, ["Pix", "Dinheiro", "Cartão na entrega"])}</select>
      ${ck.pagamento === "Dinheiro" ? `<input id="ckTroco" type="number" min="0" step="1" inputmode="decimal" placeholder="Troco para quanto? (opcional)" value="${esc(ck.troco)}">` : ""}
      <textarea id="ckObs" rows="2" placeholder="Observações (ex.: sem cebola)">${esc(ck.obs)}</textarea>
      <p class="muted" id="ckErro" role="alert"></p>
      <a class="btn wpp block" id="ckEnviar" href="#">Enviar pedido no WhatsApp</a>
      <p class="note">Abre o WhatsApp do restaurante com o pedido pronto. É só tocar em enviar.</p>
    </form>`;
  atualizaLink();
};
const atualizaLink = () => { const p = montaPedido(), f = faltando(p), a = $("ckEnviar"); if (!a) return; a.href = f ? "#" : msgWpp(p); a.classList.toggle("off", !!f); a.style.opacity = f ? .55 : 1; };
const mapCk = { ckNome: "nome", ckTel: "telefone", ckTipo: "tipo", ckEnd: "endereco", ckBairro: "bairro", ckRef: "ref", ckPag: "pagamento", ckTroco: "troco", ckObs: "obs" };
$("carrinho").addEventListener("input", e => { const k = mapCk[e.target.id]; if (!k) return; ck[k] = e.target.value; if (k === "tipo" || k === "pagamento") rCarrinho(); else { $("ckErro").textContent = ""; atualizaLink(); } });
$("carrinho").addEventListener("submit", e => e.preventDefault());
$("carrinho").addEventListener("click", e => {
  if (e.target.id !== "ckEnviar") return;
  const p = montaPedido(), f = faltando(p);
  if (f) { e.preventDefault(); $("ckErro").textContent = f; return; }
  e.preventDefault();
  if (enviando) return; enviando = true;
  const a = $("ckEnviar"); a.textContent = "Enviando...";
  // registra o pedido no banco (aparece na tela da equipe) e depois abre o WhatsApp com o número do pedido
  sb.rpc("criar_pedido", { dados: p }).then(({ data, error }) => { if (error) console.error(error); else p.num = data; })
    .catch(er => console.error(er))
    .finally(() => { const url = msgWpp(p); cart = {}; ck.obs = ""; enviando = false; rDelivery(); toast("Abrindo o WhatsApp..."); location.href = url; });
});
let enviando = false;

// carrega o cardápio do banco (se falhar, usa o cardápio do arquivo) e acompanha mudanças de preço ao vivo
route();
carregarCardapio().then(() => { route(); aoVivo(["config"], () => { const y = scrollY; route(); scrollTo(0, y); }); }).catch(e => console.error(e));
}
