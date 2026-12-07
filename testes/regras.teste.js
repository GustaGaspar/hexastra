// node testes/regras.teste.js  -> confere as regras e joga partidas automáticas
const R = require('../regras.js');
const IA = require('../ia.js');
const K = R.chave;
let falhas = 0, feitos = 0;

function ok(cond, nome) {
  feitos++;
  if (!cond) { falhas++; console.log('FALHOU:', nome); }
}
const iguais = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const txt = lista => lista.map(k => R.deChave(k).join(',')).sort();
const alvos = (e, q, r) => txt(R.movimentos(e, K(q, r)).map(m => m.para));

// monta uma posição: [[q, r, 'aS'], [q, r, 'bL+aN']]  (a = Aurora, b = Crepúsculo)
function montar(lista, vez) {
  const e = R.novoEstado();
  e.mao = [{ S: 0, L: 0, P: 0, C: 0, N: 0, B: 0 }, { S: 0, L: 0, P: 0, C: 0, N: 0, B: 0 }];
  for (const [q, r, s] of lista) {
    const pilha = s.split('+').map(x => ({ c: x[0] === 'a' ? 0 : 1, t: x[1], id: e.seq++ }));
    e.cel.set(K(q, r), pilha);
    for (const p of pilha) if (p.t === 'S') e.sois[p.c].push(K(q, r));
    for (const p of pilha) e.postas[p.c]++;
  }
  e.vez = vez || 0;
  return e;
}

function conectado(e) {
  const todas = [...e.cel.keys()], visto = new Set([todas[0]]), fila = [todas[0]];
  while (fila.length) {
    const a = fila.pop();
    for (const d of R.VIZ) if (e.cel.has(a + d) && !visto.has(a + d)) { visto.add(a + d); fila.push(a + d); }
  }
  return visto.size === todas.length;
}

// ---------- abertura ----------
{
  const e = R.novoEstado();
  const a = R.acoes(e);
  ok(a.length === 13 && !a.some(x => x.t === 'S') && a.every(x => x.tipo === 'por' && x.para === K(0, 0)), 'primeira peça: qualquer bicho menos a Rainha, no meio da mesa');
  ok(!a.some(x => x.tipo === 'mover'), 'sem Sol na mesa não há movimento');
  R.aplicar(e, { tipo: 'por', t: 'L', para: K(0, 0) });
  const b = R.acoes(e);
  ok(b.length === 78 && b.every(x => R.VIZ.includes(x.para - K(0, 0))), '1ª peça do rival entra encostada na peça dele');
  R.aplicar(e, { tipo: 'por', t: 'L', para: K(1, 0) });
  const locais = txt(R.locaisPor(e, 0));
  ok(iguais(locais, ['-1,0', '-1,1', '0,-1']), 'depois: encosta no seu e não encosta no rival -> ' + locais);
}

// ---------- prazo do Sol ----------
{
  const e = R.novoEstado();
  for (let i = 0; i < 6; i++) {
    const l = R.acoes(e);
    R.aplicar(e, l.find(a => a.tipo === 'por' && a.t !== 'S'));
  }
  ok(e.mao[0].S === 1 && e.feitas[0] === 3, 'Sol pode esperar até a 3ª jogada');
  const l = R.acoes(e);
  ok(l.length > 0 && l.every(a => a.tipo === 'por' && a.t === 'S'), 'na 4ª jogada o Sol é obrigatório');
}

// ---------- ponte ----------
{
  const e = montar([[0, 0, 'aS'], [1, 0, 'aL'], [-1, 0, 'bS']]);
  ok(R.motivoPreso(e, K(0, 0)) === 'ponte', 'Vaga-lume que segura a constelação não pode sair');
  ok(alvos(e, 0, 0).length === 0, 'peça presa não tem movimentos');
}

// ---------- frestas apertadas ----------
{
  const anel = [[1, 0, 'bF'], [1, -1, 'bS'], [0, -1, 'bG'], [-1, 0, 'bC'], [-1, 1, 'bG']];
  const e = montar(anel.concat([[0, 1, 'aS']]));
  const al = alvos(e, 0, 1);
  ok(!al.includes('0,0'), 'Vaga-lume não passa por fresta apertada -> ' + al);
  ok(iguais(al, ['-1,2', '1,1']), 'Vaga-lume desliza 1 espaço sem perder contato -> ' + al);
  const e2 = montar(anel.concat([[0, 1, 'aS'], [0, 2, 'aL']]));
  ok(alvos(e2, 0, 2).includes('0,0'), 'Libélula voa para dentro do espaço cercado');
  const e3 = montar(anel.concat([[0, 1, 'aF'], [1, 1, 'aS']]));
  ok(!alvos(e3, 0, 1).includes('0,0'), 'Centopeia não passa pela fresta');
  const e4 = montar(anel.concat([[0, 1, 'aB'], [1, 1, 'aS']]));
  ok(!alvos(e4, 0, 1).includes('0,0'), 'Minhoca também não');
}

