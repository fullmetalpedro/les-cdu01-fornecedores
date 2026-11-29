# Roteiro da apresentação final: CDU01 Manter Cadastro de Fornecedores

**Engenharia de Software 3 · FATEC 2026**
**Apresentadores:** Pedro Paulo Sousa de Carlo e Pedro Araujo
**Tempo total estimado:** cerca de 14min56s (fala a ~140 palavras por minuto, mais as pausas de troca de passo; o vídeo do slide 2 tem 2min37)
**Divisão:** Pedro Paulo ≈ 7min28s (50 %) · Pedro Araujo ≈ 7min28s (50 %)

| Trecho | Quem | Tempo |
|---|---|---|
| Abertura | os dois | 0:33 |
| Slide 1 · Pedido × realizado | Pedro Paulo | 1:40 |
| Slide 2 · Antes do play e vídeo, capítulos 1 e 2 (0:00 a 0:35) | Pedro Paulo | 0:47 |
| Slide 2 · Vídeo, capítulos 3 a 6 (0:35 a 2:37) | Pedro Araujo | 2:05 |
| Slide 3 · Registros no banco | Pedro Araujo | 1:05 |
| Slide 4 · Fachada: operações | Pedro Paulo | 1:00 |
| Slide 5 · Fachada: percurso | Pedro Paulo | 1:18 |
| Slide 6 · Fachada: erros | Pedro Paulo | 1:00 |
| Slide 7 · DAO: consulta | Pedro Paulo | 1:07 |
| Slide 8 · DAO: gravação e transação | Pedro Araujo | 1:06 |
| Slide 9 · DAO: log | Pedro Araujo | 0:55 |
| Slide 10 · Nova regra: onde entra | Pedro Araujo | 1:10 |
| Slide 11 · Nova regra: o que não muda | Pedro Araujo | 0:55 |
| Fechamento | os dois | 0:15 |
| **Total** | | **14:56** |

Pedro Paulo: 0:26 + 1:40 + 0:47 + 1:00 + 1:18 + 1:00 + 1:07 + 0:10 = **7:28**.
Pedro Araujo: 0:07 + 2:05 + 1:05 + 1:06 + 0:55 + 1:10 + 0:55 + 0:05 = **7:28**.

Passagens: no vídeo, aos 0:35 (Pedro Paulo → Pedro Araujo); no fim do slide 3 (Pedro Araujo → Pedro Paulo); no fim do slide 7 (Pedro Paulo → Pedro Araujo).

## Como usar

Abra `apresentacao-final/index.html` no navegador e aperte **F** para tela cheia. A tecla **→** revela o próximo passo do slide (as bolinhas no canto inferior direito mostram quantos faltam) e, depois do último passo, vai para o próximo slide; **←** volta. No slide 2, dê play clicando no vídeo; com o foco no vídeo, a seta → mexe no vídeo e não troca de slide, então no fim clique no item **7 · Registros no banco** da lista (ou aperte PageDown). O texto em citação (`>`) é o que se fala; o que está em negrito entre colchetes é ação. Webcams pequenas nos cantos de baixo, rosto na altura dos olhos e luz de frente; olhe para a câmera, não para o slide.

---

## Abertura

**Quem fala:** Pedro Paulo, depois Pedro Araujo · **≈ 0:33** (Pedro Paulo 0:26, Pedro Araujo 0:07)

**[Slide 1 já na tela, em tela cheia]**

**Pedro Paulo:**
> Olá, professor. Eu sou o Pedro Paulo Sousa de Carlo e, no projeto, fiz as telas de busca e de resultado.

**Pedro Araujo:**
> E eu sou o Pedro Araujo. Fiz as telas de cadastro e de ativação e inativação.

**Pedro Paulo:**
> Vamos apresentar o CDU01, Manter Cadastro de Fornecedores, do e-commerce de livros, feito em C# com .NET 10 e ASP.NET Core, PostgreSQL e telas em HTML e JavaScript. Seguimos as cinco partes que o senhor pediu; elas estão no rodapé.

---

## Slide 1 · O que foi pedido e o que foi entregue

**Quem fala:** **Pedro Paulo** · **≈ 1:40** · sem passos (→ leva ao slide 2)

