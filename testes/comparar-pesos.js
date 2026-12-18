// node testes/comparar-pesos.js partidas  -> pesos de testes/pesos.json contra os pesos atuais (busca de 3 jogadas)
const R = require('../regras.js'), IA = require('../ia.js');
const { caminhos, theta } = require('./pesos.json');
IA.NIVEIS.cmp = { prof: 3, profN: 1, ruido: 0, tempo: 1e9 };
const ler = () => caminhos.map(c => c.length === 1 ? IA.P[c[0]] : IA.P[c[0]][c[1]]);
const por = x => caminhos.forEach((c, i) => { if (c.length === 1) IA.P[c[0]] = x[i]; else IA.P[c[0]][c[1]] = x[i]; });
const velho = ler();
(async () => {
  const qt = Number(process.argv[2] || 40), pl = { novo: 0, velho: 0, empate: 0 };
  for (let j = 0; j < qt; j++) {
    const novoComeca = j % 2 === 0, e = R.novoEstado(), vistas = new Map();
    let rnd = 1000 + (j >> 1), fim = R.EMPATE;
    for (let n = 0; n < 160 && e.fim === null; n++) {
      let a;
      if (n < 4) { rnd = (rnd * 1103515245 + 12345) & 0x7fffffff; const l = R.acoesOrdenadas(e); a = l[rnd % l.length]; }
      else { por((e.vez === 0) === novoComeca ? theta : velho); a = await IA.escolher(R.clonar(e), 'cmp', vistas); }
      R.aplicar(e, a);
      const s = R.assinatura(e), v = (vistas.get(s) || 0) + 1; vistas.set(s, v);
      if (v >= 3) break;
    }
    if (e.fim !== null) fim = e.fim;
    if (fim === R.EMPATE) pl.empate++; else if ((fim === 0) === novoComeca) pl.novo++; else pl.velho++;
  }
  console.log(pl);
})();
