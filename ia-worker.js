// Hexastra - a IA pensa aqui, separada da tela, para o navegador não travar
'use strict';
const versao = self.location.search;
importScripts('regras.js' + versao, 'ia.js' + versao);

self.onmessage = async ev => {
  const { id, estado, nivel, vistas, analisar, tempo } = ev.data;
  let acao = null;
  // analisar: dá nota à jogada feita em vez de escolher uma
  try { acao = analisar ? await IA.analisar(estado, analisar, tempo) : await IA.escolher(estado, nivel, vistas); } catch (err) { acao = null; }
  self.postMessage({ id, acao });
};