// ---------- Centopeia ----------
{
  const e = montar([[0, 0, 'aS'], [1, 0, 'aF'], [-1, 0, 'bS']]);
  const al = alvos(e, 1, 0);
  ok(al.length === 7 && al.includes('-2,0') && !al.includes('1,0'), 'Centopeia anda o quanto quiser em volta do ninho -> ' + al);
  const cam = R.caminho(e, K(1, 0), K(-2, 0));
  ok(cam[0] === K(1, 0) && cam[cam.length - 1] === K(-2, 0) && cam.length === 5, 'caminho da Centopeia tem os passos certos');
}

// ---------- Escorpião ----------
{
  const e = montar([[0, 0, 'aS'], [1, 0, 'aE'], [-1, 0, 'bS']]);
  const al = alvos(e, 1, 0);
  ok(iguais(al, ['-1,-1', '-2,1']), 'Escorpião anda exatamente 3 pela borda -> ' + al);
  ok(R.caminho(e, K(1, 0), K(-2, 1), 3).length === 4, 'caminho do Escorpião tem 3 passos');
}

// ---------- Pulga ----------
{
  const e = montar([[0, 0, 'aS'], [1, 0, 'aG'], [-1, 0, 'bS'], [-2, 0, 'bF']]);
  ok(iguais(alvos(e, 1, 0), ['-3,0']), 'Pulga salta a fila inteira até o 1º vazio -> ' + alvos(e, 1, 0));
}

// ---------- Caracol ----------
{
  const e = montar([[0, 0, 'aS'], [1, 0, 'aC'], [-1, 0, 'bS']]);
  ok(iguais(alvos(e, 1, 0), ['0,0', '0,1', '1,-1']), 'Caracol anda 1 ou sobe -> ' + alvos(e, 1, 0));
  R.aplicar(e, { tipo: 'mover', de: K(1, 0), para: K(0, 0) });
  ok(R.topo(e, K(0, 0)).t === 'C' && e.cel.get(K(0, 0)).length === 2, 'Caracol fica em cima do Vaga-lume');
  const al = alvos(e, 0, 0);
  ok(al.includes('-1,0') && al.includes('1,0') && al.includes('0,-1'), 'lá de cima ele desce ou sobe em outra -> ' + al);
}

// ---------- Vespa ----------
{
  const e = montar([[0, 0, 'aS'], [1, 0, 'aJ'], [-1, 0, 'bS']]);
  ok(iguais(alvos(e, 1, 0), ['-1,-1', '-1,1', '-2,0', '-2,1', '0,-1']), 'Vespa: 2 por cima e 1 descendo -> ' + alvos(e, 1, 0));
}

// ---------- Rola-bosta ----------
{
  const e = montar([[-1, 0, 'bS'], [0, 0, 'aS'], [1, 0, 'aR'], [0, 1, 'aF']]);
  const ms = R.movimentos(e, K(1, 0));
  ok(ms.some(m => m.leva === undefined), 'Rola-bosta anda 1 sozinho');
  const leva = ms.filter(m => m.leva === K(0, 1));
  ok(leva.length === 4 && leva.every(m => m.para === K(1, 0) && !e.cel.has(m.poe)), 'Rola-bosta parado muda a vizinha para os 4 espaços vazios em volta -> ' + leva.length);
  ok(!ms.some(m => m.leva === K(0, 0)), 'não muda peça se a mesa partir');
  const antes = R.assinatura(e), u = R.aplicar(e, Object.assign({ tipo: 'mover', de: K(1, 0) }, leva[0]));
  ok(R.topo(e, K(1, 0)).t === 'R' && R.topo(e, leva[0].poe).t === 'F' && !e.cel.has(K(0, 1)), 'peça vai para o lugar novo e o Rola-bosta fica');
  ok(conectado(e), 'ninho continua inteiro');
  R.desfazer(e, u);
  ok(R.assinatura(e) === antes, 'desfazer a troca de lugar');
  // segurando a mesa ele não anda, mas ainda muda a vizinha
  const e3 = montar([[0, 0, 'aS'], [1, 0, 'aR'], [2, 0, 'bS']]);
  const ms3 = R.movimentos(e3, K(1, 0));
  ok(ms3.length > 0 && ms3.every(m => m.leva !== undefined && m.para === K(1, 0)), 'Rola-bosta ponte só muda a vizinha');
  const e4 = montar([[-1, 0, 'bS'], [0, 0, 'aS'], [1, 0, 'aR'], [0, 1, 'aF+bL']]);
  ok(!R.movimentos(e4, K(1, 0)).some(m => m.leva === K(0, 1)), 'peça empilhada não é mudada');
  const e2 = montar([[-1, 0, 'bS'], [0, 0, 'aS'], [1, 0, 'aR'], [0, 1, 'bF'], [-1, 1, 'aB']]);
  ok(!R.movimentos(e2, K(1, 0)).some(m => m.leva === K(0, 1)), 'peça segura pela Minhoca não é levada');
}

