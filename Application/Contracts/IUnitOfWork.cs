using Application.Common;

namespace Application.Contracts;

public interface IUnitOfWork
{
    Task<GenericResponse<T>> ExecuteAsync<T>(Func<Task<GenericResponse<T>>> action);
}
