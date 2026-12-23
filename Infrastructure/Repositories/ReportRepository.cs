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
            SELECT (p."PaidAt" AT TIME ZONE 'Asia/Dushanbe')::date AS "Date",
                   SUM(p."Amount") AS "Paid",
                   SUM(p."RefundedAmount") AS "Refunded"
            FROM "Payments" p
            WHERE p."PaidAt" >= @FromUtc AND p."PaidAt" < @ToUtc
              AND (@CinemaId::int IS NULL OR p."CinemaId" = @CinemaId)
            GROUP BY 1
            ORDER BY 1
            """, query)).AsList();

    public async Task<List<TopMovieDto>> GetTopMoviesAsync(ReportQuery query, int count) =>
        (await Connection.QueryAsync<TopMovieDto>("""
            SELECT m."Id" AS "MovieId", m."Title",
                   SUM(x."Tickets")::int AS "TicketsSold",
                   SUM(x."Revenue") AS "Revenue"
            FROM (
                SELECT t."ShowtimeId", 1 AS "Tickets", 0::numeric AS "Revenue"
                FROM "Tickets" t
                WHERE t."Status" <> 'Cancelled'
                  AND t."CreatedAt" >= @FromUtc AND t."CreatedAt" < @ToUtc
                UNION ALL
                SELECT COALESCE(b."ShowtimeId", lt."ShowtimeId", r."ShowtimeId"), 0, p."Amount" - p."RefundedAmount"
                FROM "Payments" p
                LEFT JOIN "Bookings" b ON p."Purpose" = 'Booking' AND b."Id" = p."ReferenceId"
                LEFT JOIN "TicketListings" l ON p."Purpose" = 'TicketListing' AND l."Id" = p."ReferenceId"
                LEFT JOIN "Tickets" lt ON lt."Id" = l."TicketId"
                LEFT JOIN "ScreeningPledges" sp ON p."Purpose" = 'ScreeningPledge' AND sp."Id" = p."ReferenceId"
                LEFT JOIN "ScreeningRequests" r ON r."Id" = sp."ScreeningRequestId"
                WHERE p."PaidAt" >= @FromUtc AND p."PaidAt" < @ToUtc
            ) x
            JOIN "Showtimes" s ON s."Id" = x."ShowtimeId"
            JOIN "Halls" h ON h."Id" = s."HallId"
            JOIN "Movies" m ON m."Id" = s."MovieId"
            WHERE @CinemaId::int IS NULL OR h."CinemaId" = @CinemaId
            GROUP BY m."Id", m."Title"
            HAVING SUM(x."Tickets") > 0 OR SUM(x."Revenue") > 0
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
                WHERE x."HallId" = h."Id" AND (NOT x."IsBroken" OR EXISTS (
                    SELECT 1 FROM "Tickets" t
                    JOIN "BookingSeats" bs ON bs."Id" = t."BookingSeatId"
                    WHERE t."ShowtimeId" = s."Id" AND t."Status" <> 'Cancelled' AND bs."SeatId" = x."Id"))) seats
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
