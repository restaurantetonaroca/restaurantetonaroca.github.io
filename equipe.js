{
// ---------- navegação ----------
const views = ["comandas", "almoco", "pedidos", "financeiro", "qrcode", "ajustes"];
let sessao = null;
const route = () => {
  document.body.classList.toggle("fora", !sessao);
  if (!sessao) { document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "v-login")); return; }
  const v = views.includes(location.hash.slice(1)) ? location.hash.slice(1) : "comandas";
  document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "v-" + v));
  document.querySelectorAll("#tabs a").forEach(a => a.classList.toggle("on", a.dataset.v === v));
  ({ comandas: rComandas, almoco: rAlmoco, pedidos: rPedidos, financeiro: rFin, qrcode: rQr, ajustes: rAjustes })[v]();
  badge();
  scrollTo(0, 0);
};
addEventListener("hashchange", route);
const badge = () => { const n = S.pedidos.filter(p => p.status === "novo").length; const b = $("badgePed"); b.hidden = !n; b.textContent = n; };

// ---------- comandas ----------
let sel = null, busca = "", catSel = "";
const FORMAS = ["Pix", "Dinheiro", "Débito", "Crédito"];
const abertas = () => S.comandas.filter(c => c.status === "aberta").sort((a, b) => a.abertaEm - b.abertaEm);
const pagoComanda = c => (c.pagamentos || []).reduce((a, p) => a + p.valor, 0);
const faltaComanda = c => Math.round((totalComanda(c) - pagoComanda(c)) * 100) / 100;
const qtdItens = c => c.itens.reduce((a, i) => a + i.qtd, 0);
const rComandas = () => {
  const ab = abertas();
  if (sel && !ab.some(c => c.id === sel)) sel = null;
  $("cmdLista").hidden = !!sel; $("comandaAtual").hidden = !sel;
  if (sel) return rComandaAtual();
  const h0 = new Date().setHours(0, 0, 0, 0), vh = vendas().filter(v => v.quando >= h0), soma = l => l.reduce((a, v) => a + v.total, 0);
  const fat = soma(vh), rest = soma(vh.filter(v => v.canal === "Restaurante")), del = soma(vh.filter(v => v.canal === "Delivery")), aberto = ab.reduce((a, c) => a + totalComanda(c), 0);
  $("resumoDia").innerHTML = [["main", "Faturamento de hoje", brl(fat), `${vh.length} ${vh.length === 1 ? "venda fechada" : "vendas fechadas"}`], ["", "Restaurante", brl(rest), "comandas fechadas"], ["", "Delivery", brl(del), "confirmados e entregues"], ["", "Em aberto agora", brl(aberto), `${ab.length} ${ab.length === 1 ? "comanda aberta" : "comandas abertas"}`]]
    .map(([c, l, v, s]) => `<div class="kpi ${c}"><span>${l}</span><b>${v}</b><small>${s}</small></div>`).join("");
  $("listaComandas").innerHTML = ab.length ? ab.map(c => { const pg = pagoComanda(c);
    return `<button class="cmd" data-id="${c.id}"><span><b>${esc(c.cliente)}</b><small>Aberta às ${hora(c.abertaEm)} · ${qtdItens(c)} ${qtdItens(c) === 1 ? "item" : "itens"}</small>${pg ? `<small class="falta">Já pagou ${brl(pg)} · falta ${brl(faltaComanda(c))}</small>` : ""}</span><strong>${brl(totalComanda(c))}</strong></button>`; }).join("")
    : `<p class="empty">Nenhuma comanda aberta. Digite o nome do cliente acima para abrir.</p>`;
};
const abrirComanda = id => { sel = id; busca = ""; catSel = ""; rComandas(); scrollTo(0, 0); };
const rComandaAtual = () => {
  const c = S.comandas.find(x => x.id === sel), el = $("comandaAtual"); if (!c) return;
  const q = busca.toLowerCase(), cs = cats(noSalao);
  if (catSel && !cs.includes(catSel)) catSel = "";
  const menu = menuAtual().filter(m => noSalao(m) && (!catSel || m.cat === catSel) && (!q || (m.nome + m.cat + (m.desc || "")).toLowerCase().includes(q))).sort((a, b) => (b.convite ? 1 : 0) - (a.convite ? 1 : 0));
  const pg = pagoComanda(c);
  el.innerHTML = `<button class="btn ghost voltar" id="voltarCmd">← Comandas</button>
  <div class="split cmdview">
    <div class="card">
      <div class="row between"><h2>${esc(c.cliente)}</h2><span class="muted">Aberta às ${hora(c.abertaEm)}</span></div>
      ${c.itens.length ? c.itens.map((i, k) => `<div class="citem"><span><b>${esc(i.nome)}</b><small>${brl(i.preco)} cada</small></span>
        <div class="qty"><button class="min" data-dec="${k}" aria-label="Tirar">−</button><span>${i.qtd}</span><button data-inc="${k}" aria-label="Mais um">+</button></div><b>${brl(i.preco * i.qtd)}</b></div>`).join("") : `<p class="empty">Comanda vazia. Toque nos itens do cardápio para lançar.</p>`}
      <div class="line"><span>Subtotal</span><span>${brl(somaItens(c.itens))}</span></div>
      <div class="line"><label for="desc">Desconto (R$)</label><input id="desc" type="number" min="0" step="0.5" inputmode="decimal" value="${c.desconto || ""}" style="max-width:120px"></div>
      <div class="line total"><span>Total</span><span id="totC">${brl(totalComanda(c))}</span></div>
      ${pg ? `<div class="line"><span>Já pago (${esc((c.pagamentos || []).map(p => p.forma).join(", "))})</span><span>${brl(pg)}</span></div><div class="line total falta"><span>Falta receber</span><span id="faltaC">${brl(faltaComanda(c))}</span></div>` : ""}
      <div class="row wrap" style="margin-top:12px"><button class="btn" id="fechar"${c.itens.length ? "" : " disabled"}>${pg ? "Receber o resto" : "Receber / fechar conta"}</button><button class="btn ghost" id="dividir">Dividir</button><button class="btn ghost" id="cancelarCmd">Cancelar comanda</button></div>
    </div>
    <div class="card">
      <h3>Cardápio</h3>
      <div class="chips filtro" id="filtroCmd">${["", ...cs].map(x => `<button class="${x === catSel ? "on" : ""}" data-fcat="${esc(x)}">${x ? esc(x) : "Todos"}</button>`).join("")}</div>
      <input id="buscaItem" placeholder="Buscar no cardápio" value="${esc(busca)}" autocomplete="off" style="margin-bottom:10px">
      <div class="picker">${menu.map(m => `<button data-add="${esc(m.id)}" class="${m.convite ? "conv" : m.almoco ? "alm" : ""}"><b>${esc(m.nome)}</b><small>${brl(m.preco)}</small></button>`).join("") || `<p class="muted">Nada encontrado.</p>`}</div>
    </div>
  </div>`;
};
$("formAbrir").addEventListener("submit", e => {
  e.preventDefault(); const n = $("novoCliente").value.trim(); if (!n) return;
  const rep = abertas().some(c => c.cliente.toLowerCase() === n.toLowerCase());
  const c = { id: uid(), cliente: rep ? `${n} (2)` : n, abertaEm: Date.now(), itens: [], desconto: 0, pagamentos: [], status: "aberta" };
  S.comandas.push(c); save(); $("novoCliente").value = ""; abrirComanda(c.id);
  if (rep) toast("Já havia comanda com esse nome, criei como (2)");
});
$("listaComandas").addEventListener("click", e => { const b = e.target.closest("[data-id]"); if (b) abrirComanda(b.dataset.id); });
$("comandaAtual").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "voltarCmd") { sel = null; return rComandas(); }
  const c = S.comandas.find(x => x.id === sel); if (!c) return;
  if (b.dataset.fcat !== undefined) { catSel = b.dataset.fcat; rComandaAtual(); return; }
  if (b.dataset.add) { const m = menuAtual().find(x => x.id === b.dataset.add); const ex = c.itens.find(i => i.mid === m.id && i.preco === m.preco); ex ? ex.qtd++ : c.itens.push({ mid: m.id, nome: m.nome, preco: m.preco, custo: m.custo, qtd: 1 }); toast(`+1 ${m.nome}`); }
  else if (b.dataset.inc) c.itens[b.dataset.inc].qtd++;
  else if (b.dataset.dec) { const i = c.itens[b.dataset.dec]; if (--i.qtd <= 0) c.itens.splice(b.dataset.dec, 1); }
  else if (b.id === "fechar") return fecharConta(c);
  else if (b.id === "dividir") return dividir(c);
  else if (b.id === "cancelarCmd") return modal(`<h2>Cancelar a comanda de ${esc(c.cliente)}?</h2><p class="muted">Ela some da lista e não entra no financeiro.${pagoComanda(c) ? ` Atenção: já tem ${brl(pagoComanda(c))} lançado de pagamento nela.` : ""}</p><div class="row"><button class="btn danger" id="okCanc">Cancelar comanda</button><button class="btn ghost" data-fechar>Voltar</button></div>`,
    s => s.querySelector("#okCanc").onclick = () => { c.status = "cancelada"; c.fechadaEm = Date.now(); sel = null; save(); fecharModal(); rComandas(); });
  else return;
  save(); const y = $("comandaAtual").querySelector(".picker")?.scrollTop; rComandaAtual(); const p = $("comandaAtual").querySelector(".picker"); if (p && y) p.scrollTop = y;
});
$("comandaAtual").addEventListener("input", e => {
  const c = S.comandas.find(x => x.id === sel); if (!c) return;
  if (e.target.id === "buscaItem") { busca = e.target.value; const pos = e.target.selectionStart; rComandaAtual(); const i = $("buscaItem"); i.focus(); i.setSelectionRange(pos, pos); }
  if (e.target.id === "desc") { c.desconto = num(e.target.value); save(); $("totC").textContent = brl(totalComanda(c)); if ($("faltaC")) $("faltaC").textContent = brl(faltaComanda(c)); }
});
const dividir = c => {
  let n = 2; const draw = s => { s.querySelector("#porPessoa").textContent = brl(totalComanda(c) / n); s.querySelector("#nPes").textContent = n; };
  modal(`<h2>Dividir a conta</h2><p>Total ${brl(totalComanda(c))}</p><div class="row"><div class="qty"><button class="min" id="m">−</button><span id="nPes"></span><button id="p">+</button></div><span>pessoas</span></div><p style="font-size:28px;font-weight:800;margin:14px 0" id="porPessoa"></p><p class="muted">Para receber cada parte, use "Receber" e lance um pagamento de cada vez.</p><button class="btn ghost" data-fechar>Fechar</button>`,
    s => { draw(s); s.querySelector("#m").onclick = () => { n = Math.max(2, n - 1); draw(s); }; s.querySelector("#p").onclick = () => { n++; draw(s); }; });
};
const fecharComanda = c => {
  c.status = "fechada"; c.fechadaEm = Date.now();
  c.pagamento = [...new Set((c.pagamentos || []).map(p => p.forma))].join(" + ") || "Pix";
  sel = null; save(); fecharModal(); rComandas(); toast(`Conta de ${c.cliente} fechada`);
};
const fecharConta = c => {
  c.pagamentos ||= [];
  let forma = "Pix";
  const draw = () => {
    const tot = totalComanda(c), pg = pagoComanda(c), falta = faltaComanda(c);
    modal(`<h2>Receber de ${esc(c.cliente)}</h2>
      <div class="line"><span>Total da conta</span><b>${brl(tot)}</b></div>
      ${c.pagamentos.map((p, k) => `<div class="line"><span>${esc(p.forma)} <small class="muted">${hora(p.quando)}</small></span><span class="row"><b>${brl(p.valor)}</b><button class="x" data-rm="${k}" aria-label="Tirar este pagamento">×</button></span></div>`).join("")}
      ${pg ? `<div class="line"><span>Já pago</span><b>${brl(pg)}</b></div>` : ""}
      <div class="line total"><span>Falta receber</span><span>${brl(Math.max(0, falta))}</span></div>
      ${falta > 0 ? `<p class="muted" style="margin:12px 0 6px">Lançar pagamento</p>
      <div class="pay" id="pay">${FORMAS.map(p => `<button data-p="${p}" class="${p === forma ? "on" : ""}">${p}</button>`).join("")}</div>
      <label class="valor">Valor (R$)<input id="valPag" type="number" min="0" step="0.01" inputmode="decimal" value="${falta.toFixed(2)}"></label>
      <p id="troco" class="troco"></p>
      <div class="row wrap"><button class="btn" id="lancar">Lançar pagamento</button><button class="btn ghost" data-fechar>Voltar</button></div>`
      : `<div class="row wrap" style="margin-top:12px"><button class="btn" id="okFechar">Fechar comanda</button><button class="btn ghost" data-fechar>Voltar</button></div>`}`,
      s => {
        const val = () => num(s.querySelector("#valPag").value);
        const troco = () => { const t = s.querySelector("#troco"); if (!t) return; const v = val(); t.textContent = forma === "Dinheiro" && v > falta ? `Troco: ${brl(v - falta)}` : v > falta ? "O valor é maior que o que falta." : v > 0 && v < falta ? `Depois deste, ainda faltam ${brl(falta - v)}` : ""; };
        s.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { c.pagamentos.splice(+b.dataset.rm, 1); save(); draw(); });
        const ok = s.querySelector("#okFechar"); if (ok) ok.onclick = () => fecharComanda(c);
        if (falta <= 0) return;
        s.querySelector("#pay").onclick = e => { const b = e.target.closest("[data-p]"); if (!b) return; forma = b.dataset.p; s.querySelectorAll("#pay button").forEach(x => x.classList.toggle("on", x === b)); troco(); };
        s.querySelector("#valPag").oninput = troco; troco();
        s.querySelector("#lancar").onclick = () => {
          let v = val(); if (!(v > 0)) return toast("Digite o valor");
          if (v > falta) { if (forma !== "Dinheiro") return toast("Valor maior que o que falta"); v = falta; }
          c.pagamentos.push({ forma, valor: Math.round(v * 100) / 100, quando: Date.now() });
          save(); rComandaAtual();
          if (faltaComanda(c) <= 0) fecharComanda(c); else { toast(`${brl(v)} no ${forma}. Falta ${brl(faltaComanda(c))}`); draw(); }
        };
      });
  };
  draw();
};

