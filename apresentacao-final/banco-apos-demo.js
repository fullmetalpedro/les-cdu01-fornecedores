// Gerado por video/gravar-demo.mjs logo depois da gravação: registros reais do banco após a demonstração.
window.BANCO_APOS_DEMO = {
  "geradoEm": "28/11/2026 18:05",
  "consultas": [
    {
      "titulo": "Fornecedores",
      "sql": "SELECT codigo, razao_social, cnpj, email, telefone_ddd || ' ' || telefone_numero AS telefone, endereco_cidade || '/' || endereco_estado AS cidade, status FROM fornecedor ORDER BY codigo",
      "colunas": [
        "codigo",
        "razao_social",
        "cnpj",
        "email",
        "telefone",
        "cidade",
        "status"
      ],
      "linhas": [
        [
          "FOR-000001",
          "Editora Horizonte Ltda",
          "12.345.678/0001-90",
          "vendas@horizontelivros.com.br",
          "11 32149999",
          "São Paulo/SP",
          "ATIVO"
        ],
        [
          "FOR-000002",
          "Distribuidora Letra Viva S.A.",
          "23.456.789/0001-01",
          "comercial@letraviva.com.br",
          "19 37654321",
          "Campinas/SP",
          "ATIVO"
        ],
        [
          "FOR-000003",
          "Páginas & Cia Comércio de Livros Ltda",
          "34.567.890/0001-12",
          "vendas@paginasecia.com.br",
          "21 998877665",
          "Rio de Janeiro/RJ",
          "INATIVO"
        ],
        [
          "FOR-000004",
          "Editora Quatro Ventos Ltda",
          "45.678.901/0001-23",
          "editorial@quatroventos.com.br",
          "31 32221100",
          "Belo Horizonte/MG",
          "ATIVO"
        ],
        [
          "FOR-000005",
          "Atlântico Distribuidora de Livros Ltda",
          "56.789.012/0001-34",
          "pedidos@atlanticolivros.com.br",
          "41 33445566",
          "Curitiba/PR",
          "ATIVO"
        ],
        [
          "FOR-000006",
          "Editora Sertão Ltda",
          "67.890.123/0001-45",
          "contato@sertaoeditorial.com.br",
          "81 34567890",
          "Recife/PE",
          "INATIVO"
        ],
        [
          "FOR-000007",
          "Livraria Aurora Ltda",
          "98.765.432/0001-10",
          "contato@auroralivros.com.br",
          "11 34567890",
          "São Paulo/SP",
          "ATIVO"
        ]
      ]
    },
    {
      "titulo": "Histórico de inativação (RN0084)",
      "sql": "SELECT fornecedor_codigo, categoria, justificativa, usuario, to_char(data_hora, 'DD/MM/YYYY HH24:MI:SS') AS data_hora FROM fornecedor_inativacao ORDER BY id",
      "colunas": [
        "fornecedor_codigo",
        "categoria",
        "justificativa",
        "usuario",
        "data_hora"
      ],
      "linhas": [
        [
          "FOR-000007",
          "ENCERRAMENTO_CONTRATO",
          "Contrato de fornecimento encerrado.",
          "Ana Souza",
          "28/11/2026 17:59:49"
        ]
      ]
    },
    {
      "titulo": "Histórico de ativação (RN0085)",
      "sql": "SELECT fornecedor_codigo, categoria, justificativa, usuario, to_char(data_hora, 'DD/MM/YYYY HH24:MI:SS') AS data_hora FROM fornecedor_ativacao ORDER BY id",
      "colunas": [
        "fornecedor_codigo",
        "categoria",
        "justificativa",
        "usuario",
        "data_hora"
      ],
      "linhas": [
        [
          "FOR-000007",
          "RENOVACAO_CONTRATO",
          "Contrato renovado por mais um ano.",
          "Ana Souza",
          "28/11/2026 18:01:17"
        ]
      ]
    },
    {
      "titulo": "Log de transações (RNF0012)",
      "sql": "SELECT id, to_char(data_hora, 'DD/MM/YYYY HH24:MI:SS') AS data_hora, usuario, operacao, fornecedor_codigo, dados_anteriores ->> 'email' AS email_antes, dados_novos ->> 'email' AS email_depois, dados_anteriores ->> 'status' AS status_antes, dados_novos ->> 'status' AS status_depois FROM log_transacao ORDER BY id",
      "colunas": [
        "id",
        "data_hora",
        "usuario",
        "operacao",
        "fornecedor_codigo",
        "email_antes",
        "email_depois",
        "status_antes",
        "status_depois"
      ],
      "linhas": [
        [
          "1",
          "28/11/2026 17:49:03",
          "Ana Souza",
          "INCLUSAO",
          "FOR-000007",
          "",
          "contato@auroralivros.com.br",
          "",
          "ATIVO"
        ],
        [
          "2",
          "28/11/2026 17:57:45",
          "Ana Souza",
          "ALTERACAO",
          "FOR-000001",
          "contato@horizontelivros.com.br",
          "vendas@horizontelivros.com.br",
          "ATIVO",
          "ATIVO"
        ],
        [
          "3",
          "28/11/2026 17:59:49",
          "Ana Souza",
          "INATIVACAO",
          "FOR-000007",
          "contato@auroralivros.com.br",
          "contato@auroralivros.com.br",
          "ATIVO",
          "INATIVO"
        ],
        [
          "4",
          "28/11/2026 18:01:17",
          "Ana Souza",
          "ATIVACAO",
          "FOR-000007",
          "contato@auroralivros.com.br",
          "contato@auroralivros.com.br",
          "INATIVO",
          "ATIVO"
        ]
      ]
    }
  ]
};
