using Fornecedores.Web.Fachada;

namespace Fornecedores.Web.Negocio;

public static class Regras
{
    // Roda todas as strategies e junta as mensagens; se houver alguma, nada é gravado.
    public static async Task Validar<T>(IEnumerable<IStrategy<T>> regras, T entidade)
    {
        var mensagens = new List<string>();
        foreach (var regra in regras)
        {
            if (await regra.Processar(entidade) is { } mensagem)
                mensagens.Add(mensagem);
        }
        if (mensagens.Count > 0)
            throw new RegraDeNegocioException(mensagens);
    }
}
