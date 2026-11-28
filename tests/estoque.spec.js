const { test, expect, JUSTIFICATIVA_DE_TESTE } = require("./apoio");
const { Client } = require("pg");
const { consultarBanco, URL_DO_BANCO } = require("./banco");

const ATIVO = "FOR-000001";
const INATIVO = "FOR-000003";
const SOMENTE_ATIVOS = "Somente fornecedores ativos podem ser informados na entrada em estoque.";

function entrada(trocas = {}) {
  return { livro: "Dom Casmurro", quantidade: 10, valorCusto: 25.9, fornecedorCodigo: ATIVO, dataEntrada: "2026-11-28", ...trocas };
}

async function registrar(request, trocas) {
  const resposta = await request.post("/api/entradas-estoque", { data: entrada(trocas) });
  return { status: resposta.status(), corpo: await resposta.json() };
}

async function entradasDo(codigo) {
  return consultarBanco("SELECT * FROM entrada_estoque WHERE fornecedor_codigo = $1 ORDER BY id", [codigo]);
}

async function mudarStatus(request, codigo, operacao, categoria) {
  const resposta = await request.post(`/api/fornecedores/${codigo}/${operacao}`, {
    data: { categoria, justificativa: JUSTIFICATIVA_DE_TESTE },
  });
  expect(resposta.ok()).toBe(true);
}

test.describe("RN0086 / CA07: fornecedor ativo para entrada em estoque", () => {
  test("fornecedor ATIVO pode ser informado e a entrada guarda data, hora e usuário", async ({ request }) => {
    const { status, corpo } = await registrar(request);

    expect(status).toBe(200);
    expect(corpo.id).toBeGreaterThan(0);
    const [gravada] = await entradasDo(ATIVO);
    expect(gravada).toMatchObject({ livro: "Dom Casmurro", quantidade: 10, valor_custo: "25.90", usuario: "Ana Souza" });
    expect(gravada.data_hora).toBeTruthy();
  });

  test("fornecedor INATIVO não pode ser informado (CA07)", async ({ request }) => {
    const { status, corpo } = await registrar(request, { fornecedorCodigo: INATIVO });

    expect(status).toBe(422);
    expect(corpo.mensagens).toEqual([`O fornecedor ${INATIVO} está inativo. ${SOMENTE_ATIVOS}`]);
    expect(await entradasDo(INATIVO)).toHaveLength(0);
  });

  test("inativado deixa de poder ser informado e volta a poder quando ativado (A4.4, A5.4)", async ({ request }) => {
    const codigo = "FOR-000002";
    await mudarStatus(request, codigo, "inativacao", "ENCERRAMENTO_CONTRATO");
    expect((await registrar(request, { fornecedorCodigo: codigo })).status).toBe(422);

    await mudarStatus(request, codigo, "ativacao", "RENOVACAO_CONTRATO");
    expect((await registrar(request, { fornecedorCodigo: codigo })).status).toBe(200);
    expect(await entradasDo(codigo)).toHaveLength(1);
  });

  test("o banco recusa fornecedor inativo mesmo sem passar pela aplicação", async () => {
    const inserir = consultarBanco(
      `INSERT INTO entrada_estoque (livro, quantidade, valor_custo, fornecedor_codigo, data_entrada, usuario)
       VALUES ('Dom Casmurro', 1, 10, $1, CURRENT_DATE, 'teste')`, [INATIVO]);

    await expect(inserir).rejects.toThrow(/RN0086/);
    expect(await entradasDo(INATIVO)).toHaveLength(0);
  });

  test("entrada que chega durante uma inativação espera por ela e é recusada", async () => {
    const codigo = "FOR-000004";
    const inativacao = new Client({ connectionString: URL_DO_BANCO });
    await inativacao.connect();
    await inativacao.query("BEGIN");
    await inativacao.query("UPDATE fornecedor SET status = 'INATIVO' WHERE codigo = $1", [codigo]);

    const insercao = consultarBanco(
      `INSERT INTO entrada_estoque (livro, quantidade, valor_custo, fornecedor_codigo, data_entrada, usuario)
       VALUES ('Dom Casmurro', 1, 10, $1, CURRENT_DATE, 'teste')`, [codigo]);
    const resultado = insercao.then(() => "gravou", (erro) => erro.message);
    await new Promise((resolver) => setTimeout(resolver, 500));
    await inativacao.query("COMMIT");
    await inativacao.end();

    expect(await resultado).toMatch(/RN0086/);
    expect(await entradasDo(codigo)).toHaveLength(0);
  });
});

test.describe("RN0050: dados obrigatórios da entrada em estoque", () => {
  test("sem os dados obrigatórios a entrada não é gravada", async ({ request }) => {
    const resposta = await request.post("/api/entradas-estoque", { data: {} });

    expect(resposta.status()).toBe(422);
    expect((await resposta.json()).mensagens[0]).toBe(
      "Informe o livro. Informe a quantidade, maior que zero. Informe o valor de custo, maior que zero. Informe o fornecedor. Informe a data de entrada.");
    expect(await consultarBanco("SELECT * FROM entrada_estoque")).toHaveLength(0);
  });

  test("fornecedor que não existe é recusado", async ({ request }) => {
    const { status, corpo } = await registrar(request, { fornecedorCodigo: "FOR-999999" });

    expect(status).toBe(422);
    expect(corpo.mensagens).toEqual(["Fornecedor FOR-999999 não encontrado."]);
  });
});
