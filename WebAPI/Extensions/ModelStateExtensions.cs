using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace WebAPI.Extensions;

public static class ModelStateExtensions
{
    public static List<string> GetModelErrors(this ActionContext context)
    {
        var bodyNames = context.ActionDescriptor.Parameters
            .Where(x => x.BindingInfo?.BindingSource == BindingSource.Body)
            .Select(x => x.Name)
            .ToList();

        var errors = context.ModelState
            .Where(x => x.Value?.Errors.Count > 0 && !bodyNames.Contains(x.Key))
            .Select(x => ToFieldName(x.Key))
            .Where(x => x.Length > 0)
            .Distinct()
            .Select(x => $"{x}: қимат ё формат нодуруст аст")
            .ToList();

        return errors.Count > 0 ? errors : ["Бадани дархост холӣ ё формати JSON нодуруст аст"];
    }

    private static string ToFieldName(string key) =>
        JsonNamingPolicy.CamelCase.ConvertName(key.TrimStart('$').TrimStart('.'));
}
