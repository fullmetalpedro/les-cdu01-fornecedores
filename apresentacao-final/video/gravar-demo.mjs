// Grava a demonstração do sistema real (telas, API e PostgreSQL) com o Playwright.
// Pré-requisito: servidor em http://localhost:5080 com os dados de tests/dados-teste.sql.
// Uso, na raiz do repositório:  node apresentacao-final/video/gravar-demo.mjs
// Saída: apresentacao-final/video/bruto/demo.webm e capitulos.json (início de cada capítulo, em segundos).
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const pasta = dirname(fileURLToPath(import.meta.url));
const bruto = join(pasta, "bruto");
const PSQL = process.env.PSQL || "C:/Users/pedro/pgsql-18/pgsql/bin/psql.exe";
const BANCO = ["-U", "postgres", "-h", "localhost", "-d", process.env.BANCO || "fornecedores"];
const URL = "http://localhost:5080/";

rmSync(bruto, { recursive: true, force: true });
mkdirSync(bruto, { recursive: true });
execFileSync(PSQL, [...BANCO, "-q", "-f", join(pasta, "../../tests/dados-teste.sql")]);

const navegador = await chromium.launch({ channel: process.env.PW_CHANNEL || "msedge" });
const contexto = await navegador.newContext({
  viewport: { width: 1440, height: 810 },
  recordVideo: { dir: bruto, size: { width: 1440, height: 810 } },
});
await contexto.addInitScript(cursorVisivel);
const pagina = await contexto.newPage();
const inicio = Date.now();
const capitulos = [];
const marcar = () => capitulos.push(+((Date.now() - inicio) / 1000).toFixed(2));
const esperar = (ms) => pagina.waitForTimeout(ms);
const $ = (seletor) => pagina.locator(seletor);

async function apontar(seletor) {
  const caixa = await $(seletor).boundingBox();
  await pagina.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2, { steps: 24 });
  await esperar(180);
}
async function clicar(seletor) {
  await apontar(seletor);
  await $(seletor).click();
}
async function digitar(seletor, texto) {
  await clicar(seletor);
  await $(seletor).fill("");
  await $(seletor).pressSequentially(texto, { delay: 38 });
}
async function escolher(seletor, valor) {
  await apontar(seletor);
  await $(seletor).selectOption(valor);
  await esperar(250);
}
async function limpar(seletor) {
  await clicar(seletor);
  await $(seletor).fill("");
  await $(seletor).dispatchEvent("input");
}
async function selecionarLinha(codigo) {
  await clicar(`#tblResultado tbody tr[data-codigo="${codigo}"] td:nth-child(3)`);
  await esperar(500);
}
async function buscar() {
  await clicar("#btnBuscar");
  await esperar(1400);
}

await pagina.goto(URL);
await $("#btnBuscar:enabled").waitFor();
await pagina.mouse.move(720, 520);
await esperar(1200);

// 1. Consultas: isolada, combinada e sem resultado (E3)
marcar();
await escolher("#cboEstado", "SP");
await buscar();
await escolher("#cboEstado", "");
await digitar("#txtRazaoSocial", "editora");
await escolher("#cboStatus", "INATIVO");
await buscar();
await limpar("#txtRazaoSocial");
await escolher("#cboStatus", "TODOS");
await digitar("#txtCnpj", "98765432000110");
await buscar();
await esperar(600);

// 2. Novo habilitado após a consulta e desabilitado ao mudar um parâmetro (P1.3)
marcar();
await apontar("#btnNovo");
await esperar(1200);
await digitar("#txtCidade", "Recife");
await apontar("#btnNovo");
await esperar(1500);
await limpar("#txtCidade");
await buscar();
await apontar("#btnNovo");
await esperar(1000);

// 3. Inclusão com código gerado e status ATIVO (P8.1, P8.2)
marcar();
await clicar("#btnNovo");
await $("#txtRazaoSocial").waitFor();
await esperar(900);
await preencherFornecedor({
  razao: "Livraria Aurora Ltda", fantasia: "Aurora Livros", email: "contato@auroralivros.com.br",
  ddd: "11", telefone: "34567890", logradouro: "Augusta", numero: "500", bairro: "Consolação", cep: "01305000",
  cidade: "São Paulo",
});
await clicar("#btnSalvar");
await $(".toast--sucesso").waitFor();
await esperar(1600);
await buscar();
await esperar(1200);

