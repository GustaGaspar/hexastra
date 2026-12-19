// node testes/torneio.js nivelA nivelB partidas semente -> como o duelo, mas cada par de partidas começa com 4 lances sorteados
// nível "B:nome" usa a IA do arquivo em IA_B (para comparar uma versão nova com a antiga)
const R = require('../regras.js'), IA = require('../ia.js'), IB = require(process.env.IA_B || '../ia.js');
const cerebro = n => n.startsWith('B:') ? [IB, n.slice(2)] : [IA, n];
if (process.env.ESCALA) for (const v of [...Object.values(IA.NIVEIS), ...Object.values(IB.NIVEIS)]) v.tempo *= Number(process.env.ESCALA);
(async () => {
  const [na, nb] = [process.argv[2], process.argv[3]], qt = Number(process.argv[4] || 10), sem0 = Number(process.argv[5] || 1);
  const pl = { A: 0, B: 0, empate: 0 };
  for (let j = 0; j < qt; j++) {
    const aComeca = j % 2 === 0, e = R.novoEstado(), vistas = new Map();
    let rnd = sem0 * 7919 + (j >> 1), fim = R.EMPATE;
    for (let n = 0; n < 200 && e.fim === null; n++) {
      let a;
      if (n < 4) { rnd = (rnd * 1103515245 + 12345) & 0x7fffffff; const l = R.acoesOrdenadas(e); a = l[rnd % l.length]; }
      else { const [m, nv] = cerebro((e.vez === 0) === aComeca ? na : nb); a = await m.escolher(R.clonar(e), nv, vistas); }
      R.aplicar(e, a);
      const s = R.assinatura(e), v = (vistas.get(s) || 0) + 1; vistas.set(s, v);
      if (v >= 3) break;
    }
    if (e.fim !== null) fim = e.fim;
    if (fim === R.EMPATE) pl.empate++; else if ((fim === 0) === aComeca) pl.A++; else pl.B++;
  }
  console.log(JSON.stringify(pl));
})();
