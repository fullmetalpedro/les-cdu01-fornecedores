using Fornecedores.Dominio;

namespace Fornecedores.Web.Persistencia;

public sealed class EntradaEstoqueDao(Conexao conexao)
{
    public async Task<long> Incluir(EntradaEstoque entrada)
    {
        await using var comando = await conexao.CriarComando("""
            INSERT INTO entrada_estoque (livro, quantidade, valor_custo, fornecedor_codigo, data_entrada, data_hora, usuario)
            VALUES (@livro, @quantidade, @valor_custo, @fornecedor_codigo, @data_entrada, @data_hora, @usuario)
            RETURNING id
            """);
        comando.Parameters.AddWithValue("livro", entrada.Livro);
        comando.Parameters.AddWithValue("quantidade", entrada.Quantidade);
        comando.Parameters.AddWithValue("valor_custo", entrada.ValorCusto);
        comando.Parameters.AddWithValue("fornecedor_codigo", entrada.FornecedorCodigo);
        comando.Parameters.AddWithValue("data_entrada", entrada.DataEntrada!.Value);
        comando.Parameters.AddWithValue("data_hora", entrada.DataHora);
        comando.Parameters.AddWithValue("usuario", entrada.Usuario);
        return (long)(await comando.ExecuteScalarAsync())!;
    }
}
