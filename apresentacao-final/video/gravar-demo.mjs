// Grava a demonstração do sistema real (telas, API e PostgreSQL) para um vídeo de 120 fps.
//
// O Playwright só grava uns 25 quadros por segundo. Para ter 120 quadros reais por segundo, a demonstração
// roda em câmera lenta (LENTO vezes mais devagar): as animações CSS do sistema ficam mais lentas pelo
// protocolo do navegador e o cursor, a digitação, as pausas e as rolagens deste script também. Enquanto isso,
// o script tira fotos da tela sem parar (umas 25 por segundo). Depois, ao acelerar LENTO vezes, cada segundo
// de vídeo tem até LENTO × 25 ≈ 200 fotos, e o FFmpeg tira dessas os 120 quadros por segundo.
//
// Pré-requisito: servidor em http://localhost:5080 e FFmpeg no PATH (ou na variável FFMPEG).
// Uso, na raiz do repositório:  node apresentacao-final/video/gravar-demo.mjs
// Saída:
//   apresentacao-final/video/hf/assets/demo-app.mp4   gravação a 120 fps, 1280x720
//   apresentacao-final/video/bruto/capitulos.json     início de cada capítulo, em segundos da gravação
//   apresentacao-final/banco-apos-demo.js             registros do banco depois da demonstração (slide do banco)
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LENTO = 8;
const pasta = dirname(fileURLToPath(import.meta.url));
const bruto = join(pasta, "bruto");
const quadrosDir = join(bruto, "quadros");
const PSQL = process.env.PSQL || "C:/Users/pedro/pgsql-18/pgsql/bin/psql.exe";
const FFMPEG = process.env.FFMPEG || "ffmpeg";
const BANCO = ["-U", "postgres", "-h", "localhost", "-d", process.env.BANCO || "fornecedores"];
const URL = "http://localhost:5080/";
const LARGURA = 1440, ALTURA = 810;

rmSync(bruto, { recursive: true, force: true });
mkdirSync(quadrosDir, { recursive: true });
execFileSync(PSQL, [...BANCO, "-q", "-f", join(pasta, "../../tests/dados-teste.sql")]);

const navegador = await chromium.launch({ channel: process.env.PW_CHANNEL || "msedge" });
const contexto = await navegador.newContext({ viewport: { width: LARGURA, height: ALTURA } });
await contexto.addInitScript(prepararPagina, { lento: LENTO });
const pagina = await contexto.newPage();
const cdp = await contexto.newCDPSession(pagina);
await cdp.send("Animation.enable");
await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 / LENTO });

// ---------- fotos contínuas ----------
const quadros = [];
let gravando = true;
let inicio = 0;
const agora = () => (performance.now() - inicio) / 1000 / LENTO; // segundos já no tempo do vídeo final
// Uma foto pedida enquanto a página troca de endereço pode travar o navegador: as fotos param durante a navegação.
let pausado = false;
let avisarPausa = null;
const fotografar = async () => {
  while (gravando) {
    if (pausado) {
      avisarPausa?.();
      await new Promise((ok) => setTimeout(ok, 5));
      continue;
    }
    try {
      // Sem "clip": o clip é medido a partir do topo do documento, e a foto deixaria de acompanhar a rolagem.
      const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 80, optimizeForSpeed: true });
      const t = agora();
      const nome = `${String(quadros.length).padStart(6, "0")}.jpg`;
      writeFileSync(join(quadrosDir, nome), Buffer.from(data, "base64"));
      quadros.push({ nome, t });
    } catch {
      await new Promise((ok) => setTimeout(ok, 5)); // navegação em andamento
    }
  }
};

// ---------- ações em câmera lenta ----------
const capitulos = [];
const marcar = () => capitulos.push(+agora().toFixed(2));
const esperar = (ms) => pagina.waitForTimeout(ms * LENTO);
const $ = (seletor) => pagina.locator(seletor).first();
let cursor = { x: 720, y: 520 };

async function deslizar(x, y, ms = 420) {
  const passos = 40;
  const { x: x0, y: y0 } = cursor;
  for (let i = 1; i <= passos; i++) {
    const p = i / passos;
    const e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
    await pagina.mouse.move(x0 + (x - x0) * e, y0 + (y - y0) * e);
    await pagina.waitForTimeout((ms * LENTO) / passos);
  }
  cursor = { x, y };
}

