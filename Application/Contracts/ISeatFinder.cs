namespace Application.Contracts;

public interface ISeatFinder { Task<List<int>> FindBestAsync(int showtimeId, int count); }
