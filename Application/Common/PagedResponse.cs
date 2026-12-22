namespace Application.Common;

public class PagedResponse<T> : GenericResponse<List<T>>
{
    public int PageNumber { get; init; }
    public int PageSize { get; init; }
    public int TotalCount { get; init; }
    public int TotalPages => PageSize == 0 ? 0 : (int)Math.Ceiling(TotalCount / (double)PageSize);

    public static PagedResponse<T> Ok(
        List<T> items, int totalCount, PagedFilter filter, string message = "Муваффақ") =>
        new()
        {
            Success = true,
            StatusCode = 200,
            Message = message,
            Data = items,
            TotalCount = totalCount,
            PageNumber = filter.PageNumber,
            PageSize = filter.PageSize
        };

    public static new PagedResponse<T> Fail(string message, int statusCode = 400, List<string>? errors = null) =>
        new() { Success = false, StatusCode = statusCode, Message = message, Errors = errors ?? new() };
}
