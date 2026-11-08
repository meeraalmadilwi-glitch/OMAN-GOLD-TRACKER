using GoldPriceTracker.Api.Services;

namespace GoldPriceTracker.Api.Extensions;

/// <summary>Extension methods that keep Program.cs short by grouping related service registrations.</summary>
public static class ServiceCollectionExtensions
{
    /// <summary>Registers the gold price services in the IoC container.</summary>
    public static IServiceCollection AddGoldPriceServices(this IServiceCollection services)
    {
        // Singleton: one shared instance, because the in-memory price list never changes per request.
        services.AddSingleton<IGoldPriceService, InMemoryGoldPriceService>();
        return services;
    }

    /// <summary>Lets the Angular app call this API from another origin (CORS).</summary>
    public static IServiceCollection AddAngularCors(this IServiceCollection services, string policyName)
    {
        return services.AddCors(options => options.AddPolicy(policyName, policy => policy
            .WithOrigins("http://localhost:4200", "http://localhost:4000")
            .AllowAnyHeader()
            .WithMethods("GET")));
    }
}
