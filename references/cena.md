# Cena, câmera e som

```js
const quarto = (s) => {                                   // monta UMA vez: cenário, luz, bonecos
  s.clima('interior').sombra(4); s.poe(B.sala({ w: 5 }), em(B.cama(), -1.4, 0, -1));
  const l = s.boneco(LEO), k = s.em(cue(2, 'acorda'));    // s.em(): segundo do vídeo -> segundo desta cena
  return (t) => {                                         // roda a cada quadro: só conta, nunca sorteio nem memória
    l.atua(t, [[0, 'cansado', 'solto'], [k, 'susto', 'maosCabeca']]);
    s.camera(t, [[0, [0, 1.5, 5], [0, 1.2, 0], 42], [s.dur, [.2, 1.4, 3.6], [0, 1.3, 0], 42]]);
  };
};
export default [ { nome: 'quarto', em: () => inicio(2) - .05, monta: quarto, funde: .2 } ];
```
- **Tempo:** `cue(parte, 'palavra', vez)`, `inicio(parte)`, `fim(parte)`. A ação cai em cima da palavra; o corte, 0,05 a
  0,1 s antes dela. `s.dur` é a duração da cena. Usa `B.rnd(n)` no lugar de `Math.random`, senão o quadro treme.
- `funde: .2` mistura com a cena anterior (passagem de tempo ou lugar). O normal é corte seco.
- `sobre: (ctx, t, W, H) => {}` na cena desenha em 2D por cima de tudo (seta, círculo, lupa).
- `vai(t, t0, dur, de, para, curva)` anima um número. Curvas: ease easeIn easeOut back linear.

**Climas:** dia tarde noite tempestade espaco sonho inferno interior interiorNoite. Dá para ajustar:
`s.clima('dia', { tinta: '#ffe' })`. `s.sombra(raio, x, y, z)` põe a sombra nítida onde está a ação. `s.luz(cor, forca, x,
y, z, alcance)` é lâmpada. `s.expo` clareia ou escurece e `s.brilho` é o clarão das luzes (0 desliga).

**Câmera:** `s.camera(t, [[seg, [onde], [para onde olha], zoom], ...], { mao, treme, gira, curva })`. Na vertical, com zoom
42, a largura visível é 0,43 x a distância. Um boneco inteiro pede 4,5 m; dois, 5 m; rosto, 2,2 m.
- Todo plano se mexe: aproxima devagar, sobe, passa de lado ou gira. Impacto: `treme: .3 * Math.exp(-f * 5)`, com f sendo
  o tempo desde a batida.
- Varia o tamanho: geral do lugar -> médio do boneco -> detalhe do objeto -> reação. Nunca dois planos iguais seguidos.
- Planos que são a cara do estilo: de baixo para cima num prédio, de dentro do carro ou da máquina, muito de perto num
  botão ou visor, vista de cima da cidade, o mundo cortado ao meio mostrando o que há embaixo, a multidão olhando.
- Cada cena dura de 1,2 a 3,5 s. Os três primeiros segundos têm dois planos.

**Legenda:** automática, uma ou duas palavras a 70% da altura. Deixa essa faixa sem rosto, placa ou número importante.
Número e texto importantes ficam dentro do mundo: placa, visor, tela, letreiro.

**Multidão:** `const m = s.multidao([VISUAL, ...], 22, { area: [7, 5], z: -2, emo: ['susto', 'curioso'], gesto: ['solto'] })` e
`m.pula(t)`.

**Partículas:** `s.particulas('estilhaco', { em: k, x, y, z, n: 60, forca: 8, tam: .3 })`. Tipos: poeira fumaca faisca
estilhaco chuva neve estrela confete bolha. Com `sempre: true` não param. `tam` é o raio em metros: poeira e fumaça
acima de .4 perto da câmera tapam o quadro.

**Sons** (`export const sons = () => [{ som: 'baque', em: () => cue(3, 'cem'), db: -10 }]`):
vento_rapido pop clique baque explosao quebra sino plim alarme erro sobe desce tique passo freada buzina motor splash
batida. Fundos, com `ate`: f_cidade f_vento f_chuva f_sala f_espaco f_maquina. `arquivo: 'sons/x.wav'` usa um som da pessoa.
Efeito entre -8 (forte) e -20 (leve), fundo entre -27 e -36. Cada batida visual tem som, e o resto fica quieto.

**Erros já cometidos**
- Placa larga cortada na vertical: põe a placa ACIMA do boneco, não ao lado.
- Poeira de explosão cobrindo a tela inteira: confere os quadros logo depois de todo impacto.
- Objeto que sobe ou corre e sai do quadro: a câmera tem de ir junto.
- Mão que aperta botão entra por baixo, nunca pela frente, senão tapa o botão.
- Boneco dentro de um veículo que gira: `b.fixo = true`, e `dentro: grupoDoVeiculo` ao criar.