// Rola a página devagar até o elemento ficar no meio da tela, se ele não estiver todo visível.
async function mostrar(seletor) {
  const duracao = await $(seletor).evaluate((el) => {
    const r = el.getBoundingClientRect();
    const rodape = document.querySelector(".form-actions")?.getBoundingClientRect().height ?? 0;
    if (r.top >= 16 && r.bottom <= innerHeight - rodape - 16) return 0;
    return window.__rolarAte(scrollY + r.top + r.height / 2 - (innerHeight - rodape) / 2);
  });
  if (duracao) await pagina.waitForTimeout(duracao + 60 * LENTO);
}

async function apontar(seletor) {
  await mostrar(seletor);
  const caixa = await $(seletor).boundingBox();
  await deslizar(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
  await esperar(120);
}
async function clicar(seletor) {
  await apontar(seletor);
  await $(seletor).click();
}
// Clique que leva a outra página: pausa as fotos até a nova página carregar.
async function navegar(seletor) {
  await apontar(seletor);
  await new Promise((ok) => { avisarPausa = ok; pausado = true; });
  avisarPausa = null;
  const antes = pagina.url();
  await $(seletor).click();
  await pagina.waitForURL((url) => url.href !== antes);
  await pagina.waitForLoadState("load");
  pausado = false;
}
async function digitar(seletor, texto) {
  await clicar(seletor);
  await $(seletor).fill("");
  await $(seletor).pressSequentially(texto, { delay: 45 * LENTO });
}
async function limpar(seletor) {
  await clicar(seletor);
  await $(seletor).selectText().catch(() => {});
  await esperar(150);
  await pagina.keyboard.press("Backspace");
}
// Abre o combo (o picker aparece na tela), rola a lista se precisar e clica na opção.
async function escolher(seletor, valor) {
  await clicar(seletor);
  await esperar(450);
  const opcao = `${seletor} option[value="${valor}"]`;
  const visivel = () => $(opcao).evaluate((op) => {
    const r = op.getBoundingClientRect();
    return r.height > 0 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === op;
  });
  if (!(await visivel())) {
    // O cursor vai para o meio da parte visível da lista e a roda rola na direção da opção pedida.
    const { sentido, x, y } = await $(seletor).evaluate((combo, v) => {
      const visiveis = [...combo.options].filter((o) => {
        const r = o.getBoundingClientRect();
        return r.height > 0 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === o;
      });
      const meio = visiveis[visiveis.length >> 1].getBoundingClientRect();
      const alvo = [...combo.options].findIndex((o) => o.value === v);
      return { sentido: alvo < combo.options.length && alvo < [...combo.options].indexOf(visiveis[0]) ? -1 : 1,
        x: meio.x + meio.width / 2, y: meio.y + meio.height / 2 };
    }, valor);
    await deslizar(x, y, 300);
    for (let i = 0; i < 40 && !(await visivel()); i++) {
      await pagina.mouse.wheel(0, 40 * sentido);
      await esperar(60);
    }
  }
  const caixa = await $(opcao).boundingBox();
  await deslizar(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2, 380);
  await esperar(220);
  // Se a opção não puder ser clicada, fecha a lista e escolhe pelo valor, para a gravação não parar.
  await $(opcao).click({ timeout: 4000 }).catch(async () => {
    console.error(`aviso: opção ${valor} de ${seletor} escolhida sem clique`);
    await pagina.keyboard.press("Escape");
    await $(seletor).selectOption(valor);
  });
  await esperar(300);
}
async function selecionarLinha(codigo) {
  await clicar(`#tblResultado tbody tr[data-codigo="${codigo}"] td:nth-child(3)`);
  await esperar(450);
}
async function buscar() {
  await clicar("#btnBuscar");
  await esperar(1300);
}
async function rolarPagina(y) {
  const duracao = await pagina.evaluate((alvo) => window.__rolarAte(alvo), y);
  await pagina.waitForTimeout(duracao + 80 * LENTO);
}

await pagina.goto(URL);
await $("#btnBuscar:enabled").waitFor();
await pagina.mouse.move(cursor.x, cursor.y);
inicio = performance.now();
const gravacao = fotografar();
await esperar(900);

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
await esperar(500);

// 2. Novo habilitado após a consulta e desabilitado ao mudar um parâmetro (P1.3)
marcar();
await apontar("#btnNovo");
await esperar(1100);
await digitar("#txtCidade", "Recife");
await apontar("#btnNovo");
await esperar(1400);
await limpar("#txtCidade");
await buscar();
await apontar("#btnNovo");
await esperar(900);

// 3. Inclusão com código gerado e status ATIVO (P8.1, P8.2)
marcar();
await navegar("#btnNovo");
await $("#txtRazaoSocial").waitFor();
await esperar(800);
await preencherFornecedor({
  razao: "Livraria Aurora Ltda", fantasia: "Aurora Livros", email: "contato@auroralivros.com.br",
  ddd: "11", telefone: "34567890", logradouro: "Augusta", numero: "500", bairro: "Consolação", cep: "01305000",
  cidade: "São Paulo", estado: "SP",
});
await navegar("#btnSalvar");
await $(".toast--sucesso").waitFor();
await esperar(1500);
await buscar();
await apontar(`#tblResultado tbody tr[data-codigo="FOR-000007"] .badge`);
await esperar(1300);

// 4. E1 campos obrigatórios em branco e E2 CNPJ já cadastrado (fornecedor ativo e inativo)
marcar();
await navegar("#btnNovo");
await $("#txtRazaoSocial").waitFor();
await esperar(700);
await clicar("#btnSalvar");
await esperar(2600);
await preencherFornecedor({
  razao: "Páginas Novas Ltda", fantasia: "Páginas Novas", email: "contato@paginasnovas.com.br",
  ddd: "21", telefone: "33221100", logradouro: "da Assembleia", numero: "20", bairro: "Centro", cep: "20011000",
  cidade: "Rio de Janeiro", estado: "RJ",
});
await digitar("#txtCnpj", "12345678000190");
await clicar("#btnSalvar");
await esperar(2800);
await digitar("#txtCnpj", "34567890000112");
await clicar("#btnSalvar");
await esperar(2800);
await navegar("#btnCancelar");
await $("#btnBuscar:enabled").waitFor();
await esperar(500);

// 5. Visualização somente leitura (A1) e alteração (A3)
marcar();
await limpar("#txtCnpj");
await buscar();
await selecionarLinha("FOR-000001");
await navegar("#btnVisualizar");
await $("#statusBadge:visible").waitFor();
await esperar(700);
await apontar("#txtRazaoSocial");
await esperar(600);
await rolarPagina(10000);
await apontar("#cboEstado");
await esperar(700);
await rolarPagina(0);
await navegar("#btnCancelar");
await $("#btnBuscar:enabled").waitFor();
await buscar();
await selecionarLinha("FOR-000001");
await navegar("#btnAlterar");
await $("#txtEmail").waitFor();
await esperar(800);
await digitar("#txtEmail", "vendas@horizontelivros.com.br");
await digitar("#txtNumeroTelefone", "32149999");
await navegar("#btnSalvar");
await $(".toast--sucesso").waitFor();
await esperar(1400);

// 6. Inativação e ativação, com a tentativa sem categoria ou justificativa (E4)
marcar();
await buscar();
await selecionarLinha("FOR-000007");
await clicar("#btnInativar");
await $("#cboCategoria").waitFor();
await esperar(600);
await clicar("#btnConfirmarStatus");
await esperar(1600);
await escolher("#cboCategoria", "ENCERRAMENTO_CONTRATO");
await clicar("#btnConfirmarStatus");
await esperar(1600);
await digitar("#txtJustificativa", "Contrato de fornecimento encerrado.");
await clicar("#btnConfirmarStatus");
await $(".toast--sucesso").waitFor();
await esperar(1600);
await selecionarLinha("FOR-000007");
await clicar("#btnAtivar");
await $("#cboCategoria").waitFor();
await esperar(600);
await clicar("#btnConfirmarStatus");
await esperar(1500);
await escolher("#cboCategoria", "RENOVACAO_CONTRATO");
await digitar("#txtJustificativa", "Contrato renovado por mais um ano.");
await clicar("#btnConfirmarStatus");
await $(".toast--sucesso").waitFor();
await esperar(2200);

const duracao = agora();
gravando = false;
await gravacao;
await contexto.close();
await navegador.close();

// ---------- vídeo: fotos com o tempo de cada uma, em 120 fps ----------
const lista = quadros.map((q, i) => {
  const fim = i + 1 < quadros.length ? quadros[i + 1].t : duracao;
  return `file 'quadros/${q.nome}'\nduration ${Math.max(fim - q.t, 0.001).toFixed(5)}`;
}).join("\n");
writeFileSync(join(bruto, "quadros.txt"), `${lista}\nfile 'quadros/${quadros.at(-1).nome}'\n`);
const destino = join(pasta, "hf/assets/demo-app.mp4");
mkdirSync(dirname(destino), { recursive: true });
execFileSync(FFMPEG, ["-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", "quadros.txt",
  "-vf", "fps=120,scale=1280:720:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-movflags", "+faststart", destino],
  { cwd: bruto });
rmSync(quadrosDir, { recursive: true, force: true });

const fotosPorSegundo = +(quadros.length / duracao).toFixed(1);
writeFileSync(join(bruto, "capitulos.json"), JSON.stringify({ capitulos, duracao: +duracao.toFixed(2), fotosPorSegundo }, null, 2));
writeFileSync(join(pasta, "../banco-apos-demo.js"), registrosDoBanco());
console.log(JSON.stringify({ capitulos, duracao: +duracao.toFixed(2), fotos: quadros.length, fotosPorSegundo }));

// ---------- apoio ----------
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
  await escolher("#cboEstado", dados.estado);
  await escolher("#cboPais", "BR");
}

