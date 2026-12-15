# Personagem

```js
export const LEO = { pele: 'media', cabelo: 'topete', corCabelo: '#4a2c1c', roupa: 'moletom', cor: '#f2a33a', calca: '#33476b', semente: 1 };
const l = s.boneco(LEO, { x: -.4, z: .2 });              // metros; adulto tem 1,75. altura: 2 muda o tamanho
l.atua(t, [[0, 'calmo', 'solto'], [1.2, 'susto', 'maosCabeca', { olhoX: .8 }]], { fala: true });
```

| Campo | Opções |
|---|---|
| pele | clara media morena escura palida, ou uma cor |
| cabelo | careca raspado topete franja cacheado longo chanel coque rabo moicano idoso |
| roupa | camiseta listrada moletom terno jaleco colete uniforme militar vestido avental astronauta executivo |
| chapeu | bone gorro quepe capacete militar chef palha coroa fone astronauta |
| barba / oculos | bigode cheia rala / redondo quadrado sol |
| cores | cor (roupa), cor2 (detalhe, gravata, listra), calca, tenis, corCabelo, corChapeu |
| outros | brinco, crianca: true, semente (muda o ritmo da piscada) |

**Emoções:** calmo feliz rindo confiante debochado curioso desconfiado preocupado susto panico bravo gritando triste
chorando cansado pensando nojo morto.

**Gestos:** solto cintura aponta apontaCima acena maosAlto comemora maosCabeca queixo bracosCruzados explica naoSei para
segura mostra aperta volante medo corre.

**Extras (4º item da chave):** `vira` -1 a 1 (para onde o rosto vira), `olhoX` `olhoY` -1 a 1 (olho para cima é
negativo), `cab` (inclina a cabeça, graus), `cabY`, `lean`, `agacha` 0 a 1, `sentado: 1`, `treme`, e a posição exata das
mãos: `eX eY` (esquerda) e `dX dY` (direita), com pé em y 0, ombro em -510 e topo da cabeça em -920. `passo: .1` deixa a
troca de pose mais seca.

**Objeto na mão:** `l.ferro = { d: 'celular' }` (mão direita `d`, esquerda `e`): celular cafe papel martelo mala lanterna
microfone binoculo chave dinheiro. Também aceita uma função `(ctx) => {...}` que desenha o objeto.

**Andar e correr** (o pé não patina, porque o passo vem da distância):
```js
const d = t * 1.4; l.em(-2 + d, 0, 1);                   // 1.4 m/s andando, 3.5 correndo
l.atua(t, [[0, 'feliz', 'solto']], { modo: (p) => B.anda(p, d) });       // B.anda(p, d, true) corre
```
Para andar para a esquerda: `l.mesh.scale.x = -1`.

**Boa atuação**
- O rosto muda junto com a palavra, ou 0,1 s antes. Toda cena com boneco tem pelo menos uma troca de emoção ou gesto.
- Quem não fala reage. Dois bonecos com emoções opostas (um em pânico, o outro debochado) é a piada mais barata que há.
- `fala: true` mexe a boca com a narração: usa só quando a frase é do personagem. Nas outras, deixa a boca com a emoção.
- O olho aponta para o que importa no quadro.
- O protagonista usa uma cor forte que não se repete no cenário e aparece na primeira cena em que há gente.

**Roupa, cabelo ou chapéu novo:** acrescenta uma entrada em `ROUPA`, `CABELO`, `CHAPEU` ou `OBJETO` em
`engine/boneco.js`, copiando o jeito das que existem: forma fechada, contorno de 13, um detalhe em 7 a 9.