> Começamos pelo pedido contra o realizado.
>
> Primeiro, as operações. As seis estão feitas, da tela até o banco: consulta, inclusão, visualização, alteração, inativação e ativação. Todas aparecem no vídeo.
>
> Segundo, as regras e os requisitos. A RN0081 e a RN0082 são o telefone e o endereço; a RN0083, o CNPJ único; a RN0084 e a RN0085, o motivo da inativação e da ativação. O RNF0012 é o log, o RNF0013 são os domínios dos combos e o RNF0081 é o código gerado pelo sistema. Tudo isso aparece na demonstração e no banco.
>
> Dois itens não têm tela. A RN0086 vale no registro de entrada em estoque, que só existe na API, porque a tela de estoque é de outro caso de uso. É a decisão D23, e a regra tem teste automatizado. E o RNF0011, tempo de resposta, tem um teste de carga com 10 mil fornecedores: a consulta mais lenta levou 0,77 segundo.
>
> Terceiro, os fluxos de exceção, E1 a E4, feitos. O E2 vale também para o CNPJ de um fornecedor inativo, e isso aparece no vídeo.
>
> Quarto, os design patterns: MVC, Facade, Strategy, com 9 regras de negócio, e DAO, que mostramos no código.
>
> E quinto, os diagramas: o de classes de domínio e seis de sequência: um por operação, com inativação e ativação juntas, e um da entrada em estoque.
>
> Então nada ficou parcial ou não feito. Vamos à aplicação.

**[→ slide 2]**

---

## Slide 2 · A aplicação em funcionamento (vídeo de 2min37)

**Quem fala:** **Pedro Paulo** (até 0:35 do vídeo) e **Pedro Araujo** (de 0:35 ao fim) · **≈ 2:52** (Pedro Paulo 0:47, Pedro Araujo 2:05)

Capítulos do vídeo (de `capitulos.js`): abertura 0:00 · **1** Consulta 0:06 · **2** Opção Novo 0:26 · **3** Inclusão 0:35 · **4** E1 e E2 1:04 · **5** Visualizar e alterar 1:45 · **6** Inativar e ativar 2:05 · cartão final 2:32 · fim 2:37. Os trechos são curtos: se a fala atrasar, corte a frase e acompanhe a imagem.

**Pedro Paulo** (antes do play, ≈ 0:12):
> Este é o sistema real, com as telas, a API e o PostgreSQL, gravado sem cortes. À direita está o roteiro com os seis trechos; o trecho que está passando fica destacado.

**[▶ dar play no vídeo]**

**[0:00 a 0:05 · cartão de abertura: silêncio]**

**[aos 0:06 do vídeo · capítulo 1, Consulta]** **Pedro Paulo:**
> Primeiro, a consulta. Com um parâmetro isolado, o estado SP, vêm o FOR-000001 e o FOR-000002. Agora combinados: razão social "editora" e status Inativo, e sobra o FOR-000006. Por fim, um CNPJ que não existe: "Não foram encontrados fornecedores." Esse é o E3.

**[aos 0:26 do vídeo · capítulo 2, Opção Novo]** **Pedro Paulo:**
> O Novo habilita depois da consulta. Mudou a cidade, desabilita; nova busca, volta. É o P1.3.

**Passagem para Pedro Araujo** (Pedro Paulo, no fim do capítulo 2):
> Pedro, contigo.

**[aos 0:35 do vídeo · capítulo 3, Inclusão]** **Pedro Araujo:**
> No Novo, o CNPJ da busca já vem preenchido. Preenchemos a Livraria Aurora: razão social, nome fantasia, e-mail, telefone e endereço. Os combos vêm dos domínios do banco.
>
> **[quando aparecer a mensagem de sucesso]** Salvando, o sistema gera o código: "Fornecedor FOR-000007 cadastrado com sucesso." E na busca ele aparece com status ATIVO. Esses são o P8.1 e o P8.2.