// ---------- Tatuzinho: peça que acabou de se mover ----------
{
  const e = montar([[-1, 0, 'bS'], [0, 0, 'aS'], [1, 0, 'aR'], [0, 1, 'bF'], [2, -1, 'bG']], 1);
  // rival move a Formiga para encostar no Tatuzinho
  const mf = R.acoes(e).find(a => a.tipo === 'mover' && a.de === K(0, 1) && a.para === K(1, 1));
  ok(!!mf, 'Formiga rival chega perto do Tatuzinho');
  R.aplicar(e, mf);
  ok(!R.movimentos(e, K(1, 0)).some(m => m.leva === K(1, 1)), 'Tatuzinho não pega peça que acabou de se mover');
  ok(R.movimentos(e, K(1, 0)).some(m => m.leva === K(2, -1)), 'mas pega outra vizinha');
  const t = R.movimentos(e, K(1, 0)).find(m => m.leva === K(2, -1));
  R.aplicar(e, Object.assign({ tipo: 'mover', de: K(1, 0) }, t));
  ok(R.motivoPreso(e, t.poe) === 'tonto' && R.movimentos(e, t.poe).length === 0, 'peça mudada pelo Tatuzinho não se mexe na jogada seguinte');
}

// ---------- Tatuzinho ponte segurado pela Minhoca ----------
{
  // Tatuzinho rival segura a mesa (ponte) e encosta na Minhoca: nem anda nem usa o poder
  const e = montar([[0, 0, 'aS'], [1, -1, 'aB'], [1, 0, 'bR'], [2, 0, 'bS']], 1);
  ok(R.motivoPreso(e, K(1, 0)) === 'gravidade', 'Tatuzinho ponte encostado na Minhoca rival fica preso pela Minhoca');
  ok(R.movimentos(e, K(1, 0)).length === 0, 'e não pode levar a Minhoca nem outra peça');
  ok(iguais(R.motivosPreso(e, K(1, 0)), ['gravidade', 'ponte']), 'lista os dois motivos: Minhoca e ponte');
}

// ---------- todos os motivos de o Tatuzinho não levar uma peça ----------
{
  const e = montar([[-1, 0, 'bS'], [0, 0, 'aS'], [1, 0, 'aR']], 0);
  e.ult = { ids: [e.cel.get(K(0, 0))[0].id], tonto: [] };
  ok(iguais(R.motivosNaoLeva(e, K(1, 0), K(0, 0)), ['acabou', 'ponte']), 'acabou de se mexer e segura a mesa: os dois motivos');
  ok(R.motivoNaoLeva(e, K(1, 0), K(0, 0)) === 'acabou', 'motivoNaoLeva continua dando o primeiro');
}

// ---------- Tatuzinho pode levar de novo a peça que levou antes ----------
{
  const e = montar([[-1, 0, 'bS'], [0, 0, 'aS'], [1, 0, 'aR'], [0, 1, 'bF'], [-2, 0, 'bG']], 0);
  const t = R.movimentos(e, K(1, 0)).find(m => m.leva === K(0, 1) && m.poe === K(1, -1));
  R.aplicar(e, Object.assign({ tipo: 'mover', de: K(1, 0) }, t));
  // rival joga longe dali, sem fazer da peça levada uma ponte
  const outra = R.acoes(e).find(a => a.tipo === 'mover' && a.de === K(-2, 0) && R.VIZ.indexOf(a.para - t.poe) < 0 && a.para !== t.poe);
  R.aplicar(e, outra);
  ok(R.movimentos(e, K(1, 0)).some(m => m.leva === t.poe), 'na vez seguinte o Tatuzinho pode levar de novo a mesma peça');
}

