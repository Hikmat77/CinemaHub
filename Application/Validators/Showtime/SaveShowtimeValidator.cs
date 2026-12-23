using Application.DTOs.Showtime;
using FluentValidation;

namespace Application.Validators.Showtime;

public class SaveShowtimeValidator : AbstractValidator<SaveShowtimeDto>
{
    public SaveShowtimeValidator()
    {
        RuleFor(x => x.MovieId).GreaterThan(0).WithMessage("Филм ҳатмист");
        RuleFor(x => x.HallId).GreaterThan(0).WithMessage("Зал ҳатмист");
        // Бе минтақаи вақт маълум нест, ки 18:00 вақти Душанбе аст ё UTC
        RuleFor(x => x.StartsAt).Must(x => x.Kind != DateTimeKind.Unspecified)
                                .WithMessage("Вақтро бо минтақа нависед, масалан 2026-12-25T18:00:00+05:00");
        RuleFor(x => x.BasePrice).GreaterThan(0).WithMessage("Нарх бояд аз 0 зиёд бошад")
                                 .LessThanOrEqualTo(10000).WithMessage("Нарх аз 10000 сомонӣ зиёд набошад")
                                 .PrecisionScale(18, 2, true).WithMessage("Нарх то 2 рақам баъди вергул дошта бошад");
    }
}
