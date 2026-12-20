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
// ---------- banco online (Supabase) ----------
// A chave "publishable" é pública por natureza: quem protege os dados são as regras (RLS) do banco.
const SB_URL = "https://tcpvaudzkjxkjxknfwlq.supabase.co";
const SB_KEY = "sb_publishable_sQCX9i4WRPptxEl8CuJ0hA_VS3hvF1N";
const sb = window.supabase.createClient(SB_URL, SB_KEY);

let S = { cfg: { ...TNR_CONFIG }, menu: TNR_MENU.map(m => ({ ativo: true, custo: 0, ...m })), comandas: [], pedidos: [], despesas: [] };
const TABELAS = ["comandas", "despesas", "pedidos"];
const deLinha = {
  comandas: r => ({ ...r.dados, id: r.id, status: r.status }),
  despesas: r => ({ ...r.dados, id: r.id }),
  pedidos: r => ({ ...r.dados, id: r.id, num: r.num, status: r.status, criadoEm: Date.parse(r.criado_em) })
};
const paraLinha = {
  comandas: x => ({ id: x.id, status: x.status, dados: x }),
  despesas: x => ({ id: x.id, dados: x }),
  pedidos: x => { const { id, num, status, criadoEm, ...dados } = x; return { id, status, dados }; }
};
const salvo = {}; // o que o banco já tem, para só enviar o que mudou

const carregarCardapio = async () => {
  const { data, error } = await sb.from("config").select("chave,dados");
  if (error) throw error;
  data.forEach(r => {
    if (r.chave === "menu") S.menu = r.dados;
    if (r.chave === "cfg") S.cfg = { ...TNR_CONFIG, ...r.dados };
    salvo["config:" + r.chave] = JSON.stringify(r.dados);
  });
  menuDoArquivo = aplicarVersaoArquivo() | aplicarAjustesForcados();
  return data.map(r => r.chave);
};
// Quando o dados.js tem versão nova, o cardápio do banco é MANTIDO (o que a equipe mudou no app vale).
// Só entram os itens novos do arquivo (que o banco nunca viu) e saem os ids de TNR_REMOVER.
let menuDoArquivo = false;
// Ajustes que eu (Claude) preciso mudar no banco: TNR_CONFIG.forcar = { versao, ...campos }
const aplicarAjustesForcados = () => {
  const f = TNR_CONFIG.forcar; if (!f || (S.cfg.forcarVersao || 0) >= f.versao) return false;
  const { versao, ...campos } = f; Object.assign(S.cfg, campos, { forcarVersao: versao }); return true;
};
const aplicarVersaoArquivo = () => {
  if ((S.cfg.menuVersao || 0) >= (window.TNR_MENU_VERSAO || 0)) return false;
  if (!S.menu.length) S.menu = TNR_MENU.map(m => ({ ativo: true, custo: 0, ...m }));
  else {
    const vistos = new Set([...(S.cfg.idsArquivo || []), ...S.menu.map(m => m.id)]);
    TNR_MENU.filter(m => !vistos.has(m.id)).forEach(m => {
      const it = { ativo: true, custo: 0, ...m }; let i = S.menu.map(x => x.cat).lastIndexOf(m.cat);
      i < 0 ? S.menu.push(it) : S.menu.splice(i + 1, 0, it);
    });
    const rem = new Set(window.TNR_REMOVER || []); S.menu = S.menu.filter(m => !rem.has(m.id));
  }
  S.cfg.idsArquivo = [...new Set([...(S.cfg.idsArquivo || []), ...TNR_MENU.map(m => m.id)])];
  S.cfg.menuVersao = TNR_MENU_VERSAO;
  return true;
};
const carregarTabela = async t => {
  let q = sb.from(t).select("*");
  if (t === "pedidos") q = q.order("criado_em", { ascending: false }).limit(500);
  const { data, error } = await q;
  if (error) throw error;
  Object.keys(salvo).filter(k => k.startsWith(t + ":")).forEach(k => delete salvo[k]);
  S[t] = data.map(deLinha[t]);
  S[t].forEach(x => salvo[t + ":" + x.id] = JSON.stringify(paraLinha[t](x)));
};

