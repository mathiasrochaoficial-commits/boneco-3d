# Cenário

Medidas em metros, chão em y = 0, frente para +z. `em(obj, x, y, z, giro, escala)` posiciona e `s.poe(a, b, ...)` põe na cena.

**Peças prontas**
`predio({w,h,d,cor,estilo:'tijolo'|'vidro'|'liso',noite,s})` `rua({comp,larg,noite,s,sem:['esq'],alto:[9,26]})`
`cidadeLonge({n,raio,noite})` `carro({cor,tipo:'sedan'|'suv'|'taxi'|'policia'})` (gira as rodas: `c.rodas.forEach(r =>
r.rotation.x = d / .36)`) `arvore` `pinheiro` `poste({aceso})` `semaforo({cor})` `placa(['LINHA 1','LINHA 2'],{w,h,alt,fundo,cor})`
`cone` `caixote({txt})` `sala({w,d,h,parede,piso:'madeira'|'azulejo'|'metal'|'concreto',corPiso,janela})` `mesa` `cadeira`
`sofa` `cama` `estante` `planta` `vaso` `monitor()` `pedra` `montanha` `nuvem` `planeta({r,mar,terra})`
`chao('grama'|'terra'|'asfalto'|'concreto'|'neve'|'areia')` `corteSolo({w,d,camadas,vao:{x,y,w,h}})`

**Texto e telas**
`letreiro('100', { w, h, fundo, cor, borda, brilha })` é uma placa solta; `l.escreve('101')` troca o texto.
`tela(w, h).pinta((ctx, w, h) => {...})` é celular, painel ou mapa desenhado a cada quadro. O monitor tem `.tela`.

**Formas para construir o que falta**
`caixa(w,h,d,mat,x,y,z)` (y é a base) `macia` (cantos redondos) `cilindro(r,h,mat,x,y,z,raioDeCima)` `bola` `plano`
`tubo(pontos,r,mat)` `torno(perfil,mat)` (vaso, sino, garrafa) `extruda(contorno,espessura,mat,{curva})` (silhueta com volume)
`grupo(...)` `copias(malha, [[x,y,z,giro,escala]...])` (centenas baratas) `contorno(obj)` (traço preto, para o objeto
principal combinar com os bonecos).
`mat('#cor', { tex, aspero: 0-1, metal: 0-1, brilha: 0-2, vidro: .3 })`. Texturas: `TEX.tijolo(cor,[rx,ry])` concreto asfalto
madeira azulejo metal grama terra papel fachada. Imagem própria: `import img from '../imagens/x.png'` e
`new B.T.TextureLoader().load(img)`.

**Como fazer um cenário bom**
- Três distâncias em todo quadro: algo perto, a ação e o fundo. Na rua: carro ou árvore perto, prédios, cidade longe.
- O objeto da história (o elevador, o volante, a árvore falsa) é construído com capricho: 10 a 25 peças, um material
  diferente por parte, um letreiro, desgaste ou parafuso. O resto pode ser simples.
- Duas cores fortes no cenário e uma terceira só do protagonista. Muda o clima quando a história vira.
- Metal sem luz fica cinza-escuro: põe uma `s.luz` perto. Interior sem janela pede uma luminária com `brilha`.
- Conta uma piada no cenário: placa, cartaz, etiqueta da caixa. Curto, e legível em menos de um segundo.
- Uma cena leve tem até uns 300 objetos. Passou disso, usa `copias`.
