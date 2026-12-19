// Código compartilhado entre o app da equipe e o app do cliente
// ---------- utilidades ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const brl = n => (Number(n) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const pad = n => String(n).padStart(2, "0");
const dia = d => { d = new Date(d); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const hora = d => { d = new Date(d); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const dataBR = d => { d = new Date(d); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${hora(d)}`; };
const num = v => { const n = parseFloat(String(v).replace(",", ".")); return isNaN(n) ? 0 : n; };

// ---------- dados (hoje no aparelho; depois sincroniza pelo banco online) ----------
const KEY = "tnr.v1";
let S;
const seed = () => {
  const menu = TNR_MENU.map(m => ({ ...m, ativo: true }));
  const by = id => menu.find(m => m.id === id);
  const it = (id, q) => { const m = by(id); return { mid: id, nome: m.nome, preco: m.preco, custo: m.custo, qtd: q }; };
  const agora = Date.now(), H = 36e5;
  const ex = (h, cliente, itens, pag) => ({ id: uid(), cliente, abertaEm: agora - h * H - H, fechadaEm: agora - h * H, itens, desconto: 0, pagamento: pag, status: "fechada", exemplo: true });
  return {
    cfg: { ...TNR_CONFIG },
    menu,
    comandas: [
      ex(2, "Seu Zé", [it("passarinho", 1), it("cerveja", 3)], "Pix"),
      ex(5, "Ana", [it("pf", 2), it("suco", 2)], "Débito"),
      ex(26, "Carlos", [it("carnesol", 1), it("batata", 1), it("cerveja", 4)], "Crédito"),
      ex(30, "Dona Lúcia", [it("tropeiro", 1), it("refri", 1)], "Dinheiro"),
      ex(50, "Pedro", [it("torresmo", 1), it("cerveja", 2), it("caldo", 2)], "Pix"),
      { id: uid(), cliente: "Maria (exemplo)", abertaEm: agora - 0.4 * H, itens: [it("linguica", 1), it("refri", 2)], desconto: 0, status: "aberta", exemplo: true }
    ],
    pedidos: [
      { id: uid(), num: 1001, cliente: "João (exemplo)", telefone: "31 90000-0000", tipo: "Entrega", endereco: "Rua das Flores, 120", bairro: "Centro", ref: "", pagamento: "Pix", troco: 0, obs: "", itens: [it("costelinha", 1), it("refri", 2)], taxa: TNR_CONFIG.taxaEntrega, criadoEm: agora - 3 * H, status: "entregue", exemplo: true }
    ],
    despesas: [
      { id: uid(), data: dia(agora - 24 * H), desc: "Verduras e legumes (exemplo)", cat: "Insumos", valor: 85, exemplo: true },
      { id: uid(), data: dia(agora), desc: "Botijão de gás (exemplo)", cat: "Gás", valor: 120, exemplo: true }
    ],
    seq: 1001,
    ver: 2
  };
};
const load = () => { try { const t = localStorage.getItem(KEY); if (t) return JSON.parse(t); } catch (e) {} return seed(); };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
S = load();
// atualiza dados salvos de versões anteriores (cardápio único -> salão e delivery)
if ((S.ver || 1) < 2) {
  TNR_MENU.forEach(b => { const m = S.menu.find(x => x.id === b.id); if (!m) S.menu.push({ ...b, ativo: true }); else ["local", "delivery", "precoDelivery"].forEach(k => { if (m[k] === undefined && b[k] !== undefined) m[k] = b[k]; }); });
  S.ver = 2; save();
}

const somaItens = its => its.reduce((a, i) => a + i.preco * i.qtd, 0);
const custoItens = its => its.reduce((a, i) => a + (i.custo || 0) * i.qtd, 0);
const totalComanda = c => Math.max(0, somaItens(c.itens) - (c.desconto || 0));
const totalPedido = p => somaItens(p.itens) + (p.tipo === "Entrega" ? p.taxa || 0 : 0);
// Cada item pode estar no cardápio do salão, no do delivery, ou nos dois. O delivery pode ter preço próprio.
const noSalao = m => m.ativo && m.local !== false;
const noDelivery = m => m.ativo && m.delivery !== false;
const precoDel = m => num(m.precoDelivery) || m.preco;
const cats = filtro => [...new Set([...TNR_CATEGORIAS, ...S.menu.map(m => m.cat)])].filter(c => S.menu.some(m => m.cat === c && filtro(m)));

// ---------- avisos e janelas ----------
let tt;
const toast = msg => { const t = $("toast"); t.textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 2400); };
const modal = (html, bind) => { $("sheet").innerHTML = html; $("modal").hidden = false; bind && bind($("sheet")); };
const fecharModal = () => $("modal").hidden = true;
$("modal").addEventListener("click", e => { if (e.target.id === "modal" || e.target.dataset.fechar !== undefined) fecharModal(); });
addEventListener("keydown", e => { if (e.key === "Escape") fecharModal(); });

