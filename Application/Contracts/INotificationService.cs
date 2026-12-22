namespace Application.Contracts;

public interface INotificationService { Task SendAsync(int userId, string title, string body); }