function consultar(sql) {
  const texto = execFileSync(PSQL, [...BANCO, "-A", "-F", "\t", "-P", "footer=off", "-c", sql], { encoding: "utf8" });
  const [cabecalho, ...linhas] = texto.replace(/\r/g, "").split("\n").filter((l) => l.length);
  return { colunas: cabecalho.split("\t"), linhas: linhas.map((l) => l.split("\t")) };
}

function registrosDoBanco() {
  const consultas = [
    ["Fornecedores",
      "SELECT codigo, razao_social, cnpj, email, telefone_ddd || ' ' || telefone_numero AS telefone, endereco_cidade || '/' || endereco_estado AS cidade, status FROM fornecedor ORDER BY codigo"],
    ["Histórico de inativação (RN0084)",
      "SELECT fornecedor_codigo, categoria, justificativa, usuario, to_char(data_hora, 'DD/MM/YYYY HH24:MI:SS') AS data_hora FROM fornecedor_inativacao ORDER BY id"],
    ["Histórico de ativação (RN0085)",
      "SELECT fornecedor_codigo, categoria, justificativa, usuario, to_char(data_hora, 'DD/MM/YYYY HH24:MI:SS') AS data_hora FROM fornecedor_ativacao ORDER BY id"],
    ["Log de transações (RNF0012)",
      "SELECT id, to_char(data_hora, 'DD/MM/YYYY HH24:MI:SS') AS data_hora, usuario, operacao, fornecedor_codigo, dados_anteriores ->> 'email' AS email_antes, dados_novos ->> 'email' AS email_depois, dados_anteriores ->> 'status' AS status_antes, dados_novos ->> 'status' AS status_depois FROM log_transacao ORDER BY id"],
  ].map(([titulo, sql]) => ({ titulo, sql, ...consultar(sql) }));
  const [geradoEm] = consultar("SELECT to_char(now(), 'DD/MM/YYYY HH24:MI') AS agora").linhas[0];
  return `// Gerado por video/gravar-demo.mjs logo depois da gravação: registros reais do banco após a demonstração.\n` +
    `window.BANCO_APOS_DEMO = ${JSON.stringify({ geradoEm, consultas }, null, 2)};\n`;
}

