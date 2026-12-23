using System.Data.Common;
using Application.DTOs.Report;
using Application.Interfaces;
using Dapper;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;
public class ReportRepository(AppDbContext context) : IReportRepository
{
    private readonly AppDbContext _context = context;

    private DbConnection Connection => _context.Database.GetDbConnection();
    public async Task<List<RevenueDayDto>> GetRevenueAsync(ReportQuery query) =>
        (await Connection.QueryAsync<RevenueDayDto>("""
            SELECT (m."At" AT TIME ZONE 'Asia/Dushanbe')::date AS "Date",
                   SUM(m."Paid") AS "Paid",
                   SUM(m."Refunded") AS "Refunded"
            FROM (
                SELECT p."PaidAt" AS "At", p."Amount" AS "Paid", 0 AS "Refunded"
                FROM "Payments" p
                WHERE p."PaidAt" >= @FromUtc AND p."PaidAt" < @ToUtc
                  AND (@CinemaId::int IS NULL OR p."CinemaId" = @CinemaId)
                UNION ALL
                SELECT r."CreatedAt", 0, r."Amount"
                FROM "Refunds" r
                JOIN "Payments" p ON p."Id" = r."PaymentId"
                WHERE r."CreatedAt" >= @FromUtc AND r."CreatedAt" < @ToUtc
                  AND (@CinemaId::int IS NULL OR p."CinemaId" = @CinemaId)
            ) m
            GROUP BY 1
            ORDER BY 1
            """, query)).AsList();

    public async Task<List<TopMovieDto>> GetTopMoviesAsync(ReportQuery query, int count) =>
        (await Connection.QueryAsync<TopMovieDto>("""
            SELECT m."Id" AS "MovieId", m."Title",
                   SUM(sold."Count")::int AS "TicketsSold",
                   SUM(p."Amount" - p."RefundedAmount") AS "Revenue"
            FROM (
                SELECT t."PaymentId", t."ShowtimeId", COUNT(*) AS "Count"
                FROM "Tickets" t
                WHERE t."Status" <> 'Cancelled'
                  AND t."CreatedAt" >= @FromUtc AND t."CreatedAt" < @ToUtc
                GROUP BY t."PaymentId", t."ShowtimeId"
            ) sold
            JOIN "Payments" p ON p."Id" = sold."PaymentId"
            JOIN "Showtimes" s ON s."Id" = sold."ShowtimeId"
            JOIN "Halls" h ON h."Id" = s."HallId"
            JOIN "Movies" m ON m."Id" = s."MovieId"
            WHERE @CinemaId::int IS NULL OR h."CinemaId" = @CinemaId
            GROUP BY m."Id", m."Title"
            ORDER BY "TicketsSold" DESC, "Revenue" DESC, m."Id"
            LIMIT @Count
            """, new { query.FromUtc, query.ToUtc, query.CinemaId, Count = count })).AsList();
    public async Task<List<OccupancyDto>> GetOccupancyAsync(ReportQuery query) =>
        (await Connection.QueryAsync<OccupancyDto>("""
            SELECT h."Id" AS "HallId", h."Name" AS "HallName", c."Name" AS "CinemaName",
                   COUNT(*)::int AS "Showtimes",
                   SUM(seats."Count")::int AS "TotalSeats",
                   SUM(sold."Count")::int AS "SoldSeats"
            FROM "Showtimes" s
            JOIN "Halls" h ON h."Id" = s."HallId"
            JOIN "Cinemas" c ON c."Id" = h."CinemaId"
            CROSS JOIN LATERAL (
                SELECT COUNT(*) AS "Count" FROM "Seats" x
                WHERE x."HallId" = h."Id" AND NOT x."IsBroken") seats
            CROSS JOIN LATERAL (
                SELECT COUNT(*) AS "Count" FROM "Tickets" t
                WHERE t."ShowtimeId" = s."Id" AND t."Status" <> 'Cancelled') sold
            WHERE s."Status" = 'Scheduled'
              AND s."StartsAt" >= @FromUtc AND s."StartsAt" < @ToUtc
              AND (@CinemaId::int IS NULL OR h."CinemaId" = @CinemaId)
            GROUP BY h."Id", h."Name", c."Name"
            ORDER BY c."Name", h."Name"
            """, query)).AsList();

    public async Task<List<CashierSalesDto>> GetCashiersAsync(ReportQuery query) =>
        (await Connection.QueryAsync<CashierSalesDto>("""
            SELECT u."Id" AS "CashierUserId", u."FullName",
                   COUNT(*)::int AS "Bookings",
                   SUM(p."Amount") AS "Paid", SUM(p."RefundedAmount") AS "Refunded"
            FROM "Payments" p
            JOIN "Bookings" b ON b."Id" = p."ReferenceId" AND p."Purpose" = 'Booking'
            JOIN "AspNetUsers" u ON u."Id" = b."CashierUserId"
            WHERE p."PaidAt" >= @FromUtc AND p."PaidAt" < @ToUtc
              AND (@CinemaId::int IS NULL OR p."CinemaId" = @CinemaId)
            GROUP BY u."Id", u."FullName"
            ORDER BY SUM(p."Amount") - SUM(p."RefundedAmount") DESC, u."Id"
            """, query)).AsList();

    public Task<int> CountTicketsSoldAsync(ReportQuery query) =>
        Connection.ExecuteScalarAsync<int>("""
            SELECT COUNT(*)
            FROM "Tickets" t
            JOIN "Showtimes" s ON s."Id" = t."ShowtimeId"
            JOIN "Halls" h ON h."Id" = s."HallId"
            WHERE t."Status" <> 'Cancelled'
              AND t."CreatedAt" >= @FromUtc AND t."CreatedAt" < @ToUtc
              AND (@CinemaId::int IS NULL OR h."CinemaId" = @CinemaId)
            """, query);
}
