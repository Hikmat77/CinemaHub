using System.Text.Json.Serialization;
using Application.Common;
using Application.Validators.City;
using FluentValidation;
using Infrastructure.Data;
using Infrastructure.Data.Seed;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Quartz;
using WebAPI.Extensions;
using WebAPI.Filters;
using WebAPI.Local;
using WebAPI.Middleware;

var builder = WebApplication.CreateBuilder(args);
var configuration = builder.Configuration;

var localPostgres = await builder.StartLocalDatabaseAsync();
var port = configuration["PORT"];
if (port is not null || !builder.Environment.IsDevelopment())
    builder.WebHost.UseUrls($"http://*:{port ?? "8080"}");

builder.Services.AddHealthChecks();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(configuration.GetConnectionString("Default")));

builder.Services
    .AddAuthModule(configuration)
    .AddCatalogModule()
    .AddShowtimeModule()
    .AddBookingModule()
    .AddPaymentModule();
builder.Services.AddScoped<DemoDataSeeder>();

builder.Services.AddValidatorsFromAssemblyContaining<SaveCityValidator>();
builder.Services
    .AddControllers(options =>
    {
        options.Filters.Add<ValidationFilter>();
        options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
    })
    .AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()))
    .ConfigureApiBehaviorOptions(options => options.InvalidModelStateResponseFactory = context =>
        new BadRequestObjectResult(GenericResponse<object>.Fail(
            "Маълумоти дархост нодуруст аст", 400, context.GetModelErrors())));

builder.Services.AddRouting(options => options.LowercaseUrls = true);
builder.Services.AddJwt(configuration);
builder.Services.AddSwaggerWithAuth();
builder.Services.AddCors(options => options.AddPolicy("Frontend", policy => policy
    .WithOrigins(configuration.GetSection("Cors:Origins").Get<string[]>() ?? [])
    .AllowAnyHeader()
    .AllowAnyMethod()));

builder.Services.AddQuartz(q =>
{
    AuthModule.Register(q);
    CatalogModule.Register(q);
    ShowtimeModule.Register(q);
    BookingModule.Register(q);
    PaymentModule.Register(q);
});
builder.Services.AddQuartzHostedService(options => options.WaitForJobsToComplete = true);

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    if (configuration.GetValue<bool>("Database:MigrateOnStartup"))
        await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();

    await scope.ServiceProvider.GetRequiredService<DbSeeder>().SeedAsync();
    await scope.ServiceProvider.GetRequiredService<DemoDataSeeder>().SeedAsync();
}

app.UseMiddleware<ExceptionMiddleware>();
if (app.Environment.IsDevelopment() || configuration.GetValue<bool>("Swagger:Enabled"))
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

var hasSite = File.Exists(Path.Combine(app.Environment.WebRootPath ?? "", "index.html"));
if (hasSite)
{
    app.UseDefaultFiles();
    app.UseStaticFiles();
}

app.UseRouting();
app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHealthChecks("/health");
if (hasSite) app.MapFallbackToFile("{*path:regex(^(?!api/|swagger/).*$)}", "index.html");
if (localPostgres is not null) app.UseLocalDatabase(localPostgres);

app.Run();