// ---------- portões altos ----------
{
  const e = montar([[0, 0, 'aC'], [1, 0, 'bG'], [0, 1, 'aF+bC'], [1, -1, 'bF+aC'], [-1, 1, 'aS'], [2, 0, 'bS']]);
  ok(!alvos(e, 0, 0).includes('1,0'), 'Besouro não sobe entre duas pilhas de altura 2');
  const e2 = montar([[0, 0, 'aC'], [1, 0, 'bG'], [0, 1, 'aF+bC'], [1, -1, 'bF'], [-1, 1, 'aS'], [2, 0, 'bS']]);
  ok(alvos(e2, 0, 0).includes('1,0'), 'com uma pilha só ele sobe');
  const e3 = montar([[0, 0, 'aF+aC'], [1, 0, 'bG'], [0, 1, 'aF+bC'], [1, -1, 'bF+aC'], [-1, 1, 'aS'], [2, 0, 'bS']]);
  ok(!alvos(e3, 0, 0).includes('1,0'), 'Besouro no alto não passa entre duas pilhas da mesma altura');
  const e4 = montar([[0, 0, 'aR'], [1, 0, 'bF'], [0, 1, 'aF+bC'], [1, -1, 'bF+aC'], [-1, 1, 'aS'], [2, -1, 'bS']]);
  ok(!R.movimentos(e4, K(0, 0)).some(m => m.leva === K(1, 0)), 'Tatuzinho não passa a peça entre duas pilhas altas');
  ok(R.motivosNaoLeva(e4, K(0, 0), K(1, 0)).includes('portao'), 'e explica o motivo');
  const e5 = montar([[0, 0, 'aR'], [1, 0, 'bF'], [0, 1, 'aF'], [1, -1, 'bF+aC'], [-1, 1, 'aS'], [2, -1, 'bS']]);
  ok(R.movimentos(e5, K(0, 0)).some(m => m.leva === K(1, 0)), 'com uma pilha só ele leva');
}

// ---------- Mosquito vira Minhoca na vez dele ----------
{
  const e = montar([[0, 0, 'aM'], [1, 0, 'bB'], [0, 1, 'aF'], [-1, 1, 'aS'], [2, -1, 'bS']], 0);
  ok(R.motivoPreso(e, K(0, 0)) === null && R.motivoPreso(e, K(0, 1)) === null, 'na vez dele o Mosquito desfaz o nó da Minhoca rival');
  e.vez = 1;
  ok(R.motivoPreso(e, K(0, 0)) === 'gravidade', 'fora da vez dele não copia nada');
}

// ---------- Minhoca contra Minhoca ----------
{
  const e = montar([[-1, 0, 'bS'], [0, 0, 'aB'], [1, 0, 'bB'], [0, 1, 'bF'], [2, -1, 'aS']]);
  ok(R.motivoPreso(e, K(0, 1)) !== 'gravidade', 'Minhocas encostadas: a Formiga rival fica livre');
  ok(R.motivoPreso(e, K(0, 0)) !== 'gravidade' && R.motivoPreso(e, K(1, 0)) !== 'gravidade', 'as duas Minhocas ficam livres');
}

// ---------- rainha não abre ----------
{
  const e = R.novoEstado();
  ok(!R.acoes(e).some(a => a.tipo === 'por' && a.t === 'S'), 'peça principal não pode ser a 1ª colocada');
  R.aplicar(e, R.acoes(e)[0]);
  ok(!R.acoes(e).some(a => a.tipo === 'por' && a.t === 'S'), 'nem a 1ª do rival');
  R.aplicar(e, R.acoes(e)[0]);
  ok(R.acoes(e).some(a => a.tipo === 'por' && a.t === 'S'), 'depois da 1ª peça ela já pode entrar');
}

// ---------- Bicho-pau ----------
{
  const e = montar([[0, 0, 'aS'], [1, 0, 'aM'], [-1, 0, 'bS']]);
  ok(iguais(alvos(e, 1, 0), ['0,1', '1,-1']), 'Bicho-pau encostado só no Vaga-lume anda como ele -> ' + alvos(e, 1, 0));
  const e2 = montar([[0, 0, 'bG'], [1, 0, 'aM'], [-1, 0, 'bS'], [-2, 0, 'aS']]);
  ok(alvos(e2, 1, 0).includes('-3,0'), 'Bicho-pau encostado na Pulga salta como ela');
  const e3 = montar([[0, 0, 'aS'], [1, 0, 'bS+aM']]);
  ok(alvos(e3, 1, 0).length === 6, 'em cima de uma pilha anda como Caracol -> ' + alvos(e3, 1, 0));
}

