# Apresentação final

`index.html` tem os slides da apresentação final, com animações em HTML e CSS. `demo.mp4` é o vídeo da demonstração, que toca no slide 2.

## Como apresentar

Abra a pasta por um servidor, para que os diagramas de `../modelagem/diagramas/` e o vídeo carreguem. Na raiz do repositório:

```bash
python -m http.server 8123
```

Depois abra http://localhost:8123/apresentacao-final/.

| Tecla | O que faz |
|---|---|
| → ou espaço | Próximo passo ou próximo slide |
| ← | Passo ou slide anterior |
| R | Repete as animações do slide |
| Home | Volta ao primeiro slide |

No slide 2, clicar num item do roteiro leva o vídeo àquele trecho. No slide 11, clicar num diagrama amplia o diagrama.

| Slide | Item do roteiro da apresentação |
|---|---|
| 1 | Pedido × realizado |
| 2 | Demonstração (vídeo) |
| 3 a 5 | Código da Fachada |
| 6 a 8 | Código do DAO |
| 9 e 10 | Inclusão de uma nova regra de negócio |
| 11 | Diagramas de classes e de sequência |

## Como refazer o vídeo da demonstração

O vídeo é gravado do sistema real e depois montado com o [HyperFrames](https://hyperframes.heygen.com). Precisa de Node.js 22+, FFmpeg e do servidor rodando em http://localhost:5080.

1. Grave a demonstração. O script restaura os seis fornecedores de `tests/dados-teste.sql` antes de começar:

   ```bash
   node apresentacao-final/video/gravar-demo.mjs
   ```

   Ele gera `video/bruto/demo.webm` e `video/bruto/capitulos.json`, com o segundo em que cada capítulo começa.

2. Converta para 1080p:

   ```bash
   ffmpeg -i apresentacao-final/video/bruto/demo.webm -vf "scale=1920:1080:flags=lanczos,fps=30" -c:v libx264 -crf 18 -pix_fmt yuv420p -an apresentacao-final/video/hf/assets/demo-app.mp4
   ```

3. Se os tempos dos capítulos mudaram, copie-os para `video/hf/compositions/capitulos.html` (atributos `data-start` e a lista `inicios`). Some 4,7 s a cada um e grave o resultado em `capitulos.js`.
4. Renderize, dentro de `video/hf`: `npx hyperframes render --quality delivery -o ../../demo.mp4`.