// ---------- almoço do dia ----------
const ALM_LISTAS = {
  opcoes: { campos: [["nome", "Nome curto (ex.: Parmegiana)"], ["desc", "O que vem no prato"]], novo: () => ({ nome: "", desc: "" }) },
  tamanhos: { campos: [["nome", "Tamanho (ex.: 500g)"], ["preco", "Preço", "n"], ["custo", "Custo", "n"]], novo: () => ({ nome: "", preco: 0, custo: 0 }) },
  adicionais: { campos: [["nome", "Nome (ex.: Bife de boi)"], ["preco", "Preço", "n"]], novo: () => ({ nome: "", preco: 0 }) }
};
const alm = () => (S.cfg.almoco ||= { titulo: "", obs: "", delivery: true, opcoes: [], tamanhos: [], adicionais: [], foto: "" });
const rAlmoco = () => {
  const a = alm(), on = catOn(CAT_ALMOCO);
  $("almOnOff").textContent = on ? "Desligar almoço" : "Ligar almoço"; $("almOnOff").className = on ? "btn ghost" : "btn";
  $("almTitulo").value = a.titulo || ""; $("almObs").value = a.obs || ""; $("almDel").checked = a.delivery !== false;
  for (const [k, def] of Object.entries(ALM_LISTAS)) {
    const el = $("alm" + k[0].toUpperCase() + k.slice(1));
    el.innerHTML = ((a[k] || []).length ? `<div class="almrow almhead">${def.campos.map(([f, ph]) => `<span>${ph.replace(/ \(.*\)/, "")}</span>`).join("")}<span></span></div>` : "") + (a[k] || []).map((x, i) => `<div class="almrow" data-lista="${k}" data-i="${i}">${def.campos.map(([f, ph, t]) => `<input data-f="${f}" ${t ? 'type="number" step="0.5" min="0" inputmode="decimal"' : ""} placeholder="${ph}" aria-label="${ph}" value="${esc(x[f] ?? "")}">`).join("")}<button class="x" data-rm-lista aria-label="Remover">×</button></div>`).join("") || `<p class="muted">Nada ainda.</p>`;
  }
  $("almFotoBox").innerHTML = a.foto ? `<img class="almfoto" src="${esc(a.foto)}" alt="Foto do almoço">` : `<p class="empty">Sem foto.</p>`;
};
$("v-almoco").addEventListener("input", e => {
  const a = alm(), t = e.target, row = t.closest(".almrow");
  if (row) { const x = a[row.dataset.lista][row.dataset.i]; x[t.dataset.f] = t.type === "number" ? num(t.value) : t.value; }
  else if (t.id === "almTitulo") a.titulo = t.value; else if (t.id === "almObs") a.obs = t.value; else if (t.id === "almDel") a.delivery = t.checked; else return;
  save();
});
$("v-almoco").addEventListener("click", e => {
  const a = alm(), b = e.target.closest("button"); if (!b) return;
  if (b.dataset.addLista) { (a[b.dataset.addLista] ||= []).push(ALM_LISTAS[b.dataset.addLista].novo()); save(); rAlmoco(); }
  else if (b.dataset.rmLista !== undefined) { const r = b.closest(".almrow"); a[r.dataset.lista].splice(r.dataset.i, 1); save(); rAlmoco(); }
  else if (b.id === "almSemFoto") { a.foto = ""; save(); rAlmoco(); }
  else if (b.id === "almOnOff") { const off = new Set(S.cfg.catsOff || []); off.has(CAT_ALMOCO) ? off.delete(CAT_ALMOCO) : off.add(CAT_ALMOCO); S.cfg.catsOff = [...off]; save(); rAlmoco(); toast(catOn(CAT_ALMOCO) ? "Almoço ligado no site" : "Almoço desligado"); }
});
// foto: reduz para no máximo 900px e salva como JPEG leve
$("almFoto").addEventListener("change", async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const img = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    alm().foto = c.toDataURL("image/jpeg", .72); save(); rAlmoco(); toast("Foto salva");
  } catch (er) { toast("Não consegui abrir essa foto"); }
  e.target.value = "";
});

