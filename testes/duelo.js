// node testes/duelo.js nivelA nivelB partidas  -> mede o equilíbrio entre níveis
const R = require('../regras.js'), IA = require('../ia.js');
if (process.env.ESCALA) for (const v of Object.values(IA.NIVEIS)) v.tempo *= Number(process.env.ESCALA);
if (process.env.SEMLMR) IA.NIVEIS.lenda.lmr = false;
if (process.argv[5]) R.cfg.aperto = Number(process.argv[5]);
(async () => {
  const [na, nb, qt] = [process.argv[2] || 'dificil', process.argv[3] || 'facil', Number(process.argv[4] || 6)];
  const placar = { A: 0, B: 0, empate: 0, longa: 0 }, tam = [];
  for (let jogo = 0; jogo < qt; jogo++) {
    const troca = jogo % 2 === 1;                 // alterna quem começa
    const niveis = troca ? [nb, na] : [na, nb];
    const e = R.novoEstado(), vistas = new Map();
    let n = 0, fim = null;
    for (; n < 300 && e.fim === null; n++) {
      const a = await IA.escolher(R.clonar(e), niveis[e.vez], vistas);
      R.aplicar(e, a);
      const s = R.assinatura(e), v = (vistas.get(s) || 0) + 1;
      vistas.set(s, v);
      if (v >= 3) { fim = R.EMPATE; break; }
    }
    if (e.fim !== null) fim = e.fim;
    if (fim === null) placar.longa++; else if (fim === R.EMPATE) placar.empate++;
    else if ((fim === 0) !== troca) placar.A++; else placar.B++;
    tam.push(n);
  }
  tam.sort((a, b) => a - b);
  console.log(`${na} x ${nb}: ${na} ${placar.A}, ${nb} ${placar.B}, empates ${placar.empate}, sem fim ${placar.longa} | jogadas min ${tam[0]} mediana ${tam[tam.length >> 1]} max ${tam[tam.length - 1]}`);
})();
