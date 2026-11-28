using Fornecedores.Dominio;
using Fornecedores.Web.Fachada;
using Microsoft.AspNetCore.Mvc;

namespace Fornecedores.Web.Controle;

// Entrada em estoque (RF0051): só o registro, para valer a RN0086 (CA07). Não tem tela.
[ApiController]
[Route("api/entradas-estoque")]
public sealed class EntradasEstoqueController(FachadaEntradaEstoque fachada, UsuarioAutenticado usuario) : ControllerBase
{
    [HttpPost]
    [ExigePermissao(Permissao.RegistrarEntradaEstoque)]
    public async Task<EntradaEstoqueModelo> Registrar(EntradaEstoqueModelo entrada) =>
        EntradaEstoqueModelo.De(await fachada.Registrar(entrada.ParaDominio(usuario.Nome)));
}

public sealed record EntradaEstoqueModelo
{
    public long? Id { get; init; }
    public string Livro { get; init; } = "";
    public int? Quantidade { get; init; }
    public decimal? ValorCusto { get; init; }
    public string FornecedorCodigo { get; init; } = "";
    public DateOnly? DataEntrada { get; init; }
    public string? Usuario { get; init; }

    public EntradaEstoque ParaDominio(string usuario) => new(
        Livro.Trim(),
        Quantidade ?? 0,
        ValorCusto ?? 0,
        FornecedorCodigo.Trim(),
        DataEntrada,
        DateTimeOffset.UtcNow,
        usuario);

    public static EntradaEstoqueModelo De(EntradaEstoque entrada) => new()
    {
        Id = entrada.Id,
        Livro = entrada.Livro,
        Quantidade = entrada.Quantidade,
        ValorCusto = entrada.ValorCusto,
        FornecedorCodigo = entrada.FornecedorCodigo,
        DataEntrada = entrada.DataEntrada,
        Usuario = entrada.Usuario,
    };
}