**[aos 1:04 do vídeo · capítulo 4, E1 e E2]** **Pedro Araujo:**
> Agora as exceções. Abrimos um novo cadastro e salvamos com os obrigatórios em branco: "Existem campos obrigatórios não preenchidos", com a lista do que falta, e os campos ficam destacados. Esse é o E1.
>
> **[quando o formulário estiver preenchido]** Preenchemos tudo e usamos o CNPJ da Editora Horizonte, que está ativa: "CNPJ já cadastrado para o fornecedor FOR-000001."
>
> **[segundo alerta]** Agora o CNPJ da Páginas & Cia, que está inativa, e o sistema também recusa, apontando o FOR-000003. É o E2, inclusive para inativo. E nos dois casos os dados digitados foram mantidos.

**[aos 1:45 do vídeo · capítulo 5, Visualizar e alterar]** **Pedro Araujo:**
> Selecionamos o FOR-000001 e clicamos em Visualizar. É a mesma tela, só que somente leitura: os campos não editam e não tem o botão Salvar. Esse é o A1.
>
> **[quando abrir o Alterar]** No Alterar, trocamos o e-mail e o telefone e salvamos. É o A3.

**[aos 2:05 do vídeo · capítulo 6, Inativar e ativar]** **Pedro Araujo:**
> Por último, o status. Vamos inativar o FOR-000007. Confirmando sem nada: "Informe a categoria da inativação." Com Encerramento de contrato, mas sem justificativa, ele pede a justificativa. Esse é o E4. Com o motivo completo, é inativado.
>
> **[ativação]** A ativação é igual: sem categoria, recusa; com Renovação de contrato e a justificativa, o FOR-000007 volta a ser ativo.

**[aos 2:32 do vídeo · cartão final]** **Pedro Araujo:**
> E o que isso gravou no banco está no próximo slide.

**[vídeo termina em 2:37 · clicar no item 7 da lista, "Registros no banco" (ou PageDown)]**

---

## Slide 3 · Registros gravados no banco após as operações

**Quem fala:** **Pedro Araujo** · **≈ 1:05** · 2 passos (abas Fornecedores → Histórico de status → Log de transações)

**[aba Fornecedores, já aberta]**
> Estas consultas foram feitas no PostgreSQL logo depois da gravação, em 28/11/2026, às 18:05. As linhas marcadas são as que a demonstração mexeu. O FOR-000007, Livraria Aurora, foi incluído, inativado e ativado, e está ATIVO. O FOR-000001 foi alterado: agora tem o e-mail vendas@horizontelivros.com.br e o telefone 11 32149999.

**[→ passo 1 · Histórico de status]**
> No histórico, a inativação do FOR-000007, por encerramento de contrato, e a ativação, por renovação. Cada uma guarda categoria, justificativa, usuário e data e hora: RN0084 e RN0085.

**[→ passo 2 · Log de transações]**
> E este é o log de transações, o RNF0012. Uma linha por escrita: inclusão, alteração, inativação e ativação, todas da usuária Ana Souza, com data e hora. Em amarelo, o que mudou: o e-mail na alteração e o status na inativação e na ativação. Na inclusão, os dados anteriores ficam vazios, porque o fornecedor não existia.

**Passagem para Pedro Paulo** (Pedro Araujo):
> Esses registros saem da Fachada e dos DAOs. O Pedro Paulo começa pela Fachada.

**[→ slide 4]**

---

## Slide 4 · O que a Fachada oferece à camada de controle

**Quem fala:** **Pedro Paulo** · **≈ 1:00** · 7 passos (uma operação por passo)

> Parte três, o código da Fachada. O controller não tem regra nenhuma: ele confere a permissão, converte o modelo da tela em classe de domínio e chama um método da FachadaFornecedor. São sete operações para a camada de controle.

**[→ passo 1]**
> ConsultarDominios, que preenche os combos pelo GET /api/dominios. É o RNF0013.

**[→ passo 2]**
> Consultar, a busca com filtros: P1 e RF0085.

**[→ passo 3]**
> ConsultarPorCodigo, que carrega um fornecedor para visualizar ou alterar.

**[→ passo 4]**
> Incluir, do P5 ao P8.

**[→ passo 5]**
> Alterar, o A3.

**[→ passo 6]**
> Inativar, o A4.

**[→ passo 7]**
> E Ativar, o A5.

