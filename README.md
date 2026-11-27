# Sobreviveu

Um site de fã sobre Harry Potter em que o visitante diz Lumos para começar e lança feitiços desenhando com o mouse ou o dedo.

Peça de portfólio. Não é um produto e não tem vínculo com J.K. Rowling, Warner Bros. ou qualquer detentor da marca. Os nomes de personagens, lugares e feitiços são usados como referência de fã. Todo o visual foi desenhado em código: nenhum logo oficial, fonte dos filmes, foto, frame ou arte de terceiros.

## A ideia

**O castelo acende com você.** O site abre no escuro. Quem visita segura o clique (ou o dedo) para dizer Lumos, e a luz da varinha revela a planta de Hogwarts traçada à mão. Ao rolar a página, as paredes sobem das linhas da planta, a câmera desce até o lago, as janelas acendem uma a uma e os barcos do primeiro ano atravessam com lanterna.

Daí em diante os feitiços valem para a página inteira:

| Gesto | Feitiço | O que acontece |
| --- | --- | --- |
| Segurar parado | Lumos / Nox | uma luz fria segue o cursor; Nox apaga as velas do teto encantado |
| V ou traço para cima | Wingardium Leviosa | o card mais próximo flutua, e os barcos sobem do lago |
| Zigue-zague | Expelliarmus | raio vermelho e uma varinha voando longe |
| Círculo | Expecto Patronum | um cervo de luz em constelação atravessa a tela e limpa a neblina do 3º ano |
| Traço para baixo | Accio | uma figurinha de Sapo de Chocolate voa até você |

Cada feitiço soma pontos para a casa que o Chapéu Seletor escolher.

## Seções

1. **Hero 3D:** a planta, a pedra, o lago e as janelas.
2. **O menino que sobreviveu:** a cicatriz se desenha na rolagem e as cartas de Hogwarts invadem a tela.
3. **Beco Diagonal:** toque três tijolos e o muro se desmancha.
4. **Aula de Feitiços:** grimório com o gesto de cada feitiço e um círculo para desenhar.
5. **Plataforma 9¾:** a câmera atravessa a barreira e o Expresso passa com um fato em cada vagão.
6. **Chapéu Seletor:** três perguntas, um chapéu que fala e as quatro casas.
7. **Mapa do Maroto:** "Juro solenemente..." faz a tinta aparecer, e as pegadas com nome andam pelos corredores.
8. **Sete anos, sete céus:** o teto encantado muda a cada ano, sem contar o final.
9. **Quadribol:** um Pomo de Ouro que foge do cursor.

## Técnica

- **Stack:** Vite, Three.js (carregado por import dinâmico), GSAP e ScrollTrigger, Lenis só no desktop.
- **Uma fonte de verdade:** um único arquivo de traçado (`src/three/layout.js`) desenha a planta 2D e ergue o castelo 3D. Por isso as paredes nascem exatamente em cima das linhas.
- **Castelo inteiro em uma malha:** as peças são fundidas numa geometria só. Cada vértice carrega o atraso e a altura da sua peça, e o vertex shader faz a parede subir com uma faixa de luz na borda.
- **Luz só nos shaders:** sem PMREM, sem sombra e sem luzes do Three. A lua, a luz da varinha e a névoa são calculadas no shader.
- **Reflexo barato:** o lago é um plano translúcido, e o reflexo é a mesma geometria espelhada embaixo dele, com uma ondulação no vertex shader. Não há segundo render.
- **Planta num Web Worker:** milhares de traços tremidos são desenhados num OffscreenCanvas. O worker devolve 1 byte por pixel, que vira uma `DataTexture` de um canal.
- **Reconhecimento de gesto sem biblioteca:** giro total, reversões no eixo x, proporção e posição do ponto mais baixo.
- **Leve e acessível:** `?lite=1` (e aparelhos sem WebGL 2) mostra um castelo em SVG gerado do mesmo traçado. Cada feitiço também tem um botão, para quem usa teclado.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5213
npm run build
npm run preview  # http://localhost:5214
```

Não há testes automáticos. A validação foi feita com Playwright no build de produção, em 1440x900, 390x844 e 375x667, cobrindo capturas, gestos com mouse e toque, rolagem lateral e longtasks.