// ---------- Libélula ----------
{
  const e = montar([[0, 0, 'aS'], [0, 1, 'aL'], [0, -1, 'bS']]);
  ok(alvos(e, 0, 1).includes('0,-1'), 'Libélula voa 2 e pode pousar em cima do Vaga-lume rival -> ' + alvos(e, 0, 1));
  const e4 = montar([[0, 0, 'aS'], [0, -1, 'bS'], [1, -1, 'bF+aL']], 1);
  ok(!R.acoes(e4).some(a => a.tipo === 'mover' && a.de === K(1, -1)), 'peça coberta não se move');
  e4.mao[0].F = 1; e4.vez = 0;
  ok(txt(R.locaisPor(e4, 0)).includes('2,-1'), 'pilha conta como a cor da Libélula de cima');
  ok(alvos(e4, 1, -1).length > 0, 'Libélula em cima da pilha pode sair');
}

// ---------- Minhoca ----------
{
  const e = montar([[0, 0, 'aS'], [0, 1, 'aB'], [-1, 0, 'bG'], [-1, 1, 'bS'], [-1, 2, 'bF']], 1);
  ok(R.motivoPreso(e, K(-1, 2)) === 'gravidade', 'Centopeia rival encostada na Minhoca fica presa');
  ok(R.motivoPreso(e, K(-1, 1)) === null, 'o Vaga-lume rival escapa');
  ok(R.motivoPreso(e, K(-1, 0)) === null, 'quem não encosta não é afetado');
  const e2 = montar([[0, 0, 'aS'], [0, 1, 'aB+bL'], [-1, 0, 'bG'], [-1, 1, 'bS'], [-1, 2, 'bF']], 1);
  ok(R.motivoPreso(e2, K(-1, 2)) === null, 'Libélula em cima desfaz o nó');
  const e3 = montar([[0, 0, 'aS'], [0, 1, 'aB+bC'], [-1, 0, 'bG'], [-1, 1, 'bS'], [-1, 2, 'bF']], 1);
  ok(R.motivoPreso(e3, K(-1, 2)) === null, 'Caracol em cima também desfaz');
}

// ---------- vitória ----------
{
  const e = montar([[0, 0, 'bS'], [1, 0, 'aS'], [1, -1, 'aG'], [0, -1, 'aF'], [-1, 0, 'aG'], [-1, 1, 'aF'], [1, 1, 'aC']]);
  ok(!R.solCercado(e, 1), 'Vaga-lume com 5 vizinhos ainda não perdeu');
  ok(R.movimentos(e, K(1, 1)).map(x => x.para).includes(K(0, 1)), 'Caracol alcança o último espaço');
  const u = R.aplicar(e, { tipo: 'mover', de: K(1, 1), para: K(0, 1) });
  ok(e.fim === 0, 'cercar o Vaga-lume rival pelos 6 lados vence');
  R.desfazer(e, u);
  ok(e.fim === null && e.cel.has(K(1, 1)), 'desfazer volta tudo');
}

// ---------- Centopeia ----------
{
  const e = montar([[0, 0, 'aS'], [1, 0, 'aT'], [2, 0, 'bS'], [-1, 0, 'bF']]);
  const ms = R.movimentos(e, K(1, 0));
  ok(ms.length === 2 && ms.every(m => m.troca), 'Centopeia com vizinhas só troca (não anda) e troca mesmo segurando o ninho');
  const u = R.aplicar(e, Object.assign({ tipo: 'mover', de: K(1, 0) }, ms.find(m => m.para === K(2, 0))));
  ok(R.topo(e, K(2, 0)).t === 'T' && R.topo(e, K(1, 0)).t === 'S' && e.sois[1][0] === K(1, 0), 'troca as duas peças de lugar');
  ok(R.motivoPreso(e, K(1, 0)) === 'tonto' && R.motivoPreso(e, K(2, 0)) === 'tonto', 'as duas ficam tontas');
  R.desfazer(e, u);
  ok(R.topo(e, K(1, 0)).t === 'T' && e.sois[1][0] === K(2, 0), 'desfazer a troca');
  const e2 = montar([[0, 0, 'aS'], [1, 0, 'aT+bC'], [1, -1, 'aT'], [-1, 0, 'bS']]);
  const m2 = R.movimentos(e2, K(1, -1));
  ok(m2.some(m => m.troca && m.para === K(0, 0)) && !m2.some(m => m.para === K(1, 0)), 'não troca com pilha');
  const e3 = montar([[0, 0, 'aS'], [1, 0, 'aT'], [2, 0, 'bS'], [3, -1, 'aB'], [2, -1, 'bG']], 0);
  ok(!R.movimentos(e3, K(1, 0)).some(m => m.para === K(2, -1)), 'não troca com peça presa pela Minhoca');
}

