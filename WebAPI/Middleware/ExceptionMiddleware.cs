using Application.Common;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace WebAPI.Middleware;

public class ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
{
    private readonly RequestDelegate _next = next;
    private readonly ILogger<ExceptionMiddleware> _logger = logger;

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (DbUpdateException ex) when (
            !context.Response.HasStarted &&
            ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            _logger.LogWarning("Маълумоти такрорӣ: {Method} {Path}", context.Request.Method, context.Request.Path);
            await WriteAsync(context.Response, "Чунин маълумот аллакай ҳаст", StatusCodes.Status409Conflict);
        }
        catch (Exception ex) when (!context.Response.HasStarted)
        {
            _logger.LogError(ex, "Хатои ғайричашмдошт: {Method} {Path}", context.Request.Method, context.Request.Path);
            await WriteAsync(context.Response, "Хатои дохилии сервер", StatusCodes.Status500InternalServerError);
        }
    }

    private static Task WriteAsync(HttpResponse response, string message, int statusCode)
    {
        response.StatusCode = statusCode;
        return response.WriteAsJsonAsync(GenericResponse<object>.Fail(message, statusCode));
    }
}