> **[apontar o código de baixo]** Embaixo, um exemplo de chamada. O Incluir do FornecedoresController tem o atributo ExigePermissao, converte o modelo com ParaDominio e passa para fachada.Incluir, junto com o nome do usuário. O controller é só isso.

**[→ slide 5]**

---

## Slide 5 · Uma inclusão, da chegada ao retorno

**Quem fala:** **Pedro Paulo** · **≈ 1:18** · 6 passos (a bolinha na barra acompanha a requisição)

> Agora o caminho de uma inclusão, da chegada até o retorno. A bolinha embaixo do fluxo mostra onde a requisição está.

**[→ passo 1 · Controller]**
> Chegada: a tela envia o POST /api/fornecedores. O controller confere a permissão FORNECEDOR_INCLUIR, converte o JSON num Fornecedor e chama fachada.Incluir.

**[→ passo 2 · Fachada]**
> Antes de gravar qualquer coisa, a fachada monta a lista de strategies da inclusão, o RegrasDeCadastro, à direita, e chama o Regras.Validar.

**[→ passo 3 · Strategies]**
> É aqui que as regras de negócio executam. São seis: dados obrigatórios, tamanhos, formatos, campos numéricos, domínios e CNPJ único. Cada uma devolve uma mensagem ou null. Se sobrar alguma mensagem, sai uma RegraDeNegocioException e nada é gravado.

**[→ passo 4 · DAOs e PostgreSQL]**
> Só depois das regras o DAO é chamado, dentro do EmTransacao. O banco gera o código FOR- e o status ATIVO.

**[→ passo 5]**
> Na mesma transação, a fachada registra o log do RNF0012. Se qualquer passo falhar, o ROLLBACK desfaz tudo.

**[→ passo 6 · retorno, bolinha verde]**
> No retorno, a fachada devolve o fornecedor já com o código, o controller responde 200 e a tela mostra a mensagem com o código, como vimos no vídeo.

**[→ slide 6]**

---

## Slide 6 · Como um erro de validação volta à tela

**Quem fala:** **Pedro Paulo** · **≈ 1:00** · 4 passos (um elo da cadeia por passo)

> E quando uma regra falha? As mensagens viajam como uma lista, sem perder nenhuma.

**[→ passo 1 · A fachada lança]**
> Um: o Regras.Validar, chamado pela fachada, lança a RegraDeNegocioException com as mensagens de todas as strategies que falharam.

**[→ passo 2 · O filtro responde 422]**
> Dois: o TratadorDeExcecoes, em Filtros.cs, transforma essa exceção numa resposta 422, com um JSON de mensagens.

**[→ passo 3 · api.js lança de novo]**
> Três: na tela, toda chamada passa pelo requisitar do api.js. Se a resposta não for ok, ele junta as mensagens num Error.

**[→ passo 4 · A tela mostra]**
> Quatro: o cadastro.js captura o erro e mostra o alerta no topo do formulário, sem apagar o que foi digitado. É o alerta do E2 que vimos no vídeo, com o FOR-000003. E a tela já confere antes os obrigatórios do E1 e o motivo do E4, mas o servidor repete as regras, porque ele é a fronteira confiável. Essa é a decisão D21.

**[→ slide 7]**

---

## Slide 7 · DAO: parâmetros isolados ou combinados (RF0085)

**Quem fala:** **Pedro Paulo** · **≈ 1:07** · 3 passos (isolado → combinado → sem filtros)

> Parte quatro, o DAO, começando pela consulta do RF0085, que está por trás da tela de busca. O CondicoesDoFiltro, embaixo, dá para cada campo uma condição SQL com o seu parâmetro, e só entram no WHERE os que vieram preenchidos.

**[→ passo 1 · Isolado]**
> Parâmetro isolado: só o estado SP. O laço pula os vazios, sobra uma condição, e o WHERE fica com endereco_estado igual a @estado. Resultado, como no vídeo: FOR-000001 e FOR-000002.

**[→ passo 2 · Combinado]**
> Combinado: razão social "editora" e status Inativo. São duas condições ligadas por AND, e a razão social usa unaccent com ILIKE, para ignorar acento. Resultado: FOR-000006. Os valores vão sempre em parâmetros, nunca concatenados no SQL.