// ---------- Barata ----------
{
  const e = montar([[0, 0, 'aS'], [1, 0, 'aF'], [2, 0, 'bG'], [-1, 0, 'aA'], [3, 0, 'bS']]);
  const al = alvos(e, -1, 0);
  ok(al.includes('2,-1') && !al.includes('3,-1') && !al.includes('3,0'), 'Barata anda só por cima das peças dela -> ' + al);
  ok(R.movimentos(e, K(-1, 0)).every(m => !e.cel.has(m.para)), 'e sempre termina no chão');
  const e2 = montar([[0, 0, 'bS'], [-1, 0, 'aA'], [1, 0, 'aS']]);
  ok(alvos(e2, -1, 0).length === 0, 'sem peça sua encostada, a Barata não se move');
}

// ---------- Mosca ----------
{
  const e = montar([[0, 0, 'aS'], [1, 0, 'aY'], [-1, 0, 'aY'], [0, 1, 'bS']]);
  const ms = R.movimentos(e, K(1, 0)), duas = ms.filter(m => m.de2 !== undefined);
  ok(ms.some(m => m.de2 === undefined) && duas.length > 0, 'Mosca anda 2 ou divide 1 + 1 com a outra');
  const a = Object.assign({ tipo: 'mover', de: K(1, 0) }, duas[0]), antes = R.assinatura(e);
  const u = R.aplicar(e, a);
  ok(R.topo(e, a.para).t === 'Y' && R.topo(e, a.para2).t === 'Y' && conectado(e), 'as duas Moscas andam 1 casa');
  R.desfazer(e, u);
  ok(R.assinatura(e) === antes, 'desfazer a Mosca dupla');
  const e2 = montar([[0, 0, 'aS'], [1, 0, 'aY'], [0, 1, 'bS']]);
  ok(R.movimentos(e2, K(1, 0)).every(m => m.de2 === undefined), 'com uma Mosca só, só anda 2');
  const e3 = montar([[0, 0, 'aS'], [1, 0, 'aM'], [1, -1, 'aY'], [-1, 0, 'aY'], [0, 1, 'bS']]);
  ok(R.movimentos(e3, K(1, 0)).some(m => m.de2 !== undefined), 'Mosquito copiando a Mosca divide o passo com uma Mosca');
  // passa por cima de uma peça, mas sempre termina no chão
  const e4 = montar([[0, 0, 'aS'], [1, -1, 'bG'], [2, -1, 'bS'], [2, 0, 'bF'], [1, 1, 'aG'], [0, 1, 'aE'], [-1, 1, 'aY']]);
  const m4 = R.movimentos(e4, K(-1, 1));
  ok(m4.some(m => m.para === K(1, 0)), 'Mosca entra no buraco passando por cima de uma peça');
  ok(m4.every(m => !e4.cel.has(m.para)), 'Mosca nunca para em cima de peça');
  const e5 = montar([[0, 0, 'aS'], [-1, 0, 'aY'], [1, 0, 'bS'], [2, 0, 'bF']]);
  ok(R.movimentos(e5, K(-1, 0)).some(m => m.para === K(1, -1) || m.para === K(0, -1) || m.para === K(0, 1)), 'Mosca ainda anda 2 pelo chão');
}

