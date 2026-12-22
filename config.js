// ================== HEXASTRA - NOME DO JOGO E NOMES DAS PEÇAS ==================
// Edite os nomes, salve este arquivo e recarregue o jogo (F5).
//
// nome      -> nome da peça no jogo
// plural    -> nome no plural (usado em frases como "2 Gafanhotos")
// feminino  -> true se o nome for feminino ("a Aranha"), false se masculino ("o Besouro").
//              O jogo usa isso para escrever as frases certas ("cercado" ou "cercada", "o" ou "a").
//
// O MOVIMENTO de cada peça é fixo (está escrito em cima de cada linha). Aqui você muda só o nome.
// Não apague as aspas ' ' nem as vírgulas.

window.HEXASTRA_CONFIG = {
  // ================== NOME DO JOGO ==================
  // nome       -> nome que aparece no título da aba, nos logos e nos textos do jogo
  // assinatura -> texto pequeno embaixo do logo ('' para não mostrar)
  // logoCorte  -> quantas letras do começo do logo ficam brancas; o resto fica colorido
  jogo: { nome: 'HexAstra', assinatura: 'by DreamCode', logoCorte: 3 },

  pecas: {
    // Peça principal: anda 1 espaço. Se for cercada pelos 6 lados, o dono perde.
    S: { nome: 'Abelha-rainha', plural: 'Abelhas-rainhas', feminino: true },

    // Anda quantos espaços quiser em volta do ninho.
    F: { nome: 'Formiga', plural: 'Formigas', feminino: true },

    // Salta em linha reta por cima de uma fila de peças.
    G: { nome: 'Gafanhoto', plural: 'Gafanhotos', feminino: false },

    // Anda exatamente 3 espaços pela borda.
    E: { nome: 'Aranha', plural: 'Aranhas', feminino: true },

    // Anda 1 espaço e pode subir em cima de outras peças.
    C: { nome: 'Besouro', plural: 'Besouros', feminino: false },

    // 2 passos por cima das peças e 1 descendo.
    J: { nome: 'Joaninha', plural: 'Joaninhas', feminino: true },

    // Anda 1 espaço, ou fica parado e muda uma peça vizinha para outro lugar em volta dele.
    R: { nome: 'Tatuzinho', plural: 'Tatuzinhos', feminino: false },

    // Copia o movimento das peças encostadas nele.
    M: { nome: 'Mosquito', plural: 'Mosquitos', feminino: false },

    // Voa exatamente 2 espaços, pode pousar em cima de outra peça.
    L: { nome: 'Libélula', plural: 'Libélulas', feminino: true },

    // Anda 1 espaço e trava as peças rivais encostadas nela.
    B: { nome: 'Minhoca', plural: 'Minhocas', feminino: true },

    // Troca de lugar com uma peça vizinha (só anda 1 se não tiver com quem trocar).
    T: { nome: 'Centopeia', plural: 'Centopeias', feminino: true },

    // Sobe numa peça sua, anda só por cima das suas e desce num espaço vazio.
    A: { nome: 'Barata', plural: 'Baratas', feminino: true },

    // Anda 2 espaços (pode passar por cima das peças, mas termina no chão), ou cada uma das duas anda 1.
    Y: { nome: 'Mosca', plural: 'Moscas', feminino: true },

    // Anda 1 espaço, ou faz uma jogada com uma peça rival encostada nele.
    Q: { nome: 'Carrapato', plural: 'Carrapatos', feminino: false }
  }
};
