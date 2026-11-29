const { test, expect, abrirBusca, linhasDoResultado } = require("./apoio");
const { consultarBanco } = require("./banco");

// RNF0011 e CA04: toda consulta responde em no máximo 1 segundo, com parâmetros isolados ou combinados.
const LIMITE_EM_MS = 1000;
const FORNECEDORES_EXTRAS = 10_000;
const REPETICOES = 3;

const CONSULTAS = [
  ["sem filtros (todos os fornecedores)", {}],
  ["código", { codigo: "FOR-0050" }],
  ["razão social", { razaoSocial: "carga 77" }],
  ["nome fantasia", { nomeFantasia: "livros 123" }],
  ["CNPJ", { cnpj: "10.004.5" }],
  ["cidade sem acento", { cidade: "sao paulo" }],
  ["estado", { estado: "PR" }],
  ["status", { status: "INATIVO" }],
  ["combinados", { razaoSocial: "editora", cidade: "curitiba", estado: "PR", status: "ATIVO" }],
  ["sem resultado (E3)", { cnpj: "99.999.999/9999-99" }],
];

async function inserirFornecedores(quantidade) {
  await consultarBanco(`
    INSERT INTO fornecedor (
        razao_social, nome_fantasia, cnpj, email, status,
        telefone_tipo, telefone_ddd, telefone_numero,
        endereco_tipo_logradouro, endereco_logradouro, endereco_numero, endereco_complemento,
        endereco_bairro, endereco_cep, endereco_cidade, endereco_estado, endereco_pais)
    SELECT 'Editora Carga ' || i || ' Ltda', 'Livros ' || i,
           substr(n, 1, 2) || '.' || substr(n, 3, 3) || '.' || substr(n, 6, 3) || '/0001-' || lpad((i % 100)::text, 2, '0'),
           'contato' || i || '@carga.com.br',
           CASE WHEN i % 5 = 0 THEN 'INATIVO' ELSE 'ATIVO' END,
           'COMERCIAL', '11', lpad(i::text, 8, '0'),
           'RUA', 'Rua ' || i, (i % 999 + 1)::text, NULL,
           'Centro', '01001000',
           (ARRAY['São Paulo', 'Curitiba', 'Recife', 'Belo Horizonte', 'Porto Alegre'])[i % 5 + 1],
           (ARRAY['SP', 'PR', 'PE', 'MG', 'RS'])[i % 5 + 1], 'BR'
      FROM generate_series(1, $1::int) AS i, lpad((10000000 + i)::text, 8, '0') AS n`, [quantidade]);
  await consultarBanco("ANALYZE fornecedor");
}

async function medir(acao) {
  const inicio = performance.now();
  await acao();
  return performance.now() - inicio;
}

test.describe("RNF0011: consultas em até 1 segundo com 10 mil fornecedores a mais", () => {
  test.setTimeout(120_000);

  test("API responde a toda consulta em até 1 segundo", async ({ request }) => {
    await inserirFornecedores(FORNECEDORES_EXTRAS);
    await request.get("/api/dominios");

    const tempos = [];
    for (const [nome, filtro] of CONSULTAS) {
      const url = `/api/fornecedores?${new URLSearchParams(filtro)}`;
      let pior = 0, linhas = 0;
      for (let i = 0; i < REPETICOES; i++) {
        const ms = await medir(async () => {
          const resposta = await request.get(url);
          expect(resposta.ok()).toBe(true);
          linhas = (await resposta.json()).length;
        });
        pior = Math.max(pior, ms);
      }
      tempos.push({ nome, linhas, piorEmMs: Math.round(pior) });
    }
    console.table(tempos);

    expect(tempos.find((t) => t.nome.startsWith("sem filtros")).linhas).toBe(FORNECEDORES_EXTRAS + 6);
    for (const { nome, piorEmMs } of tempos) expect(piorEmMs, nome).toBeLessThanOrEqual(LIMITE_EM_MS);
  });

  test("na tela, a busca combinada mostra o resultado em até 1 segundo", async ({ page }) => {
    await inserirFornecedores(FORNECEDORES_EXTRAS);
    await abrirBusca(page);
    await expect(page.locator("#btnBuscar")).toBeEnabled();
    await page.locator("#txtRazaoSocial").fill("carga 77");
    await page.locator("#cboEstado").selectOption("PE");

    const ms = await medir(async () => {
      await page.locator("#btnBuscar").click();
      await expect(linhasDoResultado(page).first()).toBeVisible();
    });

    console.log(`tela: ${Math.round(ms)} ms, ${await linhasDoResultado(page).count()} linhas`);
    expect(ms).toBeLessThanOrEqual(LIMITE_EM_MS);
  });
});
