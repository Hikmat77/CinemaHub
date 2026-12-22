using FluentValidation;

namespace Application.Validators.Hall;

// Қоидаҳои якхелаи Create ва Update
public static class HallRules
{
    public const int MaxRows = 30;
    public const int MaxSeatsPerRow = 40;

    public static void HallName<T>(this IRuleBuilder<T, string> rule) =>
        rule.NotEmpty().WithMessage("Номи зал ҳатмист")
            .MaximumLength(100).WithMessage("Ном аз 100 ҳарф зиёд набошад");

    public static void HallRows<T>(this IRuleBuilder<T, int> rule) =>
        rule.InclusiveBetween(1, MaxRows).WithMessage($"Шумораи қаторҳо аз 1 то {MaxRows} бошад");

    public static void HallSeatsPerRow<T>(this IRuleBuilder<T, int> rule) =>
        rule.InclusiveBetween(1, MaxSeatsPerRow).WithMessage($"Шумораи ҷойҳои қатор аз 1 то {MaxSeatsPerRow} бошад");

    public static void HallVipRows<T>(this IRuleBuilder<T, List<int>?> rule, Func<T, int> rowsCount) =>
        rule.Must((dto, rows) => rows is null || rows.All(x => x >= 1 && x <= rowsCount(dto)))
            .WithMessage("Қатори VIP дар зал нест");
}