// Roda dentro de cada página: cursor visível, onda no clique e rolagem suave em câmera lenta.
function prepararPagina({ lento }) {
  let x = 720, y = 520;
  try { x = +sessionStorage.getItem("cursorX") || x; y = +sessionStorage.getItem("cursorY") || y; } catch {}
  const suavizar = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
  // Rolagem própria: a rolagem suave nativa não fica mais lenta com a câmera lenta.
  window.__rolarAte = (alvo) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const destino = Math.max(0, Math.min(max, alvo));
    const origem = scrollY;
    const distancia = destino - origem;
    if (Math.abs(distancia) < 2) return 0;
    const duracao = Math.min(900, 380 + Math.abs(distancia) * 0.6) * lento;
    const t0 = performance.now();
    // O tempo vem de performance.now(): o carimbo do requestAnimationFrame anda devagar com a câmera lenta.
    const passo = () => {
      const p = Math.min(1, (performance.now() - t0) / duracao);
      window.scrollTo(0, origem + distancia * suavizar(p));
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    return duracao;
  };
  const nativo = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function (opcoes) {
    if (opcoes && typeof opcoes === "object" && opcoes.behavior === "smooth" && !this.closest("select")) {
      const r = this.getBoundingClientRect();
      window.__rolarAte(scrollY + r.top + r.height / 2 - innerHeight / 2);
      return;
    }
    return nativo.call(this, opcoes);
  };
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