// ---------- pedidos de delivery ----------
const stNome = { novo: "Novo", confirmado: "Confirmado", entregue: "Entregue", cancelado: "Cancelado" };
const rPedidos = () => {
  $("listaPedidos").innerHTML = S.pedidos.length ? S.pedidos.map(p => `<div class="card ped ${p.status}">
    <div class="row between"><h3>nº ${p.num} · ${esc(p.cliente)}</h3><span class="tag">${stNome[p.status]}</span></div>
    <p class="muted">${dataBR(p.criadoEm)} · ${esc(p.telefone)} · ${esc(p.tipo)}${p.tipo === "Entrega" ? `<br>${esc(p.endereco)} - ${esc(p.bairro)}${p.ref ? ` (${esc(p.ref)})` : ""}` : ""}</p>
    ${p.itens.map(i => `<div class="line"><span>${i.qtd}x ${esc(i.nome)}</span><span>${brl(i.preco * i.qtd)}</span></div>`).join("")}
    ${p.tipo === "Entrega" ? `<div class="line"><span>Entrega</span><span>${p.taxa ? brl(p.taxa) : "a combinar"}</span></div>` : ""}
    <div class="line total"><span>Total · ${esc(p.pagamento)}${p.troco ? ` (troco p/ ${brl(p.troco)})` : ""}</span><span>${brl(totalPedido(p))}</span></div>
    ${p.obs ? `<p class="muted">Obs.: ${esc(p.obs)}</p>` : ""}
    <div class="row wrap">${p.status === "novo" ? `<button class="btn" data-st="confirmado" data-id="${p.id}">Confirmar</button>` : ""}${p.status === "confirmado" ? `<button class="btn" data-st="entregue" data-id="${p.id}">Entregue</button>` : ""}${["novo", "confirmado"].includes(p.status) ? `<button class="btn ghost" data-st="cancelado" data-id="${p.id}">Cancelar</button>` : ""}<button class="btn ghost" data-editar="${p.id}">Editar</button><button class="btn ghost" data-apagar="${p.id}">Excluir</button></div>
  </div>`).join("") : `<p class="empty">Nenhum pedido ainda. Os pedidos feitos no site aparecem aqui.</p>`;
};
// editar pedido: taxa de entrega, itens (mais, menos, tirar, incluir), pagamento e observação
const editarPedido = p => {
  const ed = JSON.parse(JSON.stringify(p)); let busca2 = "";
  const draw = sh => {
    const q = busca2.toLowerCase(), opts = menuAtual().filter(m => noDelivery(m) && (!q || (m.nome + m.cat).toLowerCase().includes(q)));
    sh.innerHTML = `<h2>Editar pedido nº ${ed.num}</h2><p class="muted">${esc(ed.cliente)} · ${esc(ed.tipo)}</p>
      ${ed.itens.map((i, k) => `<div class="citem"><span><b>${esc(i.nome)}</b><small>${brl(i.preco)} cada</small></span><div class="qty"><button class="min" data-dec="${k}" aria-label="Tirar">−</button><span>${i.qtd}</span><button data-inc="${k}" aria-label="Mais um">+</button></div><b>${brl(i.preco * i.qtd)}</b></div>`).join("") || `<p class="muted">Sem itens.</p>`}
      <details style="margin:10px 0"><summary class="btn ghost">Incluir item</summary>
        <input id="edBusca" placeholder="Buscar no cardápio" value="${esc(busca2)}" autocomplete="off" style="margin:8px 0">
        <div class="picker" style="max-height:220px">${opts.map(m => `<button data-incl="${esc(m.id)}"><b>${esc(m.nome)}</b><small>${brl(precoDel(m))}</small></button>`).join("")}</div>
      </details>
      <div class="cfg">
        ${ed.tipo === "Entrega" ? `<label>Taxa de entrega (R$)<input id="edTaxa" type="number" min="0" step="0.5" inputmode="decimal" value="${ed.taxa || ""}" placeholder="0,00"></label>` : ""}
        <label>Pagamento<select id="edPag">${["Pix", "Dinheiro", "Cartão na entrega"].map(o => `<option${o === ed.pagamento ? " selected" : ""}>${o}</option>`).join("")}</select></label>
        <label>Observação<input id="edObs" value="${esc(ed.obs || "")}"></label>
      </div>
      <div class="line total"><span>Total</span><span id="edTot">${brl(totalPedido(ed))}</span></div>
      <div class="row"><button class="btn" id="edSalvar">Salvar alterações</button><button class="btn ghost" data-fechar>Cancelar</button></div>`;
  };
  modal("", sh => {
    draw(sh);
    sh.onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.inc) ed.itens[b.dataset.inc].qtd++;
      else if (b.dataset.dec) { const i = ed.itens[b.dataset.dec]; if (--i.qtd <= 0) ed.itens.splice(b.dataset.dec, 1); }
      else if (b.dataset.incl) { const m = menuAtual().find(x => x.id === b.dataset.incl), pr = precoDel(m), ex = ed.itens.find(i => i.mid === m.id && i.preco === pr); ex ? ex.qtd++ : ed.itens.push({ mid: m.id, nome: m.nome, preco: pr, custo: m.custo || 0, qtd: 1 }); toast(`+1 ${m.nome}`); }
      else if (b.id === "edSalvar") { if (!ed.itens.length) { toast("O pedido precisa ter pelo menos um item"); return; } Object.assign(p, ed); save(); fecharModal(); rPedidos(); toast("Pedido atualizado"); return; }
      else return;
      const aberto = sh.querySelector("details")?.open, y = sh.scrollTop; draw(sh); if (aberto) sh.querySelector("details").open = true; sh.scrollTop = y;
    };
    sh.oninput = e => {
      const t = e.target;
      if (t.id === "edTaxa") ed.taxa = num(t.value); else if (t.id === "edPag") ed.pagamento = t.value; else if (t.id === "edObs") ed.obs = t.value;
      else if (t.id === "edBusca") { busca2 = t.value; const pos = t.selectionStart, y = sh.scrollTop; draw(sh); sh.querySelector("details").open = true; const i = sh.querySelector("#edBusca"); i.focus(); i.setSelectionRange(pos, pos); sh.scrollTop = y; return; }
      $("edTot").textContent = brl(totalPedido(ed));
    };
  });
};
$("listaPedidos").addEventListener("click", e => {
  const ed = e.target.closest("[data-editar]"); if (ed) return editarPedido(S.pedidos.find(q => q.id === ed.dataset.editar));
  const x = e.target.closest("[data-apagar]"); if (!x) return; const p = S.pedidos.find(q => q.id === x.dataset.apagar);
  modal(`<h2>Excluir o pedido nº ${p.num} de ${esc(p.cliente)}?</h2><p class="muted">Ele some da lista e do financeiro. Não dá para desfazer. Use para pedidos de teste ou duplicados.</p><div class="row"><button class="btn danger" id="okApagar">Excluir</button><button class="btn ghost" data-fechar>Voltar</button></div>`,
    s => s.querySelector("#okApagar").onclick = () => { S.pedidos = S.pedidos.filter(q => q.id !== p.id); save(); fecharModal(); rPedidos(); badge(); toast("Pedido excluído"); });
});
$("listaPedidos").addEventListener("click", e => { const b = e.target.closest("[data-st]"); if (!b) return; const p = S.pedidos.find(x => x.id === b.dataset.id); p.status = b.dataset.st; save(); rPedidos(); badge(); });

