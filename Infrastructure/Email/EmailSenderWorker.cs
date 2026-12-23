using Domain.Entities;
using Infrastructure.Data;
using MailKit.Net.Smtp;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MimeKit;

namespace Infrastructure.Email;

public class EmailSenderWorker(
    IServiceScopeFactory scopeFactory,
    IOptionsMonitor<SmtpSettings> options,
    ILogger<EmailSenderWorker> logger) : BackgroundService
{
    private const int MaxAttempts = 3;
    private const int BatchSize = 20;
    private const int MaxErrorLength = 2000;
    private const string NotConfigured = "Танзимоти SMTP нест (Smtp:Host ва Smtp:From)";

    private readonly IServiceScopeFactory _scopeFactory = scopeFactory;
    private readonly IOptionsMonitor<SmtpSettings> _options = options;
    private readonly ILogger<EmailSenderWorker> _logger = logger;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(5));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                await SendPendingAsync(stoppingToken);
            }
            catch (Exception ex) when (!stoppingToken.IsCancellationRequested)
            {
                _logger.LogError("EmailSenderWorker хато дод: {Error}", ex.GetType().Name);
            }
        }
    }

    private async Task SendPendingAsync(CancellationToken cancellationToken)
    {
        using var scope = _scopeFactory.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var pending = context.EmailMessages.Where(x => !x.IsSent && x.Attempts < MaxAttempts);

        var settings = _options.CurrentValue;
        if (!settings.IsConfigured)
        {
            await pending
                .Where(x => x.LastError != NotConfigured)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.LastError, NotConfigured), cancellationToken);
            return;
        }

        var messages = await pending.OrderBy(x => x.Id).Take(BatchSize).ToListAsync(cancellationToken);
        foreach (var message in messages)
        {
            message.Attempts++;
            try
            {
                await SendAsync(settings, message, cancellationToken);
                message.IsSent = true;
                message.SentAt = DateTime.UtcNow;
                message.LastError = null;
            }
            catch (Exception ex) when (!cancellationToken.IsCancellationRequested)
            {
                message.LastError = ex.Message.Length > MaxErrorLength ? ex.Message[..MaxErrorLength] : ex.Message;
                _logger.LogWarning("Мактуб {EmailId} нарафт, кӯшиши {Attempt}: {Error}",
                    message.Id, message.Attempts, ex.GetType().Name);
            }
            await context.SaveChangesAsync(CancellationToken.None);
        }
    }

    private static async Task SendAsync(
        SmtpSettings settings, EmailMessage message, CancellationToken cancellationToken)
    {
        var mail = new MimeMessage();
        mail.From.Add(MailboxAddress.Parse(settings.From));
        mail.To.Add(MailboxAddress.Parse(message.To));
        mail.Subject = message.Subject;
        mail.Body = new TextPart("plain") { Text = message.Body };

        using var client = new SmtpClient { Timeout = 15000 };
        await client.ConnectAsync(settings.Host, settings.Port, settings.Security, cancellationToken);
        if (!string.IsNullOrWhiteSpace(settings.UserName))
            await client.AuthenticateAsync(settings.UserName, settings.Password, cancellationToken);
        await client.SendAsync(new SmtpSendRequest(mail), cancellationToken);
    }
}
