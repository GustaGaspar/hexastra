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
    // ===== 1. primeiros passos =====
    {
      cap: 'Primeiros passos', titulo: 'Bem-vindo ao Hexastra', info: true,
      texto: '<p>Hexastra é um jogo de 2 pessoas, com <b>peças em forma de hexágono</b> (6 lados), cada uma com um bicho desenhado.</p>' +
        '<p><b>Não existe tabuleiro.</b> As peças são colocadas direto na mesa, encostadas umas nas outras. O grupo de peças se chama <b>ninho</b>, e ele cresce e muda de forma a cada jogada.</p>' +
        '<p>Você joga com as peças <b class="cb">brancas</b> (brilho laranja). O rival joga com as <b class="cp">pretas</b> (brilho azul).</p>' +
        '<p>Cada jogador começa com 11 peças guardadas na <b>reserva</b> (fora da mesa):</p>' +
        '<ul><li>{i:S} 1 {S}, a peça mais importante</li><li>{i:F} 3 {F+}</li><li>{i:G} 3 {G+}</li><li>{i:E} 2 {E+}</li><li>{i:C} 2 {C+}</li></ul>' +
        '<p>Cada bicho se mexe de um jeito diferente. Você vai aprender um por um.</p>' +
        '<p class="dica-tr">Dica: arraste a mesa para girar a câmera e use a rodinha do mouse (ou dois dedos) para aproximar.</p>',
      pecas: [[0, 0, 'S', B], [1, 0, 'S', P], [-1, 1, 'F', B], [2, -1, 'G', P], [-1, 0, 'E', B], [2, 0, 'C', P], [0, 1, 'G', B]]
    },
    {
      cap: 'Primeiros passos', titulo: 'Como se ganha', info: true,
      texto: '<p>O jogo tem um objetivo só:</p>' +
        '<p class="grande">Cercar {o:S} {i:S} {S} do rival pelos 6 lados.</p>' +
        '<p>Quando {o:S} {S} de alguém fica com peças encostadas em todos os 6 lados, esse jogador <b>perde</b>.</p>' +
        '<p>Vale cercar com <b>peças de qualquer cor</b>, até com as do próprio rival. Por isso você também tem que cuidar d{o:S} {seu:S}.</p>' +
        '<p>Olhe {o:S} {S} pret{o:S} no meio: já tem 4 vizinhos. As <b>2 casas douradas</b> são os lados que ainda faltam.</p>',
      pecas: [[0, 0, 'S', P], [1, 0, 'G', B], [0, -1, 'F', B], [-1, 1, 'E', P], [0, 1, 'E', B], [-2, 1, 'S', B]],
      alvo: [[1, -1], [-1, 0]]
    },
    {
      cap: 'Primeiros passos', titulo: 'Sua primeira vitória',
      texto: '<p>Agora {o:S} {S} pret{o:S} tem 5 vizinhos. Falta só 1.</p>' +
        '<p>Para mexer uma peça: <b>clique nela</b>. As casas que acendem são os lugares para onde ela pode ir. Depois <b>clique numa dessas casas</b>.</p>' +
        '<p>Use a sua {i:F} {F} da direita.</p>',
      meta: 'Clique n{o:F} {F} e depois na casa dourada',
      pecas: [[0, 0, 'S', P], [1, 0, 'F', B], [1, -1, 'G', P], [0, -1, 'E', B], [-1, 0, 'F', P], [-1, 1, 'G', B], [-2, 2, 'S', B], [2, -1, 'F', B]],
      alvo: [[0, 1]], vitoria: true,
      ok: e => e.fim === B || 'Ainda falta um lado. Leve {o:F} {F} até a casa dourada.',
      bom: 'Vitória! {O:S} {S} pret{o:S} ficou cercad{o:S} pelos 6 lados. Toda partida termina assim.'
    },
    {
      cap: 'Primeiros passos', titulo: 'A regra do ninho único',
      texto: '<p>Esta é a regra mais importante depois do objetivo:</p>' +
        '<p class="grande">O ninho tem que ficar sempre inteiro, num grupo só.</p>' +
        '<p>Nenhuma peça pode ficar solta, longe das outras. E <b>uma peça que, ao sair do lugar, partiria o ninho em dois não pode se mexer</b>.</p>' +
        '<p>Aqui {o:F} {F} do meio (X vermelho) está ligando os dois lados do ninho. Se ela saísse, a parte da direita ficaria separada. <b>Clique nela</b> e veja o jogo explicar.</p>' +
        '<p>Depois use {o:F} {F} da ponta esquerda: ela pode sair sem partir nada.</p>',
      meta: 'Leve uma {F} até a casa dourada',
      pecas: [[-1, 0, 'F', B], [0, 0, 'S', B], [1, 0, 'F', B], [2, 0, 'S', P], [3, 0, 'G', P]],
      alvo: [[3, -1]], nao: [[1, 0]],
      ok: e => minhaEm(e, 'F', 3, -1) || 'Use {o:F} {F} da ponta esquerda.',
      bom: 'Isso! Lembre sempre: peça que segura o ninho fica presa. Mais tarde você vai usar isso para prender as peças do rival.'
    },
    {
      cap: 'Primeiros passos', titulo: 'Brinque com as peças', livre: true,
      texto: '<p>Agora é só brincar. <b>Clique em qualquer peça branca</b> e veja onde ela pode ir. Mova à vontade: nesta lição o rival não joga e nada dá errado.</p>' +
        '<ul><li>{i:F} {F}, {i:E} {E} e {i:S} {S} <b>andam pelo chão</b>.</li><li>{i:G} {G} <b>pula</b> por cima das peças.</li><li>{i:C} {C} anda 1 casa e <b>sobe em cima</b> das peças.</li></ul>' +
        '<p>Repare: {o:S} {S} está num lugar apertado e não consegue sair. Clique {nele:S} para ver por quê. E veja que {o:G} {G} consegue pular para dentro do buraco ao lado del{o:S}.</p>' +
        '<p>Quando quiser, aperte <b>Próxima</b>. <b>Recomeçar</b> arruma as peças de novo.</p>',
      meta: 'Mova 3 bichos diferentes',
      pecas: [[0, 0, 'S', B], [1, -1, 'G', P], [2, -1, 'S', P], [2, 0, 'F', P], [1, 1, 'E', P], [0, 1, 'E', P], [1, 2, 'G', B], [0, -1, 'E', B], [-1, 0, 'F', B], [-1, 1, 'C', B]],
      nao: []
    },
    // ===== 2. a sua vez =====
    {
      cap: 'A sua vez', titulo: 'Colocar uma peça nova',
      texto: '<p>Os jogadores jogam um de cada vez. Na sua vez você faz <b>uma coisa só</b>:</p>' +
        '<ul><li><b>colocar</b> na mesa uma peça nova da sua reserva, <b>ou</b></li><li><b>mover</b> uma peça sua que já está na mesa.</li></ul>' +
        '<p>Para colocar, a peça nova tem que <b>encostar numa peça sua</b> e <b>não pode encostar em nenhuma peça do rival</b>.</p>' +
        '<p>As casas com <b class="cr">X vermelho</b> encostam numa peça sua, mas também numa peça preta. Ali não pode.</p>' +
        '<p>(A única exceção é a 1ª peça de cada um no começo da partida: ela entra encostada na peça do outro.)</p>',
      meta: 'Clique n{o:F} {F} da sua reserva (à esquerda) e coloque num lugar aceso',
      pecas: [[-2, 0, 'E', B], [-1, 0, 'S', B], [0, 0, 'S', P], [1, 0, 'G', P]],
      mao: [{ F: 1 }, {}], proibidos: true,
      ok: (e, a) => a.tipo === 'por' || 'Dessa vez é para colocar {o:F} {F} da reserva.',
      bom: 'Isso! Peça colocada nunca volta para a reserva. Daqui em diante ela pode se mexer.'
    },
    {
      cap: 'A sua vez', titulo: '{O:S} {S} entra cedo',
      texto: '<p>Duas regras sobre {o:S} {i:S} {S}:</p><ul><li><b>Não pode ser a sua 1ª peça.</b></li><li><b>Tem que entrar até a sua 4ª jogada.</b></li></ul>' +
        '<p>E o mais importante: <b>enquanto {o:S} {seu:S} {S} não estiver na mesa, você só pode colocar peças, nunca mover.</b></p>' +
        '<p>Aqui você já fez 3 jogadas sem {ele:S}. Esta é a 4ª. Tente clicar em outra peça da reserva e veja o aviso.</p>',
      meta: 'Coloque {o:S} {S} na mesa',
      pecas: [[0, 0, 'G', P], [1, 0, 'S', P], [2, -1, 'E', P], [-1, 0, 'G', B], [-2, 0, 'E', B], [-1, -1, 'F', B]],
      mao: [{ S: 1, F: 2, G: 2, E: 1 }, {}], feitas: [3, 3],
      ok: (e, a) => (a.tipo === 'por' && a.t === 'S') || 'Na 4ª jogada só vale {o:S} {S}.',
      bom: 'Pronto! Dica de quem joga bem: coloque {o:S} {S} já na 2ª ou 3ª jogada, assim suas peças podem se mexer mais cedo.'
    },
    // ===== 3. como cada bicho anda =====
    {
      cap: 'Como cada bicho anda', titulo: '{O:S} {S}: desliza 1 casa',
      texto: '<p>{O:S} {i:S} {S} anda <b>1 casa por vez</b>, <b>deslizando pelo chão</b>.</p>' +
        '<p>Deslizar é como empurrar a peça na mesa com o dedo: ela não levanta. E termina sempre encostad{o:S} no ninho.</p>' +
        '<p>Os pontinhos mostram o caminho. A casa embaixo d{o:S} {S} não acende porque lá {ele:S} ficaria solt{o:S}, sem encostar em ninguém.</p>',
      meta: 'Leve {o:S} {S} até a casa dourada',
      pecas: [[-1, 0, 'G', B], [0, 0, 'S', B], [1, -1, 'S', P], [0, -1, 'F', P]],
      alvo: [[1, 0]], rastro: [{ de: [0, 0], para: [1, 0], tipo: 'chao' }],
      ok: e => minhaEm(e, 'S', 1, 0) || 'Mova {o:S} {S} até a casa dourada.',
      bom: 'Isso. {O:S} {S} é lent{o:S}: por isso é tão importante não deixar {ele:S} encurralad{o:S}.'
    },
    {
      cap: 'Como cada bicho anda', titulo: '{O:F} {F}: anda quanto quiser',
      texto: '<p>{O:F} {i:F} {F} também <b>desliza pelo chão</b>, mas <b>quantas casas quiser</b>, contornando o ninho por fora.</p>' +
        '<p>É a peça que mais chega longe. Por isso é a mais valiosa, e o rival sempre vai tentar prendê-l{o:F}.</p>',
      meta: 'Leve {o:F} {F} até o outro lado (casa dourada)',
      pecas: [[0, 0, 'S', B], [-1, 1, 'F', B], [1, 0, 'S', P], [2, 0, 'G', P], [3, -1, 'E', P]],
      alvo: [[4, -1]], rastro: [{ de: [-1, 1], para: [4, -1], tipo: 'chao' }],
      demo: [{ de: [-1, 1], para: [4, -1], tipo: 'chao', txt: 'Veja: {ele:F} vai deslizando de casa em casa, colad{o:F} no ninho.' }],
      ok: e => minhaEm(e, 'F', 4, -1) || 'Leve {o:F} {F} até a casa dourada, do outro lado.',
      bom: 'Muito bem. Numa jogada só, {o:F} {F} contornou o ninho inteiro.'
    },
    {
      cap: 'Como cada bicho anda', titulo: '{O:E} {E}: exatamente 3 casas',
      texto: '<p>{O:E} {i:E} {E} desliza pelo chão <b>sempre exatamente 3 casas</b>: nem 1, nem 2, nem 4.</p>' +
        '<p>Não pode voltar para uma casa por onde já passou. Os pontinhos mostram os 3 passos.</p>',
      meta: 'Leve {o:E} {E} até a casa dourada (3 passos)',
      pecas: [[0, 0, 'S', B], [-1, 0, 'E', B], [1, 0, 'S', P], [1, -1, 'F', P], [2, -1, 'G', P]],
      alvo: [[2, -2]], rastro: [{ de: [-1, 0], para: [2, -2], tipo: 'chao', passos: 3 }],
      demo: [{ de: [-1, 0], para: [2, -2], tipo: 'chao', passos: 3, txt: 'Um, dois, três: {ele:E} só pode parar no 3º passo.' }],
      ok: e => minhaEm(e, 'E', 2, -2) || 'Conte 3 casas a partir d{o:E} {E}, seguindo os pontinhos.',
      bom: 'Isso. {O:E} {E} é lent{o:E}, mas ótim{o:E} para fechar uma casa difícil.'
    },
    {
      cap: 'Como cada bicho anda', titulo: '{O:G} {G}: pula',
      texto: '<p>{O:G} {i:G} {G} não anda pelo chão: <b>pula em linha reta</b> por cima de uma ou mais peças emendadas e cai na <b>primeira casa vazia</b> depois delas.</p>' +
        '<p>Ele só pula se tiver pelo menos uma peça logo ao lado. E não escolhe onde cai: é sempre a 1ª casa vazia.</p>',
      meta: 'Faça {o:G} {G} pular a fila inteira',
      pecas: [[-1, 0, 'G', B], [0, 0, 'S', B], [1, 0, 'S', P], [2, 0, 'F', P], [1, -1, 'E', P]],
      alvo: [[3, 0]], rastro: [{ de: [-1, 0], para: [3, 0], tipo: 'pulo' }],
      demo: [{ de: [-1, 0], para: [3, 0], tipo: 'pulo', txt: 'Pulo: sai do chão, passa por cima da fila e cai na 1ª casa vazia.' }],
      ok: e => minhaEm(e, 'G', 3, 0) || '{O:G} {G} pula a fila toda e cai na 1ª casa vazia.',
      bom: 'Boa! {O:G} {G} cruza o ninho num salto só.'
    },
    {
      cap: 'Como cada bicho anda', titulo: '{O:C} {C}: anda e sobe',
      texto: '<p>{O:C} {i:C} {C} anda <b>1 casa por vez, para qualquer lado</b>, como {o:S} {S}. A diferença é que ele também pode <b>subir em cima</b> de outra peça, e andar lá por cima.</p>' +
        '<ul><li>A peça que fica embaixo está <b>presa</b>: não se mexe enquanto tiver alguém em cima.</li>' +
        '<li>A pilha conta como da cor da peça de cima.</li><li>Lá de cima, {o:C} {C} anda 1 casa por vez e pode descer.</li></ul>' +
        '<p>Aperte <b>Ver demonstração</b> para ver os dois jeitos.</p>',
      meta: 'Suba com {o:C} {C} em cima d{o:F} {F} pret{o:F}',
      pecas: [[0, 0, 'S', B], [-1, 1, 'C', B], [-1, 0, 'F', P], [1, -1, 'S', P]],
      alvo: [[-1, 0]], rastro: [{ de: [-1, 1], para: [-1, 0], tipo: 'sobe' }],
      demo: [
        { de: [-1, 1], para: [0, 1], tipo: 'chao', txt: 'Pelo chão: {o:C} {C} desliza 1 casa para o lado, como {o:S} {S}.' },
        { de: [-1, 1], para: [0, 0], tipo: 'sobe', txt: 'Subindo: {o:C} {C} sobe em cima de uma peça vizinha, até d{o:S} {seu:S} {S}.' }
      ],
      ok: e => minhaEm(e, 'C', -1, 0) || 'Suba em cima d{o:F} {F} pret{o:F} (casa dourada).',
      bom: 'Pronto: {o:F} {F} pret{o:F}, a peça mais perigosa do rival, ficou pres{o:F}. E {o:C} {C} em cima d{o:S} {S} rival prende {ele:S}!'
    },
    {
      cap: 'Como cada bicho anda', titulo: 'Andar × pular',
      texto: '<p>Tem um <b>buraco</b> no ninho (casa dourada). A única entrada é uma passagem apertada, entre duas peças.</p>' +
        '<ul><li><b>Quem anda pelo chão</b> ({F}, {E}, {S}) <b>não passa</b> entre duas peças encostadas: não cabe.</li>' +
        '<li><b>Quem pula</b> ({G}) passa por cima e não liga para isso.</li></ul>' +
        '<p>Aperte <b>Ver demonstração</b> e compare.</p>',
      meta: 'Coloque uma peça sua dentro do buraco',
      pecas: [[1, 0, 'S', P], [1, -1, 'G', P], [0, -1, 'S', B], [-1, 0, 'E', P], [-1, 1, 'E', B], [1, 1, 'F', B], [0, -2, 'G', B]],
      alvo: [[0, 0]],
      demo: [
        { de: [1, 1], para: [0, 1], tipo: 'chao', nao: [[0, 0]], so: true, txt: '{O:F} {F} chega até a porta, mas a passagem é apertada: as duas peças dos lados tampam a entrada.' },
        { de: [0, -2], para: [0, 0], tipo: 'pulo', txt: '{O:G} {G} pula por cima d{o:S} {S} e cai direto no buraco.' }
      ],
      ok: e => { const p = R.topo(e, K(0, 0)); return (!!p && p.c === B) || 'Essa peça não entrou no buraco. Quem anda pelo chão não passa pela passagem apertada.'; },
      bom: 'É isso! Quem pula ignora as passagens apertadas. Quem anda pelo chão não.'
    },
    // ===== 4. regras do movimento =====
    {
      cap: 'Regras do movimento', titulo: 'Passagem apertada',
      texto: '<p>Por que a peça não passa? Imagine deslizar a peça na mesa: entre duas peças encostadas não sobra espaço para ela passar.</p>' +
        '<p>Por isso <b>uma peça que anda pelo chão e tem 5 vizinhos fica travada</b>: a única casa livre fica numa passagem apertada.</p>' +
        '<p>O buraco ao lado d{o:S} {S} (X vermelho) está cercado. {O:S} {S} não consegue entrar, mesmo estando colad{o:S}. Clique {nele:S} e veja: o buraco não acende.</p>',
      meta: 'Leve {o:S} {S} até a casa dourada',
      pecas: [[0, 0, 'S', B], [1, -1, 'G', P], [2, -1, 'S', P], [2, 0, 'F', P], [1, 1, 'G', B], [0, 1, 'E', B]],
      alvo: [[0, -1]], nao: [[1, 0]],
      ok: e => minhaEm(e, 'S', 0, -1) || 'Leve {o:S} {S} até a casa dourada.',
      bom: 'Isso. Guarde: 5 vizinhos = peça travada (a não ser que ela pule ou suba).'
    },
    {
      cap: 'Regras do movimento', titulo: 'Portão alto',
      texto: '<p>Lá em cima vale uma regra parecida. {O:C} {C} andando por cima do ninho não passa entre <b>duas pilhas</b> da altura dele ou mais altas: é um <b>portão</b> fechado.</p>' +
        '<p>Seu {C} está em cima de uma peça. {O:S} {S} pret{o:S} (X vermelho) está entre duas pilhas altas. Clique no {C}: {o:S} {S} não acende.</p>',
      meta: 'Suba com {o:C} {C} no {C} pret{o:C} (casa dourada)',
      pecas: [[0, 0, 'F', P], [0, 0, 'C', B], [1, -1, 'E', B], [1, -1, 'C', P], [0, 1, 'G', B], [0, 1, 'C', P], [1, 0, 'S', P], [-1, 0, 'S', B]],
      alvo: [[1, -1]], nao: [[1, 0]], rastro: [{ de: [0, 0], para: [1, -1], tipo: 'sobe' }],
      ok: e => minhaEm(e, 'C', 1, -1) || 'Suba em cima d{o:C} {C} pret{o:C}, na casa dourada.',
      bom: 'Agora são 3 peças empilhadas, e a pilha é sua. As duas de baixo não se mexem.'
    },
    {
      cap: 'Regras do movimento', titulo: 'Outras regras', info: true,
      texto: '<ul><li><b>Sem jogada possível?</b> Você passa a vez.</li>' +
        '<li><b>Os dois {S+} cercad{o:S}s</b> na mesma jogada: empate.</li>' +
        '<li><b>A mesma posição 3 vezes</b>: empate.</li>' +
        '<li><b>Peça que não se mexe:</b> clique nela durante a partida e o jogo explica exatamente por quê (segura o ninho, está apertada, está embaixo de outra...).</li></ul>',
      pecas: [[0, 0, 'S', B], [1, 0, 'S', P]]
    },
    // ===== 5. estratégia =====
    {
      cap: 'Estratégia', titulo: 'Quanto vale cada peça', info: true, valores: 'basico',
      texto: '<p>Uma peça vale pelo <b>quanto ela consegue se mexer</b>. Peça presa não vale quase nada.</p>',
      pecas: [[-2, 0, 'E', B], [-1, 0, 'G', B], [0, 0, 'S', B], [1, 0, 'C', B], [2, 0, 'F', B]]
    },
    {
      cap: 'Estratégia', titulo: 'Trave a {F} rival',
      texto: '<p>Lembra da passagem apertada? Peça que anda pelo chão com <b>5 vizinhos</b> fica travada.</p>' +
        '<p>{O:F} {F} pret{o:F} no meio tem 4 vizinhos. Coloque o 5º com a sua {F}.</p>',
      meta: 'Mova a sua {F} e deixe {o:F} {F} pret{o:F} sem saída',
      pecas: [[0, 0, 'F', P], [1, 0, 'S', B], [1, -1, 'S', P], [0, -1, 'G', B], [-1, 0, 'G', P], [2, -1, 'F', B]],
      alvo: [[0, 1], [-1, 1]],
      ok: e => {
        const x = R.clonar(e); x.vez = P;
        return !R.movimentos(x, K(0, 0), R.articulacoes(x)).length || '{O:F} {F} pret{o:F} ainda tem por onde sair.';
      },
      bom: 'Travad{o:F}! Trocar uma peça sua pel{o:F} {F} rival presa é ótimo negócio.'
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
        '<li><b>Não gaste as {F+} logo no começo.</b> Colocad{o:F}s cedo, viram alvo fácil de prender. Guarde para quando o ninho tiver forma.</li>' +
        '<li><b>Prender vale mais que avançar.</b> Cada peça rival presa (segurando o ninho, coberta ou apertada) é uma peça a menos para ele.</li>' +
        '<li><b>Deixe espaço para {o:S} {seu:S} {S}</b>, de um jeito que {ele:S} consiga sair.</li>' +
        '<li><b>Cuidado com as suas peças que seguram o ninho</b>: elas ficam presas.</li>' +
        '<li><b>Ataque com quem chega rápido</b> ({F}, {G}, {C}) e feche o último lado com {G} ou {C}.</li>' +
        '<li><b>Guarde peças na reserva.</b> Colocar também é jogada, e reserva é flexibilidade.</li>' +
        '<li><b>{O:C} {C} em cima d{o:S} {S} rival</b> prende {ele:S} e já conta como um lado fechado.</li>' +
        '</ol>',
      pecas: [[0, 0, 'S', B], [1, 0, 'S', P]]
    },
    {
      cap: 'Estratégia', titulo: 'Bora jogar!', info: true, final: 'basico',
      texto: '<p>Você já sabe tudo para jogar. Comece contra o computador no <b>Fácil</b>, só com as peças básicas.</p>' +
        '<p>Durante a partida, clique em qualquer peça para ver o que ela faz. Se uma peça não puder se mexer, o jogo diz exatamente por quê.</p>' +
        '<p>Quando quiser mais, aperte <b>Próxima</b>: vem o nível <b>avançado</b>, com as peças extras.</p>',
      pecas: [[0, 0, 'S', B], [1, 0, 'S', P], [-1, 1, 'F', B], [2, -1, 'G', P]]
    },
    // ===== 6. avançado: peças extras =====
    {
      cap: 'Avançado: peças extras', titulo: 'As peças extras', info: true,
      texto: '<p>Além das 5 peças básicas, o jogo tem <b>9 peças extras</b>. Você escolhe quais entram em cada partida (botão <b>Personalizar</b> no menu).</p>' +
        '<p>Com elas aparecem jeitos novos de se mexer:</p>' +
        '<ul><li><b>Voar</b>: passar por cima do ninho e pousar longe ({L}, {J}).</li><li><b>Poderes</b>: mexer em peças de outros ({R}, {T}, {Q}).</li><li><b>Copiar</b> outros bichos ({M}).</li></ul>' +
        '<p><b>Peça tonta:</b> a peça mexida pelo poder de outra ({R}, {T} ou {Q}) não se mexe na jogada seguinte.</p>' +
        '<p><b>Em cima de uma pilha</b> quase toda peça anda como {C}. Só {J} e {L} continuam com o próprio movimento.</p>',
      pecas: [[0, 0, 'S', B], [1, 0, 'S', P]]
    },
    {
      cap: 'Avançado: peças extras', titulo: '{O:L} {L}: voa 2 casas',
      texto: '<p>{O:L} {i:L} {L} <b>voa</b>: sai do ninho, passa por cima de tudo e pousa <b>exatamente 2 casas</b> à frente, em linha reta.</p>' +
        '<p>Pode pousar no chão (encostad{o:L} no ninho) ou <b>em cima de uma peça</b>, prendendo a de baixo. Voando, ignora passagens apertadas e portões.</p>',
      meta: 'Pouse {o:L} {L} em cima d{o:F} {F} pret{o:F}',
      pecas: [[-1, 0, 'L', B], [0, 0, 'S', B], [1, 0, 'F', P], [1, -1, 'S', P]],
      alvo: [[1, 0]], rastro: [{ de: [-1, 0], para: [1, 0], tipo: 'voo' }],
      ok: e => minhaEm(e, 'L', 1, 0) || 'Voe 2 casas para a frente e pouse em cima d{o:F} {F}.',
      bom: 'Pres{o:F}! Compare: {o:G} {G} pula a fila e cai na 1ª casa vazia; {o:L} {L} voa sempre 2 casas e pode pousar em cima.'
    },
    {
      cap: 'Avançado: peças extras', titulo: '{O:J} {J}: 2 em cima, 1 descendo',
      texto: '<p>{O:J} {i:J} {J} anda <b>3 passos</b>: <b>2 por cima</b> de outras peças e <b>1 descendo</b> para uma casa vazia.</p>' +
        '<p>Como passa por cima, entra em buracos que ninguém que anda pelo chão alcança.</p>',
      meta: 'Leve {o:J} {J} para dentro do buraco',
      pecas: [[0, 0, 'S', B], [1, -1, 'G', P], [2, -1, 'S', P], [2, 0, 'F', P], [1, 1, 'G', B], [0, 1, 'E', B], [-1, 1, 'J', B]],
      alvo: [[1, 0]], rastro: [{ de: [-1, 1], para: [1, 0], tipo: 'voo' }],
      ok: e => minhaEm(e, 'J', 1, 0) || 'Leve {o:J} {J} para o buraco (casa dourada).',
      bom: 'Isso! Dois passos por cima, um para baixo.'
    },
    {
      cap: 'Avançado: peças extras', titulo: '{O:M} {M}: copia os vizinhos',
      texto: '<p>{O:M} {i:M} {M} não tem movimento próprio: <b>copia o movimento de qualquer peça encostada {nele:M}</b>, de qualquer cor (menos outr{o:M} {M}).</p>' +
        '<p>Aqui {ele:M} encosta n{o:G} {G} pret{o:G}. Então pode pular como {ele:G}!</p>',
      meta: 'Faça {o:M} {M} pular como {um:G} {G}',
      pecas: [[-1, 0, 'M', B], [0, 0, 'G', P], [1, 0, 'S', P], [-1, 1, 'S', B]],
      alvo: [[2, 0]], rastro: [{ de: [-1, 0], para: [2, 0], tipo: 'pulo' }],
      ok: e => minhaEm(e, 'M', 2, 0) || 'Pule a fila com {o:M} {M} até a casa dourada.',
      bom: 'Boa. Em cima de uma pilha, {o:M} {M} anda como {C}.'
    },
    {
      cap: 'Avançado: peças extras', titulo: '{O:R} {R}: muda peças de lugar',
      texto: '<p>{O:R} {i:R} {R} anda 1 casa, <b>ou</b> fica parad{o:R} e <b>pega uma peça vizinha</b> (de qualquer cor), passa ela por cima de si e deixa em outra casa vazia em volta.</p>' +
        '<p>Como fazer: clique n{o:R} {R}, depois na peça marcada e depois no lugar novo dela.</p>',
      meta: 'Use {o:R} {R} para tirar {o:F} {F} pret{o:F} e deixá-l{o:F} na casa dourada',
      pecas: [[0, 0, 'R', B], [-1, 0, 'S', B], [1, -1, 'S', P], [1, 0, 'F', P]],
      alvo: [[0, 1]],
      ok: (e, a) => (a.leva === K(1, 0) && a.poe === K(0, 1)) || 'Clique n{o:R} {R}, depois n{o:F} {F} pret{o:F}, depois na casa dourada.',
      bom: 'Isso! {O:R} {R} é ótim{o:R} para tirar peças rivais de perto d{o:S} {seu:S} {S}.'
    },
    {
      cap: 'Avançado: peças extras', titulo: '{O:B} {B}: o nó',
      texto: '<p>{O:B} {i:B} {B} anda 1 casa. O poder {dele:B} é o <b>nó</b>: <b>peças rivais encostadas {nele:B} não se movem</b> (só {o:S} {S} rival escapa).</p>' +
        '<p>{C} ou {L} em cima d{o:B} {B} desfaz o nó.</p>',
      meta: 'Encoste {o:B} {B} n{o:F} {F} pret{o:F}',
      pecas: [[-1, 1, 'B', B], [0, 0, 'S', B], [1, 0, 'F', P], [2, -1, 'G', P], [2, 0, 'S', P]],
      alvo: [[0, 1]],
      ok: e => minhaEm(e, 'B', 0, 1) || 'Leve {o:B} {B} até a casa dourada, encostad{o:B} n{o:F} {F}.',
      bom: 'Agora {o:F} {F} pret{o:F} não sai do lugar enquanto {o:B} {B} estiver encostad{o:B}.'
    },
    {
      cap: 'Avançado: peças extras', titulo: '{O:T} {T}: troca de lugar',
      texto: '<p>{O:T} {i:T} {T} fica parad{o:T} e <b>troca de lugar</b> com uma peça vizinha do chão (sem nada em cima), de qualquer cor. Vale até em passagem apertada.</p>' +
        '<p>As duas ficam tontas na jogada seguinte. {O:T} {T} só anda 1 casa se não tiver com quem trocar.</p>',
      meta: 'Troque {o:T} {T} de lugar com {o:F} {F} pret{o:F}',
      pecas: [[0, 0, 'S', B], [1, 0, 'T', B], [2, 0, 'F', P], [2, -1, 'S', P]],
      alvo: [[2, 0]],
      ok: (e, a) => (a.troca && a.para === K(2, 0)) || 'Clique n{o:T} {T} e depois n{o:F} {F} pret{o:F}.',
      bom: 'Trocad{o:T}! Ótim{o:T} para puxar uma peça rival para dentro de uma armadilha.'
    },
    {
      cap: 'Avançado: peças extras', titulo: '{O:A} {A}: anda sobre as suas',
      texto: '<p>{O:A} {i:A} {A} <b>sobe numa peça sua</b>, anda quantas casas quiser <b>só por cima das suas peças</b> e desce numa casa vazia. Nunca termina em cima.</p>',
      meta: 'Leve {o:A} {A} até a casa dourada',
      pecas: [[-2, 0, 'A', B], [-1, 0, 'S', B], [0, 0, 'G', B], [1, 0, 'E', B], [2, 0, 'S', P], [2, -1, 'F', P]],
      alvo: [[1, 1]], rastro: [{ de: [-2, 0], para: [1, 1], tipo: 'sobe' }],
      ok: e => minhaEm(e, 'A', 1, 1) || 'Passe por cima das suas peças e desça na casa dourada.',
      bom: 'Isso. Quanto mais peças suas emendadas, mais longe {o:A} {A} vai.'
    },
    {
      cap: 'Avançado: peças extras', titulo: '{O:Y} {Y}: 2 casas, por cima ou pelo chão',
      texto: '<p>{O:Y} {i:Y} {Y} anda <b>exatamente 2 casas</b>, sem voltar.</p>' +
        '<p>No caminho ela pode <b>passar por cima</b> de uma peça, mas <b>sempre termina no chão</b>: nunca para em cima de peça nenhuma.</p>' +
        '<p>Por isso entra em buracos que quem só anda pelo chão não alcança.</p>',
      meta: 'Leve {o:Y} {Y} para dentro do buraco',
      pecas: [[0, 0, 'S', B], [1, -1, 'G', P], [2, -1, 'S', P], [2, 0, 'F', P], [1, 1, 'G', B], [0, 1, 'E', B], [-1, 1, 'Y', B]],
      alvo: [[1, 0]], rastro: [{ de: [-1, 1], para: [1, 0], tipo: 'sobe' }],
      ok: e => minhaEm(e, 'Y', 1, 0) || 'Leve {o:Y} {Y} para o buraco (casa dourada): 1 passo subindo na peça e 1 descendo.',
      bom: 'Isso! Subiu numa peça e desceu no buraco, sem parar em cima.'
    },
    {
      cap: 'Avançado: peças extras', titulo: '{O:Y} {Y}: as duas juntas',
      texto: '<p>Com as duas {Y+} na mesa, você pode mover <b>cada uma 1 casa</b> na mesma vez, pelo chão.</p>' +
        '<p>Como fazer: clique numa {Y}, escolha uma casa vizinha e aperte <b>Andar 1 casa e mover outr{o:Y} {Y}</b>. Depois escolha a casa da outra.</p>',
      meta: 'Mova as duas {Y+} 1 casa cada, na mesma jogada',
      pecas: [[-1, 0, 'Y', B], [0, 0, 'S', B], [1, -1, 'Y', B], [1, 0, 'S', P], [2, 0, 'F', P]],
      ok: (e, a) => a.de2 !== undefined || 'Essa foi uma {Y} sozinha. Escolha a opção de mover as duas.',
      bom: 'Isso! Duas peças numa jogada só.'
    },
    {
      cap: 'Avançado: peças extras', titulo: '{O:Q} {Q}: controla o rival',
      texto: '<p>{O:Q} {i:Q} {Q} anda 1 casa, <b>ou</b> fica parad{o:Q} e <b>faz uma jogada completa com uma peça rival</b> encostada {nele:Q}, usando o movimento dela.</p>' +
        '<p>Como fazer: clique n{o:Q} {Q}, depois n{o:G} {G} pret{o:G} e escolha para onde {ele:G} vai.</p>',
      meta: 'Controle {o:G} {G} pret{o:G} e faça {ele:G} pular',
      pecas: [[0, 0, 'Q', B], [-1, 0, 'S', B], [1, 0, 'G', P], [1, -1, 'E', P], [2, -1, 'F', P], [2, 0, 'S', P]],
      ok: (e, a) => a.ctrl !== undefined || 'Use o poder: clique n{o:Q} {Q} e depois n{o:G} {G} pret{o:G}.',
      bom: 'Você jogou com a peça do rival! Ela fica tonta na jogada seguinte.'
    },
    {
      cap: 'Avançado: peças extras', titulo: 'Agora com tudo', info: true, valores: 'extras', final: 'todas',
      texto: '<p>Quanto vale cada peça extra. Depois é só jogar com todas!</p>',
      pecas: [[0, 0, 'S', B], [1, 0, 'S', P]]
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
    Y: [3, 'Anda 2 casas (pode passar por cima, mas para no chão), ou move as duas juntas.'],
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
  const movidos = new Set();
  // o que cada bicho acabou de fazer (lição de brincar)
  const FEZ = {
    S: '{O:S} {S} deslizou 1 casa pelo chão.', F: '{O:F} {F} deslizou pelo chão, contornando o ninho.', E: '{O:E} {E} deslizou exatamente 3 casas.',
    G: '{O:G} {G} pulou em linha reta por cima das peças.', C: '{O:C} {C} andou 1 casa.'
  };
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
    el.querySelector('.tr-extra').innerHTML = (L.valores ? tabelaValores(L.valores) : '') + (L.final ? '<div class="tr-final"><button class="primario" data-n="facil">Jogar contra o computador (Fácil)</button><button data-n="normal">Normal</button></div>' : '');
    el.querySelectorAll('.tr-final button').forEach(b => b.addEventListener('click', () => J.jogarBot(b.dataset.n, L.final)));
    movidos.clear();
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

  function tabelaValores(qual) {
    const lista = R.ORDEM.filter(t => (R.CONJUNTOS.basico.indexOf(t) >= 0) === (qual === 'basico'));
    const est = n => '★'.repeat(n) + '<s>' + '★'.repeat(5 - n) + '</s>';
    return '<div class="tr-valores">' + lista.map(t => `<div><img class="ic" src="${J.icone(t, 0)}" alt=""><b>${J.preencher('{' + t + '}')}</b><span class="est">${t === 'S' ? '♥' : est(VALOR[t][0])}</span><small>${J.preencher(VALOR[t][1])}</small></div>`).join('') + '</div>';
  }

  // a jogada do jogador terminou: confere a tarefa
  async function jogou(a) {
    const L = LICOES[idx], v = versao;
    if (L.livre) {
      // brincar: a peça fica onde parou e a vez volta para você
      const e = J.estado, p = R.topo(e, a.para);
      e.vez = B; e.fim = null;
      movidos.add(p.t);
      const subiu = e.cel.get(a.para).length > 1;
      mostrarRes('✔ ' + txt(p.t === 'C' && subiu ? '{O:C} {C} subiu em cima de outra peça. A de baixo ficou presa.' : FEZ[p.t] || 'Boa!') + (movidos.size < 3 ? ' Agora tente outro bicho.' : ''), 'bom');
      if (movidos.size >= 3 && !feito) { feito = true; feitas.add(chave(L)); guardar(); el.querySelector('.tr-meta').classList.add('ok'); atualizarBotoes(); J.som('vitoria'); }
      J.liberar(true);
      return;
    }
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
  // clicou numa peça que não se mexe: mostra os motivos no painel também
  api.tentou = lista => { if (el && !ocupado) mostrarRes('<b>Por que essa peça não se mexe:</b><ul>' + lista.map(m => '<li>' + m + '</li>').join('') + '</ul>', 'erro'); };
  api.fechar = () => { versao++; if (el) el.classList.remove('indice'); };
})(typeof window !== 'undefined' ? window : globalThis);
