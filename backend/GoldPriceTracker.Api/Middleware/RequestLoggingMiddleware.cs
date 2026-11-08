using System.Diagnostics;

namespace GoldPriceTracker.Api.Middleware;

/// <summary>
/// Custom middleware: logs every request (method, path, status code and duration).
/// It reads the request and the response through <see cref="HttpContext"/>.
/// </summary>
public class RequestLoggingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<RequestLoggingMiddleware> _logger;

    public RequestLoggingMiddleware(RequestDelegate next, ILogger<RequestLoggingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var stopwatch = Stopwatch.StartNew();

        // Pass the request to the next middleware in the pipeline, then continue when it comes back.
        await _next(context);

        stopwatch.Stop();
        _logger.LogInformation("{Method} {Path}{Query} -> {StatusCode} in {Elapsed} ms",
            context.Request.Method,
            context.Request.Path,
            context.Request.QueryString,
            context.Response.StatusCode,
            stopwatch.ElapsedMilliseconds);
    }
}

public static class RequestLoggingMiddlewareExtensions
{
    /// <summary>Adds <see cref="RequestLoggingMiddleware"/> to the request pipeline.</summary>
    public static IApplicationBuilder UseRequestLogging(this IApplicationBuilder app)
        => app.UseMiddleware<RequestLoggingMiddleware>();
}
