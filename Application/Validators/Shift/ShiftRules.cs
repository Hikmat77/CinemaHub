using FluentValidation;

namespace Application.Validators.Shift;

public static class ShiftRules
{
    private static readonly TimeSpan MaxDuration = TimeSpan.FromHours(16);

    public static IRuleBuilderOptions<T, DateTime> WithZone<T>(this IRuleBuilder<T, DateTime> rule) =>
        rule.Must(x => x.Kind != DateTimeKind.Unspecified)
            .WithMessage("Вақтро бо минтақа нависед, масалан 2026-12-25T18:00:00+05:00");

    public static IRuleBuilderOptions<T, DateTime> ShiftEnd<T>(
        this IRuleBuilder<T, DateTime> rule, Func<T, DateTime> startsAt) =>
        rule.Must((dto, endsAt) => endsAt.ToUniversalTime() > startsAt(dto).ToUniversalTime())
            .WithMessage("Анҷоми смена бояд баъд аз оғоз бошад")
            .Must((dto, endsAt) => endsAt.ToUniversalTime() - startsAt(dto).ToUniversalTime() <= MaxDuration)
            .WithMessage("Смена аз 16 соат зиёд набошад");

    public static IRuleBuilderOptions<T, string?> ShiftComment<T>(this IRuleBuilder<T, string?> rule) =>
        rule.MaximumLength(500).WithMessage("Эзоҳ аз 500 аломат зиёд набошад");
}
