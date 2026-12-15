# boneco-3d

Skill para o Claude que cria vídeos animados com bonecos 2D expressivos dentro de cenários 3D, em formato Short ou longo.
Tudo é desenhado por código, com legenda palavra por palavra, efeitos sonoros e câmera em movimento.

![Quadros do vídeo de demonstração](exemplo.jpg)

## Instalar no Claude Code

Cole isto no Claude Code:

```
install the skill from github.com/mathiasrochaoficial-commits/boneco-3d
```

Ou no terminal:

```
git clone https://github.com/mathiasrochaoficial-commits/boneco-3d ~/.claude/skills/boneco-3d
```

Depois é só pedir: **faz um vídeo boneco-3d sobre...**

## O que precisa

- Node 20 ou mais novo
- Google Chrome ou Edge
- Na primeira vez, o Claude baixa as bibliotecas e um modelo de fala de uns 490 MB
- A narração: um áudio teu ou de um gerador de voz, como o Google AI Studio

Testado em Linux. Feito para rodar também em Windows e Mac, mas ainda sem teste nesses sistemas.

## Bibliotecas usadas

Baixadas na instalação, cada uma com a sua licença: three, esbuild, puppeteer-core, sherpa-onnx, ffmpeg, fonte Archivo
Black (OFL) e o modelo de fala NVIDIA Parakeet TDT 0.6B v3 (CC BY 4.0).
