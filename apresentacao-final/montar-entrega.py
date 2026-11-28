"""Monta a pasta ENTREGA_EG3 na raiz do repositório.

Uso, na raiz:  python apresentacao-final/montar-entrega.py
Precisa do PostgreSQL rodando com o banco `fornecedores` (para o dump) e do git.

Conteúdo:
  CDU01_codigo_e_banco.zip       código do projeto (o que está no commit atual) + dump do banco
  CDU01_video_demonstracao.mp4   vídeo da demonstração
  CDU01_slides/                  slides; abra index.html no navegador
"""
import os
import pathlib
import shutil
import subprocess
import zipfile

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FINAL = RAIZ / "apresentacao-final"
ENTREGA = RAIZ / "ENTREGA_EG3"
PG_BIN = pathlib.Path(os.environ.get("PG_BIN", r"C:\Users\pedro\pgsql-18\pgsql\bin"))
VIDEO = "CDU01_video_demonstracao.mp4"


def rodar(*comando, **opcoes):
    return subprocess.run(comando, check=True, cwd=RAIZ, **opcoes)


if ENTREGA.exists():
    shutil.rmtree(ENTREGA)
ENTREGA.mkdir()

# 1. Código (sem o vídeo, que vai à parte) + banco
codigo = ENTREGA / "CDU01_codigo_e_banco.zip"
rodar("git", "archive", "--format=zip", "--prefix=CDU01_Fornecedores/", "-o", str(codigo),
      "HEAD", "--", ".", ":!apresentacao-final/demo.mp4")
dump = rodar(str(PG_BIN / "pg_dump.exe"), "-U", "postgres", "-h", "localhost", "--no-owner", "--no-privileges",
             "fornecedores", capture_output=True).stdout
with zipfile.ZipFile(codigo, "a", zipfile.ZIP_DEFLATED) as zip_:
    zip_.writestr("CDU01_Fornecedores/banco/fornecedores-dump.sql", dump)
    zip_.writestr("CDU01_Fornecedores/banco/LEIA-ME-BANCO.txt", (
        "Banco de dados do CDU01 (PostgreSQL)\n\n"
        "Criar do zero, com os domínios:\n"
        "  createdb -U postgres fornecedores\n"
        "  psql -U postgres -d fornecedores -f banco/01-ddl.sql -f banco/02-dominios.sql\n"
        "  psql -U postgres -d fornecedores -f tests/dados-teste.sql   (os 6 fornecedores de exemplo)\n\n"
        "Ou restaurar o dump completo (estrutura, domínios e os 6 fornecedores):\n"
        "  createdb -U postgres fornecedores\n"
        "  psql -U postgres -d fornecedores -f banco/fornecedores-dump.sql\n"
    ).encode("utf-8"))

# 2. Vídeo
shutil.copy2(FINAL / "demo.mp4", ENTREGA / VIDEO)

# 3. Slides, apontando para o vídeo ao lado da pasta
slides = ENTREGA / "CDU01_slides"
slides.mkdir()
for nome in ["capitulos.js", "banco-apos-demo.js"]:
    shutil.copy2(FINAL / nome, slides / nome)
pagina = (FINAL / "index.html").read_text(encoding="utf-8")
assert 'data-video="demo.mp4"' in pagina
(slides / "index.html").write_text(pagina.replace('data-video="demo.mp4"', f'data-video="../{VIDEO}"'), encoding="utf-8")

(ENTREGA / "LEIA-ME.txt").write_text(
    "Entrega final - CDU01 Manter Cadastro de Fornecedores\n"
    "Engenharia de Software 3 - Pedro Paulo Sousa de Carlo e Pedro Araujo\n\n"
    "CDU01_codigo_e_banco.zip      código do projeto e banco de dados (veja README.md e banco/LEIA-ME-BANCO.txt)\n"
    f"{VIDEO}  vídeo da demonstração do sistema\n"
    "CDU01_slides/index.html       slides da apresentação: abra no navegador (setas avançam, F tela cheia)\n",
    encoding="utf-8")

for arquivo in sorted(ENTREGA.rglob("*")):
    if arquivo.is_file():
        print(f"{arquivo.relative_to(ENTREGA)}  {arquivo.stat().st_size / 1_000_000:.1f} MB")
