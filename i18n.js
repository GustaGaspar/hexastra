// Hexastra - versão em inglês: traduz a página em tempo real (o jogo continua escrito em português)
// Ligar: <script src="i18n.js"></script> antes do config.js (de preferência no <head>).
// Botão de idioma: I18N.definir('en') / I18N.definir('pt') ou I18N.alternar() (salva e recarrega a página).
//
// Como acrescentar frases:
//  - FRASES: 'frase em português': 'frase em inglês'. Pode usar os moldes do jogo na chave
//    ({S}, {S+}, {o:S}, {um:S}...) e no inglês {S} (nome), {S+} (plural), {a:S} ('a'/'an').
//  - PADROES: [modelo em português, inglês] para frases montadas por concatenação.
//    No modelo: {#n} número, {#N} nome de jogador (cores traduzidas, apelidos intactos),
//    {#P} nome de peça, {#T} texto que precisa ter tradução, {#X} texto traduzido se der,
//    {#R} texto mantido como está, {=o|a} uma das opções (não captura).
//    No inglês: $1, $2... (capturas em ordem), $a1 = 'a'/'an' para a captura 1, $o1 = ordinal (4th).
//  - HTML: innerHTML exato do elemento (com moldes) -> innerHTML em inglês (para textos com <b>, <br>...).
//  - TREINO: lições pelo título original; I18N.adicionar(frases, padroes, html) acrescenta em tempo de execução.
(function (raiz) {
  'use strict';
  const NAVEGADOR = typeof document !== 'undefined';
  const CHAVE = 'hexastra.lingua';

  // ================== nomes ==================
  // nomes em inglês das peças (o config.js pode trocar com nomeEn / pluralEn)
  const PECAS_EN = {
    S: ['Queen Bee', 'Queen Bees'], F: ['Ant', 'Ants'], G: ['Grasshopper', 'Grasshoppers'], E: ['Spider', 'Spiders'],
    C: ['Beetle', 'Beetles'], J: ['Ladybug', 'Ladybugs'], R: ['Pillbug', 'Pillbugs'], M: ['Mosquito', 'Mosquitoes'],
    L: ['Dragonfly', 'Dragonflies'], B: ['Earthworm', 'Earthworms'], T: ['Centipede', 'Centipedes'], A: ['Cockroach', 'Cockroaches'],
    Y: ['Fly', 'Flies'], Q: ['Tick', 'Ticks']
  };
  // mesmo padrão do jogo.js (o que faltar no config.js)
  const PECAS_PT = {
    S: ['Abelha-rainha', 'Abelhas-rainhas', true], F: ['Formiga', 'Formigas', true], G: ['Gafanhoto', 'Gafanhotos', false],
    E: ['Aranha', 'Aranhas', true], C: ['Besouro', 'Besouros', false], J: ['Joaninha', 'Joaninhas', true],
    R: ['Tatuzinho', 'Tatuzinhos', false], M: ['Mosquito', 'Mosquitos', false], L: ['Libélula', 'Libélulas', true], B: ['Minhoca', 'Minhocas', true],
    T: ['Centopeia', 'Centopeias', true], A: ['Barata', 'Baratas', true], Y: ['Mosca', 'Moscas', true], Q: ['Carrapato', 'Carrapatos', false]
  };
  const CORES = { Branco: 'White', Preto: 'Black', Laranja: 'Orange', Amarelo: 'Yellow', Pulsar: 'Pulsar' };
  const NIVEIS = { Iniciante: 'Beginner', 'Fácil': 'Easy', Normal: 'Normal', 'Difícil': 'Hard', 'Impossível': 'Impossible', Agressivo: 'Aggressive' };

  // ================== frases exatas ==================
  const FRASES = {
    // ----- página e menu -----
    'Hexastra: duelo de bichos sem tabuleiro': 'Hexastra: a bug duel with no board',
    'Desfazer': 'Undo',
    'Desfazer a última jogada (Ctrl+Z)': 'Undo the last move (Ctrl+Z)',
    'Regras': 'Rules',
    'Som: com música': 'Sound: with music',
    'Som: sem música': 'Sound: no music',
    'Som: desligado': 'Sound: off',
    'Sua conta': 'Your account',
    'Entrar': 'Sign in',
    'Mostrar se cada jogada foi boa ou ruim': 'Show whether each move was good or bad',
    'Análise: sim': 'Analysis: on',
    'Análise: não': 'Analysis: off',
    'Trocar o cenário': 'Change the scenery',
    'Cenário': 'Scenery',
    'Novo jogo': 'New game',
    'Voltar': 'Back',
    'Começo (Home)': 'Start (Home)',
    'Voltar uma jogada (←)': 'Back one move (←)',
    'Tocar/pausar (espaço)': 'Play/pause (space)',
    'Avançar uma jogada (→)': 'Forward one move (→)',
    'Final (End)': 'End (End)',
    'Um duelo de bichos, sem tabuleiro.': 'A bug duel, with no board.',
    'Cerque {o:S} {S} rival pelos 6 lados.': 'Surround the rival {S} on all 6 sides.',
    'Partida online em andamento': 'Online match in progress',
    'Voltar para a partida': 'Back to the match',
    'Descartar': 'Discard',
    'Seu nick': 'Your nickname',
    'Como vão te chamar na vez': 'What the others will call you',
    'Entrar com Google': 'Sign in with Google',
    'Aprender a jogar': 'Learn to play',
    'Treino passo a passo: regras, movimentos e estratégia, com tarefas no tabuleiro': 'Step-by-step training: rules, moves and strategy, with tasks on the board',
    'Contra o computador': 'Against the computer',
    'Você contra a IA, em 3 níveis': 'You against the AI, in 3 levels',
    'Na mesma tela': 'Same screen',
    'Passem o aparelho a cada vez': 'Pass the device around each turn',
    'Online': 'Online',
    'Partida rápida ou salas com amigos e bots': 'Quick match or rooms with friends and bots',
    'Assistir': 'Watch',
    'O computador joga sozinho': 'The computer plays by itself',
    'Como jogar': 'How to play',
    'Voltar à partida': 'Back to the match',
    'Salas abertas': 'Open rooms',
    'Criar sala': 'Create room',
    'Jogar agora': 'Play now',
    'Partida rápida contra alguém do seu nível · 10 min cada · vale pontos ·': 'Quick match against someone at your level · 10 min each · counts for points ·',
    'Partida rápida contra alguém do seu nível': 'Quick match against someone at your level',
    'vale pontos': 'counts for points',
    'ranking': 'leaderboard',
    'Ranking': 'Leaderboard',
    'Procurando adversário…': 'Looking for an opponent…',
    'Jogar contra o bot': 'Play against the bot',
    'Cancelar': 'Cancel',
    'Procurando salas…': 'Looking for rooms…',
    'Senha da sala': 'Room password',
    'Senha para entrar': 'Password to join',
    'Não achou? Peça o link para quem criou a sala, ou': "Can't find it? Ask whoever created the room for the link, or",
    'crie a sua': 'create your own',
    'Jogo': 'Game',
    'Duelo': 'Duel',
    '1 contra 1': '1 vs 1',
    'Duplas': 'Doubles',
    '2 contra 2': '2 vs 2',
    'Todos contra Todos': 'Free-for-all',
    'Cada um por si': 'Every player for themselves',
    'Jogadores': 'Players',
    'Peças': 'Pieces',
    'Todas': 'All',
    'Personalizar': 'Customize',
    'Tempo de cada jogador': 'Time per player',
    'Sem limite': 'No limit',
    'Como no xadrez: o seu relógio só corre na sua vez. Se zerar, você perde.': 'Like in chess: your clock only runs on your turn. If it hits zero, you lose.',
    'Dificuldade': 'Difficulty',
    'Iniciante': 'Beginner',
    'Fácil': 'Easy',
    'Normal': 'Normal',
    'Difícil': 'Hard',
    'Impossível': 'Impossible',
    'Agressivo': 'Aggressive',
    'Joga para cercar a sua Rainha o mais rápido possível': 'Plays to surround your Queen as fast as possible',
    // bots com rosto, Clássico/Variantes e sala online
    'Clássico': 'Classic',
    'Variantes': 'Variants',
    'Duplas, Todos contra Todos': 'Doubles, Free-for-all',
    '3 ou 4 jogadores, cada um por si': '3 or 4 players, every player for themselves',
    'Modos da casa, com mais jogadores. Escolha um e ajuste o resto na tela anterior.': 'House modes, with more players. Pick one and set up the rest on the previous screen.',
    'Seis adversários, do Pedrinho ao Mestre Akira': 'Six opponents, from Pedrinho to Master Akira',
    'Mestre Akira': 'Master Akira',
    'Pedrinho tem 8 anos e está aprendendo agora. Erra bastante e deixa muita coisa passar.': 'Pedrinho is 8 and just learning. He makes lots of mistakes and misses a lot.',
    'Bia joga por diversão. Conhece as regras, mas se distrai e deixa brechas.': 'Bia plays for fun. She knows the rules, but gets distracted and leaves openings.',
    'Carlos joga no clube toda semana. Não perdoa erro bobo.': 'Carlos plays at the club every week. He punishes silly mistakes.',
    'Marina é campeã da cidade. Pensa várias jogadas à frente.': 'Marina is the city champion. She thinks several moves ahead.',
    'Mestre Akira joga há 50 anos. Quase nunca erra.': 'Master Akira has played for 50 years. He almost never makes a mistake.',
    'Rex, o Brigão, só quer cercar {o:S} {seu:S} {S}. Ataca sem parar, mesmo arriscando.': 'Rex the Brawler only wants to surround your {S}. He attacks nonstop, even when it is risky.',
    'Jogar de novo (trocar cores)': 'Play again (swap colors)',
    'Mesma sala e mesmas regras; as cores se revezam': 'Same room and rules; the colors rotate',
    'Trocar lados e regras': 'Change seats and rules',
    'Todos voltam para a sala (mesmo link) para trocar de lugar, times, bots e regras': 'Everyone goes back to the room (same link) to change seats, teams, bots and rules',
    'Pedido enviado: o anfitrião vai levar todos para a sala.': 'Request sent: the host will take everyone back to the room.',
    'Trocar de lugar': 'Swap seats',
    'Você joga com': 'You play as',
    'Sala': 'Room',
    'Nome da sala': 'Room name',
    'Senha (opcional)': 'Password (optional)',
    'Na sala você escolhe o seu lugar, chama amigos pelo link e completa as vagas com bots.': 'In the room you pick your seat, invite friends with the link and fill the empty seats with bots.',
    'Link da sala': 'Room link',
    'Copiar': 'Copy',
    'Jogar': 'Play',
    'Sala online': 'Online room',
    'Regras (só você muda)': 'Rules (only you can change them)',
    'Trocar nick': 'Change nickname',
    'Copiar link': 'Copy link',
    'Estou pronto': "I'm ready",
    'Iniciar partida': 'Start match',
    'Sair da sala': 'Leave room',
    'Objetivo': 'Goal',
    'Sua vez': 'Your turn',
    'As peças': 'The pieces',
    'Modos da casa DreamCode': 'DreamCode house modes',
    'Controles': 'Controls',
    'Entendi': 'Got it',
    'Aprender jogando': 'Learn by playing',
    'Escolher peças': 'Choose pieces',
    'Toque nos bichos para tirar ou colocar na partida. {O:S} {S} sempre entra.': 'Tap the bugs to take them out of the match or put them back. The {S} is always in.',
    'Só oficiais': 'Official only',
    'Sem expansões': 'No expansions',
    'Básico + fanmade': 'Basic + fanmade',
    'Pronto': 'Done',
    'Guarde suas vitórias e pontos e jogue a partida rápida contra alguém do seu nível.': 'Keep your wins and points and play quick matches against someone at your level.',
    'Seu nome': 'Your name',
    'Ver ranking': 'View leaderboard',
    'Sair da conta': 'Sign out',
    'Fechar': 'Close',
    'Pontos da partida rápida. Vencer quem tem mais pontos vale mais. Só vale quando os dois jogadores confirmam o mesmo resultado.': 'Quick match points. Beating someone with more points is worth more. It only counts when both players confirm the same result.',
    'Link do replay': 'Replay link',
    'Enviar': 'Share',
    'Jogar de novo': 'Play again',
    'Ver a mesa': 'View the board',
    'Copiar um link para assistir esta partida': 'Copy a link to watch this match',
    'Compartilhar replay': 'Share replay',
    'Voltar à sala': 'Back to the room',
    'Menu': 'Menu',
    'Seu navegador não conseguiu iniciar o 3D (WebGL).': 'Your browser could not start 3D (WebGL).',
    'Tente abrir no Chrome, Edge ou Opera atualizado.': 'Try opening it in an up-to-date Chrome, Edge or Opera.',
    'Jogo de estratégia grátis no navegador: cerque a Rainha rival pelos 6 lados. Contra o computador, na mesma tela ou online com amigos.': 'Free strategy game in your browser: surround the rival Queen on all 6 sides. Against the computer, on the same screen or online with friends.',
    'Cerque a Rainha rival pelos 6 lados. Jogue grátis no navegador, contra o computador ou com amigos.': 'Surround the rival Queen on all 6 sides. Play free in your browser, against the computer or with friends.',
    // cenários (fundos.js)
    'Espaço': 'Space', 'Mesa de madeira': 'Wooden table', 'Jardim': 'Garden', 'Lago': 'Lake', 'Pôr do sol': 'Sunset', 'Noite': 'Night',

    // ----- peças: o que cada uma faz (jogo.js INFO) -----
    'Anda 1 espaço, deslizando em volta do ninho. Se for cercad{o:S} pelos 6 lados, você perde. Não pode ser a sua 1ª peça e tem que entrar até a sua 4ª jogada; antes disso você não move peças.':
      "Moves 1 space, sliding around the nest. If it is surrounded on all 6 sides, you lose. It can't be your 1st piece and must come in by your 4th move; until then you can't move pieces.",
    'Anda quantos espaços quiser por fora do ninho, sempre encostad{o:F} nele. Não passa por frestas apertadas.':
      "Moves as many spaces as it likes around the outside of the nest, always touching it. It can't squeeze through tight gaps.",
    'Salta em linha reta por cima de uma ou mais peças emendadas e cai no primeiro espaço vazio depois da fila.':
      'Jumps in a straight line over one or more pieces in a row and lands on the first empty space after the row.',
    'Anda exatamente 3 espaços pela borda do ninho, sem voltar para onde saiu e sem passar por cima de peças.':
      'Moves exactly 3 spaces along the edge of the nest, without going back to where it started and without passing over pieces.',
    'Anda 1 espaço e pode subir em cima de outra peça (cobre e trava a de baixo) ou descer para um espaço vazio ao lado. Não passa entre duas pilhas da altura dele ou mais altas.':
      "Moves 1 space and can climb on top of another piece (covering and pinning the one below) or climb down into an empty space next to it. It can't pass between two stacks as tall as it or taller.",
    '3 passos: 2 por cima de outras peças e 1 descendo para um espaço vazio.':
      '3 steps: 2 over other pieces and 1 down into an empty space.',
    'Ou anda 1 espaço deslizando, ou fica parad{o:R} e muda uma peça vizinha (sozinha no chão) para outro espaço vazio em volta {dele:R}, sem partir o ninho. Clique {nele:R}, depois na peça marcada e no lugar novo dela.':
      'Either moves 1 space sliding, or stays put and moves a neighboring piece (alone on the ground) to another empty space around it, without splitting the nest. Click it, then the highlighted piece and then its new spot.',
    'Na sua vez, copia o movimento de qualquer peça encostada {nele:M} (menos outr{o:M} {M}). Copia também os poderes ({R}, {T}, {Q}). Copiando {um:Y} {Y}, anda 2 espaços, ou 1 junto com {um:Y} {Y} sua. Encostad{o:M} n{o:B} {B}, na sua vez também vira {B}. Em cima do ninho, anda como {C}.':
      'On your turn, copies the movement of any piece touching it (except another {M}). It also copies powers ({R}, {T}, {Q}). Copying {a:Y} {Y}, it moves 2 spaces, or 1 together with one of your {Y+}. Touching {a:B} {B}, on your turn it also becomes {a:B} {B}. On top of the nest, it moves like {a:C} {C}.',
    'Voa por cima do ninho e para exatamente 2 espaços à frente: em cima de uma peça (prende a de baixo) ou no chão encostad{o:L} no ninho.':
      'Flies over the nest and stops exactly 2 spaces ahead: on top of a piece (pinning the one below) or on the ground touching the nest.',
    'Fica parad{o:T} e troca de lugar com uma peça vizinha do chão, sem nada em cima, de qualquer cor (vale mesmo em fresta apertada e segurando o ninho). As duas ficam tontas na jogada seguinte. Só anda 1 espaço deslizando se não tiver com quem trocar.':
      'Stays put and swaps places with a neighboring piece on the ground, with nothing on top, of any color (it works even in a tight gap and while holding the nest). Both are dazed on the next turn. It only slides 1 space if it has no one to swap with.',
    'Sobe numa peça sua encostada, anda quantos espaços quiser só por cima de pilhas com peça sua no topo e desce num espaço vazio. Nunca termina em cima do ninho.':
      'Climbs onto one of your pieces it touches, moves as many spaces as it likes only over stacks topped by your pieces and climbs down into an empty space. It never ends on top of the nest.',
    'Anda exatamente 2 espaços, sem voltar. Pode passar por cima das peças no caminho, mas tem que terminar no chão (nunca para em cima de peça). Com duas {Y+} na mesa, pode mover cada uma 1 espaço na mesma vez.':
      'Moves exactly 2 spaces, without going back. It can pass over the pieces on the way, but must end on the ground (it never stops on top of a piece). With two {Y+} on the table, you can move each one 1 space in the same turn.',
    'Ou anda 1 espaço deslizando, ou fica parad{o:Q} e faz uma jogada completa com uma peça rival encostada {nele:Q}, com o movimento e o poder dela. A peça controlada fica tonta na jogada seguinte.':
      "Either moves 1 space sliding, or stays put and makes a full move with a rival piece touching it, using that piece's movement and power. The controlled piece is dazed on the next turn.",
    'Anda 1 espaço, deslizando. Peças rivais encostadas {nele:B} não se movem ({o:S} {S} rival escapa). {C} ou {L} em cima {dele:B} desfaz o nó.':
      "Moves 1 space, sliding. Rival pieces touching it can't move (the rival {S} escapes). A {C} or {L} on top of it undoes the knot.",
    'Neutro. Fica no centro e nunca se move. Conta para cercar {um:S} {S}.': 'Neutral. It sits in the center and never moves. It counts toward surrounding {a:S} {S}.',

    // ----- por que a peça não se mexe -----
    'Essa peça está segurando o ninho: se sair, ele se parte em dois.': 'This piece is holding the nest together: if it leaves, the nest splits in two.',
    'Presa: tem {um:B} {B} rival encostad{o:B} nela.': 'Pinned: a rival {B} is touching it.',
    'Enquanto {o:S} {seu:S} {S} não estiver na mesa, você só pode colocar peças.': 'Until your {S} is on the table, you can only place pieces.',
    'Peça morta: não tem dono e ninguém move.': 'Dead piece: it has no owner and nobody can move it.',
    'Essa peça foi mexida por um poder na última jogada: ela não se mexe nesta.': "This piece was moved by a power on the last move: it can't move on this one.",
    'Como não pode sair do lugar, só poderia usar o poder parado, e agora nenhuma peça vizinha serve para isso.': "Since it can't leave its spot, it could only use its power while staying put, and right now no neighboring piece can be used for that.",
    '{O:M} {M} copia quem encosta {nele:M}, e agora só encosta em outr{o:M} {M}.': 'The {M} copies whoever touches it, and right now it only touches another {M}.',
    'Não tem para onde ir: os espaços em volta estão ocupados ou apertados demais para ela passar.': 'It has nowhere to go: the spaces around it are taken or too tight for it to get through.',
    'O Tatuzinho só leva peça sozinha no chão, sem nada em cima.': 'The {R} only carries a piece that is alone on the ground, with nothing on top.',
    'Peça morta não pode ser levada.': "A dead piece can't be carried.",
    'Essa peça está presa por {um:B} {B} rival encostad{o:B} nela.': 'This piece is pinned by a rival {B} touching it.',
    'Essa peça se mexeu na última jogada (de quem jogou logo antes de você). Só dá para levar a partir da próxima.': 'This piece moved on the last move (by whoever played right before you). It can only be carried from the next one on.',
    'Duas pilhas altas dos lados fecham a passagem por cima do Tatuzinho.': 'Two tall stacks on the sides block the way over the {R}.',
    'Não tem espaço vazio em volta do Tatuzinho para deixar a peça.': 'There is no empty space around the {R} to drop the piece.',
    '{O:R} {R} não pode levar essa peça porque:': "The {R} can't carry this piece because:",
    'Essa peça não pode se mexer porque:': "This piece can't move because:",
    'Por que essa peça não se mexe:': "Why this piece can't move:",

    // ----- avisos da partida -----
    'Agora é obrigatório colocar {o:S} segund{o:S} {S} do time.': "Now you must place the team's second {S}.",
    'Esta é a sua 4ª jogada: {o:S} {S} tem que entrar agora.': 'This is your 4th move: the {S} must come in now.',
    '{O:S} {S} não pode ser a sua primeira peça. Coloque outro bicho antes.': "The {S} can't be your first piece. Place another bug first.",
    'Não há espaço livre para colocar bichos agora.': 'There is no free space to place bugs right now.',
    'Trocar de lugar': 'Swap places',
    'Mudar essa peça de lugar': 'Move this piece elsewhere',
    'Controlar essa peça': 'Control this piece',
    'Andar 1 casa e mover outr{o:Y} {Y}': 'Move 1 space and move the other {Y}',
    'Subir em cima': 'Climb on top',
    'Mover para cá': 'Move here',
    'Mostrar ou esconder as peças': 'Show or hide the pieces',
    'Ver o que a peça faz': 'See what the piece does',
    'eliminado': 'eliminated',
    'computador': 'computer',
    'Computador': 'Computer',
    'você': 'you',
    'Você': 'You',
    'rival': 'rival',
    'seu time': 'your team',
    'adversários': 'opponents',
    'você + computador': 'you + computer',
    'Hexastra': 'Hexastra',
    'Fim de jogo': 'Game over',
    'Treino': 'Training',
    'Sua jogada': 'Your move',
    'Coloque {o:S} segund{o:S} {S} do time': "Place the team's second {S}",
    '4ª jogada: coloque {o:S} {seu:S} {S}': '4th move: place your {S}',
    'Controlando a peça rival: escolha a jogada dela': 'Controlling the rival piece: choose its move',
    'Escolha para onde mover, ou clique numa peça marcada para usar o poder': 'Choose where to move, or click a highlighted piece to use the power',
    'Escolha para onde mover': 'Choose where to move',
    'Escolha a outr{o:Y} {Y} que anda 1 casa': 'Choose the other {Y} that moves 1 space',
    'Escolha a casa d{o:Y} outr{o:Y} {Y}': "Choose the other {Y}'s space",
    'Escolha a casa d{o:Y} outr{o:Y} {Y} (ou clique na primeira de novo para parar ali)': "Choose the other {Y}'s space (or click the first one again to stop there)",
    'Coloque um bicho novo ou mova um dos seus': 'Place a new bug or move one of yours',
    'A mesma posição se repetiu 3 vezes.': 'The same position came up 3 times.',
    'Ninguém tem mais jogadas.': 'Nobody has any moves left.',
    'Fim do replay.': 'End of replay.',
    'Este link de replay está incompleto.': 'This replay link is incomplete.',
    'Pausar': 'Pause',
    'Tocar': 'Play',
    'Sem internet: a jogada vai quando a conexão voltar.': 'No internet: your move will be sent when the connection is back.',
    'Como jogar no celular:': 'How to play on a phone:',
    'Toque num bicho da reserva e depois numa casa acesa para colocar.': 'Tap a bug in your reserve and then a lit space to place it.',
    'Toque numa peça sua para ver para onde ela anda.': 'Tap one of your pieces to see where it can go.',
    'Toque no seu nome, embaixo, para abrir ou fechar a reserva.': 'Tap your name, at the bottom, to open or close your reserve.',
    'O i piscando mostra o que a peça escolhida faz.': 'The blinking i shows what the chosen piece does.',

    // ----- análise das jogadas -----
    'Brilhante': 'Brilliant',
    'Ótima': 'Great',
    'Melhor jogada': 'Best move',
    'Excelente': 'Excellent',
    'Boa': 'Good',
    'Jogada forçada': 'Forced move',
    'Imprecisão': 'Inaccuracy',
    'Erro': 'Mistake',
    'Capivarada': 'Blunder',
    'Vitória garantida: o rival não escapa mais!': "Guaranteed win: the rival can't escape anymore!",
    'Não tinha mais saída: qualquer jogada perdia.': 'There was no way out: every move lost.',
    'Era a única jogada possível.': 'It was the only possible move.',
    'A única jogada que segura a partida, e difícil de ver!': 'The only move that holds the game, and a hard one to see!',
    'A única jogada boa aqui. As outras eram bem piores.': 'The only good move here. The others were much worse.',
    'Travou uma peça do rival.': 'Locked a rival piece.',
    'Deu espaço para {o:S} {seu:S} {S}.': 'Gave your {S} some room.',
    'A mesma jogada que o computador faria.': 'The same move the computer would make.',
    'Quase a melhor.': 'Almost the best.',
    'Dava para cercar {o:S} {S} rival agora mesmo!': 'You could have surrounded the rival {S} right now!',
    'Você tinha vitória garantida e deixou escapar.': 'You had a guaranteed win and let it slip.',
    'O rival cerca {o:S} {seu:S} {S} na próxima jogada!': 'The rival surrounds your {S} on the next move!',
    'Agora o rival tem vitória garantida.': 'Now the rival has a guaranteed win.',
    'Essa jogada deixou uma peça sua travada.': 'This move left one of your pieces locked.',
    'Você travou uma peça sua.': 'You locked one of your own pieces.',
    'Soltou uma peça rival que estava travada.': 'Freed a rival piece that was locked.',
    'A melhor jogada encostava mais uma peça n{o:S} {S} rival.': 'The best move put one more piece against the rival {S}.',
    'A melhor jogada travava uma peça do rival.': 'The best move locked a rival piece.',
    'A melhor jogada dava mais espaço para {o:S} {seu:S} {S}.': 'The best move gave your {S} more room.',
    'Havia uma jogada mais forte.': 'There was a stronger move.',

    // ----- fim de jogo -----
    'Empate': 'Draw',
    '{S+} dos dois lados foram cercad{o:S}s na mesma jogada.': "Both sides' {S+} were surrounded on the same move.",
    'Os últimos jogadores foram eliminados na mesma jogada.': 'The last players were eliminated on the same move.',
    'Vitória!': 'Victory!',
    'Derrota…': 'Defeat…',
    'Você foi o último com {o:S} {S} livre.': 'You were the last one with a free {S}.',
    '{O:S} {S} do seu time foi cercad{o:S} pelos 6 lados.': "Your team's {S} was surrounded on all 6 sides.",
    'O seu tempo acabou.': 'Your time ran out.',
    'Procurar outro': 'Find another',

    // ----- menu: jogo, peças, lados -----
    'Um contra um. Vence quem cercar {o:S} {S} rival primeiro.': 'One on one. Whoever surrounds the rival {S} first wins.',
    'Dois times de 2, peças em dobro e 2 {S+} por time. Basta {um:S} {S} cercad{o:S} para o time perder. Ordem: Branco 1, Preto 1, Branco 2, Preto 2. Parceiros não combinam jogadas.':
      "Two teams of 2, double the pieces and 2 {S+} per team. One surrounded {S} is enough for the team to lose. Order: White 1, Black 1, White 2, Black 2. Partners can't plan moves together.",
    'Cada um por si. Quem tiver {o:S} {S} cercad{o:S} sai e as peças dele ficam na mesa como peças mortas. Vence o último com {o:S} {S} livre.':
      'Every player for themselves. Whoever gets their {S} surrounded is out, and their pieces stay on the table as dead pieces. The last one with a free {S} wins.',
    'Todas as peças': 'All pieces',
    'fanmade': 'fanmade',
    'expansão': 'expansion',
    'começa': 'goes first',

    // ----- conta e ranking -----
    'Minha conta': 'My account',
    'pontos': 'points',
    'partidas': 'games',
    'vitórias': 'wins',
    'derrotas': 'losses',
    'Sem conexão com o servidor.': 'No connection to the server.',
    'Carregando…': 'Loading…',
    'Não deu para carregar o ranking.': "Couldn't load the leaderboard.",
    'Ninguém jogou a partida rápida ainda. Seja o primeiro!': 'Nobody has played a quick match yet. Be the first!',
    'Entre com o Google para jogar a partida rápida.': 'Sign in with Google to play quick matches.',

    // ----- partida rápida e pontos -----
    'Partida rápida': 'Quick match',
    'Os jogadores não viram o mesmo resultado. Esta partida não foi contada.': 'The players did not see the same result. This match was not counted.',
    'Conferindo o resultado com o outro jogador…': 'Checking the result with the other player…',
    'Conferindo o resultado com os outros jogadores…': 'Checking the result with the other players…',
    'Ninguém mais ficou na partida para conferir o resultado.': 'Nobody else stayed in the match to check the result.',
    'O adversário abandonou a partida.': 'Your opponent abandoned the match.',
    'Conferindo o resultado para os pontos…': 'Checking the result for the points…',
    'Esta partida não valeu pontos: o adversário não registrou a partida.': "This match didn't count for points: your opponent didn't record it.",
    'Não deu para gravar o resultado agora. O jogo tenta de novo na próxima vez que você abrir.': "Couldn't save the result right now. The game will try again the next time you open it.",
    'O adversário ainda não confirmou o resultado. Se ele não voltar, seus pontos entram em até 30 minutos.': "Your opponent hasn't confirmed the result yet. If they don't come back, your points will be added within 30 minutes.",
    'O adversário ainda não confirmou o resultado. Os pontos só mudam quando ele confirmar.': "Your opponent hasn't confirmed the result yet. Points only change once they confirm.",
    'Os dois jogadores não gravaram o mesmo resultado: a partida não valeu pontos.': "The two players didn't record the same result: the match didn't count for points.",
    'Empate confirmado pelos dois: seus pontos continuam os mesmos.': 'Draw confirmed by both: your points stay the same.',
    'Não deu para gravar os pontos agora. O jogo tenta de novo na próxima vez que você abrir.': "Couldn't save the points right now. The game will try again the next time you open it.",
    'Não deu para entrar na fila. Confira a internet.': "Couldn't join the queue. Check your internet.",
    'Ninguém apareceu ainda…': 'Nobody has shown up yet…',

    // ----- salas online -----
    'Não deu para carregar a lista de salas.': "Couldn't load the room list.",
    'Nenhuma sala aberta agora. Crie uma!': 'No open rooms right now. Create one!',
    'Peças personalizadas': 'Custom pieces',
    'Sala com senha': 'Password-protected room',
    '3 ou 4 jogadores': '3 or 4 players',
    'Sem limite de tempo': 'No time limit',
    'Esperando jogador…': 'Waiting for a player…',
    'Vaga livre': 'Open seat',
    'Bot': 'Bot',
    'Anfitrião': 'Host',
    '✓ Pronto': '✓ Ready',
    'Não está pronto': 'Not ready',
    'Tirar o bot': 'Remove the bot',
    'Tirar da sala': 'Remove from the room',
    'Trocar com o bot': 'Swap with the bot',
    'Sentar aqui': 'Sit here',
    'Pôr bot:': 'Add bot:',
    'Esperando 1 jogador entrar. Mande o link ou espere aparecerem pela lista.': 'Waiting for 1 player to join. Send the link or wait for people to show up from the list.',
    'Esperando 1 jogador ficar pronto.': 'Waiting for 1 player to get ready.',
    'Esperando o anfitrião iniciar (ou mais alguém entrar).': 'Waiting for the host to start (or for someone else to join).',
    'Todos prontos! Pode iniciar a partida.': 'Everyone is ready! You can start the match.',
    'Todos prontos! Esperando o anfitrião iniciar.': 'Everyone is ready! Waiting for the host to start.',
    'Cancelar pronto': 'Not ready',
    'Tem gente demais para esse jogo: tire alguém da sala antes.': 'Too many people for this game: remove someone from the room first.',
    'Tirar o jogador da sala?': 'Remove the player from the room?',
    'Você saiu da sala.': 'You left the room.',
    'Copiado!': 'Copied!',
    'Copie o link': 'Copy the link',
    'Trocado!': 'Changed!',
    'Quem criou a sala tirou você da sala.': 'The room creator removed you from the room.',
    'Você entrou na sala.': 'You joined the room.',
    'Essa sala já está cheia ou a partida já começou.': 'This room is already full or the match has already started.',
    'O adversário saiu da partida.': 'Your opponent left the match.',
    'Adversário encontrado! Preparando a partida…': 'Opponent found! Getting the match ready…',
    'Criando a sala…': 'Creating the room…',
    'Não deu para carregar o modo online. Confira a internet.': "Couldn't load online mode. Check your internet.",
    'Esperando o adversário entrar…': 'Waiting for your opponent to join…',
    'O adversário não entrou. Procurando outro…': "Your opponent didn't join. Looking for another…",
    'Não deu para criar a sala. Confira a internet e tente de novo.': "Couldn't create the room. Check your internet and try again.",
    'Entrando na sala…': 'Joining the room…',
    'Não deu para entrar: a sala não respondeu. Confira a internet e tente de novo.': "Couldn't join: the room didn't respond. Check your internet and try again.",
    'O adversário não respondeu. Procurando outro…': "Your opponent didn't respond. Looking for another…",
    'Senha errada. Digite de novo.': 'Wrong password. Try again.',
    'Essa sala tem senha. Digite para entrar.': 'This room has a password. Enter it to join.',
    'Essa sala não está respondendo. Tente de novo daqui a pouco.': "This room isn't responding. Try again in a little while.",
    'Sala não encontrada: ela fechou ou a partida já começou.': 'Room not found: it was closed or the match already started.',
    'Quem criou a sala saiu. Escolha outra sala.': 'The room creator left. Choose another room.',
    'Voltando para a partida…': 'Returning to the match…',
    'Não deu para voltar: confira a internet e tente de novo.': "Couldn't return: check your internet and try again.",
    'Essa partida não existe mais.': 'This match no longer exists.',
    'Você voltou para a partida.': "You're back in the match.",
    'A partida ainda não acabou. Voltar todos para a sala?': "The match isn't over yet. Take everyone back to the room?",
    'Hexastra: replay': 'Hexastra: replay',
    'Olha essa partida de Hexastra!': 'Check out this Hexastra match!',

    // ----- histórico, perfil, ligas, revanche, reações, ao vivo -----
    'Ao vivo': 'Live',
    'Procurando partidas…': 'Looking for matches…',
    'Partidas acontecendo agora. Você assiste sem atrapalhar. Salas com senha não aparecem.': 'Matches going on right now. You watch without getting in the way. Password-protected rooms are not shown.',
    'Últimas partidas online': 'Latest online matches',
    'Mandar uma reação': 'Send a reaction',
    'Revanche': 'Rematch',
    'Aceitar revanche': 'Accept rematch',
    'Preparando a revanche…': 'Setting up the rematch…',
    'Esperando o adversário…': 'Waiting for your opponent…',
    'O adversário saiu': 'Your opponent left',
    'O adversário quer revanche!': 'Your opponent wants a rematch!',
    'Diamante': 'Diamond', 'Platina': 'Platinum', 'Ouro': 'Gold', 'Prata': 'Silver', 'Bronze': 'Bronze',
    'Vitória': 'Win',
    'Derrota': 'Loss',
    'anulada': 'void',
    'Os jogadores não viram o mesmo resultado': 'The players did not see the same result',
    'Pontos ainda não confirmados': 'Points not confirmed yet',
    'Replay': 'Replay',
    'Assistir esta partida (abre em outra aba)': 'Watch this match (opens in a new tab)',
    'Não deu para carregar as partidas.': "Couldn't load the matches.",
    'Nenhuma partida online ainda.': 'No online matches yet.',
    'Não deu para abrir esse perfil.': "Couldn't open this profile.",
    '👍 Boa!': '👍 Nice!', '😮 Uau!': '😮 Wow!', '😅 Ops…': '😅 Oops…', '🤔 Hmm…': '🤔 Hmm…', '😂 kkk': '😂 lol', '🤝 GG': '🤝 GG',
    '🔔 Mostrar reações dos outros': "🔔 Show the others' reactions",
    '🔕 Esconder reações dos outros': "🔕 Hide the others' reactions",
    'Calma! Espere um pouco para mandar outra reação.': 'Easy! Wait a moment before sending another reaction.',
    'Não deu para carregar as partidas ao vivo.': "Couldn't load the live matches.",
    'Nenhuma partida acontecendo agora.': 'No matches going on right now.',
    'Abrindo a partida…': 'Opening the match…',
    'Não deu para abrir a partida. Confira a internet.': "Couldn't open the match. Check your internet.",
    'Essa partida já acabou.': 'This match is already over.',
    'Você está assistindo. Os jogadores não veem você.': "You're watching. The players can't see you.",
    'A partida acabou e os jogadores voltaram para a sala.': 'The match ended and the players went back to the room.',
    // pré-jogada e chat online
    'Pré-jogada pronta: vai sozinha na sua vez (Esc cancela)': 'Premove set: it plays itself on your turn (Esc cancels)',
    'Pré-jogada: escolha a casa (Esc cancela)': 'Premove: choose the space (Esc cancels)',
    'Mostrar ou esconder o chat': 'Show or hide the chat',
    'Escreva e aperte Enter': 'Type and press Enter',
    'Mensagem do chat': 'Chat message',
    'Só os jogadores escrevem aqui': 'Only the players can write here',
    'Calma! Espere um pouco para mandar outra mensagem.': 'Easy! Wait a moment before sending another message.',
    'Não deu para mandar a mensagem.': "Couldn't send the message.",

    // ----- treino: painel -----
    'Primeiros passos': 'First steps',
    'A sua vez': 'Your turn',
    'Como cada bicho anda': 'How each bug moves',
    'Regras do movimento': 'Movement rules',
    'Estratégia': 'Strategy',
    'Avançado: peças extras': 'Advanced: extra pieces',
    'Ver todas as lições': 'See all lessons',
    'Lições': 'Lessons',
    'Esconder o texto': 'Hide the text',
    'Sair do treino': 'Leave training',
    '▶ Ver demonstração': '▶ Watch demo',
    '↺ Recomeçar': '↺ Restart',
    'Próxima ›': 'Next ›',
    'Próxima lição ›': 'Next lesson ›',
    'Pular ›': 'Skip ›',
    'Jogar contra o computador (Fácil)': 'Play against the computer (Easy)',
    'Agora é a sua vez.': "Now it's your turn.",
    'Não foi isso. Tente de novo.': "That's not it. Try again.",
    'Muito bem!': 'Well done!',
    'Boa!': 'Nice!',
    // o que cada bicho acabou de fazer (lição de brincar)
    '{O:S} {S} deslizou 1 casa pelo chão.': 'The {S} slid 1 space along the ground.',
    '{O:F} {F} deslizou pelo chão, contornando o ninho.': 'The {F} slid along the ground, going around the nest.',
    '{O:E} {E} deslizou exatamente 3 casas.': 'The {E} slid exactly 3 spaces.',
    '{O:G} {G} pulou em linha reta por cima das peças.': 'The {G} jumped in a straight line over the pieces.',
    '{O:C} {C} andou 1 casa.': 'The {C} moved 1 space.',
    '{O:C} {C} subiu em cima de outra peça. A de baixo ficou presa.': 'The {C} climbed on top of another piece. The one below is now pinned.',
    // mensagens de erro das tarefas
    'Ainda falta um lado. Leve {o:F} {F} até a casa dourada.': 'One side is still missing. Take the {F} to the golden space.',
    'Use {o:F} {F} da ponta esquerda.': 'Use the {F} on the far left.',
    'Dessa vez é para colocar {o:F} {F} da reserva.': 'This time, place the {F} from the reserve.',
    'Na 4ª jogada só vale {o:S} {S}.': 'On the 4th move only the {S} is allowed.',
    'Mova {o:S} {S} até a casa dourada.': 'Move the {S} to the golden space.',
    'Leve {o:F} {F} até a casa dourada, do outro lado.': 'Take the {F} to the golden space, on the other side.',
    'Conte 3 casas a partir d{o:E} {E}, seguindo os pontinhos.': 'Count 3 spaces from the {E}, following the dots.',
    '{O:G} {G} pula a fila toda e cai na 1ª casa vazia.': 'The {G} jumps the whole row and lands on the 1st empty space.',
    'Suba em cima d{o:F} {F} pret{o:F} (casa dourada).': 'Climb on top of the black {F} (golden space).',
    'Essa peça não entrou no buraco. Quem anda pelo chão não passa pela passagem apertada.': "That piece didn't get into the hole. Ground walkers can't get through the tight gap.",
    'Leve {o:S} {S} até a casa dourada.': 'Take the {S} to the golden space.',
    'Suba em cima d{o:C} {C} pret{o:C}, na casa dourada.': 'Climb on top of the black {C}, on the golden space.',
    '{O:F} {F} pret{o:F} ainda tem por onde sair.': 'The black {F} still has a way out.',
    'Voe 2 casas para a frente e pouse em cima d{o:F} {F}.': 'Fly 2 spaces forward and land on top of the {F}.',
    'Leve {o:J} {J} para o buraco (casa dourada).': 'Take the {J} into the hole (golden space).',
    'Pule a fila com {o:M} {M} até a casa dourada.': 'Jump the row with the {M} to the golden space.',
    'Clique n{o:R} {R}, depois n{o:F} {F} pret{o:F}, depois na casa dourada.': 'Click the {R}, then the black {F}, then the golden space.',
    'Leve {o:B} {B} até a casa dourada, encostad{o:B} n{o:F} {F}.': 'Take the {B} to the golden space, touching the {F}.',
    'Clique n{o:T} {T} e depois n{o:F} {F} pret{o:F}.': 'Click the {T} and then the black {F}.',
    'Passe por cima das suas peças e desça na casa dourada.': 'Go over your own pieces and climb down on the golden space.',
    'Leve {o:Y} {Y} para o buraco (casa dourada): 1 passo subindo na peça e 1 descendo.': 'Take the {Y} into the hole (golden space): 1 step up onto the piece and 1 down.',
    'Essa foi uma {Y} sozinha. Escolha a opção de mover as duas.': 'That was a single {Y}. Choose the option to move both.',
    'Use o poder: clique n{o:Q} {Q} e depois n{o:G} {G} pret{o:G}.': 'Use the power: click the {Q} and then the black {G}.'
  };

  // frases que mudam conforme o lugar (seletor -> frases)
  const ESCOPO = [
    ['#onLista, #entrarBox', { 'Entrar': 'Join' }],
    // histórico: V/D/E (vitória, derrota, empate) viram W/L/D
    ['.hl .r', { V: 'W', D: 'L', E: 'D' }]
  ];

  // ================== frases montadas por concatenação ==================
  const PADROES = [
    // vez, relógio, replay, treino
    ['Jogada {#n} de {#n}', 'Move $1 of $2'],
    ['{#n} pré-jogadas na fila, uma por vez (Esc cancela)', '$1 premoves queued, one per turn (Esc cancels)'],
    ['Limite de {#n} pré-jogadas.', 'Limit of $1 premoves.'],
    ['{#n} de {#n}', '$1 of $2'],
    ['Replay: vez de {#N}', "Replay: $1's turn"],
    ['Vez de {#N}', "$1's turn"],
    ['Clique na peça de novo para confirmar ({#n})', 'Click the piece again to confirm ($1)'],
    ['{#N} está pensando…', '$1 is thinking…'],
    ['Escolha onde colocar: {#P}', 'Choose where to place: $1'],
    ['Escolha onde deixar a peça, em volta {=do|da} {#P}', 'Choose where to drop the piece, around the $1'],
    ['{#P} (peça morta)', '$1 (dead piece)'],
    ['{#N} ficou sem tempo!', '$1 ran out of time!'],
    ['{#N} foram eliminados! As peças viram peças mortas.', '$1 were eliminated! Their pieces become dead pieces.'],
    ['{#N} foi eliminado! As peças viram peças mortas.', '$1 was eliminated! Their pieces become dead pieces.'],
    ['{#N} não tem jogadas e passa a vez.', '$1 has no moves and passes.'],
    ['{#N} voltou.', '$1 is back.'],
    ['{#N} desconectou. Se voltar, a partida continua.', '$1 disconnected. If they come back, the match goes on.'],
    ['{#N} saiu da partida.', '$1 left the match.'],
    // análise
    ['{O:S} {S} rival agora tem {#n} vizinhos.', 'The rival {S} now has $1 neighbors.'],
    ['Travou {#n} peças do rival.', 'Locked $1 rival pieces.'],
    ['{O:S} {seu:S} {S} ficou com {#n} vizinhos. Perigo!', 'Your {S} now has $1 neighbors. Danger!'],
    ['Você travou {#n} peças suas.', 'You locked $1 of your own pieces.'],
    ['Melhor era {#T}.', 'The best move was to $1.'],
    ['colocar {=um|uma} {#P}', 'place $a1 $1'],
    ['colocar {=um|uma} {#P} encostando n{o:S} {S} rival', 'place $a1 $1 touching the rival {S}'],
    ['colocar {=um|uma} {#P} para cima d{o:S} {S} rival', 'place $a1 $1 on top of the rival {S}'],
    ['mover {=o|a} {#P}', 'move the $1'],
    ['mover {=o|a} {#P} encostando n{o:S} {S} rival', 'move the $1 next to the rival {S}'],
    ['mover {=o|a} {#P} para cima d{o:S} {S} rival', 'move the $1 on top of the rival {S}'],
    ['Sua precisão: {#n}%', 'Your accuracy: $1%'],
    ['Sua precisão: {#n}% ({#T})', 'Your accuracy: $1% ($2)'],
    ['Precisão do {#N}: {#n}%', "$1's accuracy: $2%"],
    ['Precisão do {#N}: {#n}% ({#T})', "$1's accuracy: $2% ($3)"],
    ['1 brilhante', '1 brilliant move'],
    ['{#n} brilhantes', '$1 brilliant moves'],
    ['1 erro', '1 mistake'],
    ['{#n} erros', '$1 mistakes'],
    ['1 capivarada', '1 blunder'],
    ['{#n} capivaradas', '$1 blunders'],
    // fim de jogo
    ['{#N} venceu!', '$1 wins!'],
    ['{#N} foi o último com {o:S} {S} livre.', '$1 was the last one with a free {S}.'],
    ['{O:S} {S} do {#N} foi cercad{o:S} pelos 6 lados.', "$1's {S} was surrounded on all 6 sides."],
    ['{O:S} {S} de {#N} foi cercad{o:S} pelos 6 lados.', "$1's {S} was surrounded on all 6 sides."],
    ['Você cercou {um:S} {S} do {#N} pelos 6 lados.', "You surrounded one of the $1's {S+} on all 6 sides."],
    ['Você cercou {o:S} {S} de {#N} pelos 6 lados.', "You surrounded $1's {S} on all 6 sides."],
    ['{#N} cercou {o:S} {seu:S} {S} pelos 6 lados.', '$1 surrounded your {S} on all 6 sides.'],
    ['O tempo do {#N} acabou.', "The $1's time ran out."],
    ['O tempo de {#N} acabou.', "$1's time ran out."],
    // menu
    ['Personalizado ({#n} bichos)', 'Custom ($1 bugs)'],
    ['Todos os {#n} bichos, incluindo os criados pela casa (fanmade).', 'All $1 bugs, including the house-made ones (fanmade).'],
    ['Na partida: {#T}.', 'In the match: $1.'],
    ['{#n} por jogador', '$1 per player'],
    ['{#N} (começa)', '$1 (goes first)'],
    ['{#n} min', '$1 min'],
    ['{#n} min cada', '$1 min each'],
    // conta, ranking, pontos
    ['Não deu para entrar: {#R}', "Couldn't sign in: $1"],
    ['Partida rápida: {#T}', 'Quick match: $1'],
    ['Resultado conferido: os {#n} jogadores viram a mesma partida.', 'Result verified: all $1 players saw the same match.'],
    ['Resultado conferido por {#n} dos {#n} jogadores (os outros saíram).', 'Result verified by $1 of the $2 players (the others left).'],
    ['Resultado confirmado pelos dois. Pontos: {#n} ({#R})', 'Result confirmed by both. Points: $1 ($2)'],
    ['{#n} vitórias', '$1 wins'],
    ['{#n} derrotas', '$1 losses'],
    ['{#n}º', '$o1'],
    // salas
    ['{#n}/{#n} jogadores', '$1/$2 players'],
    ['{#n} jogadores', '$1 players'],
    ['Digite a senha da sala "{#R}".', 'Enter the password for room "$1".'],
    ['Peças: {#T}', 'Pieces: $1'],
    ['Código {#R}', 'Code $1'],
    ['Ir para o time {#N}', 'Join the $1 team'],
    ['Jogar com {#N}', 'Play as $1'],
    ['Adicionar bot {#T}', 'Add $1 bot'],
    ['Variantes: {#T}', 'Variants: $1'],
    ['você + {#N}', 'you + $1'],
    ['{#N} chamou todos para a sala.', '$1 called everyone back to the room.'],
    ['Esperando {#n} jogadores entrarem. Mande o link ou espere aparecerem pela lista.', 'Waiting for $1 players to join. Send the link or wait for people to show up from the list.'],
    ['Esperando {#n} jogadores ficarem prontos.', 'Waiting for $1 players to get ready.'],
    ['Dá para começar com {#n} jogadores ou esperar mais alguém.', 'You can start with $1 players or wait for someone else.'],
    ['Tirar {#N} da sala?', 'Remove $1 from the room?'],
    ['Sala "{#R}" criada.', 'Room "$1" created.'],
    // histórico, perfil, ao vivo
    ['contra {#N}', 'vs $1'],
    ['Ver o perfil de {#N}', "View $1's profile"],
    ['começou há {#n} min', 'started $1 min ago'],
    // treino
    ['{O:S} {S} continua com {#n} vizinhos. Tente mover {ele:S}.', 'The {S} still has $1 neighbors. Try moving it.'],
    ['{#X} Agora tente outro bicho.', '$1 Now try another bug.'],
    // título da análise ("Branco: Ótima") - por último
    ['{#N}: {#T}', '$1: $2']
  ];

  // ================== textos com HTML (manual em index.html) ==================
  const HTML = {
    // manual "Como jogar" (index.html)
    'Hexastra não tem tabuleiro: as peças formam o <b>ninho</b> em cima da mesa, e ele cresce a cada jogada.':
      'Hexastra has no board: the pieces form the <b>nest</b> on top of the table, and it grows with every move.',
    '<b>Cerque {o:S} {S} rival pelos 6 lados.</b> Vale cercar com peças de qualquer cor, inclusive as suas. Se as peças {S} dos dois lados forem cercadas na mesma jogada, é empate.':
      '<b>Surround the rival {S} on all 6 sides.</b> You can surround it with pieces of any color, including your own. If the {S} pieces of both sides are surrounded on the same move, it\'s a draw.',
    'A <b>1ª peça</b> vai no meio da mesa; a 1ª peça de cada outro jogador entra encostada nela (ou nas peças de outra pessoa).':
      'The <b>1st piece</b> goes in the middle of the table; every other player\'s 1st piece goes in touching it (or touching someone else\'s pieces).',
    '<b>{O:S} {S} tem que entrar até a sua 4ª jogada, mas não pode ser a sua 1ª peça.</b> Enquanto {ele:S} não estiver na mesa, você só pode colocar peças, nunca mover.':
      '<b>The {S} must come in by your 4th move, but it can\'t be your 1st piece.</b> Until it is on the table, you can only place pieces, never move them.',
    'Depois, a cada vez, faça uma coisa só: <b>colocar</b> uma peça nova ou <b>mover</b> uma peça sua.':
      'After that, on each turn, do just one thing: <b>place</b> a new piece or <b>move</b> one of your pieces.',
    '<b>Colocar:</b> a peça nova entra encostada em uma peça sua e <b>sem encostar em peça rival</b>.':
      '<b>Placing:</b> the new piece goes in touching one of your pieces and <b>without touching any rival piece</b>.',
    '<b>Ninho único:</b> todas as peças formam sempre um grupo só. Uma peça não sai do lugar se isso partir o ninho em dois.':
      '<b>One nest:</b> all the pieces always form a single group. A piece can\'t leave its spot if that would split the nest in two.',
    'Todo movimento termina <b>encostado</b> no ninho.':
      'Every move ends <b>touching</b> the nest.',
    '<b>Frestas apertadas:</b> quem anda pelo chão ({S}, {F}, {E}, {B}, {R} e {C} no chão) não passa entre duas peças encostadas. Quem salta ou voa ({G}, {L}, {J}) ignora as frestas.':
      '<b>Tight gaps:</b> pieces that walk on the ground ({S}, {F}, {E}, {B}, {R} and {C} on the ground) can\'t pass between two touching pieces. Pieces that jump or fly ({G}, {L}, {J}) ignore gaps.',
    '<b>Portões altos:</b> quem passa por cima das peças ({C} subindo, descendo ou andando no alto, {J} e a peça levada pel{o:R} {R}) não passa entre duas pilhas da altura da passagem ou mais altas.':
      '<b>High gates:</b> pieces that move over the top ({C} climbing up, down or walking up high, {J} and the piece carried by the {R}) can\'t pass between two stacks as tall as the passage or taller.',
    '<b>Peças tontas:</b> peça mexida por um poder ({R}, {T} ou {Q}) não se move nem pode ser alvo de poder na jogada seguinte. A peça que acabou de se mexer também não pode ser levada, trocada ou controlada.':
      '<b>Dazed pieces:</b> a piece moved by a power ({R}, {T} or {Q}) can\'t move or be the target of a power on the next turn. The piece that just moved also can\'t be carried, swapped or controlled.',
    '<b>Pilhas:</b> quem fica por baixo de outra peça não se move, e a pilha conta como da cor da peça de cima. Uma peça em cima de uma pilha anda como {C} (menos {J} e {L}, que seguem com o próprio movimento).':
      '<b>Stacks:</b> a piece underneath another can\'t move, and the stack counts as the color of the top piece. A piece on top of a stack moves like the {C} (except the {J} and the {L}, which keep their own movement).',
    'Sem jogada possível, você passa a vez. A mesma posição 3 vezes é empate.':
      'With no possible move, you pass your turn. The same position 3 times is a draw.',
    '<b>{S}</b> (1) · Anda 1 espaço, deslizando em volta do ninho. Não pode ser a 1ª peça; entra até a sua 4ª jogada.':
      '<b>{S}</b> (1) · Moves 1 space, sliding around the nest. It can\'t be the 1st piece; it must come in by your 4th move.',
    '<b>{F}</b> (3) · Anda quantos espaços quiser por fora do ninho, sempre encostad{o:F} nele.':
      '<b>{F}</b> (3) · Moves as many spaces as it likes around the outside of the nest, always touching it.',
    '<b>{G}</b> (3) · Salta em linha reta por cima de uma ou mais peças emendadas até o primeiro espaço vazio logo depois da fila.':
      '<b>{G}</b> (3) · Jumps in a straight line over one or more pieces in a row to the first empty space right after the row.',
    '<b>{E}</b> (2) · Anda <b>exatamente 3</b> espaços pela borda do ninho, sem voltar para onde saiu e sem passar por cima de peças.':
      '<b>{E}</b> (2) · Moves <b>exactly 3</b> spaces along the edge of the nest, without going back to where it started and without passing over pieces.',
    '<b>{C}</b> (2) · Anda 1 espaço e pode <b>subir em cima</b> de outra peça (cobre e trava a de baixo) ou descer para um espaço vazio ao lado.':
      '<b>{C}</b> (2) · Moves 1 space and can <b>climb on top</b> of another piece (covering and pinning the one below) or climb down into an empty space next to it.',
    '<b>{J}</b> (1) · 3 passos: <b>2 por cima</b> de outras peças e <b>1 descendo</b> para um espaço vazio.':
      '<b>{J}</b> (1) · 3 steps: <b>2 over</b> other pieces and <b>1 down</b> into an empty space.',
    '<b>{R}</b> (1) · Ou anda 1 espaço deslizando, ou fica parad{o:R} e <b>muda de lugar</b> uma peça vizinha (sozinha no chão, de qualquer cor) para outro espaço vazio em volta {dele:R}. Não mexe em peça empilhada, não empilha e não pode partir o ninho em dois. Clique {nele:R}, depois na peça marcada e no lugar novo dela.':
      '<b>{R}</b> (1) · Either moves 1 space sliding, or stays put and <b>moves</b> a neighboring piece (alone on the ground, of any color) to another empty space around it. It doesn\'t touch stacked pieces, doesn\'t stack and can\'t split the nest in two. Click it, then the highlighted piece and then its new spot.',
    '<b>{M}</b> (1) · Na sua vez, copia o movimento e o poder de qualquer peça encostada {nele:M} (nunca outr{o:M} {M}). Copiando {um:Y} {Y}, anda 2 espaços, ou 1 junto com {um:Y} {Y} sua. Encostad{o:M} n{o:B} {B}, na sua vez também vira {B}: duas {B+} encostadas perdem o nó, então {o:B} {B} rival que encosta {nele:M} não segura nada na sua vez. Em cima do ninho, anda como {C}.':
      '<b>{M}</b> (1) · On your turn, copies the movement and power of any piece touching it (never another {M}). Copying {a:Y} {Y}, it moves 2 spaces, or 1 together with one of your {Y+}. Touching {a:B} {B}, on your turn it also becomes {a:B} {B}: two touching {B+} lose their knot, so a rival {B} touching it holds nothing on your turn. On top of the nest, it moves like {a:C} {C}.',
    '<b>{L}</b> (1) · Voa por cima do ninho e para <b>exatamente 2</b> espaços à frente: em cima de uma peça (prende a de baixo) ou no chão encostad{o:L} no ninho, sem partir o ninho.':
      '<b>{L}</b> (1) · Flies over the nest and stops <b>exactly 2</b> spaces ahead: on top of a piece (pinning the one below) or on the ground touching the nest, without splitting the nest.',
    '<b>{T}</b> (1) · Fica parad{o:T} e <b>troca de lugar</b> com uma peça vizinha do chão, sem nada em cima, de qualquer cor (vale em fresta apertada e segurando o ninho). As duas ficam tontas na jogada seguinte. Só anda 1 espaço se não tiver com quem trocar.':
      '<b>{T}</b> (1) · Stays put and <b>swaps places</b> with a neighboring piece on the ground, with nothing on top, of any color (it works in a tight gap and while holding the nest). Both are dazed on the next turn. It only moves 1 space if it has no one to swap with.',
    '<b>{A}</b> (1) · Sobe numa peça sua encostada, anda quantos espaços quiser <b>só por cima de pilhas com peça sua no topo</b> e desce num espaço vazio. Nunca termina em cima.':
      '<b>{A}</b> (1) · Climbs onto one of your pieces it touches, moves as many spaces as it likes <b>only over stacks topped by your pieces</b> and climbs down into an empty space. It never ends on top.',
    '<b>{Y}</b> (2) · Anda <b>exatamente 2</b> espaços, sem voltar. Pode <b>passar por cima</b> das peças no caminho, mas <b>sempre termina no chão</b> (nunca para em cima de peça). Com as duas {Y+} na mesa, pode mover <b>cada uma 1 espaço</b> na mesma vez (a segunda já conta com a primeira no lugar novo).':
      '<b>{Y}</b> (2) · Moves <b>exactly 2</b> spaces, without going back. It can <b>pass over</b> the pieces on the way, but <b>always ends on the ground</b> (it never stops on top of a piece). With both {Y+} on the table, you can move <b>each one 1 space</b> in the same turn (the second already counts the first in its new spot).',
    '<b>{Q}</b> (1) · Ou anda 1 espaço, ou fica parad{o:Q} e <b>faz uma jogada completa com uma peça rival</b> encostada {nele:Q} (com o movimento e o poder dela). Não vale com a peça que acabou de se mexer, e a controlada fica tonta na jogada seguinte.':
      '<b>{Q}</b> (1) · Either moves 1 space, or stays put and <b>makes a full move with a rival piece</b> touching it (with that piece\'s movement and power). It doesn\'t work with the piece that just moved, and the controlled piece is dazed on the next turn.',
    '<b>{B}</b> (1) · Anda 1 espaço. <b>Nó:</b> peças rivais encostadas {nele:B} não se movem ({o:S} {S} rival escapa) nem podem ser levadas. {C} ou {L} em cima {dele:B} desfaz o nó.':
      '<b>{B}</b> (1) · Moves 1 space. <b>Knot:</b> rival pieces touching it can\'t move (the rival {S} escapes) and can\'t be carried. A {C} or {L} on top of it undoes the knot.',
    '<b>Duplas (4 jogadores).</b> Times Branco e Preto, 2 jogadores cada, sentados intercalados. A vez segue Branco 1, Preto 1, Branco 2, Preto 2. Cada time tem <b>o dobro de peças</b> e <b>2 {S+}</b>; {o:S} segund{o:S} tem que entrar até a 8ª jogada do time. As peças são do time: qualquer parceiro move qualquer uma. <b>Se qualquer peça {S} do time for cercada, o time perde.</b> Parceiros não podem combinar jogadas. "Rival" sempre quer dizer o outro time.':
      '<b>Doubles (4 players).</b> White and Black teams, 2 players each, seated alternately. The turn order is White 1, Black 1, White 2, Black 2. Each team has <b>double the pieces</b> and <b>2 {S+}</b>; the second one must come in by the team\'s 8th move. The pieces belong to the team: any partner can move any of them. <b>If any {S} of the team is surrounded, the team loses.</b> Partners can\'t plan moves together. "Rival" always means the other team.',
    '<b>Todos contra Todos (3 ou 4).</b> Cada um com as suas peças. A 1ª peça de cada jogador não pode deixar nenhum outro jogador sem lugar para colocar peça (as casas que fariam isso não acendem). Quem tiver {o:S} {S} cercad{o:S} é <b>eliminado</b>: suas peças ficam na mesa como <b>peças mortas</b> (cinzas). Elas contam para o ninho e para cercar, não têm dono, ninguém as move, não impedem colocar peças ao lado e perdem os poderes ({um:B} {B} mort{o:B} não prende ninguém). {C} e {L} podem subir em cima delas. Vence o último com {o:S} {S} livre.':
      '<b>Free-for-all (3 or 4).</b> Everyone plays with their own pieces. Each player\'s 1st piece can\'t leave any other player with no place to put a piece (the spaces that would do that don\'t light up). Whoever gets their {S} surrounded is <b>eliminated</b>: their pieces stay on the table as <b>dead pieces</b> (gray). They count for the nest and for surrounding, have no owner, nobody can move them, they don\'t stop pieces from being placed next to them and they lose their powers (a dead {B} pins no one). The {C} and the {L} can climb on top of them. The last one with a free {S} wins.',
    'Clique numa peça da sua reserva ou da mesa e depois num dos espaços iluminados. Arraste para girar a câmera, role para aproximar. <b>Esc</b> cancela a seleção, <b>Ctrl+Z</b> desfaz.':
      'Click a piece in your reserve or on the table and then one of the lit spaces. Drag to rotate the camera, scroll to zoom. <b>Esc</b> cancels the selection, <b>Ctrl+Z</b> undoes.'
  };

  // ================== treino: lições (chave = título original) ==================
  // t título, x texto, m tarefa, b mensagem de acerto, d textos da demonstração
  const TREINO = {
    'Bem-vindo ao Hexastra': {
      t: 'Welcome to Hexastra',
      x: `<p>Hexastra is a game for 2 people, with <b>hexagon-shaped pieces</b> (6 sides), each with a bug drawn on it.</p><p><b>There is no board.</b> The pieces are placed straight on the table, touching each other. The group of pieces is called the <b>nest</b>, and it grows and changes shape with every move.</p><p>You play the <b class="cb">white</b> pieces (orange glow). The rival plays the <b class="cp">black</b> ones (blue glow).</p><p>Each player starts with 11 pieces kept in the <b>reserve</b> (off the table):</p><ul><li>{i:S} 1 {S}, the most important piece</li><li>{i:F} 3 {F+}</li><li>{i:G} 3 {G+}</li><li>{i:E} 2 {E+}</li><li>{i:C} 2 {C+}</li></ul><p>Each bug moves in a different way. You will learn them one by one.</p><p class="dica-tr">Tip: drag the table to rotate the camera and use the mouse wheel (or two fingers) to zoom.</p>`
    },
    'Como se ganha': {
      t: 'How to win',
      x: `<p>The game has a single goal:</p><p class="grande">Surround the rival's {i:S} {S} on all 6 sides.</p><p>When someone's {S} has pieces touching all 6 of its sides, that player <b>loses</b>.</p><p>You can surround with <b>pieces of any color</b>, even the rival's own. That's why you also have to look after yours.</p><p>Look at the black {S} in the middle: it already has 4 neighbors. The <b>2 golden spaces</b> are the sides still missing.</p>`
    },
    'Sua primeira vitória': {
      t: 'Your first win',
      x: `<p>Now the black {S} has 5 neighbors. Just 1 to go.</p><p>To move a piece: <b>click it</b>. The spaces that light up are where it can go. Then <b>click one of those spaces</b>.</p><p>Use your {i:F} {F} on the right.</p>`,
      m: 'Click the {F} and then the golden space',
      b: 'Victory! The black {S} was surrounded on all 6 sides. Every match ends like this.'
    },
    'A regra do ninho único': {
      t: 'The one-nest rule',
      x: `<p>This is the most important rule after the goal:</p><p class="grande">The nest must always stay whole, in a single group.</p><p>No piece can be left loose, away from the others. And <b>a piece that would split the nest in two by leaving its spot can't move</b>.</p><p>Here the {F} in the middle (red X) is connecting the two sides of the nest. If it left, the right part would be cut off. <b>Click it</b> and let the game explain.</p><p>Then use the {F} on the far left: it can leave without splitting anything.</p>`,
      m: 'Take {a:F} {F} to the golden space',
      b: "Right! Always remember: a piece holding the nest together is stuck. Later you'll use this to pin the rival's pieces."
    },
    'Brinque com as peças': {
      t: 'Play with the pieces',
      x: `<p>Now just play around. <b>Click any white piece</b> and see where it can go. Move freely: in this lesson the rival doesn't play and nothing can go wrong.</p><ul><li>{i:F} {F}, {i:E} {E} and {i:S} {S} <b>walk on the ground</b>.</li><li>{i:G} {G} <b>jumps</b> over the pieces.</li><li>{i:C} {C} moves 1 space and <b>climbs on top</b> of the pieces.</li></ul><p>Notice: the {S} is in a tight spot and can't get out. Click it to see why. And see that the {G} can jump into the hole next to it.</p><p>Whenever you want, press <b>Next</b>. <b>Restart</b> sets up the pieces again.</p>`,
      m: 'Move 3 different bugs'
    },
    'Colocar uma peça nova': {
      t: 'Placing a new piece',
      x: `<p>Players take turns. On your turn you do <b>just one thing</b>:</p><ul><li><b>place</b> a new piece from your reserve on the table, <b>or</b></li><li><b>move</b> one of your pieces already on the table.</li></ul><p>To place, the new piece must <b>touch one of your pieces</b> and <b>must not touch any rival piece</b>.</p><p>The spaces with a <b class="cr">red X</b> touch one of your pieces, but also a black piece. You can't place there.</p><p>(The only exception is each player's 1st piece at the start of the match: it goes in touching the other player's piece.)</p>`,
      m: 'Click the {F} in your reserve (on the left) and place it on a lit space',
      b: 'Right! A placed piece never goes back to the reserve. From now on it can move.'
    },
    '{O:S} {S} entra cedo': {
      t: 'The {S} comes in early',
      x: `<p>Two rules about the {i:S} {S}:</p><ul><li><b>It can't be your 1st piece.</b></li><li><b>It must come in by your 4th move.</b></li></ul><p>And most importantly: <b>while your {S} isn't on the table, you can only place pieces, never move them.</b></p><p>Here you have already made 3 moves without it. This is the 4th. Try clicking another piece in the reserve and read the warning.</p>`,
      m: 'Put the {S} on the table',
      b: 'Done! A tip from good players: place the {S} on your 2nd or 3rd move, so your pieces can start moving sooner.'
    },
    '{O:S} {S}: desliza 1 casa': {
      t: 'The {S}: slides 1 space',
      x: `<p>The {i:S} {S} moves <b>1 space at a time</b>, <b>sliding along the ground</b>.</p><p>Sliding is like pushing the piece across the table with your finger: it doesn't lift off. And it always ends touching the nest.</p><p>The dots show the path. The space below the {S} doesn't light up because there it would be loose, touching no one.</p>`,
      m: 'Take the {S} to the golden space',
      b: "Right. The {S} is slow: that's why it's so important not to let it get cornered."
    },
    '{O:F} {F}: anda quanto quiser': {
      t: 'The {F}: goes as far as it likes',
      x: `<p>The {i:F} {F} also <b>slides along the ground</b>, but <b>as many spaces as it likes</b>, going around the outside of the nest.</p><p>It's the piece that reaches the farthest. That makes it the most valuable, and the rival will always try to pin it.</p>`,
      m: 'Take the {F} to the other side (golden space)',
      b: 'Well done. In a single move, the {F} went all the way around the nest.',
      d: ['Look: it slides from space to space, hugging the nest.']
    },
    '{O:E} {E}: exatamente 3 casas': {
      t: 'The {E}: exactly 3 spaces',
      x: `<p>The {i:E} {E} slides along the ground <b>always exactly 3 spaces</b>: not 1, not 2, not 4.</p><p>It can't go back to a space it has already passed through. The dots show the 3 steps.</p>`,
      m: 'Take the {E} to the golden space (3 steps)',
      b: 'Right. The {E} is slow, but great for closing a hard-to-reach space.',
      d: ['One, two, three: it can only stop on the 3rd step.']
    },
    '{O:G} {G}: pula': {
      t: 'The {G}: jumps',
      x: `<p>The {i:G} {G} doesn't walk on the ground: it <b>jumps in a straight line</b> over one or more pieces in a row and lands on the <b>first empty space</b> after them.</p><p>It can only jump if there is at least one piece right next to it. And it doesn't choose where it lands: it's always the 1st empty space.</p>`,
      m: 'Make the {G} jump over the whole row',
      b: 'Nice! The {G} crosses the nest in a single leap.',
      d: ['Jump: it leaves the ground, passes over the row and lands on the 1st empty space.']
    },
    '{O:C} {C}: anda e sobe': {
      t: 'The {C}: walks and climbs',
      x: `<p>The {i:C} {C} moves <b>1 space at a time, in any direction</b>, like the {S}. The difference is that it can also <b>climb on top</b> of another piece, and walk around up there.</p><ul><li>The piece underneath is <b>pinned</b>: it can't move while something is on top of it.</li><li>The stack counts as the color of the top piece.</li><li>From up there, the {C} moves 1 space at a time and can climb down.</li></ul><p>Press <b>Watch demo</b> to see both ways.</p>`,
      m: 'Climb with the {C} on top of the black {F}',
      b: "Done: the black {F}, the rival's most dangerous piece, is now pinned. And a {C} on top of the rival {S} pins it too!",
      d: ['On the ground: the {C} slides 1 space to the side, like the {S}.', 'Climbing: the {C} climbs on top of a neighboring piece, even your own {S}.']
    },
    'Andar × pular': {
      t: 'Walking × jumping',
      x: `<p>There is a <b>hole</b> in the nest (golden space). The only way in is a tight gap, between two pieces.</p><ul><li><b>Pieces that walk on the ground</b> ({F}, {E}, {S}) <b>can't pass</b> between two touching pieces: they don't fit.</li><li><b>Pieces that jump</b> ({G}) go over the top and don't care.</li></ul><p>Press <b>Watch demo</b> and compare.</p>`,
      m: 'Put one of your pieces inside the hole',
      b: "That's it! Jumpers ignore tight gaps. Ground walkers don't.",
      d: ['The {F} gets to the door, but the gap is too tight: the two pieces on the sides block the way in.', 'The {G} jumps over the {S} and lands right in the hole.']
    },
    'Passagem apertada': {
      t: 'Tight gap',
      x: `<p>Why doesn't the piece get through? Imagine sliding the piece on the table: between two touching pieces there is no room for it to pass.</p><p>That's why <b>a ground-walking piece with 5 neighbors is locked</b>: the only free space is behind a tight gap.</p><p>The hole next to the {S} (red X) is enclosed. The {S} can't get in, even though it's right beside it. Click it and see: the hole doesn't light up.</p>`,
      m: 'Take the {S} to the golden space',
      b: 'Right. Remember: 5 neighbors = locked piece (unless it jumps or climbs).'
    },
    'Portão alto': {
      t: 'High gate',
      x: `<p>Up top, a similar rule applies. A {C} walking on top of the nest can't pass between <b>two stacks</b> as tall as it or taller: that's a closed <b>gate</b>.</p><p>Your {C} is on top of a piece. The black {S} (red X) is between two tall stacks. Click the {C}: the {S} doesn't light up.</p>`,
      m: 'Climb with the {C} onto the black {C} (golden space)',
      b: "Now 3 pieces are stacked, and the stack is yours. The two at the bottom can't move."
    },
    'Outras regras': {
      t: 'Other rules',
      x: `<ul><li><b>No possible move?</b> You pass your turn.</li><li><b>Both {S+} surrounded</b> on the same move: draw.</li><li><b>The same position 3 times</b>: draw.</li><li><b>A piece that won't move:</b> click it during the match and the game explains exactly why (it holds the nest together, it's squeezed in, it's under another piece...).</li></ul>`
    },
    'Quanto vale cada peça': {
      t: 'What each piece is worth',
      x: `<p>A piece is worth <b>as much as it can move</b>. A pinned piece is worth almost nothing.</p>`
    },
    'Trave a {F} rival': {
      t: 'Lock the rival {F}',
      x: `<p>Remember the tight gap? A ground-walking piece with <b>5 neighbors</b> is locked.</p><p>The black {F} in the middle has 4 neighbors. Add the 5th with your {F}.</p>`,
      m: 'Move your {F} and leave the black {F} with no way out',
      b: 'Locked! Trading one of your pieces for a pinned rival {F} is a great deal.'
    },
    'Dê espaço para {o:S} {seu:S} {S}': {
      t: 'Give your {S} room',
      x: `<p>Your {S} has 4 neighbors. 2 more and you lose.</p><p>When the net tightens, sometimes the best move is to <b>run away</b> to a spot with fewer neighbors.</p>`,
      m: 'Take the {S} to a spot with at most 2 neighbors',
      b: 'Safe for now! Never leave your {S} without a way out.'
    },
    'Dicas de quem joga bem': {
      t: 'Tips from good players',
      x: `<ol><li><b>Place the {S} early</b> (2nd or 3rd move). Without it, nothing moves.</li><li><b>Don't spend your {F+} right at the start.</b> Placed early, they become easy targets to pin. Save them for when the nest has taken shape.</li><li><b>Pinning is worth more than advancing.</b> Every pinned rival piece (holding the nest, covered or squeezed in) is one less piece for them.</li><li><b>Leave room for your {S}</b>, in a way that lets it get out.</li><li><b>Watch out for your pieces that hold the nest together</b>: they get stuck.</li><li><b>Attack with the fast ones</b> ({F}, {G}, {C}) and close the last side with a {G} or {C}.</li><li><b>Keep pieces in reserve.</b> Placing is also a move, and a reserve means flexibility.</li><li><b>A {C} on top of the rival {S}</b> pins it and already counts as a closed side.</li></ol>`
    },
    'Bora jogar!': {
      t: "Let's play!",
      x: `<p>You already know everything you need to play. Start against the computer on <b>Easy</b>, with just the basic pieces.</p><p>During the match, click any piece to see what it does. If a piece can't move, the game tells you exactly why.</p><p>When you want more, press <b>Next</b>: the <b>advanced</b> level comes next, with the extra pieces.</p>`
    },
    'As peças extras': {
      t: 'The extra pieces',
      x: `<p>Besides the 5 basic pieces, the game has <b>9 extra pieces</b>. You choose which ones go into each match (the <b>Customize</b> button in the menu).</p><p>They bring new ways to move:</p><ul><li><b>Flying</b>: passing over the nest and landing far away ({L}, {J}).</li><li><b>Powers</b>: moving other pieces ({R}, {T}, {Q}).</li><li><b>Copying</b> other bugs ({M}).</li></ul><p><b>Dazed piece:</b> a piece moved by another piece's power ({R}, {T} or {Q}) can't move on the next turn.</p><p><b>On top of a stack</b> almost every piece moves like the {C}. Only the {J} and the {L} keep their own movement.</p>`
    },
    '{O:L} {L}: voa 2 casas': {
      t: 'The {L}: flies 2 spaces',
      x: `<p>The {i:L} {L} <b>flies</b>: it leaves the nest, passes over everything and lands <b>exactly 2 spaces</b> ahead, in a straight line.</p><p>It can land on the ground (touching the nest) or <b>on top of a piece</b>, pinning the one underneath. While flying, it ignores tight gaps and gates.</p>`,
      m: 'Land the {L} on top of the black {F}',
      b: 'Pinned! Compare: the {G} jumps the row and lands on the 1st empty space; the {L} always flies 2 spaces and can land on top.'
    },
    '{O:J} {J}: 2 em cima, 1 descendo': {
      t: 'The {J}: 2 on top, 1 down',
      x: `<p>The {i:J} {J} moves <b>3 steps</b>: <b>2 on top</b> of other pieces and <b>1 down</b> into an empty space.</p><p>Since it travels over the top, it gets into holes that no ground walker can reach.</p>`,
      m: 'Take the {J} into the hole',
      b: 'Right! Two steps over the top, one down.'
    },
    '{O:M} {M}: copia os vizinhos': {
      t: 'The {M}: copies its neighbors',
      x: `<p>The {i:M} {M} has no movement of its own: it <b>copies the movement of any piece touching it</b>, of any color (except another {M}).</p><p>Here it touches the black {G}. So it can jump just like it!</p>`,
      m: 'Make the {M} jump like {a:G} {G}',
      b: 'Nice. On top of a stack, the {M} moves like the {C}.'
    },
    '{O:R} {R}: muda peças de lugar': {
      t: 'The {R}: moves pieces around',
      x: `<p>The {i:R} {R} moves 1 space, <b>or</b> stays put and <b>picks up a neighboring piece</b> (of any color), passes it over itself and drops it on another empty space around it.</p><p>How to do it: click the {R}, then the highlighted piece and then its new spot.</p>`,
      m: 'Use the {R} to take the black {F} away and drop it on the golden space',
      b: 'Right! The {R} is great for getting rival pieces away from your {S}.'
    },
    '{O:B} {B}: o nó': {
      t: 'The {B}: the knot',
      x: `<p>The {i:B} {B} moves 1 space. Its power is the <b>knot</b>: <b>rival pieces touching it can't move</b> (only the rival {S} escapes).</p><p>A {C} or {L} on top of the {B} undoes the knot.</p>`,
      m: 'Put the {B} next to the black {F}',
      b: "Now the black {F} can't move while the {B} is touching it."
    },
    '{O:T} {T}: troca de lugar': {
      t: 'The {T}: swaps places',
      x: `<p>The {i:T} {T} stays put and <b>swaps places</b> with a neighboring piece on the ground (with nothing on top), of any color. It works even through a tight gap.</p><p>Both are dazed on the next turn. The {T} only moves 1 space if it has no one to swap with.</p>`,
      m: 'Swap the {T} with the black {F}',
      b: 'Swapped! Great for pulling a rival piece into a trap.'
    },
    '{O:A} {A}: anda sobre as suas': {
      t: 'The {A}: walks over your own',
      x: `<p>The {i:A} {A} <b>climbs onto one of your pieces</b>, moves as many spaces as it likes <b>only over your own pieces</b> and climbs down into an empty space. It never ends on top.</p>`,
      m: 'Take the {A} to the golden space',
      b: 'Right. The more of your pieces are lined up, the farther the {A} goes.'
    },
    '{O:Y} {Y}: 2 casas, por cima ou pelo chão': {
      t: 'The {Y}: 2 spaces, over the top or on the ground',
      x: `<p>The {i:Y} {Y} moves <b>exactly 2 spaces</b>, without going back.</p><p>On the way it can <b>pass over</b> a piece, but it <b>always ends on the ground</b>: it never stops on top of any piece.</p><p>That's why it gets into holes that pure ground walkers can't reach.</p>`,
      m: 'Take the {Y} into the hole',
      b: 'Right! It climbed onto a piece and dropped into the hole, without stopping on top.'
    },
    '{O:Y} {Y}: as duas juntas': {
      t: 'The {Y}: both together',
      x: `<p>With both {Y+} on the table, you can move <b>each one 1 space</b> in the same turn, on the ground.</p><p>How to do it: click a {Y}, pick a neighboring space and press <b>Move 1 space and move the other {Y}</b>. Then pick the other one's space.</p>`,
      m: 'Move both {Y+} 1 space each, in the same move',
      b: 'Right! Two pieces in a single move.'
    },
    '{O:Q} {Q}: controla o rival': {
      t: 'The {Q}: controls the rival',
      x: `<p>The {i:Q} {Q} moves 1 space, <b>or</b> stays put and <b>makes a full move with a rival piece</b> touching it, using that piece's movement.</p><p>How to do it: click the {Q}, then the black {G} and choose where it goes.</p>`,
      m: 'Control the black {G} and make it jump',
      b: "You played with the rival's piece! It is dazed on the next turn."
    },
    'Agora com tudo': {
      t: 'Now with everything',
      x: `<p>What each extra piece is worth. Then just play with all of them!</p>`
    }
  };
  // quanto vale cada peça (tabela do treino)
  const VALOR_EN = {
    S: 'Your life. It neither attacks nor escapes fast: always protect it.',
    F: 'The most valuable: it reaches almost anywhere.',
    C: 'Climbs on pieces and pins whatever is underneath.',
    G: 'Jumps into holes and closes the last side around the {S}.',
    E: 'Slow, but good for closing hard-to-reach spaces.',
    M: 'Worth as much as its neighbors.',
    J: 'Gets into holes and walks over everything.',
    R: 'Defends the {S}: takes rival pieces away from it.',
    Q: "Plays with the rival's piece.",
    T: 'Swaps places and pulls pieces into traps.',
    L: 'Flies 2 spaces and pins whatever is underneath.',
    B: 'Locks the rival pieces touching it.',
    Y: 'Moves 2 spaces (it can pass over, but stops on the ground), or moves both together.',
    A: 'Walks over your own pieces.'
  };

  // ================== motor (sem DOM) ==================
  const RX_LETRA = /[A-Za-zªºÀ-ÿ]/;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const norm = s => s.replace(/\s+/g, ' ').trim();
  const FEM = { o: 'a', O: 'A', seu: 'sua', um: 'uma', do: 'da', ele: 'ela', nele: 'nela', dele: 'dela' };
  const extras = [];
  let PT = null, EN = null, FR, FRM, PECA, PAD, HT, TRM = null, CACHE = new Map();

  // nomes do config.js (igual ao jogo.js) e os nomes em inglês
  function lerNomes() {
    const cfg = (raiz.HEXASTRA_CONFIG && raiz.HEXASTRA_CONFIG.pecas) || {};
    PT = {}; EN = {};
    for (const t of Object.keys(PECAS_PT)) {
      const d = PECAS_PT[t], c = cfg[t] || {};
      const nome = String(c.nome || d[0]).trim() || d[0];
      PT[t] = { nome, plural: String(c.plural || (c.nome ? nome + 's' : d[1])), fem: c.feminino === undefined ? d[2] : !!c.feminino };
      const en = String(c.nomeEn || '').trim();
      EN[t] = { nome: en || PECAS_EN[t][0], plural: String(c.pluralEn || (en ? en + 's' : PECAS_EN[t][1])) };
    }
  }
  const preencherPT = s => s.replace(/\{(?:(o|O|seu|um|do|ele|nele|dele):)?([A-Z])(\+)?\}/g, (x, g, t, p) => {
    if (!PT[t]) return x;
    if (g) return PT[t].fem ? FEM[g] : g;
    return p ? PT[t].plural : PT[t].nome;
  });
  const artigo = n => (/^[aeiou]/i.test(n) ? 'an' : 'a');
  // {S} nome, {S+} plural, {a:S} a/an ({i:S} fica para o treino trocar pelo ícone)
  const encher = s => s.replace(/\{(?:(a|A):)?([A-Z])(\+)?\}/g, (x, a, t, p) => {
    if (!EN[t]) return x;
    if (a) { const r = artigo(EN[t].nome); return a === 'A' ? r[0].toUpperCase() + r.slice(1) : r; }
    return p ? EN[t].plural : EN[t].nome;
  });
  const ordinal = v => { const n = Number(v), d = n % 100; return v + (d >= 11 && d <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); };

  function compilar(pt, en, altPecas) {
    const tipos = [];
    let re = '', ult = 0, m;
    const tok = /\{#([nNPTXR])\}|\{=([^}]*)\}|\{(?:(?:o|O|seu|um|do|ele|nele|dele):)?[A-Z]\+?\}/g;
    while ((m = tok.exec(pt))) {
      re += esc(pt.slice(ult, m.index)); ult = tok.lastIndex;
      if (m[1]) { tipos.push(m[1]); re += m[1] === 'n' ? '([0-9]+)' : m[1] === 'P' ? '(' + altPecas + ')' : '(.+?)'; }
      else if (m[2] !== undefined) re += '(?:' + m[2].split('|').map(esc).join('|') + ')';
      else re += esc(preencherPT(m[0]));
    }
    re += esc(pt.slice(ult));
    return { re: new RegExp('^' + re + '$'), tipos, en };
  }

  // monta as tabelas (depois que o config.js carregou)
  function preparar(forcar) {
    if (FR && !forcar) return;
    lerNomes();
    FR = new Map(); FRM = new Map(); PECA = new Map(); HT = new Map(); TRM = null; CACHE = new Map();
    const fontes = [[FRASES, PADROES, HTML]].concat(extras);
    for (const t of Object.keys(PT)) {
      PECA.set(PT[t].nome, EN[t].nome); PECA.set(PT[t].plural, EN[t].plural);
      FR.set(PT[t].nome, EN[t].nome); FR.set(PT[t].plural, EN[t].plural);
    }
    for (const c of Object.keys(CORES)) FR.set(c, CORES[c]);
    for (const [fr] of fontes) for (const k of Object.keys(fr || {})) {
      FRM.set(k, fr[k]);
      FR.set(norm(preencherPT(k)), encher(fr[k]));
    }
    const altPecas = [...PECA.keys()].sort((a, b) => b.length - a.length).map(esc).join('|');
    PAD = [];
    for (const [, pads] of fontes) for (const [pt, en] of pads || []) PAD.push(compilar(pt, en, altPecas));
    // o padrão genérico "Nome: texto" fica sempre no fim
    PAD.sort((a, b) => (a.re.source === '^(.+?): (.+?)$') - (b.re.source === '^(.+?): (.+?)$'));
    for (const [, , html] of fontes) for (const k of Object.keys(html || {})) {
      HT.set(chaveHTML(preencherPT(k)), encher(html[k]));
      // sem tags: vira texto simples
      if (k.indexOf('<') < 0) FR.set(norm(preencherPT(k)), encher(html[k]));
    }
  }
  const chaveHTML = h => norm(h.replace(/\s+src="[^"]*"/g, ''));

  // nome de jogador: cores e nomes padrão traduzidos, apelidos intactos
  function trNome(v) {
    let m;
    if (CORES[v]) return CORES[v];
    if ((m = /^Time (.+)$/.exec(v)) && CORES[m[1]]) return CORES[m[1]] + ' Team';
    if ((m = /^(\S+) ([0-9]+)$/.exec(v)) && CORES[m[1]]) return CORES[m[1]] + ' ' + m[2];
    if ((m = /^Bot (\S+)( [0-9]+)?$/.exec(v)) && NIVEIS[m[1]]) return 'Bot ' + NIVEIS[m[1]] + (m[2] || '');
    if ((m = /^Jogador( [0-9]+)?$/.exec(v))) return 'Player' + (m[1] || '');
    if ((m = /^Mestre Akira( [0-9]+)?$/.exec(v))) return 'Master Akira' + (m[1] || '');
    if (v === 'Um jogador') return 'A player';
    if (v === 'Você') return 'You';
    if (v === 'o jogador') return 'the player';
    if (v.indexOf(', ') > 0) return v.split(', ').map(trNome).join(', ');
    if (v.indexOf(' e ') > 0) return v.split(' e ').map(trNome).join(' and ');
    return v;
  }

  function aplicar(p, x) {
    const m = p.re.exec(x);
    if (!m) return null;
    const vals = [];
    for (let i = 0; i < p.tipos.length; i++) {
      const v = m[i + 1], ty = p.tipos[i];
      let r = v;
      if (ty === 'P') r = PECA.get(v) || v;
      else if (ty === 'N') r = trNome(v);
      else if (ty === 'T') { r = trMeio(v); if (r === null) return null; }
      else if (ty === 'X') { r = trMeio(v); if (r === null) r = v; }
      vals.push(r);
    }
    return encher(p.en).replace(/\$([ao]?)([1-9])/g, (s, k, d) => {
      const v = vals[d - 1];
      if (v === undefined) return s;
      return k === 'a' ? artigo(v) : k === 'o' ? ordinal(v) : v;
    });
  }
  // frase dividida (linhas, " · ", lista com vírgulas): traduz cada pedaço
  function juntar(partes, sep, todas) {
    let mudou = false, falhou = false;
    const out = partes.map(p => {
      const a = /^(\s*)([\s\S]*?)(\s*)$/.exec(p);
      if (!RX_LETRA.test(a[2])) return p;
      const r = trMeio(a[2]);
      if (r === null) { falhou = true; return p; }
      mudou = true;
      return a[1] + r + a[3];
    });
    return !mudou || (todas && falhou) ? null : out.join(sep);
  }
  const SIMBOLO = /^([✖✔✓⚠▶•★→↺🔒⏳]️?\s*)([\s\S]+)$/u;
  // texto já aparado -> tradução, ou null
  function trMeio(x) {
    let r = FR.get(x);
    if (r !== undefined) return r;
    const n = norm(x);
    if (n !== x) { r = FR.get(n); if (r !== undefined) return r; }
    // várias linhas (ex.: precisão de cada lado): uma de cada vez
    if (x.indexOf('\n') >= 0) { r = juntar(x.split('\n'), '\n', false); if (r !== null) return r; }
    x = n;
    const s = SIMBOLO.exec(x);
    if (s) { r = trMeio(s[2]); return r === null ? null : s[1] + r; }
    for (const p of PAD) { r = aplicar(p, x); if (r !== null) return r; }
    if (x.indexOf(' · ') >= 0) return juntar(x.split(' · '), ' · ', false);
    if (x.indexOf(', ') >= 0) return juntar(x.split(', '), ', ', true);
    const nm = trNome(x);
    return nm !== x ? nm : null;
  }
  function tr(s) {
    if (typeof s !== 'string' || !RX_LETRA.test(s)) return s;
    preparar();
    let r = CACHE.get(s);
    if (r !== undefined) return r;
    const a = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    const t = trMeio(a[2]);
    r = t === null ? s : a[1] + t + a[3];
    if (CACHE.size > 5000) CACHE.clear();
    CACHE.set(s, r);
    return r;
  }

  // treino: troca o texto da lição (com moldes) antes do jogo preencher
  function montarTreino(api) {
    TRM = new Map();
    if (!api) return;
    for (const L of api.LICOES || []) {
      const e = TREINO[L.titulo];
      if (!e) continue;
      if (e.t) TRM.set(L.titulo, e.t);
      if (e.x && L.texto) TRM.set(L.texto, e.x);
      if (e.m && L.meta) TRM.set(L.meta, e.m);
      if (e.b && L.bom) TRM.set(L.bom, e.b);
      if (e.d && L.demo) L.demo.forEach((d, j) => { if (e.d[j] && d.txt) TRM.set(d.txt, e.d[j]); });
    }
    const V = api.VALOR || {};
    for (const t of Object.keys(V)) if (VALOR_EN[t] && V[t] && V[t][1]) TRM.set(V[t][1], VALOR_EN[t]);
  }
  function preencherTreino(s, api, orig) {
    preparar();
    if (!TRM) montarTreino(api);
    if (typeof s !== 'string') return orig(s);
    let en = TRM.get(s);
    if (en === undefined) en = FRM.get(s);
    if (en !== undefined) return encher(en);
    if (/^\{[A-Z]\+?\}$/.test(s)) return encher(s);
    return orig(s);
  }

  function adicionar(frases, padroes, html) {
    extras.push([frases || {}, padroes || [], html || {}]);
    if (FR) preparar(true);
  }

  // node (teste): só o motor
  if (!NAVEGADOR) {
    if (typeof module !== 'undefined' && module.exports) {
      module.exports = { tr, conhece: s => { preparar(); return trMeio(norm(s)) !== null; }, preparar, adicionar, preencherTreino, montarTreino, trNome, FRASES, PADROES, HTML, TREINO, VALOR_EN, PECAS_EN, CORES };
    }
    return;
  }

  // ================== navegador ==================
  let lang = null;
  try { lang = localStorage.getItem(CHAVE); } catch (err) { /* sem armazenamento */ }
  if (lang !== 'pt' && lang !== 'en') lang = /^pt/i.test(navigator.language || '') ? 'pt' : 'en';
  const I18N = raiz.I18N = {
    lang,
    // troca o idioma: salva e recarrega a página
    definir(l) {
      l = l === 'en' ? 'en' : 'pt';
      try { localStorage.setItem(CHAVE, l); } catch (err) { /* sem armazenamento */ }
      if (l !== lang) location.reload();
    },
    alternar() { I18N.definir(lang === 'en' ? 'pt' : 'en'); },
    t: s => (lang === 'en' ? tr(s) : s),
    adicionar(frases, padroes, html) { adicionar(frases, padroes, html); if (lang === 'en' && iniciado) varrer(document.documentElement); }
  };
  let iniciado = false;
  if (lang !== 'en') return;

  const raizDoc = document.documentElement;
  raizDoc.lang = 'en';
  // esconde a página até a primeira tradução (sem piscar português)
  const estilo = document.createElement('style');
  estilo.textContent = 'html.i18n-espera body{visibility:hidden!important}';
  (document.head || raizDoc).appendChild(estilo);
  raizDoc.classList.add('i18n-espera');
  const mostrar = () => raizDoc.classList.remove('i18n-espera');
  setTimeout(mostrar, 4000);

  // treino: o jogo entrega o preencher para o treino; aqui ele passa a escrever em inglês
  let treinoReal;
  function ganchoTreino(api) {
    if (!api || typeof api !== 'object' || api.__i18n) return;
    let ligar = api.ligar;
    try {
      Object.defineProperty(api, '__i18n', { value: true });
      Object.defineProperty(api, 'ligar', {
        configurable: true, enumerable: true,
        get() { return ligar && (f => {
          if (f && typeof f.preencher === 'function') { const orig = f.preencher; f.preencher = s => preencherTreino(s, api, orig); }
          return ligar(f);
        }); },
        set(fn) { ligar = fn; }
      });
    } catch (err) { /* segue sem o gancho */ }
  }
  if (raiz.Treino) ganchoTreino(raiz.Treino);
  else {
    try {
      Object.defineProperty(raiz, 'Treino', {
        configurable: true, enumerable: true,
        get() { return treinoReal; },
        set(v) { treinoReal = v; ganchoTreino(v); }
      });
    } catch (err) { /* segue sem o gancho */ }
  }

  // ----- DOM -----
  const ESCRITO = new WeakMap();
  const ATRS = ['title', 'placeholder', 'aria-label', 'alt'];
  const NAO_TAG = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|svg|SVG)$/;
  // nomes de sala e do ranking não se traduzem
  const NAO_PAI = '#onLista .sala > b, #vivoLista .sala > b, .rk b, [data-i18n="nao"]';
  // só elementos pequenos (DIV inteira sairia caro de serializar)
  const TAGS_HTML = /^(P|LI|SPAN|SMALL|B|H2|H3|LABEL|BUTTON)$/;

  function escopo(pai, v) {
    const a = /^(\s*)([\s\S]*?)(\s*)$/.exec(v), k = norm(a[2]);
    for (const [sel, mapa] of ESCOPO) if (mapa[k] !== undefined && pai.closest(sel)) return a[1] + mapa[k] + a[3];
    return null;
  }
  function trTexto(n) {
    const v = n.data;
    if (ESCRITO.get(n) === v || !RX_LETRA.test(v)) return;
    const pai = n.parentElement;
    if (!pai || NAO_TAG.test(pai.tagName) || pai.matches(NAO_PAI)) return;
    const r = escopo(pai, v) || tr(v);
    if (r !== v) { ESCRITO.set(n, r); n.data = r; }
  }
  function trAtr(el, nome) {
    const v = el.getAttribute(nome);
    if (!v || !RX_LETRA.test(v)) return;
    if (nome === 'value' && !(el.tagName === 'INPUT' && /^(button|submit|reset)$/i.test(el.type))) return;
    if (nome === 'content' && !(el.tagName === 'META' && /description|title/i.test(el.getAttribute('name') || el.getAttribute('property') || ''))) return;
    const r = tr(v);
    if (r !== v) el.setAttribute(nome, r);
  }
  // elemento conhecido com HTML dentro (manual): troca o innerHTML inteiro, mantendo os ícones
  function trHTML(el) {
    if (!HT.size || !el.firstElementChild || !TAGS_HTML.test(el.tagName)) return false;
    const h = el.innerHTML;
    if (h.length > 6000) return false;
    const en = HT.get(chaveHTML(h));
    if (en === undefined) return false;
    const srcs = {};
    el.querySelectorAll('img').forEach((im, i) => { srcs[im.dataset.ic || i] = im.getAttribute('src'); });
    el.innerHTML = en;
    el.querySelectorAll('img').forEach((im, i) => { const s = srcs[im.dataset.ic || i]; if (s && !im.getAttribute('src')) im.setAttribute('src', s); });
    return true;
  }
  const filtro = { acceptNode: n => (n.nodeType === 1 && NAO_TAG.test(n.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) };
  function varrer(no) {
    if (no.nodeType === 3) { trTexto(no); return; }
    if (no.nodeType !== 1 || NAO_TAG.test(no.tagName)) return;
    const w = document.createTreeWalker(no, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, filtro);
    let n = no;
    while (n) {
      if (n.nodeType === 3) trTexto(n);
      else {
        trHTML(n);
        for (const a of ATRS) if (n.hasAttribute(a)) trAtr(n, a);
        if (n.tagName === 'INPUT') trAtr(n, 'value');
        else if (n.tagName === 'META') trAtr(n, 'content');
      }
      n = w.nextNode();
    }
  }
  const obs = new MutationObserver(lista => {
    for (const m of lista) {
      if (m.type === 'characterData') trTexto(m.target);
      else if (m.type === 'attributes') trAtr(m.target, m.attributeName);
      else for (const n of m.addedNodes) varrer(n);
    }
  });

  // janelas do navegador e compartilhar
  for (const f of ['alert', 'confirm', 'prompt']) {
    const orig = raiz[f];
    if (typeof orig === 'function') raiz[f] = function (msg, ...resto) { return orig.call(raiz, typeof msg === 'string' ? tr(msg) : msg, ...resto); };
  }
  if (navigator.share) {
    const share = navigator.share.bind(navigator);
    try { navigator.share = d => share(d ? Object.assign({}, d, { title: tr(d.title), text: tr(d.text) }) : d); } catch (err) { /* só leitura */ }
  }

  function iniciar() {
    try {
      preparar();
      raizDoc.lang = 'en';
      varrer(raizDoc);
      obs.observe(raizDoc, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRS.concat(['value']) });
      iniciado = true;
    } finally { mostrar(); }
  }
  // espera o jogo.js preencher os textos da página com os nomes do config.js
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})(typeof window !== 'undefined' ? window : globalThis);
