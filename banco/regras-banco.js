// Gera as regras do Realtime Database para usuarios e duelos (partida rápida).
// Rodar: node banco/regras-banco.js  -> escreve banco/regras-linha.txt
// Colar a linha no console do Firebase (Realtime Database > Regras), dentro de "rules", no lugar de banidos, aparelhos, usuarios, duelos, hist e aovivo.
// Nas regras só do console (fila, salas, partidas), a escrita exige conta não banida.
// As outras regras (fila, salas, partidas) ficam só no console.

// conta banida não escreve nada
const NB = "!root.child('banidos').child('contas').child(auth.uid).exists()";
const dono = "auth != null && auth.uid === $uid && " + NB;
// conta de administrador (Kirito): bane e desbane
const ADMIN = "auth != null && auth.uid === 'nKQp8Hh0AThsFzpDE86p32W2xUG2'";
const num = { ".write": dono, ".validate": "newData.isNumber()" };
// pontos: só mudam com os dois registros do duelo batendo
const C = "data.parent().child('aberta').val()";
const M = `root.child('duelos').child(${C}).child($uid)`;
const V = `root.child('duelos').child(${C}).child(${M}.child('r').val())`;
const NR = `newData.parent().parent().parent().child('duelos').child(${C}).child($uid)`;
const acordo = `${V}.child('f').exists() && ${M}.child('f').val() === ${V}.child('f').val() && (${M}.child('h').val() === ${V}.child('h').val() || ${M}.child('h').val() === 'saiu' || ${V}.child('h').val() === 'saiu') && ((${M}.child('f').val() === $uid && newData.val() === data.val() + ${M}.child('g').val()) || (${M}.child('f').val() === ${M}.child('r').val() && newData.val() === data.val() - ${V}.child('g').val()))`;
const abandono = `!${V}.child('f').exists() && ${M}.child('f').val() === $uid && now - ${M}.child('t').val() > 1800000 && newData.val() === data.val() + ${M}.child('g').val()`;
const pontos = `${dono} && ((!data.exists() && newData.val() === 1000) || (data.exists() && ${M}.child('pago').val() !== true && ${NR}.child('pago').val() === true && ${V}.child('r').val() === $uid && ${M}.child('f').exists() && ((${acordo}) || (${abandono}))))`;
const usuarios = { ".read": true, ".indexOn": ["pontos"], "$uid": {
  nome: { ".write": dono, ".validate": "newData.isString() && newData.val().length >= 1 && newData.val().length <= 16" },
  criado: { ".write": dono + " && !data.exists()", ".validate": "newData.isNumber()" },
  vitorias: num, derrotas: num, empates: num, ranqueadas: num,
  aberta: { ".write": dono, ".validate": "newData.isString() && newData.val().length === 32" },
  pontos: { ".write": pontos, ".validate": "newData.isNumber()" } } };
// duelos
const W1 = dono + " && !data.exists() && data.parent().exists()";
const MP = "newData.parent().child('p').val()";
const RP = "root.child('duelos').child($canal).child(newData.parent().child('r').val()).child('p').val()";
const S = `(${RP} - ${MP} + 10000)`;
const Q = `((${S} - ${S} % 25) / 25 - 384)`;
const g = `newData.isNumber() && ((${Q} <= 1 && newData.val() === 1) || (${Q} >= 31 && newData.val() === 31) || (newData.val() > 1 && newData.val() < 31 && newData.val() === ${Q}))`;
const duelos = { "$canal": { ".read": "auth != null", ".validate": "$canal.matches(/^[a-f0-9]{32}$/)", "$uid": {
  ".write": dono + " && !data.exists()",
  ".validate": "newData.hasChildren(['r', 'p', 't'])",
  r: { ".validate": "newData.isString() && newData.val() !== $uid && newData.val().length <= 60" },
  p: { ".validate": "newData.isNumber() && (data.exists() || newData.val() === root.child('usuarios').child($uid).child('pontos').val())" },
  t: { ".validate": "data.exists() || newData.val() === now" },
  f: { ".write": W1, ".validate": "newData.isString() && (newData.val() === $uid || newData.val() === 'E' || newData.val() === newData.parent().child('r').val())" },
  h: { ".write": W1, ".validate": "newData.isString() && newData.val().length >= 1 && newData.val().length <= 40 && (newData.val() !== 'saiu' || newData.parent().child('f').val() === newData.parent().child('r').val())" },
  g: { ".write": W1, ".validate": g },
  pago: { ".write": W1, ".validate": "newData.val() === true" },
  "$outro": { ".validate": false } } } };
// histórico de partidas: cada um escreve só o seu
const str = n => ({ '.validate': 'newData.isString() && newData.val().length <= ' + n });
const hist = { '$uid': { '.read': true, '.indexOn': ['t'], '$h': {
  '.write': dono, '.validate': "newData.hasChildren(['t', 'res'])",
  t: { '.validate': 'newData.isNumber()' }, res: { '.validate': "newData.isString() && newData.val().matches(/^[VDE]$/)" },
  adv: str(80), modo: str(12), rep: { '.validate': "newData.isString() && newData.val().length <= 3000" },
  pts: { '.validate': 'newData.isNumber()' }, anulada: { '.validate': 'newData.isBoolean()' }, '$outro': { '.validate': false } } } };
// partidas ao vivo (como salas: aberto, quem criou grava e apaga)
const aovivo = { '.read': true, '.indexOn': ['t'], '$c': { '.write': 'auth != null && ' + NB,
  '.validate': "$c.matches(/^[A-Z0-9]{5}$/) && newData.hasChildren(['nome', 'jogo', 'nomes', 't'])",
  nome: str(24), jogo: { '.validate': "newData.isString() && newData.val().matches(/^(duelo|duplas|todos)$/)" }, nomes: str(80),
  t: { '.validate': 'newData.isNumber() && newData.val() <= now' }, '$outro': { '.validate': false } } };
// banidos: contas e aparelhos. A própria conta pode se marcar banida se entrou num aparelho banido.
const AP = '/^[A-Za-z0-9_-]{8,64}$/';
const banidos = { '.read': true,
  contas: { '$uid': { '.write': ADMIN + " || (auth != null && auth.uid === $uid && !data.exists() && newData.child('ap').isString() && root.child('banidos').child('aparelhos').child(newData.child('ap').val()).exists())",
    '.validate': "newData.hasChildren(['t'])" } },
  aparelhos: { '$ap': { '.write': ADMIN, '.validate': '$ap.matches(' + AP + ') && newData.isString()' } } };
// aparelhos em que cada conta entrou (só o administrador lê)
const aparelhos = { '.read': ADMIN, '$uid': { '$ap': { '.write': 'auth != null && auth.uid === $uid', '.validate': '$ap.matches(' + AP + ') && newData.isNumber()' } } };
const linha = '"banidos": ' + JSON.stringify(banidos) + ', "aparelhos": ' + JSON.stringify(aparelhos) + ', "usuarios": ' + JSON.stringify(usuarios) + ', "duelos": ' + JSON.stringify(duelos) + ', "hist": ' + JSON.stringify(hist) + ', "aovivo": ' + JSON.stringify(aovivo) + ',';
require('fs').writeFileSync(__dirname + '/regras-linha.txt', linha);
console.log(linha.length, pontos.length, g.length);
