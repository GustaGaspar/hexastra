// Hexastra - o link do replay tem que refazer exatamente a partida (mesmo com desfazer e consultas no meio)
'use strict';
const R = require('../regras.js');
let semente = 12345;
const sorte = n => { semente = (semente * 1103515245 + 12345) & 0x7fffffff; return (semente >>> 9) % n; };
let certos = 0, falhas = 0, antigoErrado = 0, desfeitas = 0;

for (let g = 0; g < 400; g++) {
  const modo = ['duelo', 'duelo', 'duplas', 'todos'][g % 4], lados = g % 8 === 3 ? 3 : 4, pecas = g % 3 ? 'todas' : 'basico';
  let e = R.novoEstado(modo, lados, pecas);
  const feitas = [], fotos = [], antigo = [];
  for (let i = 0; i < 90 && e.fim === null; i++) {
    let lista = R.acoes(e);
    if (lista[0].tipo === 'passar') { R.aplicar(e, lista[0]); continue; }
    // o jogador clica em peças para ver os movimentos (isso mexe na ordem interna da mesa)
    const ks = [...e.cel.keys()];
    for (let q = 0; q < 3 && ks.length; q++) R.movimentos(e, ks[sorte(ks.length)]);
    // às vezes desfaz a última jogada
    if (fotos.length && sorte(10) === 0) { const f = fotos.pop(); e = f.e; feitas.length = f.n; desfeitas++; continue; }
    fotos.push({ e: R.clonar(e), n: feitas.length });
    lista = R.acoes(e);
    const j = sorte(lista.length);
    antigo.push(j);                    // jeito antigo: posição na lista crua, sem tirar as desfeitas
    feitas.push(lista[j]);
    R.aplicar(e, lista[j]);
  }
  // quem abre o link só tem os números
  const abrir = (cod, ordenada) => {
    const v = R.novoEstado(modo, lados, pecas);
    for (const tok of cod) {
      for (let p = 0; p < 8 && v.fim === null && R.acoes(v)[0].tipo === 'passar'; p++) R.aplicar(v, R.acoes(v)[0]);
      if (v.fim !== null) return null;
      const a = (ordenada ? R.acoesOrdenadas(v) : R.acoes(v))[typeof tok === 'number' ? tok : parseInt(tok, 36)];
      if (!a) return null;
      R.aplicar(v, a);
    }
    return v;
  };
  const r = R.gravarReplay(modo, lados, pecas, feitas);
  const v = r && abrir(r.cod, true);
  if (v && R.mesa(v) === R.mesa(e) && R.mesa(r.estado) === R.mesa(e)) certos++;
  else { falhas++; console.log('FALHOU partida', g, modo, pecas, 'jogadas', feitas.length); }
  const va = abrir(antigo, false);
  if (!va || R.mesa(va) !== R.mesa(e)) antigoErrado++;
}
console.log('replays certos: ' + certos + ' de ' + (certos + falhas) + ' (com ' + desfeitas + ' jogadas desfeitas no meio)');
console.log('pelo jeito antigo, ' + antigoErrado + ' dessas partidas abririam erradas');
if (falhas) { console.log('Replay FALHOU'); process.exit(1); }
console.log('Replay OK');
