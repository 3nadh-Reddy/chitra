using FreightAudit.Api.Middleware;
using FreightAudit.Business;
using FreightAudit.Business.Jobs;
using FreightAudit.Data;
using Hangfire;
using Hangfire.SqlServer;
using Serilog;

var builder = WebApplication.CreateBuilder(args);

builder.Host.UseSerilog((context, configuration) => configuration.ReadFrom.Configuration(context.Configuration));

var connectionString = builder.Configuration.GetConnectionString("FreightAudit")
    ?? throw new InvalidOperationException("Connection string 'FreightAudit' is not configured.");

builder.Services.AddBusiness();
builder.Services.AddData(connectionString);

builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHealthChecks().AddCheck<DatabaseHealthCheck>("database");

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod()));

builder.Services.AddHangfire(hangfire => hangfire
    .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
    .UseSimpleAssemblyNameTypeSerializer()
    .UseRecommendedSerializerSettings()
    .UseSqlServerStorage(connectionString, new SqlServerStorageOptions
    {
        CommandBatchMaxTimeout = TimeSpan.FromMinutes(5),
        SlidingInvisibilityTimeout = TimeSpan.FromMinutes(5),
        QueuePollInterval = TimeSpan.Zero,
        UseRecommendedIsolationLevel = true,
        DisableGlobalLocks = true,
    }));
builder.Services.AddHangfireServer();

var app = builder.Build();

// Must run before anything touches Hangfire storage, which needs the database to exist.
if (app.Environment.IsDevelopment())
{
    DatabaseMigrator.Migrate(connectionString, app.Services.GetRequiredService<ILoggerFactory>());
}

// `-- import [workbook]` loads the sample data and exits without starting the web server.
if (args is ["import", ..])
{
    if (!app.Environment.IsDevelopment())
    {
        throw new InvalidOperationException("Sample data can only be imported in Development.");
    }

    var workbook = args.Length > 1
        ? Path.GetFullPath(args[1])
        : Path.Combine(app.Environment.ContentRootPath, "..", "..", "sample-data", "freight-sample.xlsx");

    using var scope = app.Services.CreateScope();
    var added = await scope.ServiceProvider.GetRequiredService<SampleDataImporter>().ImportAsync(workbook, CancellationToken.None);
    app.Logger.LogInformation("Sample data imported from {Workbook}: {Added} rows added", workbook, added);
    await app.DisposeAsync();
    return;
}

app.UseMiddleware<CorrelationIdMiddleware>();
app.UseSerilogRequestLogging();
app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
else
{
    app.UseHttpsRedirection();
}

app.UseCors();
app.MapControllers();
app.MapHealthChecks("/health");

// The dashboard's default authorization only admits requests from the local machine.
app.UseHangfireDashboard("/hangfire");
app.Services.GetRequiredService<IRecurringJobManager>()
    .AddOrUpdate<HeartbeatJob>("heartbeat", job => job.RunAsync(), Cron.Minutely());

app.Run();
