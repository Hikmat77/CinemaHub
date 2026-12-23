namespace Application.Common;

public class PagedFilter
{
    private const int MaxPageSize = 100;
    private const int MaxPageNumber = 1_000_000;
    private int _pageNumber = 1;
    private int _pageSize = 10;

    public int PageNumber
    {
        get => _pageNumber;
        set => _pageNumber = Math.Clamp(value, 1, MaxPageNumber);
    }

    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = Math.Clamp(value, 1, MaxPageSize);
    }
}
