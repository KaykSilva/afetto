# A · Cena 3D da caixa de presente

Seção `#feito-a-mao`. Rolar monta a caixa; rolar para trás desmonta.

## Status
- [x] A0 (lead): three.js empacotado, logo embutido, cópia de segurança
- [x] A1: palco
- [x] A2: caixa
- [x] A3: flores
- [x] A4: tampa
- [x] A5: laço
- [x] A6: integração
- [ ] A7: revisão

Só o lead edita este arquivo.

## Decisões
- Caixa retangular, tampa solta. Base vinho `#8A0338`, tampa creme `#FFF5ED` com logo e ondas laranja, vinho e rosa. Dentro, só flores de chenille. Fita de cetim vinho; sobre a base vinho, usar `#A30D49` e brilho para separar.
- A cena fica sobre um painel creme: a seção é vinho e a caixa sumiria nela.
- O site abre por duplo clique (`file://`): só scripts clássicos, sem `import`, `fetch`, workers ou CDN. Nenhuma textura de arquivo de imagem (o WebGL recusa). O logo vem de `window.AFETTO_LOGO` (data URI).
- `site/vendor/three.min.js` define `window.THREE`, r187, só o núcleo.

## Espaço
Y para cima. Mesa em y=0. Caixa centrada na origem: largura 3.2 (x), profundidade 2.2 (z), altura 1.1, espessura 0.04. Interior útil: |x|<1.5, |z|<1.0, y de 0.05 a 1.05. Tampa: 3.32 x 2.32, altura 0.42; fechada, o topo externo fica em y=1.16.

## Contrato
Cada peça é um arquivo em `site/js/box/` que registra
`(window.AfettoBox ||= { parts: {} }).parts.NOME = (THREE, ctx) => ({ group, update(p), dispose() })`.
- `ctx = { mobile: boolean, colors, requestRender() }`; `colors = { wine, satin, cream, orange, pink, yellow, leaf }` em hexadecimal.
- `p` de 0 a 1 é o progresso da cena inteira. `update(p)` é função pura de `p`: sem relógio, sem estado acumulado, sem `Math.random` (usar gerador com semente). Assim a cena volta igual.
- A fábrica não toca no DOM da página. `document.createElement("canvas")` é permitido para texturas.

## Linha do tempo (p)
| p | Cena |
|---|---|
| 0.00–0.06 | planificação em cruz parada na mesa, vincos visíveis |
| 0.06–0.34 | paredes sobem uma a uma, abas de canto fecham por dentro |
| 0.36–0.66 | 9 flores caem uma a uma, com quique curto |
| 0.66–0.80 | tampa desce inclinada, endireita e encaixa |
| 0.80–0.92 | fita envolve a caixa (duas faixas cruzadas, por fora da tampa) |
| 0.92–1.00 | laço se forma e a tag pousa |

Passos do texto: Dobra até 0.35, Recheio até 0.80, Laço até 1.

## Desempenho
Render só sob demanda. Pixel ratio até 1.75 (celular 1.5). Até 26 mil fibras no desktop e 9 mil no celular, em InstancedMesh. Sombra 1024 no desktop, sem sombra dinâmica no celular. Meta: 50 fps rolando em Intel Iris Xe.

## Verificação por passo
- Worker: `node tools/box/check.cjs` (carrega as peças com THREE em `vm`; exige pureza de `update` e limites).
- Lead: capturas em p = 0, .2, .34, .5, .66, .8, .92, 1, indo e voltando, e fps em GPU real.
- Testes não podem ser afrouxados para passar.
