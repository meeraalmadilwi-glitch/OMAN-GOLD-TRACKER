using GoldPriceTracker.Api.Extensions;
using GoldPriceTracker.Api.Middleware;

const string AngularCorsPolicy = "Angular";

var builder = WebApplication.CreateBuilder(args);

// 1) Register services in the IoC container.
builder.Services.AddControllers();
builder.Services.AddGoldPriceServices();
builder.Services.AddAngularCors(AngularCorsPolicy);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    var xmlFile = $"{typeof(Program).Assembly.GetName().Name}.xml";
    options.IncludeXmlComments(Path.Combine(AppContext.BaseDirectory, xmlFile));
});

var app = builder.Build();

// 2) Build the middleware pipeline. The order matters: a request goes through them from top to bottom.
app.UseRequestLogging();
app.UseSwagger();
app.UseSwaggerUI();
app.UseCors(AngularCorsPolicy);
app.MapControllers();

app.Run();
