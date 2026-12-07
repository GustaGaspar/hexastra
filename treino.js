// Hexastra - modo treino: lições com posições prontas, tarefas e demonstrações
(function (raiz) {
  'use strict';
  const R = raiz.Regras || require('./regras.js');
  const K = (q, r) => R.chave(q, r);
  const KK = p => K(p[0], p[1]);
  const B = 0, P = 1; // você joga de Branco; o rival é o Preto

  // peça do jogador (tipo t) no topo da casa [q, r]?
  const minhaEm = (e, t, q, r) => { const p = R.topo(e, K(q, r)); return !!p && p.t === t && p.c === B; };
  const vizinhos = (e, k) => R.VIZ.filter(d => e.cel.has(k + d)).length;

  // ---------- as lições ----------
  // pecas: [q, r, tipo, cor] de baixo para cima | mao: reserva de cada cor | alvo: casas douradas | nao: casas vermelhas
  // rastro: caminho desenhado na mesa | demo: passos da demonstração | ok(e, a): confere a jogada (true ou texto do erro)
  const LICOES = [
    // ===== 1. o básico =====
    {
      cap: 'O básico', titulo: 'O objetivo do jogo', info: true,
      texto: '<p>Hexastra não tem tabuleiro: as peças formam o <b>ninho</b>, que cresce a cada jogada.</p>' +
        '<p>Você joga com as peças <b class="cb">brancas</b> (brilho laranja). O rival joga com as <b class="cp">pretas</b> (brilho azul).</p>' +
        '<p><b>Para vencer, cerque {o:S} {S} rival pelos 6 lados.</b> Vale cercar com peças de qualquer cor, até com as dele.</p>' +
        '<p>Olhe {o:S} {S} pret{o:S} no meio: já tem 4 vizinhos. Faltam só as 2 casas douradas.</p>',
      pecas: [[0, 0, 'S', P], [1, 0, 'G', B], [0, -1, 'F', B], [-1, 1, 'E', P], [0, 1, 'E', B], [-2, 1, 'S', B]],
      alvo: [[1, -1], [-1, 0]]
    },
    {
      cap: 'O básico', titulo: 'Feche o cerco',
      texto: '<p>Agora é com você. {O:S} {S} pret{o:S} tem 5 vizinhos: falta 1.</p>' +
        '<p>Clique na sua {F} (à direita) e depois na casa dourada. As casas que acendem são os lugares onde ela pode ir.</p>',
      meta: 'Leve {o:F} {F} até a casa dourada e vença',
      pecas: [[0, 0, 'S', P], [1, 0, 'F', B], [1, -1, 'G', P], [0, -1, 'E', B], [-1, 0, 'F', P], [-1, 1, 'G', B], [-2, 2, 'S', B], [2, -1, 'F', B]],
      alvo: [[0, 1]], vitoria: true,
      ok: e => e.fim === B || 'Ainda falta um lado. Leve {o:F} {F} até a casa dourada.',
      bom: 'Vitória! {O:S} {S} pret{o:S} ficou cercad{o:S} pelos 6 lados. É assim que se ganha.'
    },
    {
      cap: 'O básico', titulo: 'Colocar uma peça nova',
      texto: '<p>Na sua vez você faz <b>uma coisa só</b>: colocar uma peça nova <b>ou</b> mover uma peça sua.</p>' +
        '<p>A peça nova tem que:</p><ul><li>encostar numa peça <b>sua</b>;</li><li><b>não encostar em nenhuma peça rival</b>.</li></ul>' +
        '<p>As casas com <b class="cr">X vermelho</b> encostam nas suas peças, mas também numa peça preta: ali não pode.</p>' +
        '<p>(Só a 1ª peça de cada um é diferente: ela entra encostada na peça do outro.)</p>',
      meta: 'Clique n{o:F} {F} da sua reserva e coloque num lugar aceso',
      pecas: [[-2, 0, 'E', B], [-1, 0, 'S', B], [0, 0, 'S', P], [1, 0, 'G', P]],
      mao: [{ F: 1 }, {}], proibidos: true,
      ok: (e, a) => a.tipo === 'por' || 'Dessa vez é para colocar {o:F} {F} da reserva.',
      bom: 'Isso! Todas as casas acesas só encostam em peças suas. Depois de colocada, a peça nunca volta para a reserva.'
    },
    {
      cap: 'O básico', titulo: '{O:S} {S} entra cedo',
      texto: '<p>Duas regras sobre {o:S} {S}:</p><ul><li><b>Não pode ser a sua 1ª peça.</b></li><li><b>Tem que entrar até a sua 4ª jogada.</b></li></ul>' +
        '<p>E mais: <b>enquanto {o:S} {seu:S} {S} não estiver na mesa, você só coloca peças, não move nenhuma.</b></p>' +
        '<p>Você já fez 3 jogadas sem {ele:S}. Esta é a 4ª: tente clicar em outra peça da reserva e veja o que acontece.</p>',
      meta: 'Coloque {o:S} {S} na mesa',
      pecas: [[0, 0, 'G', P], [1, 0, 'S', P], [2, -1, 'E', P], [-1, 0, 'G', B], [-2, 0, 'E', B], [-1, -1, 'F', B]],
      mao: [{ S: 1, F: 2, G: 2, E: 1 }, {}], feitas: [3, 3],
      ok: (e, a) => (a.tipo === 'por' && a.t === 'S') || 'Na 4ª jogada só vale {o:S} {S}.',
      bom: 'Pronto! Com {o:S} {S} na mesa, suas peças já podem se mexer. Dica: colocar {ele:S} na 2ª ou 3ª jogada costuma ser melhor.'
    },
    {
      cap: 'O básico', titulo: 'Andar: {o:S} {S} desliza 1 casa',
      texto: '<p>{O:S} {S} <b>anda 1 casa</b>, deslizando pelo chão, sempre encostad{o:S} no ninho.</p>' +
        '<p>Deslizar é como empurrar a peça na mesa: ela não sai do chão. Os pontinhos mostram o caminho.</p>' +
        '<p>Repare que a casa logo abaixo d{o:S} {S} não acende: lá {ele:S} ficaria solt{o:S}, sem encostar em ninguém.</p>',
      meta: 'Leve {o:S} {S} até a casa dourada',
      pecas: [[-1, 0, 'G', B], [0, 0, 'S', B], [1, -1, 'S', P], [0, -1, 'F', P]],
      alvo: [[1, 0]], rastro: [{ de: [0, 0], para: [1, 0], tipo: 'chao' }],
      ok: e => minhaEm(e, 'S', 1, 0) || 'Mova {o:S} {S} (com a coroa) até a casa dourada.',
      bom: 'Isso. Toda peça que anda pelo chão faz assim: desliza de casa em casa, encostada no ninho.'
    },
    // ===== 2. as peças: andar, pular e voar =====
    {
      cap: 'Andar, pular e voar', titulo: '{O:F} {F}: anda quanto quiser',
      texto: '<p>{O:F} {F} <b>anda quantas casas quiser</b> pela borda do ninho, sempre deslizando pelo chão.</p>' +
        '<p>É a peça que mais chega longe. Por isso é a mais valiosa, e o rival vai tentar prendê-l{o:F}.</p>',
      meta: 'Leve {o:F} {F} até o outro lado (casa dourada)',
      pecas: [[0, 0, 'S', B], [-1, 1, 'F', B], [1, 0, 'S', P], [2, 0, 'G', P], [3, -1, 'E', P]],
      alvo: [[4, -1]], rastro: [{ de: [-1, 1], para: [4, -1], tipo: 'chao' }],
      demo: [{ de: [-1, 1], para: [4, -1], tipo: 'chao', txt: 'Veja: {ele:F} vai deslizando casa por casa, colad{o:F} no ninho.' }],
      ok: e => minhaEm(e, 'F', 4, -1) || 'Leve {o:F} {F} até a casa dourada, do outro lado.',
      bom: 'Muito bem. {O:F} {F} contorna o ninho inteiro numa jogada só.'
    },
    {
      cap: 'Andar, pular e voar', titulo: '{O:E} {E}: exatamente 3 casas',
      texto: '<p>{O:E} {E} também anda pelo chão, mas <b>sempre exatamente 3 casas</b>: nem 1, nem 2, nem 4.</p>' +
        '<p>Não pode voltar para uma casa por onde já passou. Os pontinhos mostram os 3 passos.</p>',
      meta: 'Leve {o:E} {E} até a casa dourada (3 passos)',
      pecas: [[0, 0, 'S', B], [-1, 0, 'E', B], [1, 0, 'S', P], [1, -1, 'F', P], [2, -1, 'G', P]],
      alvo: [[2, -2]], rastro: [{ de: [-1, 0], para: [2, -2], tipo: 'chao', passos: 3 }],
      demo: [{ de: [-1, 0], para: [2, -2], tipo: 'chao', passos: 3, txt: 'Um, dois, três: {ele:E} só pode parar no 3º passo.' }],
      ok: e => minhaEm(e, 'E', 2, -2) || 'Quase. Conte 3 casas a partir d{o:E} {E} pelo caminho dos pontinhos.',
      bom: 'Isso. {O:E} {E} é lent{o:E}, mas boa para fechar uma casa difícil.'
    },
    {
      cap: 'Andar, pular e voar', titulo: '{O:G} {G}: pula por cima',
      texto: '<p>{O:G} {G} <b>pula em linha reta</b> por cima de uma ou mais peças emendadas e cai na primeira casa vazia depois delas.</p>' +
        '<p>Ele não anda pelo chão: <b>pulo</b> passa por cima de tudo, então nenhuma fresta segura ele.</p>',
      meta: 'Faça {o:G} {G} pular a fila inteira',
      pecas: [[-1, 0, 'G', B], [0, 0, 'S', B], [1, 0, 'S', P], [2, 0, 'F', P], [1, -1, 'E', P]],
      alvo: [[3, 0]], rastro: [{ de: [-1, 0], para: [3, 0], tipo: 'pulo' }],
      demo: [{ de: [-1, 0], para: [3, 0], tipo: 'pulo', txt: 'Pulo: sobe, passa por cima da fila e cai na 1ª casa vazia.' }],
      ok: e => minhaEm(e, 'G', 3, 0) || 'Pule a fila toda: {o:G} {G} só para na 1ª casa vazia.',
      bom: 'Boa! {O:G} {G} cruza o ninho todo num salto só.'
    },
    {
      cap: 'Andar, pular e voar', titulo: '{O:C} {C}: sobe em cima',
      texto: '<p>{O:C} {C} anda 1 casa, mas pode <b>subir em cima</b> de outra peça.</p>' +
        '<ul><li>A peça de baixo fica <b>presa</b>: não se move enquanto tiver alguém em cima.</li>' +
        '<li>A pilha conta como da cor da peça de cima.</li><li>Lá em cima {o:C} {C} continua andando 1 casa, e pode descer.</li></ul>',
      meta: 'Suba com {o:C} {C} em cima d{o:F} {F} pret{o:F}',
      pecas: [[0, 0, 'S', B], [-1, 1, 'C', B], [-1, 0, 'F', P], [1, -1, 'S', P]],
      alvo: [[-1, 0]], rastro: [{ de: [-1, 1], para: [-1, 0], tipo: 'sobe' }],
      ok: e => minhaEm(e, 'C', -1, 0) || 'Suba em cima d{o:F} {F} pret{o:F} (casa dourada).',
      bom: 'Pronto: {o:F} {F} pret{o:F}, a peça mais perigosa do rival, está pres{o:F}. {O:C} {C} em cima d{o:S} {S} rival também prende {ele:S}!'
    },
    {
      cap: 'Andar, pular e voar', titulo: 'Andar × pular × voar',
      texto: '<p>Tem um <b>buraco</b> no ninho (a casa dourada). Ele tem só uma entrada, e ela é apertada.</p>' +
        '<ul><li><b>Andar</b> ({F}, {E}, {S}): desliza pelo chão. <b>Não passa entre duas peças encostadas.</b></li>' +
        '<li><b>Pular</b> ({G}): salta em linha reta por cima das peças.</li>' +
        '<li><b>Voar</b> ({L}, peça extra): voa por cima do ninho e pousa exatamente 2 casas à frente.</li></ul>' +
        '<p>Aperte <b>Ver demonstração</b> e compare.</p>',
      meta: 'Coloque uma peça sua dentro do buraco',
      pecas: [[1, 0, 'S', P], [1, -1, 'G', P], [0, -1, 'S', B], [-1, 0, 'E', P], [-1, 1, 'E', B], [1, 1, 'F', B], [0, -2, 'G', B], [-2, 0, 'L', B]],
      alvo: [[0, 0]],
      demo: [
        { de: [1, 1], para: [0, 1], tipo: 'chao', nao: [[0, 0]], so: true, txt: '{O:F} {F} chega até a porta, mas a entrada é apertada: duas peças encostadas tampam a passagem.' },
        { de: [0, -2], para: [0, 0], tipo: 'pulo', txt: '{O:G} {G} pula por cima d{o:S} {S} e cai direto no buraco.' },
        { de: [-2, 0], para: [0, 0], tipo: 'voo', txt: '{O:L} {L} voa alto e pousa 2 casas à frente, dentro do buraco.' }
      ],
      ok: e => { const p = R.topo(e, K(0, 0)); return (!!p && p.c === B) || 'Essa peça não entrou no buraco. Quem anda pelo chão não passa pela fresta.'; },
      bom: 'É isso! Quem pula ou voa ignora as frestas. Quem anda pelo chão não.'
    },
    // ===== 3. regras do ninho =====
    {
      cap: 'Regras do ninho', titulo: 'Ninho único',
      texto: '<p>Todas as peças formam sempre <b>um grupo só</b>. Uma peça que, ao sair, <b>parte o ninho em dois</b> não pode se mexer.</p>' +
        '<p>A {F} do meio (marcada de vermelho) está segurando o ninho. Clique nela para ver: o jogo explica por que ela não sai.</p>' +
        '<p>Depois use a outra {F}, a da ponta.</p>',
      meta: 'Leve uma {F} até a casa dourada',
      pecas: [[-1, 0, 'F', B], [0, 0, 'S', B], [1, 0, 'F', B], [2, 0, 'S', P], [3, 0, 'G', P]],
      alvo: [[3, -1]], nao: [[1, 0]],
      ok: e => minhaEm(e, 'F', 3, -1) || 'Leve {o:F} {F} da ponta até a casa dourada.',
      bom: 'Isso. Prender peças assim (deixando-as segurando o ninho) é uma das armas mais fortes do jogo.'
    },
    {
      cap: 'Regras do ninho', titulo: 'Frestas apertadas',
      texto: '<p>Quem <b>anda pelo chão</b> não passa entre duas peças encostadas: a fresta é estreita demais.</p>' +
        '<p>O buraco ao lado d{o:S} {S} (X vermelho) está cercado. {O:S} {S} não consegue entrar nele, mesmo estando colad{o:S}.</p>' +
        '<p>Clique n{o:S} {S} e veja: o buraco não acende.</p>',
      meta: 'Leve {o:S} {S} até a casa dourada',
      pecas: [[0, 0, 'S', B], [1, -1, 'G', P], [2, -1, 'S', P], [2, 0, 'F', P], [1, 1, 'G', B], [0, 1, 'E', B]],
      alvo: [[0, -1]], nao: [[1, 0]],
      ok: e => minhaEm(e, 'S', 0, -1) || 'Leve {o:S} {S} até a casa dourada.',
      bom: 'Viu? Por isso uma peça com 5 vizinhos fica travada: não tem por onde deslizar.'
    },
    {
      cap: 'Regras do ninho', titulo: 'Portão alto',
      texto: '<p>Lá em cima vale uma regra parecida. Quem anda <b>por cima</b> do ninho ({C}, {J}...) não passa entre <b>duas pilhas</b> da altura dele ou mais altas.</p>' +
        '<p>Seu {C} está em cima de uma peça. {O:S} {S} pret{o:S} (X vermelho) está entre duas pilhas altas: o portão está fechado.</p>' +
        '<p>Clique no {C} e veja: {o:S} {S} não acende.</p>',
      meta: 'Suba com {o:C} {C} no {C} pret{o:C} (casa dourada)',
      pecas: [[0, 0, 'F', P], [0, 0, 'C', B], [1, -1, 'E', B], [1, -1, 'C', P], [0, 1, 'G', B], [0, 1, 'C', P], [1, 0, 'S', P], [-1, 0, 'S', B]],
      alvo: [[1, -1]], nao: [[1, 0]], rastro: [{ de: [0, 0], para: [1, -1], tipo: 'sobe' }],
      ok: e => minhaEm(e, 'C', 1, -1) || 'Suba em cima d{o:C} {C} pret{o:C}, na casa dourada.',
      bom: 'Agora são 3 peças empilhadas, e a pilha é sua. Quem fica por baixo não se mexe.'
    },
    {
      cap: 'Regras do ninho', titulo: 'Outras regras', info: true,
      texto: '<ul><li><b>Sem jogada possível?</b> Você passa a vez.</li>' +
        '<li><b>Os dois lados cercados</b> na mesma jogada: empate.</li>' +
        '<li><b>A mesma posição 3 vezes</b>: empate.</li>' +
        '<li><b>Peça tonta</b> (com as peças extras): a peça mexida pelo poder de outra ({R}, {T} ou {Q}) não se mexe na jogada seguinte.</li>' +
        '<li><b>Em cima de uma pilha</b> quase toda peça anda como {C}. Só {J} e {L} seguem com o próprio movimento.</li></ul>' +
        '<p>A seguir: as peças extras. Se quiser jogar só com as peças básicas, pule para <b>Estratégia</b> na lista de lições.</p>',
      pecas: [[0, 0, 'S', B], [1, 0, 'S', P]]
    },
    // ===== 4. peças extras =====
    {
      cap: 'Peças extras', titulo: '{O:J} {J}: 2 em cima, 1 descendo',
      texto: '<p>{O:J} {J} anda <b>3 passos</b>: <b>2 por cima</b> de outras peças e <b>1 descendo</b> para uma casa vazia.</p>' +
        '<p>Como passa por cima, entra em buracos que ninguém que anda alcança.</p>',
      meta: 'Leve {o:J} {J} para dentro do buraco',
      pecas: [[0, 0, 'S', B], [1, -1, 'G', P], [2, -1, 'S', P], [2, 0, 'F', P], [1, 1, 'G', B], [0, 1, 'E', B], [-1, 1, 'J', B]],
      alvo: [[1, 0]], rastro: [{ de: [-1, 1], para: [1, 0], tipo: 'voo' }],
      ok: e => minhaEm(e, 'J', 1, 0) || 'Leve {o:J} {J} para o buraco (casa dourada).',
      bom: 'Isso! Dois passos por cima, um para baixo.'
    },
    {
      cap: 'Peças extras', titulo: '{O:M} {M}: copia os vizinhos',
      texto: '<p>{O:M} {M} não tem movimento próprio: <b>copia o movimento de qualquer peça encostada {nele:M}</b>, de qualquer cor (menos outr{o:M} {M}).</p>' +
        '<p>Aqui {ele:M} encosta n{o:G} {G} pret{o:G}. Então pode pular como {ele:G}!</p>',
      meta: 'Faça {o:M} {M} pular como {um:G} {G}',
      pecas: [[-1, 0, 'M', B], [0, 0, 'G', P], [1, 0, 'S', P], [-1, 1, 'S', B]],
      alvo: [[2, 0]], rastro: [{ de: [-1, 0], para: [2, 0], tipo: 'pulo' }],
      ok: e => minhaEm(e, 'M', 2, 0) || 'Pule a fila com {o:M} {M} até a casa dourada.',
      bom: 'Boa. Em cima de uma pilha, {o:M} {M} anda como {C}.'
    },
    {
      cap: 'Peças extras', titulo: '{O:R} {R}: muda peças de lugar',
      texto: '<p>{O:R} {R} anda 1 casa, <b>ou</b> fica parad{o:R} e <b>pega uma peça vizinha</b> (de qualquer cor), passa ela por cima de si e deixa em outra casa vazia em volta.</p>' +
        '<p>Como fazer: clique n{o:R} {R}, depois na peça marcada e depois no lugar novo dela.</p>' +
        '<p>A peça mudada fica <b>tonta</b>: não se mexe na jogada seguinte.</p>',
      meta: 'Use {o:R} {R} para tirar {o:F} {F} pret{o:F} e deixá-l{o:F} na casa dourada',
      pecas: [[0, 0, 'R', B], [-1, 0, 'S', B], [1, -1, 'S', P], [1, 0, 'F', P]],
      alvo: [[0, 1]],
      ok: (e, a) => (a.leva === K(1, 0) && a.poe === K(0, 1)) || 'Clique n{o:R} {R}, depois n{o:F} {F} pret{o:F}, depois na casa dourada.',
      bom: 'Isso! {O:R} {R} é ótim{o:R} para tirar peças rivais de perto d{o:S} {seu:S} {S}.'
    },
    {
      cap: 'Peças extras', titulo: '{O:L} {L}: voa 2 casas',
      texto: '<p>{O:L} {L} <b>voa</b> em linha reta e para <b>exatamente 2 casas</b> à frente: no chão, encostad{o:L} no ninho, ou <b>em cima de uma peça</b>, prendendo a de baixo.</p>',
      meta: 'Pouse {o:L} {L} em cima d{o:F} {F} pret{o:F}',
      pecas: [[-1, 0, 'L', B], [0, 0, 'S', B], [1, 0, 'F', P], [1, -1, 'S', P]],
      alvo: [[1, 0]], rastro: [{ de: [-1, 0], para: [1, 0], tipo: 'voo' }],
      ok: e => minhaEm(e, 'L', 1, 0) || 'Voe 2 casas para a frente e pouse em cima d{o:F} {F}.',
      bom: 'Pres{o:F}! Voando, {o:L} {L} ignora frestas e portões.'
    },
    {
      cap: 'Peças extras', titulo: '{O:B} {B}: o nó',
      texto: '<p>{O:B} {B} anda 1 casa. O poder {dele:B} é o <b>nó</b>: <b>peças rivais encostadas {nele:B} não se movem</b> (só {o:S} {S} rival escapa).</p>' +
        '<p>{C} ou {L} em cima d{o:B} {B} desfaz o nó.</p>',
      meta: 'Encoste {o:B} {B} n{o:F} {F} pret{o:F}',
      pecas: [[-1, 1, 'B', B], [0, 0, 'S', B], [1, 0, 'F', P], [2, -1, 'G', P], [2, 0, 'S', P]],
      alvo: [[0, 1]],
      ok: e => minhaEm(e, 'B', 0, 1) || 'Leve {o:B} {B} até a casa dourada, encostad{o:B} n{o:F} {F}.',
      bom: 'Agora {o:F} {F} pret{o:F} não sai do lugar enquanto {o:B} {B} estiver encostad{o:B}.'
    },
    {
      cap: 'Peças extras', titulo: '{O:T} {T}: troca de lugar',
      texto: '<p>{O:T} {T} fica parad{o:T} e <b>troca de lugar</b> com uma peça vizinha do chão (sem nada em cima), de qualquer cor. Vale até em fresta apertada.</p>' +
        '<p>As duas ficam tontas na jogada seguinte. {O:T} {T} só anda 1 casa se não tiver com quem trocar.</p>',
      meta: 'Troque {o:T} {T} de lugar com {o:F} {F} pret{o:F}',
      pecas: [[0, 0, 'S', B], [1, 0, 'T', B], [2, 0, 'F', P], [2, -1, 'S', P]],
      alvo: [[2, 0]],
      ok: (e, a) => (a.troca && a.para === K(2, 0)) || 'Clique n{o:T} {T} e depois n{o:F} {F} pret{o:F}.',
      bom: 'Trocad{o:T}! Ótim{o:T} para puxar uma peça rival para dentro de uma armadilha.'
    },
    {
      cap: 'Peças extras', titulo: '{O:A} {A}: anda sobre as suas',
      texto: '<p>{O:A} {A} <b>sobe numa peça sua</b>, anda quantas casas quiser <b>só por cima das suas peças</b> e desce numa casa vazia. Nunca termina em cima.</p>',
      meta: 'Leve {o:A} {A} até a casa dourada',
      pecas: [[-2, 0, 'A', B], [-1, 0, 'S', B], [0, 0, 'G', B], [1, 0, 'E', B], [2, 0, 'S', P], [2, -1, 'F', P]],
      alvo: [[1, 1]], rastro: [{ de: [-2, 0], para: [1, 1], tipo: 'sobe' }],
      ok: e => minhaEm(e, 'A', 1, 1) || 'Passe por cima das suas peças e desça na casa dourada.',
      bom: 'Isso. Quanto mais peças suas emendadas, mais longe {o:A} {A} vai.'
    },
    {
      cap: 'Peças extras', titulo: '{O:Y} {Y}: 2 casas, ou as duas juntas',
      texto: '<p>{O:Y} {Y} anda <b>exatamente 2 casas</b> deslizando.</p>' +
        '<p>Com as duas {Y+} na mesa, você pode mover <b>cada uma 1 casa</b> na mesma vez.</p>' +
        '<p>Como fazer: clique numa {Y}, escolha uma casa vizinha e aperte <b>Andar 1 casa e mover outr{o:Y} {Y}</b>. Depois escolha a casa da outra.</p>',
      meta: 'Mova as duas {Y+} 1 casa cada, na mesma jogada',
      pecas: [[-1, 0, 'Y', B], [0, 0, 'S', B], [1, -1, 'Y', B], [1, 0, 'S', P], [2, 0, 'F', P]],
      ok: (e, a) => a.de2 !== undefined || 'Essa foi uma {Y} sozinha. Escolha a opção de mover as duas.',
      bom: 'Isso! Duas peças numa jogada só.'
    },
    {
      cap: 'Peças extras', titulo: '{O:Q} {Q}: controla o rival',
      texto: '<p>{O:Q} {Q} anda 1 casa, <b>ou</b> fica parad{o:Q} e <b>faz uma jogada completa com uma peça rival</b> encostada {nele:Q}, usando o movimento dela.</p>' +
        '<p>Como fazer: clique n{o:Q} {Q}, depois n{o:G} {G} pret{o:G} e escolha para onde {ele:G} vai.</p>',
      meta: 'Controle {o:G} {G} pret{o:G} e faça {ele:G} pular',
      pecas: [[0, 0, 'Q', B], [-1, 0, 'S', B], [1, 0, 'G', P], [1, -1, 'E', P], [2, -1, 'F', P], [2, 0, 'S', P]],
      ok: (e, a) => a.ctrl !== undefined || 'Use o poder: clique n{o:Q} {Q} e depois n{o:G} {G} pret{o:G}.',
      bom: 'Você jogou com a peça do rival! Ela fica tonta na jogada seguinte.'
    },
    // ===== 5. estratégia =====
    {
      cap: 'Estratégia', titulo: 'Quanto vale cada peça', info: true, valores: true,
      texto: '<p>Uma peça vale pelo quanto ela <b>consegue se mexer</b>. Peça presa não vale quase nada.</p>',
      pecas: [[-2, 0, 'E', B], [-1, 0, 'G', B], [0, 0, 'S', B], [1, 0, 'C', B], [2, 0, 'F', B]]
    },
    {
      cap: 'Estratégia', titulo: 'Trave a {F} rival',
      texto: '<p>Uma peça com <b>5 vizinhos</b> fica travada: a única casa livre está numa fresta apertada.</p>' +
        '<p>{O:F} {F} pret{o:F} no meio tem 4 vizinhos. Coloque o 5º.</p>',
      meta: 'Mova a sua {F} e deixe {o:F} {F} pret{o:F} sem saída',
      pecas: [[0, 0, 'F', P], [1, 0, 'S', B], [1, -1, 'S', P], [0, -1, 'G', B], [-1, 0, 'G', P], [2, -1, 'F', B]],
      alvo: [[0, 1], [-1, 1]],
      ok: e => {
        const x = R.clonar(e); x.vez = P;
        return !R.movimentos(x, K(0, 0), R.articulacoes(x)).length || '{O:F} {F} pret{o:F} ainda tem por onde sair.';
      },
      bom: 'Travad{o:F}! Prender {um:F} {F} rival com uma peça sua é uma troca ótima.'
    },
    {
      cap: 'Estratégia', titulo: 'Dê espaço para {o:S} {seu:S} {S}',
      texto: '<p>{O:S} {seu:S} {S} está com 4 vizinhos. Mais 2 e você perde.</p>' +
        '<p>Quando o cerco aperta, às vezes o melhor é <b>fugir</b> para um lugar com menos vizinhos.</p>',
      meta: 'Leve {o:S} {S} para um lugar com no máximo 2 vizinhos',
      pecas: [[0, 0, 'S', B], [1, 0, 'F', P], [1, -1, 'G', P], [0, -1, 'E', B], [-1, 0, 'E', P], [2, -1, 'S', P]],
      ok: e => {
        const k = e.sois[B][0], n = vizinhos(e, k);
        return n <= 2 || '{O:S} {S} continua com ' + n + ' vizinhos. Tente mover {ele:S}.';
      },
      bom: 'Salv{o:S} por enquanto! Nunca deixe {o:S} {seu:S} {S} sem saída.'
    },
    {
      cap: 'Estratégia', titulo: 'Dicas de quem joga bem', info: true,
      texto: '<ol>' +
        '<li><b>Coloque {o:S} {S} cedo</b> (2ª ou 3ª jogada). Sem {ele:S}, nada se move.</li>' +
        '<li><b>Não gaste as {F+} logo no começo.</b> Colocad{o:F}s cedo, viram alvo fácil de prender. Guarde-as para quando o ninho tiver forma.</li>' +
        '<li><b>Prender vale mais que avançar.</b> Cada peça rival presa (segurando o ninho, coberta ou numa fresta) é uma peça a menos para ele.</li>' +
        '<li><b>Deixe espaço para {o:S} {seu:S} {S}</b>, de um jeito que {ele:S} consiga sair.</li>' +
        '<li><b>Cuidado com as suas peças que seguram o ninho</b>: elas ficam presas.</li>' +
        '<li><b>Ataque com quem chega rápido</b> ({F}, {G}, {C}) e feche o último lado com {G} ou {C}.</li>' +
        '<li><b>Guarde peças na reserva.</b> Colocar também é jogada, e reserva é flexibilidade.</li>' +
        '<li><b>{O:C} {C} em cima d{o:S} {S} rival</b> prende {ele:S} e já conta como um lado fechado.</li>' +
        '</ol>',
      pecas: [[0, 0, 'S', B], [1, 0, 'S', P]]
    },
    {
      cap: 'Estratégia', titulo: 'Bora jogar!', info: true, final: true,
      texto: '<p>Você já sabe tudo para jogar. Comece contra o computador no <b>Fácil</b>, só com as peças básicas.</p>' +
        '<p>Durante a partida, clique em qualquer peça para ver o que ela faz. Se uma peça não puder se mexer, o jogo diz exatamente por quê.</p>',
      pecas: [[0, 0, 'S', B], [1, 0, 'S', P], [-1, 1, 'F', B], [2, -1, 'G', P]]
    }
  ];

  // quanto vale cada peça (0 a 5) e para que serve
  const VALOR = {
    S: [0, 'A sua vida. Não ataca nem foge rápido: proteja sempre.'],
    F: [5, 'A mais valiosa: chega em quase qualquer lugar.'],
    C: [4, 'Sobe nas peças e prende quem fica embaixo.'],
    G: [4, 'Pula para buracos e fecha o último lado d{o:S} {S}.'],
    E: [3, 'Lent{o:E}, mas boa para fechar casas difíceis.'],
    M: [4, 'Vale o que valem os vizinhos {dele:M}.'],
    J: [4, 'Entra em buracos e anda por cima de tudo.'],
    R: [4, 'Defende {o:S} {S}: tira peças rivais de perto.'],
    Q: [4, 'Joga com a peça do rival.'],
    T: [3, 'Troca de lugar e puxa peças para armadilhas.'],
    L: [3, 'Voa 2 casas e prende quem estiver embaixo.'],
    B: [3, 'Trava as peças rivais encostadas.'],
    Y: [3, 'Anda 2 casas, ou move as duas juntas.'],
    A: [3, 'Anda por cima das suas peças.']
  };

  // monta o estado da partida de uma lição
  function montar(L) {
    const e = R.novoEstado('duelo', 4, 'todas');
    e.mao = [B, P].map(c => { const m = {}; for (const t of R.ORDEM) m[t] = (L.mao && L.mao[c] && L.mao[c][t]) || 0; return m; });
    for (const [q, r, t, c] of L.pecas || []) {
      const k = K(q, r);
      if (!e.cel.has(k)) e.cel.set(k, []);
      e.cel.get(k).push({ c, t, id: e.seq++ });
      if (t === 'S') e.sois[c].push(k);
      e.postas[c]++;
    }
    // conta as jogadas como as peças postas (a lição da 4ª jogada diz o número)
    e.feitas = L.feitas ? L.feitas.slice() : e.postas.slice();
    e.jogada = e.feitas[B] + e.feitas[P];
    e.vez = B;
    const usa = R.ORDEM.filter(t => e.mao[B][t] > 0);
    e.pecas = usa.length ? usa.join('') : 'S';
    return e;
  }

  // casas encostadas nas suas peças em que não dá para colocar (encostam numa peça rival)
  function proibidas(e) {
    const ok = new Set(R.locaisPor(e, B)), res = new Set();
    e.cel.forEach((pilha, k) => {
      if (pilha[pilha.length - 1].c !== B) return;
      for (const d of R.VIZ) if (!e.cel.has(k + d) && !ok.has(k + d)) res.add(k + d);
    });
    return [...res];
  }

  // caminho desenhado na mesa
  function rastroDe(r, e) {
    const de = KK(r.de), para = KK(r.para);
    if (r.tipo === 'chao') return { tipo: 'chao', cam: R.caminho(e, de, para, r.passos || 0) };
    return { tipo: r.tipo, de, para };
  }

  const api = { LICOES, VALOR, montar, proibidas, rastroDe, K, KK };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  raiz.Treino = api;

  // ---------- painel do treino (só no navegador) ----------
  let J = null, idx = 0, feito = false, ocupado = false, versao = 0;
  const feitas = new Set((() => { try { return JSON.parse(localStorage.getItem('hexastra.treino')) || []; } catch (err) { return []; } })());
  const guardar = () => { try { localStorage.setItem('hexastra.treino', JSON.stringify([...feitas])); } catch (err) { /* sem armazenamento */ } };
  const $ = s => document.querySelector(s);
  const esperar = ms => new Promise(res => setTimeout(res, ms));
  let el = null;

  // texto com nomes das peças e ícones ({i:F} vira o desenho da peça)
  const txt = s => J.preencher(s).replace(/\{i:([A-Z])\}/g, (_, t) => `<img class="ic" src="${J.icone(t, 0)}" alt="">`);
  const chave = L => L.cap + '|' + L.titulo;

  function criarPainel() {
    el = document.createElement('div');
    el.id = 'treino'; el.className = 'vidro';
    el.innerHTML = '<div class="tr-cab"><span class="tr-cap"></span><span class="tr-num"></span>' +
      '<button class="tr-btn tr-lista" title="Ver todas as lições">Lições</button><button class="tr-btn tr-min" title="Esconder o texto">▾</button><button class="tr-btn tr-sair" title="Sair do treino">✕</button></div>' +
      '<div class="tr-barra"></div><h3 class="tr-tit"></h3>' +
      '<div class="tr-corpo"><div class="tr-txt"></div><div class="tr-extra"></div><div class="tr-meta"><i></i><span></span></div><div class="tr-res"></div></div>' +
      '<div class="tr-bot"><button class="tr-ant">‹</button><button class="tr-demo">▶ Ver demonstração</button><button class="tr-rec">↺ Recomeçar</button><button class="tr-prox">Próxima ›</button></div>' +
      '<div class="tr-indice"></div>';
    document.body.appendChild(el);
    el.querySelector('.tr-ant').addEventListener('click', () => { if (idx > 0) abrir(idx - 1); });
    el.querySelector('.tr-prox').addEventListener('click', proxima);
    el.querySelector('.tr-rec').addEventListener('click', () => abrir(idx));
    el.querySelector('.tr-demo').addEventListener('click', demonstrar);
    el.querySelector('.tr-min').addEventListener('click', () => el.classList.toggle('min'));
    el.querySelector('.tr-lista').addEventListener('click', () => { el.classList.toggle('indice'); montarIndice(); });
    el.querySelector('.tr-sair').addEventListener('click', () => J.menu());
  }

  function montarIndice() {
    const box = el.querySelector('.tr-indice');
    let html = '', cap = '';
    LICOES.forEach((L, i) => {
      if (L.cap !== cap) { cap = L.cap; html += `<div class="tr-icap">${cap}</div>`; }
      html += `<button data-i="${i}" class="${i === idx ? 'on' : ''}${feitas.has(chave(L)) ? ' ok' : ''}"><span>${i + 1}</span>${J.preencher(L.titulo)}</button>`;
    });
    box.innerHTML = html;
    box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { el.classList.remove('indice'); abrir(Number(b.dataset.i)); }));
  }

  function dicasDe(L, e) {
    const d = { alvo: (L.alvo || []).map(KK), nao: (L.nao || []).map(KK), rastros: (L.rastro || []).map(r => rastroDe(r, e)) };
    if (L.proibidos) d.nao = d.nao.concat(proibidas(e));
    return d;
  }

  function mostrarRes(html, tipo) {
    const r = el.querySelector('.tr-res');
    r.className = 'tr-res' + (tipo ? ' ' + tipo : '');
    r.innerHTML = html || '';
  }

  function abrir(i) {
    if (!el) criarPainel();
    versao++;
    idx = Math.max(0, Math.min(LICOES.length - 1, i));
    const L = LICOES[idx], e = montar(L);
    feito = !!L.info; ocupado = false;
    J.carregar(e);
    J.marcar(dicasDe(L, e));
    el.classList.remove('indice');
    el.querySelector('.tr-cap').textContent = L.cap;
    el.querySelector('.tr-num').textContent = (idx + 1) + ' de ' + LICOES.length;
    el.querySelector('.tr-barra').innerHTML = `<i style="width:${((idx + 1) / LICOES.length) * 100}%"></i>`;
    el.querySelector('.tr-tit').innerHTML = txt(L.titulo);
    el.querySelector('.tr-txt').innerHTML = txt(L.texto);
    el.querySelector('.tr-extra').innerHTML = L.valores ? tabelaValores() : L.final ? '<div class="tr-final"><button class="primario" data-n="facil">Jogar contra o computador (Fácil)</button><button data-n="normal">Normal</button></div>' : '';
    el.querySelectorAll('.tr-final button').forEach(b => b.addEventListener('click', () => J.jogarBot(b.dataset.n)));
    const meta = el.querySelector('.tr-meta');
    meta.classList.toggle('oculta', !L.meta);
    meta.classList.remove('ok');
    meta.querySelector('span').innerHTML = L.meta ? txt(L.meta) : '';
    mostrarRes('');
    el.querySelector('.tr-ant').disabled = idx === 0;
    el.querySelector('.tr-demo').classList.toggle('oculta', !L.demo);
    el.querySelector('.tr-rec').classList.toggle('oculta', !!L.info);
    if (L.info) { feitas.add(chave(L)); guardar(); }
    atualizarBotoes();
    J.liberar(!L.info);
  }

  function atualizarBotoes() {
    const L = LICOES[idx], b = el.querySelector('.tr-prox');
    const ultima = idx === LICOES.length - 1;
    b.textContent = ultima ? 'Fechar' : feito ? 'Próxima lição ›' : 'Pular ›';
    b.classList.toggle('primario', feito);
    b.classList.toggle('pulsa', feito && !L.info);
    el.querySelectorAll('.tr-bot button').forEach(x => { if (x !== b && x.classList.contains('tr-ant') === false) x.disabled = ocupado; });
  }

  function proxima() {
    if (idx === LICOES.length - 1) { J.menu(); return; }
    abrir(idx + 1);
  }

  function tabelaValores() {
    const est = n => '★'.repeat(n) + '<s>' + '★'.repeat(5 - n) + '</s>';
    return '<div class="tr-valores">' + R.ORDEM.map(t => `<div><img class="ic" src="${J.icone(t, 0)}" alt=""><b>${J.preencher('{' + t + '}')}</b><span class="est">${t === 'S' ? '♥' : est(VALOR[t][0])}</span><small>${J.preencher(VALOR[t][1])}</small></div>`).join('') + '</div>';
  }

  // a jogada do jogador terminou: confere a tarefa
  async function jogou(a) {
    const L = LICOES[idx], v = versao;
    const r = L.ok ? L.ok(J.estado, a) : true;
    if (r === true) {
      feito = true; feitas.add(chave(L)); guardar();
      el.querySelector('.tr-meta').classList.add('ok');
      mostrarRes('✔ ' + txt(L.bom || 'Muito bem!'), 'bom');
      J.marcar(null);
      atualizarBotoes();
      if (L.vitoria) await J.eclipsar(P);
      J.som('vitoria');
      return;
    }
    mostrarRes('✖ ' + txt(typeof r === 'string' ? r : 'Não foi isso. Tente de novo.'), 'erro');
    J.som('erro');
    await esperar(1700);
    if (v !== versao) return;
    J.voltar();
  }

  // passos da demonstração, um de cada vez
  async function demonstrar() {
    const L = LICOES[idx], v = versao;
    if (!L.demo || ocupado) return;
    ocupado = true; atualizarBotoes(); J.liberar(false);
    for (const d of L.demo) {
      if (v !== versao) return;
      mostrarRes('▶ ' + txt(d.txt), 'demo');
      const e = J.estado;
      J.marcar({ alvo: [], nao: (d.nao || []).map(KK), rastros: [rastroDe(d, e)] });
      await esperar(900);
      if (v !== versao) return;
      if (d.so) await esperar(2600);
      else await J.demonstrar({ de: KK(d.de), para: KK(d.para) });
      if (v !== versao) return;
      await esperar(500);
    }
    if (v !== versao) return;
    ocupado = false;
    J.marcar(dicasDe(L, J.estado));
    mostrarRes('Agora é a sua vez.', 'demo');
    atualizarBotoes(); J.liberar(!feito);
  }

  // jogo.js entrega as funções da cena
  api.ligar = f => { J = f; };
  api.abrir = i => abrir(i === undefined ? Math.max(0, LICOES.findIndex(L => !feitas.has(chave(L)))) : i);
  api.jogou = jogou;
  api.fechar = () => { versao++; if (el) el.classList.remove('indice'); };
})(typeof window !== 'undefined' ? window : globalThis);