**[→ passo 3 · Sem filtros]**
> E sem filtros, com status Todos, não tem WHERE: a busca lista todos os fornecedores, pela ordem do código.

**Passagem para Pedro Araujo** (Pedro Paulo):
> Essa é a leitura. A gravação, que é o que as telas de cadastro e de status disparam, quem mostra é o Pedro Araujo.

**[→ slide 8]**

---

## Slide 8 · Fornecedor, telefone e endereço numa única transação

**Quem fala:** **Pedro Araujo** · **≈ 1:06** · 5 passos

> Na gravação, uma decisão de modelagem importa: telefone e endereço são colunas da própria tabela fornecedor, decisão D1. Então um único INSERT grava os três, e o NOT NULL do banco impede um sem o outro.

**[→ passo 1 · Fornecedor]**
> Primeiro, os dados cadastrais. O código não vai no INSERT: vem da sequência do banco, o RNF0081, e volta no RETURNING.

**[→ passo 2 · Telefone]**
> O objeto Telefone vira três colunas, tipo, DDD e número, no mesmo INSERT. É a RN0081.

**[→ passo 3 · Endereço]**
> E o Endereco vira nove colunas, com o complemento opcional. É a RN0082.

**[→ passo 4 · Transação, à direita]**
> A transação fica na Conexao, uma por requisição. O EmTransacao abre a transação e o CriarComando põe nela todo comando de qualquer DAO. O COMMIT só acontece se a operação inteira terminou.

**[→ passo 5 · Erro no meio]**
> Se der erro no meio, o DisposeAsync descarta a transação sem COMMIT, e isso faz ROLLBACK. Não sobra fornecedor sem log, nem log sem fornecedor.

**[→ slide 9]**

---

## Slide 9 · Registro do log (RNF0012)

**Quem fala:** **Pedro Araujo** · **≈ 0:55** · 2 passos

> Por fim, o log, o RNF0012. Toda escrita grava data, hora, usuário, operação e os dados antes e depois, em JSON. O RegistrarLog da fachada monta um LogTransacao, e o LogTransacaoDao faz o INSERT na tabela log_transacao.

**[→ passo 1 · Quem chama]**
> Quem chama o RegistrarLog são o Incluir, o Alterar e o MudarStatus da fachada, sempre dentro do EmTransacao e depois de gravar. Por isso o log está sempre na mesma transação da operação.

**[→ passo 2 · Antes e depois]**
> Os dados vão como jsonb. Na inclusão, dados_anteriores é nulo. Na alteração, na inativação e na ativação, ele guarda o fornecedor como estava, lido do banco antes da mudança. À direita, uma linha de inativação do FOR-000002, que não é da demonstração: o status passa de ATIVO para INATIVO.

**[→ slide 10]**

---

## Slide 10 · Nova regra: onde ela entra

**Quem fala:** **Pedro Araujo** · **≈ 1:10** · 4 passos

> Parte cinco: uma regra nova, hipotética, só explicada: "O CNPJ informado deve ter dígitos verificadores válidos". Com Strategy, uma regra nova é uma classe nova mais uma linha na fachada.

**[→ passo 1 · classe nova]**
> A classe nova é a ValidarDigitosCnpj, em Negocio, que implementa IStrategy de Fornecedor. O Processar tira a pontuação e calcula os dois dígitos por módulo 11. Certos, devolve null; errados, a mensagem "CNPJ com dígitos verificadores inválidos". Se o CNPJ não tiver 14 posições, ela não faz nada, porque formato é papel da ValidarFormatos.

**[→ passo 2 · uma linha na fachada]**
> O registro é uma linha no RegrasDeCadastro da fachada, logo depois da ValidarFormatos.

**[→ passo 3 · Na execução]**
> Na execução, nada mais muda: o Regras.Validar já percorre a lista, então a regra roda na inclusão e na alteração, e a mensagem vai pelo mesmo caminho, o 422, até o alerta.

**[→ passo 4 · Teste]**
> O teste é um caso novo em tests/cadastro.spec.js, que salva um CNPJ com dígito errado e espera a mensagem. Nenhum teste existente muda.

