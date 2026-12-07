// Hexastra - motor de regras (roda no navegador e no Node)
(function (raiz) {
  'use strict';

  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  const BASE = 100, LARG = 256;
  const chave = (q, r) => (q + BASE) * LARG + (r + BASE);
  const deChave = k => [Math.floor(k / LARG) - BASE, (k % LARG) - BASE];
  const VIZ = DIRS.map(d => d[0] * LARG + d[1]);
  const CENTRO = chave(0, 0);

  // S Abelha-rainha, F Formiga, G Gafanhoto, E Aranha, C Besouro, J Joaninha, R Tatuzinho, M Mosquito, L Libélula, B Minhoca,
  // T Centopeia, A Barata, Y Mosca, Q Carrapato (as quatro últimas e L, B são fanmade)
  const ORDEM = ['S', 'F', 'G', 'E', 'C', 'J', 'R', 'M', 'L', 'B', 'T', 'A', 'Y', 'Q'];
  const QTD = { S: 1, F: 3, G: 3, E: 2, C: 2, J: 1, R: 1, M: 1, L: 1, B: 1, T: 1, A: 1, Y: 2, Q: 1 };
  // quem continua com o próprio movimento quando está em cima de uma pilha (os outros andam como Caracol)
  const SOBE = { C: true, J: true, L: true };
  const NEUTRO = 4, EMPATE = -1;
  // prazoSol: o Vaga-lume entra até essa jogada do jogador | segundoSol: prazo do 2º nas duplas
  const cfg = { prazoSol: 4, segundoSol: 8 };

  // modos: 'duelo' (2 lados), 'duplas' (2 times, 4 assentos, peças em dobro), 'todos' (3 ou 4, cada um por si)
  // conjuntos de peças: todas, só oficiais, básico ou personalizado (texto com as letras, ex. 'SFGECT')
  const CONJUNTOS = { todas: ORDEM, oficiais: ['S', 'F', 'G', 'E', 'C', 'J', 'R', 'M'], basico: ['S', 'F', 'G', 'E', 'C'] };
  const pecasValidas = p => !!CONJUNTOS[p] || (typeof p === 'string' && /^[A-Z]+$/.test(p));
  // lista das peças em jogo (a Abelha-rainha sempre entra)
  function conjunto(p) {
    if (CONJUNTOS[p]) return CONJUNTOS[p];
    if (!pecasValidas(p)) return ORDEM;
    return ORDEM.filter(t => t === 'S' || p.indexOf(t) >= 0);
  }
  function novoEstado(modo, lados, pecas) {
    modo = modo || 'duelo';
    const usar = conjunto(pecas);
    const n = modo === 'todos' ? (lados === 3 ? 3 : 4) : 2, mult = modo === 'duplas' ? 2 : 1;
    const mao = [];
    for (let c = 0; c < n; c++) {
      const m = {};
      for (const t of ORDEM) m[t] = usar.indexOf(t) >= 0 ? QTD[t] * mult : 0;
      mao.push(m);
    }
    return {
      modo, n, pecas: pecasValidas(pecas) ? pecas : 'todas', cel: new Map(), mao,
      sois: mao.map(() => []), vivo: mao.map(() => true), feitas: mao.map(() => 0), postas: mao.map(() => 0),
      vez: 0, jogada: 0, fim: null, seq: 1, ult: null
    };
  }

  function clonar(e) {
    const cel = new Map();
    e.cel.forEach((pilha, k) => cel.set(k, pilha.slice()));
    return {
      modo: e.modo, n: e.n, pecas: e.pecas, cel, mao: e.mao.map(m => Object.assign({}, m)),
      sois: e.sois.map(s => s.slice()), vivo: e.vivo.slice(), feitas: e.feitas.slice(), postas: e.postas.slice(),
      vez: e.vez, jogada: e.jogada, fim: e.fim, seq: e.seq, ult: e.ult
    };
  }

  const topo = (e, k) => { const p = e.cel.get(k); return p ? p[p.length - 1] : undefined; };
  // peça de jogador eliminado (peça morta) não é de ninguém
  const dono = (e, p) => (e.vivo[p.c] ? p.c : NEUTRO);
  // nas duplas a vez roda A1, B1, A2, B2
  const assento = e => (e.modo === 'duplas' ? e.jogada % 4 : e.vez);
  const encostados = (a, b) => VIZ.indexOf(b - a) >= 0;
  // e.ult = { ids: peças que se mexeram na última jogada, tonto: peças mexidas por um poder (não se movem na jogada seguinte) }
  const acabou = (e, id) => !!e.ult && e.ult.ids.indexOf(id) >= 0;
  const tonta = (e, id) => !!e.ult && e.ult.tonto.indexOf(id) >= 0;

  function proximoLado(e, c) {
    for (let i = 1; i <= e.n; i++) { const x = (c + i) % e.n; if (e.vivo[x]) return x; }
    return c;
  }

  // Células que partem o ninho se ficarem vazias (pontos de articulação)
  function articulacoes(e) {
    const cel = e.cel, res = new Set(), num = new Map(), low = new Map();
    let cont = 0;
    function dfs(u, pai) {
      num.set(u, ++cont); low.set(u, cont);
      let filhos = 0;
      for (let i = 0; i < 6; i++) {
        const v = u + VIZ[i];
        if (v === pai || !cel.has(v)) continue;
        if (num.has(v)) { if (num.get(v) < low.get(u)) low.set(u, num.get(v)); continue; }
        filhos++;
        dfs(v, u);
        if (low.get(v) < low.get(u)) low.set(u, low.get(v));
        if (pai !== null && low.get(v) >= num.get(u)) res.add(u);
      }
      if (pai === null && filhos > 1) res.add(u);
    }
    const ini = cel.keys().next();
    if (!ini.done) dfs(ini.value, null);
    return res;
  }

  // o resto do ninho continua inteiro sem as casas a e b?
  function inteiroSem(e, a, b) {
    let ini = null, total = 0;
    e.cel.forEach((_, k) => { if (k !== a && k !== b) { total++; if (ini === null) ini = k; } });
    if (!total) return true;
    const visto = new Set([ini]), fila = [ini];
    while (fila.length) {
      const u = fila.pop();
      for (let i = 0; i < 6; i++) {
        const v = u + VIZ[i];
        if (v !== a && v !== b && e.cel.has(v) && !visto.has(v)) { visto.add(v); fila.push(v); }
      }
    }
    return visto.size === total;
  }

  // o Vaga-lume tem que entrar até a 4ª jogada; nas duplas o 2º até a 8ª do time
  function solObrigatorio(e, c) {
    if (e.mao[c].S <= 0) return false;
    if (!e.sois[c].length) return e.feitas[c] >= cfg.prazoSol - 1;
    return e.modo === 'duplas' && e.feitas[c] >= cfg.segundoSol - 1;
  }

  // a peça principal não pode ser a 1ª peça colocada
  function solProibido(e, c) { return !e.postas[c]; }

  // b vazio, vindo de a: passa só se exatamente um dos dois vizinhos comuns estiver ocupado
  // (dois ocupados = fresta apertada; nenhum = perderia contato com o ninho)
  function desliza(a, b, oc) {
    const d = b - a;
    let i = 0;
    while (VIZ[i] !== d) i++;
    return oc(a + VIZ[(i + 5) % 6]) !== oc(a + VIZ[(i + 1) % 6]);
  }

  // portão alto: indo de a (no nível na) para b (no nível nb), passa entre os dois vizinhos comuns;
  // trava se os dois forem pilhas pelo menos da altura do nível mais alto da passagem. h = altura de cada casa
  function portao(a, b, na, nb, h) {
    const d = b - a;
    let i = 0;
    while (VIZ[i] !== d) i++;
    return Math.min(h(a + VIZ[(i + 5) % 6]), h(a + VIZ[(i + 1) % 6])) >= Math.max(na, nb);
  }
  const altura = (e, x) => { const p = e.cel.get(x); return p ? p.length : 0; };

  // colocar a 1ª peça de c em n deixa algum outro jogador (ainda sem {S} na mesa) sem onde colocar?
  function prendeAlguem(e, c, n) {
    e.cel.set(n, [{ c, t: 'F', id: -1 }]);
    let preso = false;
    for (let d = 0; d < e.n && !preso; d++) {
      if (d === c || !e.vivo[d] || !e.postas[d] || e.sois[d].length) continue;
      if (!Object.keys(e.mao[d]).some(t => e.mao[d][t] > 0)) continue;
      if (!locaisPor(e, d).length) preso = true;
    }
    e.cel.delete(n);
    return preso;
  }
  function locaisPor(e, c) {
    const res = [];
    if (!e.cel.size) return [CENTRO];
    const visto = new Set();
    // a 1ª peça de cada um entra encostada em peças de outra pessoa
    if (!e.postas[c]) {
      e.cel.forEach((_, k) => {
        for (let i = 0; i < 6; i++) { const n = k + VIZ[i]; if (!e.cel.has(n) && !visto.has(n)) { visto.add(n); res.push(n); } }
      });
      // e não pode deixar nenhum outro jogador sem lugar para colocar peça
      const livres = res.filter(n => !prendeAlguem(e, c, n));
      return livres.length ? livres : res;
    }
    e.cel.forEach((pilha, k) => {
      if (dono(e, pilha[pilha.length - 1]) !== c) return;
      for (let i = 0; i < 6; i++) {
        const n = k + VIZ[i];
        if (e.cel.has(n) || visto.has(n)) continue;
        visto.add(n);
        let ok = true;
        for (let j = 0; j < 6; j++) {
          const t = topo(e, n + VIZ[j]);
          if (!t) continue;
          const d = dono(e, t);
          if (d !== c && d !== NEUTRO) { ok = false; break; }
        }
        if (ok) res.push(n);
      }
    });
    return res;
  }

  // Minhoca descoberta, ou Mosquito no chão encostado numa Minhoca na vez do dono dele (só na vez dele ele copia a passiva)
  function ehMinhoca(e, x) {
    const p = e.cel.get(x);
    if (!p) return false;
    const t = p[p.length - 1];
    if (t.t === 'B') return true;
    if (t.t !== 'M' || p.length > 1 || dono(e, t) !== e.vez) return false;
    for (let i = 0; i < 6; i++) { const q = topo(e, x + VIZ[i]); if (q && q.t === 'B') return true; }
    return false;
  }
  // duas Minhocas encostadas perdem o nó
  function minhocaAnulada(e, k) {
    for (let i = 0; i < 6; i++) if (ehMinhoca(e, k + VIZ[i])) return true;
    return false;
  }
  // Minhoca rival encostada (e descoberta) segura a peça
  function presoGravidade(e, k, d) {
    for (let i = 0; i < 6; i++) {
      const t = topo(e, k + VIZ[i]);
      if (!ehMinhoca(e, k + VIZ[i]) || minhocaAnulada(e, k + VIZ[i])) continue;
      const dt = dono(e, t);
      if (dt !== NEUTRO && dt !== d) return true;
    }
    return false;
  }

  // Devolve 'morto', 'semSol', 'tonto', 'ponte', 'gravidade' ou null
  function motivoPreso(e, k, art) {
    const pilha = e.cel.get(k), p = pilha[pilha.length - 1];
    const d = dono(e, p);
    if (d === NEUTRO) return 'morto';
    if (!e.sois[d].length) return 'semSol';
    // peça mexida por um poder (Tatuzinho, Centopeia, Carrapato) não se mexe na jogada seguinte
    if (tonta(e, p.id)) return 'tonto';
    if (pilha.length === 1) {
      // Minhoca vem antes da ponte: o Tatuzinho ponte pode usar o poder, mas não se a Minhoca segura ele
      if (p.t !== 'S' && presoGravidade(e, k, d)) return 'gravidade';
      if ((art || articulacoes(e)).has(k)) return 'ponte';
    }
    return null;
  }

  // Todos os motivos que prendem a peça (lista vazia = livre pelas regras)
  function motivosPreso(e, k, art) {
    const pilha = e.cel.get(k), p = pilha[pilha.length - 1];
    const d = dono(e, p), res = [];
    if (d === NEUTRO) return ['morto'];
    if (!e.sois[d].length) res.push('semSol');
    if (tonta(e, p.id)) res.push('tonto');
    if (pilha.length === 1) {
      if (p.t !== 'S' && presoGravidade(e, k, d)) res.push('gravidade');
      if ((art || articulacoes(e)).has(k)) res.push('ponte');
    }
    return res;
  }

  // Rola-bosta: fica parado e passa uma peça vizinha (sozinha no chão) para outro espaço vazio em volta dele
  function carregar(e, k, add) {
    const cel = e.cel;
    for (let i = 0; i < 6; i++) {
      const x = k + VIZ[i], px = cel.get(x);
      if (!px || px.length !== 1) continue;
      const q = px[0], dq = dono(e, q);
      if (dq === NEUTRO || (q.t !== 'S' && presoGravidade(e, x, dq))) continue;
      // não pega a peça que se moveu na jogada anterior
      if (acabou(e, q.id)) continue;
      // a mesa não pode partir quando a peça sai
      if (!inteiroSem(e, x, x)) continue;
      // a peça passa por cima dele (nível 2): duas pilhas altas dos lados travam a passagem
      const h = z => (z === x ? 0 : altura(e, z)), hk = altura(e, k) + 1;
      if (portao(x, k, 1, hk, h)) continue;
      for (let j = 0; j < 6; j++) {
        const y = k + VIZ[j];
        if (y !== x && !cel.has(y) && !portao(k, y, hk, 1, h)) add({ para: k, leva: x, poe: y });
      }
    }
  }

  // Centopeia: troca de lugar com uma vizinha do chão, descoberta, de qualquer cor
  function trocas(e, k, add) {
    let n = 0;
    for (let i = 0; i < 6; i++) {
      const x = k + VIZ[i], px = e.cel.get(x);
      if (!px || px.length !== 1) continue;
      const q = px[0], dq = dono(e, q);
      if (dq === NEUTRO || acabou(e, q.id) || (q.t !== 'S' && presoGravidade(e, x, dq))) continue;
      add({ para: x, troca: true }); n++;
    }
    return n;
  }
  // Carrapato: faz um movimento completo (com poderes) de uma peça rival encostada nele
  function controlar(e, k, art, add) {
    const d = dono(e, topo(e, k));
    for (let i = 0; i < 6; i++) {
      const x = k + VIZ[i], q = topo(e, x);
      if (!q) continue;
      const dq = dono(e, q);
      if (dq === NEUTRO || dq === d || acabou(e, q.id)) continue;
      for (const m of movimentos(e, x, art, true)) add(Object.assign({}, m, { de: x, ctrl: k }));
    }
  }
  // Mosca: anda 1 casa e outra Mosca do mesmo dono anda 1 casa (calculada com a primeira já no lugar novo)
  function moscaDupla(e, k, oc, add) {
    const cel = e.cel, pilha = cel.get(k), p = pilha[0], d = dono(e, p);
    const parceiras = [];
    cel.forEach((px, x) => { if (x !== k && px.length === 1 && px[0].t === 'Y' && dono(e, px[0]) === d) parceiras.push(x); });
    if (!parceiras.length) return;
    for (let i = 0; i < 6; i++) {
      const n = k + VIZ[i];
      if (cel.has(n) || !desliza(k, n, oc)) continue;
      cel.delete(k); cel.set(n, pilha);
      const art = articulacoes(e);
      for (const b of parceiras) {
        if (motivoPreso(e, b, art)) continue;
        const ocb = x => x !== b && cel.has(x);
        for (let j = 0; j < 6; j++) {
          const m = b + VIZ[j];
          if (!cel.has(m) && desliza(b, m, ocb)) add({ para: n, de2: b, para2: m });
        }
      }
      cel.delete(n); cel.set(k, pilha);
    }
  }

  function movimentosTipo(e, k, t, alto, add, sub) {
    const cel = e.cel;
    // ocupação como se a peça já tivesse saído do chão
    const oc = x => (x === k ? alto : cel.has(x));
    const oc2 = x => x !== k && cel.has(x);
    const encosta = x => { for (let i = 0; i < 6; i++) if (oc(x + VIZ[i])) return true; return false; };
    switch (t) {
      case 'S': case 'B': case 'R': case 'Q':
        for (let i = 0; i < 6; i++) {
          const n = k + VIZ[i];
          if (!cel.has(n) && desliza(k, n, oc)) add({ para: n });
        }
        if (t === 'R' && !alto) carregar(e, k, add);
        if (t === 'Q' && !alto && !sub) controlar(e, k, null, add);
        break;
      case 'T':
        // só anda 1 casa se não tiver com quem trocar
        if (alto || !trocas(e, k, add)) for (let i = 0; i < 6; i++) {
          const n = k + VIZ[i];
          if (!cel.has(n) && desliza(k, n, oc)) add({ para: n });
        }
        break;
      case 'Y': {
        // exatamente 2 casas, sem voltar: pode passar por cima das peças, mas sempre termina no chão
        const hk = altura(e, k), h = x => (x === k ? hk - 1 : altura(e, x));
        for (let i = 0; i < 6; i++) {
          const a = k + VIZ[i];
          let na;
          if (cel.has(a)) { if (portao(k, a, hk, h(a) + 1, h)) continue; na = h(a) + 1; }
          else { if (alto ? portao(k, a, hk, 1, h) : !desliza(k, a, oc2)) continue; na = 1; }
          for (let j = 0; j < 6; j++) {
            const b = a + VIZ[j];
            if (b === k || cel.has(b)) continue;
            if (na === 1 ? desliza(a, b, oc2) : !portao(a, b, na, 1, h)) add({ para: b });
          }
        }
        if (!alto && !sub) moscaDupla(e, k, oc, add);
        break;
      }
      case 'A': {
        // Barata: sobe numa peça do mesmo dono, anda só por cima de pilhas com topo do dono e desce num espaço vazio
        const d = dono(e, topo(e, k)), hk = altura(e, k), h = x => (x === k ? hk - 1 : altura(e, x));
        const meu = x => x !== k && cel.has(x) && dono(e, topo(e, x)) === d;
        const visto = new Set(), fila = [];
        for (let i = 0; i < 6; i++) {
          const a = k + VIZ[i];
          if (meu(a) && !portao(k, a, hk, h(a) + 1, h)) { visto.add(a); fila.push(a); }
        }
        while (fila.length) {
          const a = fila.pop();
          for (let i = 0; i < 6; i++) {
            const b = a + VIZ[i];
            if (visto.has(b) || !meu(b) || portao(a, b, h(a) + 1, h(b) + 1, h)) continue;
            visto.add(b); fila.push(b);
          }
        }
        visto.forEach(a => {
          for (let i = 0; i < 6; i++) {
            const c = a + VIZ[i];
            if (!cel.has(c) && !portao(a, c, h(a) + 1, 1, h)) add({ para: c });
          }
        });
        break;
      }
      case 'C': {
        const hk = altura(e, k), h = x => (x === k ? hk - 1 : altura(e, x));
        for (let i = 0; i < 6; i++) {
          const n = k + VIZ[i];
          // no chão para o chão: fresta normal; subindo, descendo ou por cima: portão alto
          if (!cel.has(n) && !alto) { if (desliza(k, n, oc)) add({ para: n }); }
          else if (!portao(k, n, hk, h(n) + 1, h)) add({ para: n });
        }
        break;
      }
      case 'L':
        for (let i = 0; i < 6; i++) {
          const n = k + 2 * VIZ[i];
          if (cel.has(n) || encosta(n)) add({ para: n });
        }
        break;
      case 'G':
        for (let i = 0; i < 6; i++) {
          let n = k + VIZ[i];
          if (!cel.has(n)) continue;
          while (cel.has(n)) n += VIZ[i];
          add({ para: n });
        }
        break;
      case 'F': {
        const visto = new Set([k]), fila = [k];
        while (fila.length) {
          const a = fila.pop();
          for (let i = 0; i < 6; i++) {
            const n = a + VIZ[i];
            if (visto.has(n) || cel.has(n) || !desliza(a, n, oc2)) continue;
            visto.add(n); fila.push(n); add({ para: n });
          }
        }
        break;
      }
      case 'E': {
        // exatamente 3 passos pela borda, sem repetir casa
        const cam = [k];
        const andar = a => {
          if (cam.length === 4) { add({ para: a }); return; }
          for (let i = 0; i < 6; i++) {
            const n = a + VIZ[i];
            if (cel.has(n) || cam.indexOf(n) >= 0 || !desliza(a, n, oc2)) continue;
            cam.push(n); andar(n); cam.pop();
          }
        };
        andar(k);
        break;
      }
      case 'J': {
        // 2 passos por cima das peças e 1 descendo (cada passo respeita o portão alto)
        const hk = altura(e, k), h = x => (x === k ? hk - 1 : altura(e, x));
        for (let i = 0; i < 6; i++) {
          const a = k + VIZ[i];
          if (!cel.has(a) || portao(k, a, hk, h(a) + 1, h)) continue;
          for (let j = 0; j < 6; j++) {
            const b = a + VIZ[j];
            if (b === k || !cel.has(b) || portao(a, b, h(a) + 1, h(b) + 1, h)) continue;
            for (let m = 0; m < 6; m++) {
              const c = b + VIZ[m];
              if (c !== k && !cel.has(c) && !portao(b, c, h(b) + 1, 1, h)) add({ para: c });
            }
          }
        }
        break;
      }
    }
  }

  // Todos os motivos de o Tatuzinho em k não poder levar a peça em x (lista vazia = pode)
  function motivosNaoLeva(e, k, x) {
    const cel = e.cel, px = cel.get(x), res = [];
    if (!px) return res;
    const q = px[px.length - 1], dq = dono(e, q);
    if (px.length !== 1) res.push('pilha');
    if (dq === NEUTRO) res.push('morto');
    else if (px.length === 1 && q.t !== 'S' && presoGravidade(e, x, dq)) res.push('gravidade');
    if (acabou(e, q.id)) res.push('acabou');
    if (px.length === 1 && !inteiroSem(e, x, x)) res.push('ponte');
    const h = z => (z === x ? 0 : altura(e, z)), hk = altura(e, k) + 1;
    let vaga = false, livre = false;
    for (let j = 0; j < 6; j++) {
      const y = k + VIZ[j];
      if (y !== x && !cel.has(y)) { vaga = true; if (!portao(k, y, hk, 1, h)) livre = true; }
    }
    if (!vaga) res.push('semEspaco');
    else if (portao(x, k, 1, hk, h) || !livre) res.push('portao');
    return res;
  }
  const motivoNaoLeva = (e, k, x) => motivosNaoLeva(e, k, x)[0] || null;

  // sub = movimento de uma peça controlada pelo Carrapato (sem controlar de novo e sem Mosca dupla)
  function movimentos(e, k, art, sub) {
    const pilha = e.cel.get(k);
    if (!pilha) return [];
    const p = pilha[pilha.length - 1];
    // preso como ponte ainda pode usar os poderes de quem não sai do lugar (Tatuzinho, Centopeia, Carrapato)
    const motivo = motivoPreso(e, k, art);
    if (motivo && motivo !== 'ponte') return [];
    const alto = pilha.length > 1;
    let tipos;
    if (p.t === 'M') {
      // Bicho-pau copia quem encosta nele; em cima de uma pilha anda como Caracol
      if (alto) tipos = ['C'];
      else {
        const s = new Set();
        for (let i = 0; i < 6; i++) { const t = topo(e, k + VIZ[i]); if (t && t.t !== 'M') s.add(t.t); }
        tipos = [...s];
      }
    } else tipos = [alto && !SOBE[p.t] ? 'C' : p.t];
    const res = [], visto = new Set();
    const add = m => {
      const ch = [m.de, m.para, m.leva, m.poe, m.troca, m.de2, m.para2].join('|');
      if (!visto.has(ch)) { visto.add(ch); res.push(m); }
    };
    for (const t of tipos) {
      if (!motivo) movimentosTipo(e, k, t, alto, add, sub);
      else if (alto) continue;
      else if (t === 'R') carregar(e, k, add);
      else if (t === 'T') trocas(e, k, add);
      else if (t === 'Q' && !sub) controlar(e, k, art, add);
    }
    return res;
  }

  // Caminho passo a passo pela borda (para a animação); passos = número exato ou livre
  function caminho(e, k, para, passos) {
    const cel = e.cel, oc = x => x !== k && cel.has(x);
    if (passos) {
      const cam = [k];
      const andar = a => {
        if (cam.length === passos + 1) return a === para;
        for (let i = 0; i < 6; i++) {
          const n = a + VIZ[i];
          if (cel.has(n) || cam.indexOf(n) >= 0 || !desliza(a, n, oc)) continue;
          cam.push(n);
          if (andar(n)) return true;
          cam.pop();
        }
        return false;
      };
      return andar(k) ? cam : [k, para];
    }
    const pai = new Map([[k, null]]);
    let borda = [k];
    while (borda.length && !pai.has(para)) {
      const prox = [];
      for (const a of borda) for (let i = 0; i < 6; i++) {
        const n = a + VIZ[i];
        if (pai.has(n) || cel.has(n) || !desliza(a, n, oc)) continue;
        pai.set(n, a); prox.push(n);
      }
      borda = prox;
    }
    if (!pai.has(para)) return [k, para];
    const cam = [];
    for (let n = para; n !== null; n = pai.get(n)) cam.unshift(n);
    return cam;
  }

  function acoes(e) {
    const lista = [];
    if (e.fim !== null) return lista;
    const c = e.vez, mao = e.mao[c];
    const locais = locaisPor(e, c);
    if (solObrigatorio(e, c) && locais.length) {
      for (const k of locais) lista.push({ tipo: 'por', t: 'S', para: k });
      return lista;
    }
    for (const t of ORDEM) if (mao[t] > 0 && !(t === 'S' && solProibido(e, c))) for (const k of locais) lista.push({ tipo: 'por', t, para: k });
    // antes do Vaga-lume entrar, ninguém move peças
    if (!e.sois[c].length) { if (!lista.length) lista.push({ tipo: 'passar' }); return lista; }
    const art = articulacoes(e);
    for (const [k, pilha] of [...e.cel]) {
      if (dono(e, pilha[pilha.length - 1]) !== c) continue;
      for (const m of movimentos(e, k, art)) lista.push(Object.assign({ tipo: 'mover', de: k }, m));
    }
    if (!lista.length) lista.push({ tipo: 'passar' });
    return lista;
  }

  function cercado(e, k) {
    for (let i = 0; i < 6; i++) if (!e.cel.has(k + VIZ[i])) return false;
    return true;
  }
  function solCercado(e, c) {
    for (const k of e.sois[c]) if (cercado(e, k)) return true;
    return false;
  }

  // tira a peça de cima de 'de' e põe em cima de 'para'
  function passar(e, de, para) {
    const pd = e.cel.get(de), p = pd.pop();
    if (!pd.length) e.cel.delete(de);
    const pp = e.cel.get(para);
    if (pp) pp.push(p); else e.cel.set(para, [p]);
    if (p.t === 'S') { const s = e.sois[p.c]; s[s.indexOf(de)] = para; }
  }

  // troca as peças (sozinhas no chão) de a e b de lugar
  function trocar(e, a, b) {
    const pa = e.cel.get(a), pb = e.cel.get(b);
    e.cel.set(a, pb); e.cel.set(b, pa);
    if (pa[0].t === 'S') { const s = e.sois[pa[0].c]; s[s.indexOf(a)] = b; }
    if (pb[0].t === 'S') { const s = e.sois[pb[0].c]; s[s.indexOf(b)] = a; }
  }

  function aplicar(e, a) {
    const c = e.vez;
    const u = { a, fim: e.fim, seq: e.seq, vez: c, vivo: null, ult: e.ult };
    e.ult = null;
    if (a.tipo === 'por') {
      e.mao[c][a.t]--; e.postas[c]++;
      e.cel.set(a.para, [{ c, t: a.t, id: e.seq++ }]);
      if (a.t === 'S') e.sois[c].push(a.para);
    } else if (a.tipo === 'mover') {
      // guarda quem se moveu (colocar não conta) e quem foi mexido por um poder
      const ids = [], tonto = [], controlada = a.ctrl !== undefined ? topo(e, a.de) : null;
      if (a.troca) {
        trocar(e, a.de, a.para);
        ids.push(topo(e, a.de).id, topo(e, a.para).id); tonto.push(ids[0], ids[1]);
      } else {
        if (a.de !== a.para) passar(e, a.de, a.para);
        if (a.leva !== undefined) { passar(e, a.leva, a.poe); ids.push(topo(e, a.poe).id); tonto.push(ids[0]); }
        else ids.push(topo(e, a.para).id);
        if (a.de2 !== undefined) { passar(e, a.de2, a.para2); ids.push(topo(e, a.para2).id); }
      }
      if (controlada) { ids.push(controlada.id); tonto.push(controlada.id); }
      e.ult = { ids, tonto };
    }
    e.feitas[c]++; e.jogada++;
    if (a.tipo === 'tempo') {
      // acabou o tempo de quem estava na vez: perde (em todos contra todos, sai)
      if (e.modo === 'todos') {
        u.vivo = e.vivo.slice();
        e.vivo[c] = false;
        let vivos = 0, ultimo = EMPATE;
        for (let x = 0; x < e.n; x++) if (e.vivo[x]) { vivos++; ultimo = x; }
        if (vivos <= 1) e.fim = ultimo;
      } else e.fim = 1 - c;
      e.vez = proximoLado(e, c);
      return u;
    }
    if (e.modo === 'todos') {
      // quem teve o Vaga-lume cercado sai; as peças dele ficam na mesa como peças mortas
      let fora = null;
      for (let x = 0; x < e.n; x++) if (e.vivo[x] && solCercado(e, x)) (fora = fora || []).push(x);
      if (fora) {
        u.vivo = e.vivo.slice();
        for (const x of fora) e.vivo[x] = false;
        let vivos = 0, ultimo = EMPATE;
        for (let x = 0; x < e.n; x++) if (e.vivo[x]) { vivos++; ultimo = x; }
        if (vivos <= 1) e.fim = ultimo;
      }
    } else {
      const s0 = solCercado(e, 0), s1 = solCercado(e, 1);
      e.fim = s0 && s1 ? EMPATE : s0 ? 1 : s1 ? 0 : null;
    }
    e.vez = proximoLado(e, c);
    return u;
  }

  function desfazer(e, u) {
    const a = u.a, c = u.vez;
    e.vez = c; e.jogada--; e.feitas[c]--; e.fim = u.fim; e.seq = u.seq; e.ult = u.ult;
    if (u.vivo) e.vivo = u.vivo;
    if (a.tipo === 'por') {
      e.cel.delete(a.para); e.mao[c][a.t]++; e.postas[c]--;
      if (a.t === 'S') e.sois[c].pop();
    } else if (a.tipo === 'mover') {
      if (a.troca) { trocar(e, a.de, a.para); return; }
      if (a.de2 !== undefined) passar(e, a.para2, a.de2);
      if (a.leva !== undefined) passar(e, a.poe, a.leva);
      if (a.de !== a.para) passar(e, a.para, a.de);
    }
  }

  // Texto único da posição (para detectar repetição)
  function assinatura(e) {
    const partes = [];
    e.cel.forEach((pilha, k) => partes.push(k + ':' + pilha.map(p => p.c + p.t).join('')));
    partes.sort();
    return e.vez + '|' + e.vivo.map(Number).join('') + '|' + partes.join(',');
  }

  // ---------- replay ----------
  // A lista de ações sai na ordem interna da mesa, que muda com desfazer e até com consultas.
  // Ordenada por um texto fixo, a mesma posição dá sempre a mesma lista.
  const chaveAcao = a => [a.tipo, a.t, a.de, a.para, a.leva, a.poe, a.troca ? 1 : '', a.de2, a.para2, a.ctrl].join('|');
  function acoesOrdenadas(e) {
    return acoes(e).map(a => [chaveAcao(a), a]).sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0)).map(x => x[1]);
  }
  // quem não tem jogada passa a vez sozinho (o jogo faz isso sem guardar)
  function passarSemJogada(e) {
    for (let g = 0; e.fim === null && g < 8; g++) { const l = acoes(e); if (l[0].tipo !== 'passar') return true; aplicar(e, l[0]); }
    return e.fim === null ? acoes(e)[0].tipo !== 'passar' : false;
  }
  // jogadas feitas -> código curto (a posição de cada uma na lista ordenada). null se alguma não existir
  function gravarReplay(modo, lados, pecas, feitas) {
    const e = novoEstado(modo, lados, pecas), cod = [];
    for (const a of feitas) {
      if (!passarSemJogada(e)) return null;
      if (a.tipo === 'tempo') { cod.push('T'); aplicar(e, { tipo: 'tempo' }); continue; }
      const lista = acoesOrdenadas(e), ch = chaveAcao(a), i = lista.findIndex(x => chaveAcao(x) === ch);
      if (i < 0) return null;
      cod.push(i.toString(36));
      aplicar(e, lista[i]);
    }
    return { cod, estado: e };
  }
  // texto da mesa (para conferir se o replay chega na mesma posição)
  function mesa(e) {
    const partes = [];
    e.cel.forEach((pilha, k) => partes.push(k + ':' + pilha.map(p => p.c + p.t).join('')));
    return partes.sort().join(',');
  }

  const api = {
    DIRS, VIZ, CENTRO, ORDEM, QTD, SOBE, NEUTRO, EMPATE, cfg, chave, deChave, novoEstado, motivoNaoLeva, motivosNaoLeva, motivosPreso, clonar, topo, dono, assento, proximoLado,
    CONJUNTOS, conjunto, articulacoes, solObrigatorio, solProibido, desliza, locaisPor, motivoPreso, movimentos, caminho, acoes, cercado, solCercado,
    aplicar, desfazer, assinatura, acoesOrdenadas, gravarReplay, mesa
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.Regras = api;
})(typeof window !== 'undefined' ? window : globalThis);
