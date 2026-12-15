---
name: boneco-3d
description: "Cria vídeos animados (Short ou longo) com bonecos 2D cabeçudos e expressivos dentro de cenários 3D, no estilo curiosidade e \"E se...?\", com câmera em movimento, troca de plano a cada 2 ou 3 segundos e legenda palavra por palavra. Use quando pedirem vídeo boneco 3D, animação de personagem 2D em mundo 3D, vídeo de curiosidade ou história animada nesse estilo, ou um novo episódio, personagem ou cenário dele."
---

# boneco-3d

Bonecos desenhados em 2D (traço grosso, cabeça grande, rosto muito expressivo) vivendo dentro de um mundo 3D com luz,
sombra e câmera de verdade. Tudo é feito por código: Three.js no Chrome, sem imagem de IA e sem crédito pago.

Tu (Claude) toca o processo inteiro, e a pessoa decide. Fala simples e no idioma dela. Em cada etapa marcada com OK,
mostra o resultado, faz uma pergunta só e espera. Se ela disser "faz tudo", segue até o fim e para só no que gasta
dinheiro ou crédito dela.

```
0 Instalar   uma vez por computador
1 Ideia      3 ganchos e títulos                          OK
2 Roteiro    110 a 170 palavras num Short                 OK
3 Elenco     personagens e 4 a 6 quadros de teste         OK
4 Filme      10 a 25 cenas, conferidas em fotos
5 Voz        TTS do Google AI Studio -> tempo das palavras OK
6 Som        efeitos, ambiente, música dela
7 Render     vídeo, conferência final, entrega            OK
```

`B3D` abaixo quer dizer `node "<pasta desta skill>/scripts/b3d.mjs"`. Cada vídeo tem a sua pasta, e os comandos rodam
dentro dela. Funciona em Windows, Mac e Linux, sem WSL: só precisa de Node 20+ e de Chrome ou Edge.

## 0. Instalar
`B3D checar`. Se faltar algo, avisa que vai baixar bibliotecas e um modelo de fala (uns 490 MB, só na primeira vez) para
`~/.boneco3d` e roda `B3D instalar`. Depois: `B3D novo 001-nome` (Short) ou `B3D novo 001-nome --longo` (16:9).
`B3D novo teste --demo` cria o filme de exemplo. **Antes do primeiro filme, lê `demo/film/filme.js` inteiro**: é o
modelo de como se escreve cena, cenário próprio, câmera e som. Nunca entregues as cenas da demo num vídeo novo.

## 1 e 2. Ideia e roteiro
Lê `references/roteiro.md`. Fato se confere na internet antes de entrar no texto; suposição se conta como suposição.
Escreve `roteiro.md` com partes `## 1 Título` e o texto embaixo. Mostra com a contagem de palavras.

## 3. Elenco
Lê `references/personagem.md`. Define os personagens em `film/elenco.js`. Faz 4 a 6 cenas do começo, roda
`B3D fotos cenas` e mostra a folha `saida/folha-01.jpg`. Pergunta se o visual é esse.

## 4. Filme
Lê `references/cena.md` e `references/cenario.md`. `B3D tempo` estima os tempos pelo roteiro, então dá para montar tudo
antes da voz. O filme é `film/filme.js`: uma lista de `{ nome, em, monta }`, e cada `monta(s)` devolve `(t) => {...}`.
1. Escreve antes uma linha por cena: o que a frase diz, o que se vê, o que se mexe, que plano é (ver cena.md).
2. Programa as cenas e roda `B3D conferir` até dar "sem erros".
3. `B3D fotos cenas` e **olha cada folha**. Corrige rosto ou placa cortada, legenda em cima do que importa, quadro
   vazio, escuro ou igual ao anterior. Para movimento: `B3D fotos 12-14 0.15`.
4. Faz no mínimo duas passadas completas. A segunda é onde o vídeo fica bom.

