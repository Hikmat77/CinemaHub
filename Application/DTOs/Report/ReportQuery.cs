namespace Application.DTOs.Report;

public record ReportQuery(DateTime FromUtc, DateTime ToUtc, int? CinemaId);
