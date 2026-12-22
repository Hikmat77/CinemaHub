using Application.Contracts;
using Domain.Entities;
using Infrastructure.Data;

namespace Infrastructure.Email;

public class EmailQueue(AppDbContext context) : IEmailQueue
{
    private readonly AppDbContext _context = context;

    public async Task EnqueueAsync(string to, string subject, string body)
    {
        _context.EmailMessages.Add(new EmailMessage { To = to, Subject = subject, Body = body });
        await _context.SaveChangesAsync();
    }
}