**[→ slide 11]**

---

## Slide 11 · O que muda e o que não muda

**Quem fala:** **Pedro Araujo** · **≈ 0:55** · sem passos

> Resumindo: uma classe criada, uma linha alterada e o resto intacto. **[apontar o cartão verde]** Criada, a ValidarDigitosCnpj. **[cartão laranja]** Uma linha na FachadaFornecedor. E não mudam: a interface IStrategy, as outras 9 strategies, o FornecedoresController, o TratadorDeExcecoes, o FornecedorDao, a Conexao e o LogTransacaoDao, e nem o domínio, as telas e o api.js.
>
> **[apontar os quatro patterns embaixo]** E o motivo está nos patterns. Strategy: cada regra é uma classe atrás de IStrategy, então regra nova é extensão, sem mexer nas que existem. Facade: a fachada é o único lugar que decide quais regras cada operação executa, por isso a linha entra ali. MVC: controller e telas não conhecem regras, só repassam a requisição e mostram as mensagens. E DAO: a persistência está isolada, e uma regra que só valida não toca nos DAOs.

---

## Fechamento

**Quem fala:** Pedro Paulo, depois Pedro Araujo · **≈ 0:15** (Pedro Paulo 0:10, Pedro Araujo 0:05)

**Pedro Paulo:**
> Esse foi o CDU01: as seis operações, as regras e os requisitos, os quatro fluxos de exceção, os patterns e os diagramas.

**Pedro Araujo:**
> Obrigado pela atenção, professor. Até mais.

---

## Checklist: pedido do professor × momento do roteiro

| # | Pedido do professor | Onde está no roteiro |
|---|---|---|
| 1 | Slide inicial pedido × realizado: operações; RN0081 a RN0086, RNF0011, RNF0012, RNF0013, RNF0081; E1 a E4; design patterns; diagramas; situação, o que falta e motivo | Slide 1 (Pedro Paulo), incluindo o que não tem tela (RN0086, D23) e o teste de carga do RNF0011 |
| 2.1 | Consulta com parâmetros isolados, combinados e sem resultados (E3) | Slide 2, vídeo 0:06 (capítulo 1); código no slide 7 |
| 2.2 | Novo habilitado após a consulta e desabilitado ao modificar parâmetros (P1.3) | Slide 2, vídeo 0:26 (capítulo 2) |
| 2.3 | Inclusão com código gerado e status ATIVO (P8.1, P8.2) | Slide 2, vídeo 0:35 (capítulo 3) |
| 2.4 | Salvar com obrigatórios em branco (E1) e CNPJ já cadastrado, inclusive de inativo (E2) | Slide 2, vídeo 1:04 (capítulo 4); caminho do erro no slide 6 |
| 2.5 | Visualização somente leitura (A1) e alteração (A3) | Slide 2, vídeo 1:45 (capítulo 5) |
| 2.6 | Inativação e ativação, com confirmação sem categoria ou sem justificativa (E4) | Slide 2, vídeo 2:05 (capítulo 6) |
| 2.7 | Registros gravados no banco, incluindo o log de transações (RNF0012) | Slide 3, abas Fornecedores, Histórico de status e Log (passos 0 a 2) |
| 3.1 | Operações que a Fachada disponibiliza à camada de controle | Slide 4, passos 1 a 7 |
| 3.2 | Percurso de uma requisição na Fachada: quando as regras executam e quando o DAO é chamado | Slide 5, passos 1 a 6 (regras no passo 3, DAO no passo 4) |
| 3.3 | Como os erros de validação retornam à tela | Slide 6, passos 1 a 4 |
| 4.1 | Montagem da consulta com parâmetros combinados ou isolados (RF0085) | Slide 7, passos 1 a 3 |
| 4.2 | Gravação de fornecedor, telefone e endereço e controle da transação | Slide 8, passos 1 a 5 |
| 4.3 | Registro do log de transação (RNF0012) | Slide 9, passos 1 e 2 |
| 5 | Nova regra (dígitos verificadores do CNPJ): classes criadas, ponto de registro, classes que não mudam e justificativa pelos patterns | Slide 10 (classe e registro) e slide 11 (o que não muda e os patterns) |
