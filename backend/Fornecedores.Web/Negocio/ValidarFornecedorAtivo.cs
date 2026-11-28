using Fornecedores.Dominio;

namespace Fornecedores.Web.Negocio;

// RN0086 e CA07: somente fornecedores com status ATIVO podem ser informados na entrada em estoque.
public sealed class ValidarFornecedorAtivo : IStrategy<EntradaEstoque>
{
    public const string SomenteAtivos = "Somente fornecedores ativos podem ser informados na entrada em estoque.";

    public Task<string?> Processar(EntradaEstoque entrada)
    {
        if (string.IsNullOrWhiteSpace(entrada.FornecedorCodigo))
            return Task.FromResult<string?>(null);
        if (entrada.Fornecedor is null)
            return Task.FromResult<string?>($"Fornecedor {entrada.FornecedorCodigo} não encontrado.");
        return Task.FromResult(entrada.Fornecedor.Status == StatusFornecedor.Ativo
            ? null
            : $"O fornecedor {entrada.FornecedorCodigo} está inativo. {SomenteAtivos}");
    }
}