// ---------- financeiro ----------
let periodo = "hoje";
const vendas = () => [
  ...S.comandas.filter(c => c.status === "fechada").map(c => ({ ref: "c:" + c.id, quando: c.fechadaEm, canal: "Restaurante", cliente: c.cliente, total: totalComanda(c), custo: custoItens(c.itens), pag: c.pagamento, pags: c.pagamentos?.length ? c.pagamentos : null, itens: c.itens })),
  ...S.pedidos.filter(p => ["confirmado", "entregue"].includes(p.status)).map(p => ({ ref: "p:" + p.id, quando: p.criadoEm, canal: "Delivery", cliente: p.cliente, total: totalPedido(p), custo: custoItens(p.itens), pag: p.pagamento, itens: p.itens }))
].sort((a, b) => b.quando - a.quando);
const inicio = () => { const d = new Date(); d.setHours(0, 0, 0, 0); if (periodo === "7") d.setDate(d.getDate() - 6); if (periodo === "30") d.setDate(d.getDate() - 29); if (periodo === "mes") d.setDate(1); return periodo === "tudo" ? 0 : d.getTime(); };
const bars = (obj, alt) => { const arr = Object.entries(obj).sort((a, b) => b[1] - a[1]); const max = Math.max(1, ...arr.map(x => x[1])); return arr.length ? arr.map(([k, v]) => `<div class="bar${alt ? " alt" : ""}"><div><span>${esc(k)}</span><span>${alt ? v + " un" : brl(v)}</span></div><i><em style="width:${(v / max * 100).toFixed(1)}%"></em></i></div>`).join("") : `<p class="muted">Sem vendas no período.</p>`; };
const rFin = () => {
  document.querySelectorAll("#periodo button").forEach(b => b.classList.toggle("on", b.dataset.p === periodo));
  const t0 = inicio(), vs = vendas().filter(v => v.quando >= t0), ds = S.despesas.filter(d => !t0 || d.data >= dia(t0));
  const fat = vs.reduce((a, v) => a + v.total, 0), cmv = vs.reduce((a, v) => a + v.custo, 0), desp = ds.reduce((a, d) => a + d.valor, 0), lucro = fat - cmv - desp;
  $("kpis").innerHTML = [["main", "Faturamento", brl(fat)], ["", "Custo dos produtos", brl(cmv)], ["", "Despesas", brl(desp)], [lucro < 0 ? "lucro neg" : "lucro", "Lucro estimado", brl(lucro)], ["", "Vendas", vs.length], ["", "Ticket médio", brl(vs.length ? fat / vs.length : 0)]]
    .map(([c, l, v]) => `<div class="kpi ${c}"><span>${l}</span><b>${v}</b></div>`).join("");
  const pag = {}, canal = {}, top = {};
  vs.forEach(v => { (v.pags || [{ forma: v.pag, valor: v.total }]).forEach(p => pag[p.forma] = (pag[p.forma] || 0) + p.valor); canal[v.canal] = (canal[v.canal] || 0) + v.total; v.itens.forEach(i => top[i.nome] = (top[i.nome] || 0) + i.qtd); });
  $("barPag").innerHTML = bars(pag); $("barCanal").innerHTML = bars(canal);
  $("barTop").innerHTML = bars(Object.fromEntries(Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 6)), true);
  $("listaDesp").innerHTML = ds.length ? ds.sort((a, b) => b.data.localeCompare(a.data)).map(d => `<div class="line"><span>${d.data.slice(8)}/${d.data.slice(5, 7)} · ${esc(d.desc)} <small class="muted">${esc(d.cat)}</small></span><span class="row"><b>${brl(d.valor)}</b><button class="x" data-del="${d.id}" aria-label="Apagar despesa">×</button></span></div>`).join("") : `<p class="muted">Nenhuma despesa no período.</p>`;
  $("listaVendas").innerHTML = vs.length ? vs.slice(0, 40).map(v => `<div class="line"><span>${dataBR(v.quando)} · ${esc(v.cliente)} <small class="muted">${v.canal} · ${esc(v.pag)}</small></span><span class="row"><b>${brl(v.total)}</b><button class="x" data-delv="${v.ref}" aria-label="Excluir venda">×</button></span></div>`).join("") : `<p class="muted">Sem vendas no período.</p>`;
  if (!$("despData").value) $("despData").value = dia(Date.now());
  rRelatorios(vs);
};