## 5. Voz
A voz padrão é o **TTS do Google AI Studio** (aistudio.google.com/generate-speech): **Riko** em português, **Enzo** em inglês.
Nome e estilo ficam em `"voz"` no project.json. Nunca entregues vídeo com voz robótica de sistema (espeak e parecidas).
1. `B3D falas` escreve `saida/falas.txt`: voz, estilo e o texto em blocos prontos para colar.
2. Pergunta uma vez se pode gerar na conta dela, porque gasta a cota, e baixar os áudios. Com o sim, e com acesso ao
   navegador, abre a página, escolhe a voz, cola o estilo e cada bloco, gera e baixa. Sem acesso, entrega o falas.txt e
   espera os arquivos. Se aparecer limite de cota, avisa: não troques de conta nem de voz por conta própria.
3. Guarda em `voz/01.wav`, `voz/02.wav`... O site às vezes baixa o áudio anterior: o passo 4 mostra se veio o texto errado.
4. `B3D voz` encurta as pausas, acha o tempo de cada palavra (português, inglês, alemão, espanhol, francês e outros idiomas
   europeus; norueguês não é garantido) e lista o que ouviu diferente. Número e nome escritos de outro jeito é normal.
   Palavra trocada ou bloco quase todo diferente pede gerar de novo.
5. Faz a pessoa ouvir `saida/voz.wav` antes do render.

Ajustes: `"corta_pausas"` é a pausa máxima em segundos (0 desliga) e `"acelera": 1.1` deixa mais rápido. Depois de mexer,
`B3D voz` de novo: os cues acompanham sozinhos. Repete `conferir` e `fotos cenas`. Gravação própria também serve.

## 6. Som
Lista `sons` no fim de filme.js; nomes em `references/cena.md`. Música é da pessoa, com direito de uso: arquivo em
`musica/` e caminho em `"musica"` no project.json. `B3D som` gera `saida/som.wav` a -14 LUFS.

## 7. Render e entrega
`B3D render` gera `saida/<nome>.mp4` e continua de onde parou se for interrompido. Com placa de vídeo leva minutos; sem
ela, perto de 20 segundos por segundo de vídeo. Testa um trecho com `--de 5 --ate 8`. `B3D legenda` gera o .srt.
**Antes de dizer que está pronto**, tira fotos do mp4 final com ffmpeg, olha, e confere duração e áudio.
Entrega o vídeo, o título e a descrição. A pessoa é quem publica.

## Regras do estilo
- O estilo é desta skill: cabeça de pão de forma, pele colorida, roupa, mãos e tênis. Inspirar-se no ritmo e na linguagem
  de outro canal pode; copiar personagem, roteiro, título ou cena dele, não. Personagem de marca, filme ou jogo também não.
- Pessoa real e viva não vira boneco. História com morte: sem sangue, sem corpo, sem piada com a vítima.
- O mundo é 3D e o boneco é 2D. Nunca faças o boneco em 3D nem o cenário chapado: o contraste é o estilo.
- Se faltar roupa, chapéu, móvel ou veículo, desenha: o motor fica em `engine/` dentro da pasta do vídeo e pode crescer.

## Na nuvem (app do Claude)
- A pasta da skill pode ser só leitura, e tudo é gravado em `~/.boneco3d` e na pasta do vídeo. A instalação pode precisar
  rodar de novo em outro chat.
- Sem placa de vídeo o render é lento. Roda em segundo plano, acompanha até acabar e usa `--paginas 2`. Vídeo de mais de
  1 minuto rende mais no Claude Code, no computador da pessoa.
- Manda as folhas, o `som.wav` e o mp4 como arquivos: ela não vê a pasta de trabalho.

## Arquivos
| Onde | O quê |
|---|---|
| `scripts/b3d.mjs`, `sons.mjs` | todos os comandos; efeitos sonoros gerados por conta |
| `modelo/engine/boneco.js` | personagem: rosto, roupas, cabelos, poses, objetos na mão |
| `modelo/engine/mundo.js` | materiais, texturas e peças de cenário |
| `modelo/engine/cena.js` | clima, luz, câmera, multidão, partículas |
| `modelo/engine/principal.js` | junta cena, brilho, vinheta e legenda em cada quadro |
| `modelo/` | com o que uma pasta nova começa |
| `demo/` | filme de exemplo: "E se o elevador do teu prédio não parasse mais de subir?" |
