using System.Security.Cryptography;

namespace Application.Common;

public static class CodeGenerator
{
    private const string Alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    public static string TicketCode() => $"{Create(4)}-{Create(4)}-{Create(4)}";
    public static string RoomCode() => Create(6);
    public static string PickupCode() => Create(6);

    private static string Create(int length) => RandomNumberGenerator.GetString(Alphabet, length);
}