// save(): envia ao banco só o que mudou desde a última leitura
let tSave, salvando = null, pendente = false;
const save = () => { pendente = true; clearTimeout(tSave); tSave = setTimeout(enviar, 250); };
const enviar = async () => {
  if (salvando) { await salvando; }
  pendente = false;
  salvando = (async () => {
    try {
      for (const t of TABELAS) {
        const vistos = new Set();
        for (const x of S[t]) {
          const k = t + ":" + x.id, linha = paraLinha[t](x), j = JSON.stringify(linha); vistos.add(k);
          if (salvo[k] === j) continue;
          const r = t === "pedidos" ? await sb.from(t).update({ status: linha.status, dados: linha.dados }).eq("id", x.id) : await sb.from(t).upsert(linha);
          if (r.error) throw r.error; salvo[k] = j;
        }
        for (const k of Object.keys(salvo).filter(k => k.startsWith(t + ":") && !vistos.has(k))) {
          const r = await sb.from(t).delete().eq("id", k.slice(t.length + 1)); if (r.error) throw r.error; delete salvo[k];
        }
      }
      for (const [chave, v] of [["menu", S.menu], ["cfg", S.cfg]]) {
        const j = JSON.stringify(v); if (salvo["config:" + chave] === j) continue;
        const r = await sb.from("config").upsert({ chave, dados: v, atualizado: new Date().toISOString() }); if (r.error) throw r.error; salvo["config:" + chave] = j;
      }
    } catch (e) { console.error(e); toast("Sem conexão. Vou tentar salvar de novo."); pendente = true; setTimeout(enviar, 5000); }
  })();
  await salvando; salvando = null;
};

// tempo real: quando outro aparelho muda algo, recarrega aquela parte
const aoVivo = (tabelas, depois) => {
  const fila = new Set(); let tm;
  const rodar = async () => {
    if (pendente || salvando) { tm = setTimeout(rodar, 800); return; }
    const ts = [...fila]; fila.clear();
    try { for (const t of ts) t === "config" ? await carregarCardapio() : await carregarTabela(t); depois(ts); } catch (e) { console.error(e); }
  };
  const ch = sb.channel("tnr-" + tabelas.join("-"));
  tabelas.forEach(t => ch.on("postgres_changes", { event: "*", schema: "public", table: t }, () => { fila.add(t); clearTimeout(tm); tm = setTimeout(rodar, 400); }));
  ch.subscribe();
};

const somaItens = its => its.reduce((a, i) => a + i.preco * i.qtd, 0);
const custoItens = its => its.reduce((a, i) => a + (i.custo || 0) * i.qtd, 0);
const totalComanda = c => Math.max(0, somaItens(c.itens) - (c.desconto || 0));
const totalPedido = p => somaItens(p.itens) + (p.tipo === "Entrega" ? p.taxa || 0 : 0);
// Cada item pode estar no cardápio do salão, no do delivery, ou nos dois. O delivery pode ter preço próprio.
// Cada categoria pode ser ligada/desligada de uma vez (ex.: sanduíches só à noite, festival só no dia do evento)
const catOn = c => !(S.cfg.catsOff || []).includes(c);
const noSalao = m => m.ativo && m.local !== false && catOn(m.cat);
const noDelivery = m => m.ativo && m.delivery !== false && catOn(m.cat);
const precoDel = m => num(m.precoDelivery) || m.preco;
// Almoço do dia: a equipe escreve as opções e os tamanhos; cada combinação vira um item vendável
const CAT_ALMOCO = "Almoço do dia";
const itensAlmoco = () => {
  const a = S.cfg.almoco; if (!a) return [];
  const tams = (a.tamanhos || []).filter(t => num(t.preco) > 0), dl = a.delivery !== false, its = [];
  (a.opcoes || []).filter(o => o.nome).forEach((o, i) => tams.forEach((t, j) => its.push({ id: `alm-${i}-${j}`, cat: CAT_ALMOCO, nome: `${o.nome}${t.nome ? " · " + t.nome : ""}`, desc: o.desc || "", preco: num(t.preco), custo: num(t.custo), ativo: true, delivery: dl, almoco: true })));
  (a.adicionais || []).filter(x => x.nome && num(x.preco) > 0).forEach((x, k) => its.push({ id: `alm-add-${k}`, cat: CAT_ALMOCO, nome: x.nome, desc: "Adicional", preco: num(x.preco), custo: 0, ativo: true, delivery: dl, almoco: true }));
  return its;
};
const menuAtual = () => [...itensAlmoco(), ...S.menu];
const ordemCats = () => [...new Set([CAT_ALMOCO, ...TNR_CATEGORIAS, ...S.menu.map(m => m.cat)])];
const cats = filtro => { const mm = menuAtual(); return ordemCats().filter(c => mm.some(m => m.cat === c && filtro(m))); };

// ---------- avisos e janelas ----------
let tt;
const toast = msg => { const t = $("toast"); t.textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 2400); };
const modal = (html, bind) => { const sh = $("sheet"); sh.onclick = sh.oninput = null; sh.innerHTML = html; $("modal").hidden = false; bind && bind($("sheet")); };
const fecharModal = () => $("modal").hidden = true;
$("modal").addEventListener("click", e => { if (e.target.id === "modal" || e.target.dataset.fechar !== undefined) fecharModal(); });
addEventListener("keydown", e => { if (e.key === "Escape") fecharModal(); });

