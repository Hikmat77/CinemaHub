using Application.Common;
using Application.Contracts;

namespace Infrastructure.Data;

public class UnitOfWork(AppDbContext context) : IUnitOfWork
{
    private readonly AppDbContext _context = context;

    public async Task<GenericResponse<T>> ExecuteAsync<T>(Func<Task<GenericResponse<T>>> action)
    {
        if (_context.Database.CurrentTransaction is not null) return await action();

        await using var transaction = await _context.Database.BeginTransactionAsync();
        var result = await action();
        if (result.Success) await transaction.CommitAsync();
        else
        {
            await transaction.RollbackAsync();
            _context.ChangeTracker.Clear();
        }
        return result;
    }
}