// 4. E1 campos obrigatórios em branco e E2 CNPJ de fornecedor inativo
marcar();
await clicar("#btnNovo");
await $("#txtRazaoSocial").waitFor();
await esperar(800);
await clicar("#btnSalvar");
await esperar(2600);
await preencherFornecedor({
  razao: "Páginas Novas Ltda", fantasia: "Páginas Novas", email: "contato@paginasnovas.com.br",
  ddd: "21", telefone: "33221100", logradouro: "da Assembleia", numero: "20", bairro: "Centro", cep: "20011000",
  cidade: "Rio de Janeiro", estado: "RJ",
});
await digitar("#txtCnpj", "34567890000112");
await clicar("#btnSalvar");
await esperar(3200);
await clicar("#btnCancelar");
await $("#btnBuscar:enabled").waitFor();
await esperar(600);

// 5. Visualização somente leitura (A1) e alteração (A3)
marcar();
await limpar("#txtCnpj");
await buscar();
await selecionarLinha("FOR-000001");
await clicar("#btnVisualizar");
await $("#statusBadge:visible").waitFor();
await esperar(800);
await apontar("#txtRazaoSocial");
await esperar(700);
await apontar("#cboEstado");
await esperar(700);
await pagina.mouse.wheel(0, 700);
await esperar(1200);
await clicar("#btnCancelar");
await $("#btnBuscar:enabled").waitFor();
await buscar();
await selecionarLinha("FOR-000001");
await clicar("#btnAlterar");
await $("#txtEmail").waitFor();
await esperar(900);
await digitar("#txtEmail", "vendas@horizontelivros.com.br");
await digitar("#txtNumeroTelefone", "32149999");
await clicar("#btnSalvar");
await $(".toast--sucesso").waitFor();
await esperar(1500);

// 6. Inativação e ativação, com a tentativa sem categoria ou justificativa (E4)
marcar();
await buscar();
await selecionarLinha("FOR-000007");
await clicar("#btnInativar");
await $("#cboCategoria").waitFor();
await esperar(700);
await clicar("#btnConfirmarStatus");
await esperar(1700);
await escolher("#cboCategoria", "ENCERRAMENTO_CONTRATO");
await clicar("#btnConfirmarStatus");
await esperar(1700);
await digitar("#txtJustificativa", "Contrato de fornecimento encerrado.");
await clicar("#btnConfirmarStatus");
await $(".toast--sucesso").waitFor();
await esperar(1800);
await selecionarLinha("FOR-000007");
await clicar("#btnAtivar");
await $("#cboCategoria").waitFor();
await esperar(700);
await clicar("#btnConfirmarStatus");
await esperar(1500);
await escolher("#cboCategoria", "RENOVACAO_CONTRATO");
await digitar("#txtJustificativa", "Contrato renovado por mais um ano.");
await clicar("#btnConfirmarStatus");
await $(".toast--sucesso").waitFor();
await esperar(2000);

// 7. Registros no banco depois das operações, com o log (RNF0012)
marcar();
await pagina.setContent(paginaDoBanco());
await esperar(2600);
for (let i = 0; i < 6; i++) {
  await pagina.mouse.wheel(0, 380);
  await esperar(1500);
}
await esperar(1500);

const duracao = (Date.now() - inicio) / 1000;
await contexto.close();
await navegador.close();
const [arquivo] = readdirSync(bruto).filter((nome) => nome.endsWith(".webm"));
renameSync(join(bruto, arquivo), join(bruto, "demo.webm"));
writeFileSync(join(bruto, "capitulos.json"), JSON.stringify({ capitulos, duracao }, null, 2));
console.log(JSON.stringify({ capitulos, duracao }));

async function preencherFornecedor(dados) {
  await digitar("#txtRazaoSocial", dados.razao);
  await digitar("#txtNomeFantasia", dados.fantasia);
  await digitar("#txtEmail", dados.email);
  await escolher("#cboTipoTelefone", "COMERCIAL");
  await digitar("#txtDdd", dados.ddd);
  await digitar("#txtNumeroTelefone", dados.telefone);
  await escolher("#cboTipoLogradouro", "RUA");
  await digitar("#txtLogradouro", dados.logradouro);
  await digitar("#txtNumero", dados.numero);
  await digitar("#txtBairro", dados.bairro);
  await digitar("#txtCep", dados.cep);
  await digitar("#txtCidade", dados.cidade);
  await escolher("#cboEstado", dados.estado || "SP");
  await escolher("#cboPais", "BR");
}

function consultar(sql) {
  return execFileSync(PSQL, [...BANCO, "-H", "-P", "footer=off", "-c", sql], { encoding: "utf8" });
}

