// Hexastra - a IA pensa aqui, separada da tela, para o navegador não travar
'use strict';
const versao = self.location.search;
importScripts('regras.js' + versao, 'ia.js' + versao);

// pensar na vez do jogador: adivinha a jogada dele e já calcula a resposta
// adiantado = { chave, promessa, acao, pronto }
let adiantado = null, rodada = 0;
const chaveDe = (e, nivel) => nivel + '|' + e.jogada + '|' + Regras.assinatura(e);

async function adiantar(estado, nivel, vistas) {
  adiantado = null;
  const minha = ++rodada;
  const cfg = IA.NIVEIS[nivel] || IA.NIVEIS.normal;
  // palpite rápido da jogada do jogador
  const palpite = await IA.escolher(Regras.clonar(estado), nivel === 'iniciante' || nivel === 'facil' ? 'normal' : 'dificil', vistas, Math.min(800, cfg.tempo));
  // um pedido de verdade chegou enquanto adivinhava: desiste
  if (minha !== rodada || !palpite || palpite.tipo === 'passar') return;
  const e = Regras.clonar(estado);
  Regras.aplicar(e, palpite);
  if (e.fim !== null) return;
  const v2 = new Map(vistas || []), s = Regras.assinatura(e);
  v2.set(s, (v2.get(s) || 0) + 1);
  const item = { chave: chaveDe(e, nivel), acao: null, pronto: false };
  item.promessa = IA.escolher(e, nivel, v2).then(a => { item.acao = a; item.pronto = true; return a; }, () => null);
  adiantado = item;
}

self.onmessage = async ev => {
  const { id, estado, nivel, vistas, adiantar: so } = ev.data;
  if (so) { try { await adiantar(estado, nivel, vistas); } catch (err) { adiantado = null; } return; }
  let acao = null;
  try {
    rodada++;
    const a = adiantado;
    adiantado = null;
    // o jogador fez a jogada esperada: usa (ou termina) o que já foi calculado
    if (a && a.chave === chaveDe(estado, nivel)) acao = a.pronto ? a.acao : await a.promessa;
    if (!acao) acao = await IA.escolher(estado, nivel, vistas);
  } catch (err) { acao = null; }
  self.postMessage({ id, acao });
};