$("listaVendas").addEventListener("click", e => {
  const b = e.target.closest("[data-delv]"); if (!b) return;
  const [t, id] = [b.dataset.delv.slice(0, 1), b.dataset.delv.slice(2)];
  const x = t === "c" ? S.comandas.find(c => c.id === id) : S.pedidos.find(p => p.id === id); if (!x) return;
  modal(`<h2>Excluir esta venda?</h2><p><b>${esc(x.cliente)}</b> · ${t === "c" ? "Comanda" : "Delivery"} · ${brl(t === "c" ? totalComanda(x) : totalPedido(x))}</p><p class="muted">Ela sai do financeiro e dos relatórios. Use para apagar testes ou lançamentos errados. Não dá para desfazer.</p><div class="row"><button class="btn danger" id="okDelV">Excluir venda</button><button class="btn ghost" data-fechar>Voltar</button></div>`,
    s => s.querySelector("#okDelV").onclick = () => { if (t === "c") S.comandas = S.comandas.filter(c => c.id !== id); else S.pedidos = S.pedidos.filter(p => p.id !== id); save(); fecharModal(); rFin(); toast("Venda excluída"); });
});

// ---------- relatórios ----------
const SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const barsFixas = (lista, fmt) => { const max = Math.max(1, ...lista.map(x => x[1])); return lista.some(x => x[1]) ? lista.map(([k, v]) => `<div class="bar"><div><span>${esc(k)}</span><span>${fmt(v)}</span></div><i><em style="width:${(v / max * 100).toFixed(1)}%"></em></i></div>`).join("") : `<p class="muted">Sem vendas no período.</p>`; };
const itensDoPeriodo = vs => {
  const m = {};
  vs.forEach(v => v.itens.forEach(i => { const x = m[i.nome] ||= { nome: i.nome, qtd: 0, fat: 0, custo: 0 }; x.qtd += i.qtd; x.fat += i.preco * i.qtd; x.custo += (i.custo || 0) * i.qtd; }));
  S.menu.filter(x => x.ativo).forEach(x => m[x.nome] ||= { nome: x.nome, qtd: 0, fat: 0, custo: 0 }); // itens ativos que não venderam nada
  return Object.values(m).sort((a, b) => b.qtd - a.qtd || b.fat - a.fat);
};
const rRelatorios = vs => {
  // por dia (do mais antigo ao mais recente)
  const pd = {}; vs.forEach(v => { const k = dia(v.quando); pd[k] = (pd[k] || 0) + v.total; });
  const dias = Object.keys(pd).sort().slice(-31), maxD = Math.max(1, ...dias.map(k => pd[k]));
  $("barDias").innerHTML = dias.length ? dias.map(k => { const d = new Date(k + "T12:00"); return `<div class="col" title="${SEMANA[d.getDay()]} ${k.slice(8)}/${k.slice(5, 7)}: ${brl(pd[k])}"><span class="v">${Math.round(pd[k])}</span><i style="height:${(pd[k] / maxD * 100).toFixed(1)}%"></i><span>${k.slice(8)}/${k.slice(5, 7)}<br>${SEMANA[d.getDay()].slice(0, 3)}</span></div>`; }).join("") : `<p class="muted">Sem vendas no período.</p>`;
  // dia da semana: média por dia com venda
  const sem = Array.from({ length: 7 }, () => ({ tot: 0, dias: new Set() }));
  vs.forEach(v => { const d = new Date(v.quando); sem[d.getDay()].tot += v.total; sem[d.getDay()].dias.add(dia(v.quando)); });
  $("barSemana").innerHTML = barsFixas([1, 2, 3, 4, 5, 6, 0].map(i => [SEMANA[i], sem[i].dias.size ? sem[i].tot / sem[i].dias.size : 0]), brl);
  // horário
  const hs = {}; vs.forEach(v => { const h = new Date(v.quando).getHours(); hs[h] = (hs[h] || 0) + 1; });
  const hk = Object.keys(hs).map(Number), h0 = Math.min(...hk), h1 = Math.max(...hk);
  $("barHora").innerHTML = hk.length ? barsFixas(Array.from({ length: h1 - h0 + 1 }, (_, i) => [`${h0 + i}h`, hs[h0 + i] || 0]), n => n + (n === 1 ? " venda" : " vendas")) : `<p class="muted">Sem vendas no período.</p>`;
  // itens
  const its = itensDoPeriodo(vs), totQ = its.reduce((a, x) => a + x.qtd, 0) || 1;
  document.querySelector("#tblItens tbody").innerHTML = its.map(x => `<tr${x.qtd ? "" : ' class="zero"'}><td>${esc(x.nome)}</td><td class="n">${x.qtd}</td><td>${brl(x.fat)}</td><td>${brl(x.fat - x.custo)}</td><td>${(x.qtd / totQ * 100).toFixed(1)}%</td></tr>`).join("");
};

