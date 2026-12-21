// Hexastra - troca o nome do jogo em toda a tela pelo que está no config.js (HEXASTRA_CONFIG.jogo)
// Roda depois da tradução: o i18n traduz o texto original e aqui só troca o nome.
(function (raiz) {
  'use strict';
  const cfg = (raiz.HEXASTRA_CONFIG && raiz.HEXASTRA_CONFIG.jogo) || {};
  const PADRAO = 'Hexastra', ASS_PADRAO = 'by DreamCode';
  const NOME = String(cfg.nome || PADRAO).trim() || PADRAO;
  const ASS = String(cfg.assinatura == null ? ASS_PADRAO : cfg.assinatura).trim();
  const trocaNome = NOME !== PADRAO, trocaAss = ASS !== ASS_PADRAO;

  function trocar(s) {
    if (typeof s !== 'string' || !s) return s;
    let r = s;
    if (trocaNome) r = r.replace(/HEXASTRA/g, NOME.toUpperCase()).replace(/Hexastra/g, NOME);
    if (trocaAss) r = r.replace(/( ?)by DreamCode/g, (m, esp) => (ASS ? esp + ASS : ''));
    return r;
  }
  raiz.trocarNomeJogo = trocar;
  if (!trocaNome && !trocaAss) return;

  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function logos() {
    const up = NOME.toUpperCase();
    const corte = Math.max(0, Math.min(up.length - 1, cfg.logoCorte == null ? 3 : +cfg.logoCorte || 0));
    const html = esc(up.slice(0, corte)) + '<b>' + esc(up.slice(corte)) + '</b>' + (ASS ? '<small>' + esc(ASS) + '</small>' : '');
    document.querySelectorAll('.logo').forEach(el => { if (el.innerHTML !== html) el.innerHTML = html; });
  }

  // o que já foi escrito aqui, para não trocar duas vezes
  const ESCRITO = new WeakMap();
  const ATRS = ['title', 'placeholder', 'aria-label', 'alt', 'content'];
  function texto(n) {
    if (ESCRITO.get(n) === n.data) return;
    const pai = n.parentElement;
    if (!pai || /^(SCRIPT|STYLE)$/.test(pai.tagName) || pai.closest('.logo')) return;
    const r = trocar(n.data);
    if (r !== n.data) { n.data = r; ESCRITO.set(n, r); }
  }
  function atributo(el, a) {
    const v = el.getAttribute(a);
    if (!v) return;
    const r = trocar(v);
    if (r !== v) el.setAttribute(a, r);
  }
  function varrer(no) {
    if (no.nodeType === 3) { texto(no); return; }
    if (no.nodeType !== 1) return;
    const w = document.createTreeWalker(no, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = no; n; n = w.nextNode()) {
      if (n.nodeType === 3) texto(n);
      else for (const a of ATRS) if (n.hasAttribute(a)) atributo(n, a);
    }
  }

  // compartilhar: no inglês o i18n já chama trocarNomeJogo depois de traduzir
  if (navigator.share && !(raiz.I18N && raiz.I18N.lang === 'en')) {
    const share = navigator.share.bind(navigator);
    try { navigator.share = d => share(d ? Object.assign({}, d, { title: trocar(d.title), text: trocar(d.text) }) : d); } catch (err) { /* só leitura */ }
  }

  function iniciar() {
    logos();
    varrer(document.documentElement);
    new MutationObserver(lista => {
      for (const m of lista) {
        if (m.type === 'characterData') texto(m.target);
        else if (m.type === 'attributes') atributo(m.target, m.attributeName);
        else for (const n of m.addedNodes) varrer(n);
      }
      logos();
    }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRS });
  }
  // depois do i18n (que também espera o DOMContentLoaded e foi carregado antes)
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})(window);