function paginaDoBanco() {
  const consultas = [
    ["Fornecedores (o FOR-000007 foi incluído e o FOR-000001 alterado)",
      `SELECT codigo, razao_social, cnpj, email, telefone_ddd || ' ' || telefone_numero AS telefone,
              endereco_cidade || '/' || endereco_estado AS cidade, status
         FROM fornecedor ORDER BY codigo`],
    ["Histórico de inativação (RN0084)",
      `SELECT fornecedor_codigo, categoria, justificativa, usuario,
              to_char(data_hora, 'DD/MM/YYYY HH24:MI:SS') AS data_hora
         FROM fornecedor_inativacao ORDER BY id`],
    ["Histórico de ativação (RN0085)",
      `SELECT fornecedor_codigo, categoria, justificativa, usuario,
              to_char(data_hora, 'DD/MM/YYYY HH24:MI:SS') AS data_hora
         FROM fornecedor_ativacao ORDER BY id`],
    ["Log de transações (RNF0012)",
      `SELECT id, to_char(data_hora, 'DD/MM/YYYY HH24:MI:SS') AS data_hora, usuario, operacao, fornecedor_codigo,
              dados_anteriores ->> 'email' AS email_antes, dados_novos ->> 'email' AS email_depois,
              dados_anteriores ->> 'status' AS status_antes, dados_novos ->> 'status' AS status_depois
         FROM log_transacao ORDER BY id`],
  ];
  const blocos = consultas.map(([titulo, sql]) => `
    <section><h2>${titulo}</h2><pre>${sql.replace(/\s+/g, " ").replace(/</g, "&lt;")};</pre>${consultar(sql)}</section>`).join("");
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>PostgreSQL · fornecedores</title>
  <style>
    body { margin: 0; background: #0F1B2B; color: #E6EDF5; font: 16px/1.5 "Segoe UI", system-ui, sans-serif; }
    header { position: sticky; top: 0; background: #16263B; padding: 18px 40px; border-bottom: 1px solid #263A55; font-size: 20px; font-weight: 600; z-index: 1; }
    header span { color: #8FA3BA; font-weight: 400; margin-left: 10px; }
    main { padding: 24px 40px 400px; display: flex; flex-direction: column; gap: 30px; }
    h2 { margin: 0 0 8px; font-size: 20px; color: #9CC7F5; }
    pre { margin: 0 0 12px; font: 14px/1.5 Consolas, monospace; color: #F5C26B; white-space: pre-wrap; }
    table { border-collapse: collapse; width: 100%; background: #fff; color: #1B2430; border-radius: 8px; overflow: hidden; font-size: 15px; }
    th { background: #E8EFF6; color: #1F4E79; text-align: left; padding: 8px 12px; font-size: 13px; letter-spacing: .04em; }
    td { padding: 8px 12px; border-top: 1px solid #E5E8ED; white-space: nowrap; }
    tr:nth-child(even) td { background: #F8FAFC; }
  </style></head><body><header>psql · banco fornecedores<span>consultas feitas depois da demonstração</span></header><main>${blocos}</main></body></html>`;
}

function cursorVisivel() {
  let x = 720, y = 520;
  try { x = +sessionStorage.getItem("cursorX") || x; y = +sessionStorage.getItem("cursorY") || y; } catch {}
  const montar = () => {
    if (document.getElementById("cursor-demo")) return;
    const cursor = document.createElement("div");
    cursor.id = "cursor-demo";
    cursor.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 2 L19 11 L12.5 12.8 L9.5 19.5 Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    Object.assign(cursor.style, { position: "fixed", left: "0", top: "0", zIndex: "2147483647", pointerEvents: "none", transform: `translate(${x - 5}px, ${y - 3}px)` });
    document.documentElement.append(cursor);
  };
  addEventListener("mousemove", (evento) => {
    x = evento.clientX; y = evento.clientY;
    try { sessionStorage.setItem("cursorX", x); sessionStorage.setItem("cursorY", y); } catch {}
    const cursor = document.getElementById("cursor-demo");
    if (cursor) cursor.style.transform = `translate(${x - 5}px, ${y - 3}px)`;
  }, true);
  addEventListener("mousedown", () => {
    const onda = document.createElement("div");
    Object.assign(onda.style, { position: "fixed", left: `${x - 22}px`, top: `${y - 22}px`, width: "44px", height: "44px", borderRadius: "50%", border: "3px solid #2F6EA8", zIndex: "2147483646", pointerEvents: "none" });
    document.documentElement.append(onda);
    onda.animate([{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(1.4)", opacity: 0 }], { duration: 450, easing: "ease-out" }).onfinish = () => onda.remove();
  }, true);
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", montar);
  else montar();
}
