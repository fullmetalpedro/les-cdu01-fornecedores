using Fornecedores.Dominio;
using Fornecedores.Web.Negocio;
using Fornecedores.Web.Persistencia;

namespace Fornecedores.Web.Fachada;

public sealed class FachadaEntradaEstoque(Conexao conexao, EntradaEstoqueDao entradaDao, FornecedorDao fornecedorDao)
{
    private static readonly IStrategy<EntradaEstoque>[] RegrasDaEntrada = [new ValidarDadosDaEntrada(), new ValidarFornecedorAtivo()];

    public async Task<EntradaEstoque> Registrar(EntradaEstoque entrada)
    {
        if (!string.IsNullOrWhiteSpace(entrada.FornecedorCodigo))
            entrada.Fornecedor = await fornecedorDao.ConsultarPorCodigo(entrada.FornecedorCodigo);
        await Regras.Validar(RegrasDaEntrada, entrada);
        await conexao.EmTransacao(async () => entrada.Id = await entradaDao.Incluir(entrada));
        return entrada;
    }
}
