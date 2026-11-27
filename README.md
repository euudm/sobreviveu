# Sobreviveu

A viagem até Hogwarts como um mundo 3D contínuo: da Rua dos Alfeneiros ao Salão Principal, rolando a página. Os feitiços saem do gesto do visitante e acontecem dentro da cena.

Site de fã, peça de portfólio. Não tem vínculo com J.K. Rowling, Warner Bros. ou qualquer detentor da marca. Os nomes de personagens, lugares e feitiços aparecem como referência de fã. Todo o visual foi construído em código: nada de logo oficial, fonte dos filmes, foto, frame ou arte de terceiros.

## A viagem, capítulo por capítulo

| Capítulo | Cena | O que acontece |
| --- | --- | --- |
| I | Rua dos Alfeneiros | Dumbledore apagou os postes. Segure para dizer Lumos e eles acendem um por um. Uma gata malhada no muro, corujas nos telhados e a tempestade de cartas indo para o nº 4. |
| II | Beco Diagonal | O muro do Caldeirão Furado se abre em arco, tijolo por tijolo. Fachadas tortas em cores fortes, calçamento molhado, varais de luz e lanternas flutuando até Gringotes. |
| III | King's Cross | A câmera corre contra a barreira entre a 9 e a 10 e atravessa. Do outro lado, a 9¾ com o Expresso escarlate soltando vapor e a Edwiges no carrinho. |
| IV | A viagem | O trem cruza as colinas ao pôr do sol. O céu escurece e o castelo aparece aceso no horizonte. |
| V | O lago | Os barcos do primeiro ano chegam com lanterna. Hogwarts se reflete na água e a câmera sobe até o portão. |
| VI | O Salão Principal | Velas flutuando, as faixas das casas, o Chapéu Seletor (com um teste de seleção que acende a faixa da sua casa) e o Pomo de Ouro voando. O teto encantado passa pelos sete anos, sem contar o final. |
| VII | O Mapa do Maroto | A tinta se espalha no pergaminho e as pegadas com nome andam pelo castelo. |

## Feitiços

| Gesto | Feitiço | Na cena |
| --- | --- | --- |
| Segurar parado | Lumos / Nox | a luz da varinha cresce; Nox apaga as velas do Salão e os postes |
| V ou traço para cima | Wingardium Leviosa | cartas, velas, barcos, lanternas e o Chapéu flutuam |
| Zigue-zague | Expelliarmus | raio vermelho em 3D e um clarão na cena |
| Círculo | Expecto Patronum | um cervo feito de pontos de luz atravessa a cena e limpa a neblina do 3º ano |
| Traço para baixo | Accio | uma figurinha de Sapo de Chocolate voa até você |

Cada feitiço vale 10 pontos para a sua casa. O Pomo vale 150.

## Técnica

- **Stack:** Vite, Three.js (por import dinâmico), GSAP e ScrollTrigger, Lenis só no desktop.
- **Um renderer, sete cenas.** A rolagem escolhe o capítulo e o progresso dentro dele. Só a cena ativa é desenhada, e a troca acontece por um fade de cor no passe final: o envelope, o vapor, a porta dourada.
- **Material próprio, com luz estilizada.** Tudo é calculado no shader, sem PMREM e sem luzes do Three:
  - luz-chave com terminador firme;
  - ambiente de céu e chão, e luz de recorte;
  - até 8 luzes pontuais por cena e a luz da varinha;
  - laca (o reflexo do trem e do ouro);
  - névoa colorida por distância e altura.
- **Oclusão pintada no vértice.** O construtor funde as primitivas numa malha por material e escurece a base de cada peça. É isso que tira o aspecto de "borracha".
- **Padrões procedurais no shader:** calçamento molhado e tijolo/pedra, sem nenhuma textura de imagem.
- **Pós-processamento próprio.** O bloom é feito em cadeia (desce e sobe em 4 ou 5 níveis), com tonemapping ACES, saturação, vinheta, grão e o fade entre capítulos.
- **Texturas com letreiro num Web Worker.** Placas das lojas, faixas das casas, envelope e placas da estação são desenhadas em OffscreenCanvas e voltam como pixels crus (`DataTexture`).
- **A viagem de trem não gera chão nenhum.** O trem fica parado e o terreno é deslocado no vertex shader. Pinheiros e chão usam a mesma função de altura.
- **Reflexo do lago sem segundo render:** a geometria é espelhada embaixo de uma água translúcida.
- **Feitiços por gesto, sem biblioteca:** giro total, reversões no eixo x, proporção e posição do ponto mais baixo.
- **Modo leve:** `?lite=1` (ou um aparelho sem WebGL 2) mostra um castelo em SVG, gerado do mesmo traçado do 3D, com os textos e os feitiços funcionando.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5213
npm run build
npm run preview  # http://localhost:5214
```

Não há testes automáticos. A validação foi feita com Playwright no build de produção, em 1440x900, 1280x760, 390x844 e 375x667, cobrindo capturas por capítulo, Lumos segurando, gestos com mouse, teste de seleção, rolagem lateral e longtasks.