// ---------- Carrapato ----------
{
  const e = montar([[0, 0, 'aS'], [1, 0, 'aQ'], [2, 0, 'bG'], [0, 1, 'bS']]);
  const ms = R.movimentos(e, K(1, 0));
  ok(ms.some(m => m.ctrl === K(1, 0) && m.de === K(2, 0) && m.para === K(-1, 0)), 'Carrapato faz o Gafanhoto rival saltar');
  ok(ms.some(m => m.ctrl !== undefined && m.de === K(0, 1)), 'pode controlar a Abelha-rainha rival');
  const a = Object.assign({ tipo: 'mover', de: K(2, 0) }, ms.find(m => m.de === K(2, 0)));
  R.aplicar(e, a);
  ok(R.motivoPreso(e, K(-1, 0)) === 'tonto', 'peça controlada fica tonta');
  const e2 = montar([[0, 0, 'aS'], [1, 0, 'aQ'], [2, 0, 'bR'], [3, 0, 'bS'], [2, -1, 'aF']]);
  ok(R.movimentos(e2, K(1, 0)).some(m => m.ctrl !== undefined && m.leva !== undefined), 'controla o Tatuzinho rival com o poder dele');
  const e3 = montar([[0, 0, 'aS'], [1, 0, 'aQ'], [2, 0, 'bQ'], [3, 0, 'bS']]);
  ok(!R.movimentos(e3, K(1, 0)).some(m => m.ctrl !== undefined && m.de === K(2, 0) && m.ctrl !== K(1, 0)), 'não encadeia controle');
}

// ---------- quantidades ----------
{
  const e0 = R.novoEstado();
  ok(Object.keys(e0.mao[0]).length === 14 && Object.values(e0.mao[0]).reduce((x, y) => x + y, 0) === 21, '14 tipos e 21 peças por jogador');
  ok(e0.mao[0].Y === 2 && e0.mao[0].T === 1 && e0.mao[0].A === 1 && e0.mao[0].Q === 1, 'peças novas: 2 Moscas, o resto 1');
  const p0 = R.novoEstado('duelo', 2, 'FT');
  ok(p0.mao[0].S === 1 && p0.mao[0].F === 3 && p0.mao[0].T === 1 && p0.mao[0].G === 0, 'personalizado: só as peças escolhidas (e a Abelha-rainha sempre)');
  ok(e0.mao[0].S === 1 && e0.mao[0].E === 2 && e0.mao[0].C === 2 && e0.mao[0].G === 3 && e0.mao[0].F === 3, 'quantidades de cada bicho');
  const d0 = R.novoEstado('duplas');
  ok(Object.values(d0.mao[0]).reduce((x, y) => x + y, 0) === 42, 'duplas: 42 peças por time');
}

// ---------- modos da casa ----------
{
  const d = R.novoEstado('duplas');
  ok(d.mao[0].S === 2 && d.mao[1].F === 6, 'duplas: peças em dobro (2 Vaga-lumes, 6 Centopeias)');
  ok(R.assento(d) === 0, 'duplas: começa A1');
  R.aplicar(d, R.acoes(d)[0]); ok(R.assento(d) === 1 && d.vez === 1, 'duplas: depois vem B1');
  R.aplicar(d, R.acoes(d)[0]); ok(R.assento(d) === 2 && d.vez === 0, 'duplas: depois A2 (time A de novo)');
  const d2 = R.novoEstado('duplas');
  for (let i = 0; i < 14 && d2.fim === null; i++) {
    const l = R.acoes(d2), semSol = l.filter(a => !(a.tipo === 'por' && a.t === 'S'));
    R.aplicar(d2, semSol.length && d2.sois[d2.vez].length ? semSol[0] : l[0]);
  }
  ok(d2.mao[0].S === 1 && R.acoes(d2).every(a => a.tipo === 'por' && a.t === 'S'), 'duplas: 2º Sol é obrigatório na 8ª jogada do time');
  const m = montar([[0, 0, 'aS'], [-1, 0, 'bS'], [1, 0, 'aL'], [2, 0, 'aS']]);
  m.modo = 'duplas';
  ok(R.solCercado(m, 0) === false, 'duplas: Sóis livres');
  for (const v of R.VIZ) if (!m.cel.has(K(2, 0) + v)) m.cel.set(K(2, 0) + v, [{ c: 1, t: 'L', id: m.seq++ }]);
  ok(R.solCercado(m, 0), 'duplas: basta 1 dos 2 Sóis cercado');

  const t = R.novoEstado('todos', 3);
  ok(t.n === 3 && t.mao.length === 3, 'todos contra todos: 3 lados');
  R.aplicar(t, R.acoes(t)[0]); R.aplicar(t, R.acoes(t)[0]);
  ok(t.vez === 2, 'todos: a vez passa para o 3º');
}
{
  const e = R.novoEstado('todos', 3);
  e.mao = e.mao.map(() => ({ S: 0, L: 2, P: 0, C: 0, N: 0, B: 0 }));
  const por = (q, r, c, t) => { e.cel.set(K(q, r), [{ c, t, id: e.seq++ }]); e.postas[c]++; if (t === 'S') e.sois[c].push(K(q, r)); };
  por(1, 0, 0, 'S'); por(-1, 0, 1, 'S'); por(0, 1, 2, 'S'); por(0, 0, 0, 'L');
  por(-2, 0, 0, 'L'); por(-2, 1, 0, 'L'); por(-1, -1, 2, 'L'); por(0, -1, 2, 'B');
  e.vez = 0;
  const buracos = R.VIZ.map(v => K(-1, 0) + v).filter(k => !e.cel.has(k));
  ok(buracos.length === 1, 'Sol do 2º jogador com 1 buraco -> ' + buracos.length);
  e.cel.set(buracos[0], [{ c: 0, t: 'L', id: e.seq++ }]);
  e.feitas[0]++; e.jogada++;
  const u = R.aplicar(e, { tipo: 'passar' });
  ok(!e.vivo[1], 'Sol cercado: jogador eliminado');
  ok(R.motivoPreso(e, K(-1, 0)) === 'morto', 'peças do eliminado não se movem');
  ok(R.dono(e, R.topo(e, K(-1, 0))) === R.NEUTRO, 'peças mortas não têm dono');
  ok(e.vez === 2, 'a vez pula o eliminado');
  R.desfazer(e, u);
  ok(e.vivo[1], 'desfazer revive');
}

