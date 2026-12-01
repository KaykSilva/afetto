# Afetto Presentes — Design System

Fonte: brandboard (`identidade.jpg`), logo vetorial e logo em chenille. Implementado em `site/css/styles.css` (tokens em `:root`).

## Conceito
**"Afeto que dura."** Flores de fio de cachimbo (chenille) são macias, feitas à mão e não murcham. O site traduz isso em: formas arredondadas, textura felpuda, cores quentes de presente e movimento suave (flores que balançam).

## Cor
| Token | Hex | Uso |
|---|---|---|
| `--wine` | `#8A0338` | Títulos, botões primários, seções de destaque |
| `--orange` | `#F28C58` | Acentos, CTA secundário, laço, detalhes |
| `--pink` | `#F3B8C7` | Superfícies suaves, embrulho, texto sobre vinho |
| `--cream` | `#FFF5ED` | Fundo base (com grão de linho sutil) |
| `--wine-900` `#4F0220` · `--wine-700` `#6C022C` | derivadas | Contato, rodapé, texto sobre laranja |
| `--orange-600` `#B84A0C` | derivada | Texto laranja (contraste em fundo claro) |
| `--pink-100` `#FBE3EA` | derivada | Fundos de cards |
| `--leaf` `#5F7C4B` | nova | Apenas hastes e folhas das flores |
| `--kraft` `#D8B595` | do mockup | Papel kraft em fotos/embalagem |

Regras: vinho = autoridade, laranja = alegria, rosa = carinho. Laranja `#F28C58` **não** serve para texto pequeno sobre creme (use `--orange-600`). Máximo ~60% creme / 25% vinho / 10% laranja / 5% rosa por tela.
Flores admitem também amarelo `#F7C948`, roxo `#8E5ba8`, vermelho `#D1213F` (somente dentro das ilustrações).

## Tipografia
- **Nunito** (rounded, do brandboard): 800/900 títulos, 400–700 texto.
- **Fraunces itálico**: só para a palavra-emoção de cada título ("nunca murcham", "que dura") — contraste elegante com o Nunito.
- Escala: display `clamp(2.6–4.9rem)`, H2 `clamp(2–3.4rem)`, H3 1.35rem, corpo 1.05rem, mini 0.85rem. Entrelinha 1.05 (títulos) / 1.6 (corpo). Eyebrows: caixa-alta, tracking .32em, flanqueadas por traço laranja.

## Espaço, forma e sombra
- Base 8px: 8 · 16 · 24 · 32 · 48 · 64 · 96 · 128.
- Raios: 12 / 22 / 36 / pill. **Nunca cantos vivos** (ecoa o logo arredondado).
- Sombras sempre tingidas de vinho (`rgba(138,3,56,.35)`), nunca cinza.
- Seções alternam cream → vinho → pink-100, com cantos superiores de 36px.

## Textura "fio de cachimbo"
Assinatura do site, gerada em SVG (`site/js/flowers.js`):
1. Traço base na cor da flor (7px, pontas redondas).
2. Cerdas claras: tracejado reto `1.5 4.2`, mais largo que a base.
3. Cerdas escuras: tracejado reto `1.2 6.4`, deslocado.
4. Filtro `feTurbulence + feDisplacementMap` (escala 2.6) para borda irregular.
5. `bake()` converte pétalas, hastes e embrulho em imagens na abertura, para a animação ficar leve.
Miolos são "pompons": círculo + 3 anéis tracejados.

## Componentes
- **Botões** pill: primário vinho, ghost (contorno vinho), laranja (sobre vinho). Hover: sobe 3px + escala 1.02.
- **Card de produto**: fundo tingido, tag pill, ilustração, título, texto curto, link "Pedir este →". Hover: sobe 8px, gira -0.6°.
- **Chip/Swatch** (configurador): chip pill com `aria-pressed`; swatch circular 40px com anel creme quando ativo.
- **Marquee** vinho inclinado -1.2° entre hero e coleção.
- **Passos**: círculo laranja numerado com duplo anel.
- **Logo**: versão vetorial no topo; versão chenille como imagem "feito à mão".

## Movimento
- Easing `cubic-bezier(.22,1,.36,1)`; 0.4–1.1s.
- Flores: balanço contínuo ±1.6° com atraso por flor + inclinação até 5° seguindo o mouse + cabeça cresce 7% no hover.
- Cenas com scroll: GSAP 3.13, ScrollTrigger e Lenis 1.3 em `site/vendor/`; código em `js/cinema.js` e `css/cinema.css`.
- Título do hero sobe linha a linha; seções aparecem com fade+translateY 40px.
- `prefers-reduced-motion`: tudo estático.

## Acessibilidade
Contraste calculado: vinho/creme 9.1:1; `--orange-600`/creme 4.9:1. Botões e chips reais (`button`, `aria-pressed`), SVG com `role="img"`. Alvos ≥ 40px.

## Ainda por definir (pendências da marca)
- Número real de WhatsApp (hoje `5598999990000`, do cartão de exemplo, em `js/main.js` e `index.html`).
- Fotos reais dos produtos; preços; frete/entrega.
- O laranja do logo parece mais saturado (~`#F57C0F`) que o `#F28C58` do brandboard — confirmar qual é o oficial.
