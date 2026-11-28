namespace Fornecedores.Dominio;

public class EntradaEstoque(
    string livro,
    int quantidade,
    decimal valorCusto,
    string fornecedorCodigo,
    DateOnly? dataEntrada,
    DateTimeOffset dataHora,
    string usuario)
{
    public EntradaEstoque(
        long id,
        string livro,
        int quantidade,
        decimal valorCusto,
        string fornecedorCodigo,
        DateOnly? dataEntrada,
        DateTimeOffset dataHora,
        string usuario)
        : this(livro, quantidade, valorCusto, fornecedorCodigo, dataEntrada, dataHora, usuario)
    {
        Id = id;
    }

    public long Id { get; set; }
    public string Livro { get; set; } = livro;
    public int Quantidade { get; set; } = quantidade;
    public decimal ValorCusto { get; set; } = valorCusto;
    public string FornecedorCodigo { get; set; } = fornecedorCodigo;
    public Fornecedor? Fornecedor { get; set; }
    public DateOnly? DataEntrada { get; set; } = dataEntrada;
    public DateTimeOffset DataHora { get; set; } = dataHora;
    public string Usuario { get; set; } = usuario;
}
