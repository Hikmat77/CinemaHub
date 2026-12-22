namespace Application.Contracts;

public interface IEmailQueue { Task EnqueueAsync(string to, string subject, string body); }