// ---------- partidas aleatórias: invariantes ----------
{
  let quebras = 0, total = 0, fins = 0;
  for (let jogo = 0; jogo < 400; jogo++) {
    const modos = [['duelo'], ['duplas'], ['todos', 3], ['todos', 4]], md = modos[jogo % 4];
    const e = R.novoEstado(md[0], md[1]);
    let total0 = 0; e.cel.forEach(p => { total0 += p.length; }); e.mao.forEach(m => { total0 += Object.values(m).reduce((x, y) => x + y, 0); });
    for (let n = 0; n < 160 && e.fim === null; n++) {
      const antes0 = R.assinatura(e);
      const lista = R.acoes(e);
      const a = lista[Math.floor(Math.random() * lista.length)];
      const antes = R.assinatura(e);
      if (antes !== antes0) quebras++;
      const u = R.aplicar(e, a);
      R.desfazer(e, u);
      if (R.assinatura(e) !== antes) quebras++;
      R.aplicar(e, a);
      if (!conectado(e)) quebras++;
      let pecas = 0;
      e.cel.forEach(p => { pecas += p.length; });
      let naMao = 0; e.mao.forEach(m => { naMao += Object.values(m).reduce((x, y) => x + y, 0); });
      if (pecas + naMao !== total0) quebras++;
      total++;
    }
    if (e.fim !== null) fins++;
  }
  ok(quebras === 0, 'partidas aleatórias mantêm constelação única, contagem e desfazer (' + total + ' jogadas)');
  console.log('aleatórias: 400 partidas,', fins, 'terminaram em até 160 jogadas');
}

// ---------- computador x computador ----------
(async () => {
  const placar = { 0: 0, 1: 0, 2: 0, longa: 0 }, tam = [];
  const nivel = process.argv[2] || 'normal', partidas = Number(process.argv[3] || 12);
  const t0 = Date.now();
  let maisLenta = 0;
  for (let jogo = 0; jogo < partidas; jogo++) {
    const e = R.novoEstado();
    const vistas = new Map();
    let n = 0, fim = null;
    for (; n < 240 && e.fim === null; n++) {
      const t = Date.now();
      const a = await IA.escolher(R.clonar(e), nivel);
      maisLenta = Math.max(maisLenta, Date.now() - t);
      R.aplicar(e, a);
      const s = R.assinatura(e), v = (vistas.get(s) || 0) + 1;
      vistas.set(s, v);
      if (v >= 3) { fim = R.EMPATE; break; }
    }
    if (e.fim !== null) fim = e.fim;
    if (fim === null) placar.longa++; else placar[fim === R.EMPATE ? 2 : fim]++;
    tam.push(n);
  }
  tam.sort((a, b) => a - b);
  console.log(`IA ${nivel} x ${nivel}: Aurora ${placar[0]}, Crepúsculo ${placar[1]}, empates ${placar[2]}, sem fim ${placar.longa}`);
  console.log(`duração (jogadas): min ${tam[0]}, mediana ${tam[tam.length >> 1]}, max ${tam[tam.length - 1]}; jogada mais lenta ${maisLenta} ms; total ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  console.log(falhas ? `\n${falhas} de ${feitos} testes FALHARAM` : `\n${feitos} testes passaram`);
  process.exit(falhas ? 1 : 0);
})();
