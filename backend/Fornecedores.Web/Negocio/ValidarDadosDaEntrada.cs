using Fornecedores.Dominio;

namespace Fornecedores.Web.Negocio;

// RN0050: produto, quantidade, valor de custo, fornecedor e data de entrada são obrigatórios.
public sealed class ValidarDadosDaEntrada : IStrategy<EntradaEstoque>
{
    private const int TamanhoMaximoDoLivro = 100;

    public Task<string?> Processar(EntradaEstoque entrada)
    {
        var mensagens = new List<string>();
        if (string.IsNullOrWhiteSpace(entrada.Livro))
            mensagens.Add("Informe o livro.");
        else if (entrada.Livro.Length > TamanhoMaximoDoLivro)
            mensagens.Add($"Livro deve ter no máximo {TamanhoMaximoDoLivro} caracteres.");
        if (entrada.Quantidade <= 0)
            mensagens.Add("Informe a quantidade, maior que zero.");
        if (entrada.ValorCusto <= 0)
            mensagens.Add("Informe o valor de custo, maior que zero.");
        if (string.IsNullOrWhiteSpace(entrada.FornecedorCodigo))
            mensagens.Add("Informe o fornecedor.");
        if (entrada.DataEntrada is null)
            mensagens.Add("Informe a data de entrada.");
        return Task.FromResult(mensagens.Count == 0 ? null : string.Join(" ", mensagens));
    }
}