// planilhas (CSV com ; e vírgula decimal, que o Excel em português abre direto)
const csvNum = n => (Number(n) || 0).toFixed(2).replace(".", ",");
const csvTxt = s => `"${String(s ?? "").replace(/"/g, '""')}"`;
const baixar = (nome, linhas) => {
  const blob = new Blob(["\ufeff" + linhas.map(l => l.join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$("v-financeiro").addEventListener("click", e => {
  const b = e.target.closest("[data-csv]"); if (!b) return;
  const t0 = inicio(), vs = vendas().filter(v => v.quando >= t0), sufixo = `${periodo}-${dia(Date.now())}.csv`;
  if (b.dataset.csv === "vendas") baixar(`vendas-${sufixo}`, [["Data", "Hora", "Dia da semana", "Canal", "Cliente", "Pagamento", "Itens", "Total", "Custo", "Lucro bruto"],
    ...vs.map(v => { const d = new Date(v.quando); return [dia(d), hora(d), SEMANA[d.getDay()], v.canal, csvTxt(v.cliente), csvTxt(v.pag), csvTxt(v.itens.map(i => `${i.qtd}x ${i.nome}`).join(", ")), csvNum(v.total), csvNum(v.custo), csvNum(v.total - v.custo)]; })]);
  if (b.dataset.csv === "itens") baixar(`itens-${sufixo}`, [["Item", "Quantidade", "Faturamento", "Custo", "Lucro bruto"], ...itensDoPeriodo(vs).map(x => [csvTxt(x.nome), x.qtd, csvNum(x.fat), csvNum(x.custo), csvNum(x.fat - x.custo)])]);
  if (b.dataset.csv === "despesas") baixar(`despesas-${sufixo}`, [["Data", "Descrição", "Categoria", "Valor"], ...S.despesas.filter(d => !t0 || d.data >= dia(t0)).map(d => [d.data, csvTxt(d.desc), csvTxt(d.cat), csvNum(d.valor)])]);
  toast("Planilha baixada");
});
$("periodo").addEventListener("click", e => { const b = e.target.closest("[data-p]"); if (b) { periodo = b.dataset.p; rFin(); } });
$("formDesp").addEventListener("submit", e => {
  e.preventDefault();
  S.despesas.push({ id: uid(), data: $("despData").value, desc: $("despDesc").value.trim(), cat: $("despCat").value, valor: num($("despValor").value) });
  save(); $("despDesc").value = ""; $("despValor").value = ""; rFin(); toast("Despesa lançada");
});
$("listaDesp").addEventListener("click", e => { const b = e.target.closest("[data-del]"); if (!b) return; S.despesas = S.despesas.filter(d => d.id !== b.dataset.del); save(); rFin(); });

// ---------- ajustes ----------
const urlCardapio = () => (S.cfg.siteUrl || TNR_CONFIG.siteUrl || "").replace(/#.*$/, "") + "#cardapio";
// QR Code desenhado no próprio app (biblioteca qrcode.js, sem internet extra)
const qrSvg = txt => { const q = qrcode(0, "M"); q.addData(txt); q.make(); const n = q.getModuleCount(); let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 2} ${r + 2}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n + 4} ${n + 4}" role="img" aria-label="QR Code"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#1e4d2b"/></svg>`; };
const rQr = () => { const u = urlCardapio(), d = u.replace(/#cardapio$/, "#delivery");
  [["qrSalao", "urlSalao", u], ["qrDel", "urlDel", d]].forEach(([q, l, t]) => { $(l).textContent = t; try { $(q).innerHTML = qrSvg(t); } catch (e) { $(q).textContent = "Não consegui gerar o QR Code"; } }); };
$("v-qrcode").addEventListener("click", async e => { const b = e.target.closest("[data-copy]"); if (!b) return; try { await navigator.clipboard.writeText($(b.dataset.copy).textContent); toast("Link copiado"); } catch (er) { toast("Não deu para copiar, segure o link para copiar"); } });
const todasCats = () => { const mm = menuAtual(); return ordemCats().filter(c => c === CAT_ALMOCO || mm.some(m => m.cat === c)); };
const rToggles = () => { $("catToggles").innerHTML = todasCats().map(c => `<button class="${catOn(c) ? "on" : ""}" data-cat="${esc(c)}" aria-pressed="${catOn(c)}">${esc(c)}</button>`).join(""); };
$("catToggles").addEventListener("click", e => {
  const b = e.target.closest("[data-cat]"); if (!b) return; const c = b.dataset.cat, off = new Set(S.cfg.catsOff || []);
  off.has(c) ? off.delete(c) : off.add(c); S.cfg.catsOff = [...off]; save(); rToggles(); toast(`${c}: ${off.has(c) ? "desligado" : "ligado"}`);
});
let filtroCat = "";
$("filtroMenu").addEventListener("click", e => { const b = e.target.closest("[data-fc]"); if (!b) return; filtroCat = b.dataset.fc; rAjustes(); });
const rAjustes = () => {
  rToggles();
  $("cfgWpp").value = S.cfg.whatsapp; $("cfgTaxa").value = num(S.cfg.taxaEntrega) || ""; $("cfgMin").value = S.cfg.pedidoMinimo; $("cfgHor").value = S.cfg.horario; $("cfgSite").value = S.cfg.siteUrl || "";
  const catList = [...new Set([...TNR_CATEGORIAS, ...S.menu.map(m => m.cat)])];
  const cs = [...new Set(S.menu.map(m => m.cat))];
  if (filtroCat && !cs.includes(filtroCat)) filtroCat = "";
  $("filtroMenu").innerHTML = ["", ...ordemCats().filter(c => cs.includes(c))].map(c => `<button class="${c === filtroCat ? "on" : ""}" data-fc="${esc(c)}">${c ? esc(c) : "Todos"}</button>`).join("");
  document.querySelector("#tblMenu tbody").innerHTML = S.menu.map((m, k) => filtroCat && m.cat !== filtroCat ? "" : `<tr data-k="${k}">
    <td data-l="Ativo"><input type="checkbox" data-f="ativo" ${m.ativo ? "checked" : ""} aria-label="Ativo"></td>
    <td class="nm" data-l="Item"><input data-f="nome" value="${esc(m.nome)}" aria-label="Nome"><input data-f="desc" value="${esc(m.desc)}" aria-label="Descrição" style="margin-top:4px;font-size:14px"></td>
    <td data-l="Categoria"><select data-f="cat" aria-label="Categoria">${catList.map(c => `<option${c === m.cat ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></td>
    <td data-l="Restaurante"><input type="checkbox" data-f="local" ${m.local !== false ? "checked" : ""} aria-label="No restaurante"></td>
    <td data-l="Delivery"><input type="checkbox" data-f="delivery" ${m.delivery !== false ? "checked" : ""} aria-label="No delivery"></td>
    <td data-l="Preço restaurante"><input data-f="preco" type="number" step="0.1" min="0" value="${m.preco}" style="width:90px" aria-label="Preço no restaurante"></td>
    <td data-l="Preço delivery"><input data-f="precoDelivery" type="number" step="0.1" min="0" value="${m.precoDelivery || ""}" placeholder="igual" style="width:90px" aria-label="Preço no delivery"></td>
    <td data-l="Custo"><input data-f="custo" type="number" step="0.1" min="0" value="${m.custo || 0}" style="width:96px" aria-label="Custo"></td>
    <td class="n" data-l="Margem">${m.preco ? Math.round((1 - (m.custo || 0) / m.preco) * 100) : 0}%</td>
    <td class="rm"><button class="x" data-rm="${k}" aria-label="Remover item">×</button></td></tr>`).join("");
};
$("tblMenu").addEventListener("change", e => {
  const tr = e.target.closest("tr"), f = e.target.dataset.f; if (!tr || !f) return; const m = S.menu[tr.dataset.k];
  m[f] = ["ativo", "local", "delivery"].includes(f) ? e.target.checked : ["preco", "custo", "precoDelivery"].includes(f) ? num(e.target.value) : e.target.value;
  save(); tr.querySelector(".n").textContent = (m.preco ? Math.round((1 - (m.custo || 0) / m.preco) * 100) : 0) + "%"; toast("Cardápio salvo");
});
$("tblMenu").addEventListener("click", e => { const b = e.target.closest("[data-rm]"); if (!b) return; const m = S.menu[b.dataset.rm];
  modal(`<h2>Remover ${esc(m.nome)}?</h2><p class="muted">Para só esconder do cardápio, desmarque "Ativo".</p><div class="row"><button class="btn danger" id="okRm">Remover</button><button class="btn ghost" data-fechar>Voltar</button></div>`,
    s => s.querySelector("#okRm").onclick = () => { S.menu.splice(b.dataset.rm, 1); save(); fecharModal(); rAjustes(); }); });
$("addItem").addEventListener("click", () => { S.menu.push({ id: uid(), cat: filtroCat || "Porções", nome: "Novo item", desc: "", preco: 0, custo: 0, ativo: true, local: true, delivery: true }); save(); rAjustes(); const r = document.querySelector("#tblMenu tbody tr:last-child input[data-f=nome]"); r.focus(); r.select(); });
$("formCfg").addEventListener("submit", e => { e.preventDefault(); Object.assign(S.cfg, { whatsapp: $("cfgWpp").value.replace(/\D/g, ""), taxaEntrega: num($("cfgTaxa").value), pedidoMinimo: num($("cfgMin").value), horario: $("cfgHor").value.trim(), siteUrl: $("cfgSite").value.trim() }); save(); rAjustes(); toast("Dados salvos"); });
$("copiarBackup").addEventListener("click", async () => { const t = JSON.stringify(S); try { await navigator.clipboard.writeText(t); toast("Dados copiados"); } catch (e) { $("backupTxt").value = t; $("backupTxt").select(); toast("Selecionei o texto, copie manualmente"); } });

// ---------- login e início ----------
$("sair").addEventListener("click", async () => { await sb.auth.signOut(); location.reload(); });
$("formLogin").addEventListener("submit", async e => {
  e.preventDefault(); $("loginErro").textContent = "Entrando...";
  const { data, error } = await sb.auth.signInWithPassword({ email: usuarioParaEmail($("loginEmail").value), password: $("loginSenha").value });
  if (error) { $("loginErro").textContent = "Usuário ou senha incorretos."; return; }
  $("loginSenha").value = ""; iniciar(data.session);
});
// usuário simples (ex.: "maria") vira maria@tonaroca.app, que é como ele é criado no Supabase
const usuarioParaEmail = u => { u = u.trim().toLowerCase(); return u.includes("@") ? u : u + "@tonaroca.app"; };
let conhecidos = null;
const bip = () => { try { const a = new AudioContext(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.value = .2; o.start(); o.stop(a.currentTime + .35); } catch (e) {} };
const avisaNovos = () => {
  const novos = S.pedidos.filter(p => p.status === "novo" && !conhecidos.has(p.id));
  S.pedidos.forEach(p => conhecidos.add(p.id));
  if (novos.length) { bip(); toast(`Novo pedido de delivery: ${novos[0].cliente}`); }
};
const iniciar = async s => {
  sessao = s; $("quem").textContent = s.user.email.replace(/@tonaroca\.app$/, "");
  $("loginErro").textContent = ""; toast("Carregando...");
  try {
    const chaves = await carregarCardapio();
    if (menuDoArquivo || !chaves.includes("menu") || !chaves.includes("cfg")) save(); // primeira vez: sobe o cardápio do arquivo para o banco
    for (const t of TABELAS) await carregarTabela(t);
  } catch (e) { console.error(e); toast("Não consegui falar com o banco. Confira a internet."); }
  conhecidos = new Set(S.pedidos.map(p => p.id));
  route();
  aoVivo(["pedidos", "comandas", "despesas", "config"], ts => {
    if (ts.includes("pedidos")) avisaNovos();
    const ativo = document.activeElement;
    if ($("modal").hidden && !(ativo && /INPUT|TEXTAREA|SELECT/.test(ativo.tagName))) { const y = scrollY; route(); scrollTo(0, y); } else badge();
  });
};
sb.auth.getSession().then(({ data }) => data.session ? iniciar(data.session) : route());
}
