# Apresentação final

`index.html` tem os slides da apresentação final, com animações em HTML e CSS. `demo.mp4` é o vídeo da demonstração, que toca no slide 2.

## Como apresentar

Abra `index.html` direto no navegador, com dois cliques. Não precisa de servidor: o vídeo, os capítulos e os registros do banco estão na mesma pasta. Só as fontes vêm da internet; sem conexão, o navegador usa uma fonte parecida.

| Tecla | O que faz |
|---|---|
| → ou espaço | Próximo passo ou próximo slide |
| ← | Passo ou slide anterior |
| R | Repete as animações do slide |
| F | Tela cheia (liga e desliga) |
| Home | Volta ao primeiro slide |

Os slides se ajustam a qualquer tamanho de janela e ficam sempre centralizados. As bolinhas no canto inferior direito mostram quantos passos o slide ainda tem. Clicar numa das cinco partes no rodapé leva ao primeiro slide daquela parte.

No slide 2, clicar num item do roteiro leva o vídeo àquele trecho, e o item 7 leva ao slide 3. Com o foco no vídeo, as setas controlam o vídeo; use PageDown ou o item 7 para seguir.

| Slide | Item do roteiro da apresentação |
|---|---|
| 1 | 1. Pedido × realizado |
| 2 | 2. Demonstração: vídeo com os itens 1 a 6 |
| 3 | 2. Demonstração, item 7: registros gravados no banco e log de transações |
| 4 a 6 | 3. Código da Fachada: operações, percurso de uma requisição, erros até a tela |
| 7 a 9 | 4. Código do DAO: consulta, gravação e transação, log |
| 10 e 11 | 5. Inclusão de uma nova regra de negócio |

O roteiro da fala, dividido entre os dois apresentadores, está em [ROTEIRO.md](ROTEIRO.md).

O slide 3 lê `banco-apos-demo.js`, que o script de gravação do vídeo gera com as consultas feitas no banco logo depois da demonstração.

## Como refazer o vídeo da demonstração

O vídeo (`demo.mp4`, 2min37, 120 quadros por segundo) é gravado do sistema real e montado com o [HyperFrames](https://hyperframes.heygen.com). Precisa de Node.js 22+, FFmpeg (no PATH ou na variável `FFMPEG`) e do servidor rodando em http://localhost:5080.

1. Grave a demonstração:

   ```bash
   node apresentacao-final/video/gravar-demo.mjs
   ```

   O script restaura os seis fornecedores de `tests/dados-teste.sql` e grava a demonstração 8 vezes mais devagar (cerca de 20 minutos) para ter 120 quadros reais por segundo. Ele gera `video/hf/assets/demo-app.mp4`, `video/bruto/capitulos.json` (início de cada capítulo) e `banco-apos-demo.js` (os registros do banco que o slide 3 mostra).

2. Se os tempos dos capítulos mudaram, copie-os para `video/hf/compositions/capitulos.html` (atributos `data-start` e a lista `inicios`), ajuste as durações em `video/hf/index.html` e grave em `capitulos.js` cada tempo mais 4,7 s.
3. Renderize, dentro de `video/hf` (cerca de 13 minutos):

   ```bash
   npx hyperframes render --fps 120 --quality delivery -o ../../demo.mp4
   ```

## Pasta de entrega

`python apresentacao-final/montar-entrega.py`, na raiz do repositório e com o PostgreSQL rodando, monta `ENTREGA_EG3/`:

- `CDU01_codigo_e_banco.zip`: o código do commit atual e um dump do banco;
- `CDU01_video_demonstracao.mp4`;
- `CDU01_slides/`: os slides, que abrem com dois cliques em `index.html`.
