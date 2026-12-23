using Application.DTOs.Booking;
using FluentValidation;

namespace Application.Validators.Booking;

public class CreateBookingValidator : AbstractValidator<CreateBookingDto>
{
    public CreateBookingValidator()
    {
        RuleFor(x => x.ShowtimeId).GreaterThan(0).WithMessage("Сеанс ҳатмист");
        RuleFor(x => x.SeatIds).SeatIds();
        RuleFor(x => x.PromoCode).MaximumLength(50).WithMessage("Промокод аз 50 аломат зиёд набошад");
        RuleFor(x => x.BonusAmount).GreaterThanOrEqualTo(0).WithMessage("Бонус манфӣ намешавад")
            .PrecisionScale(18, 2, true).WithMessage("Бонус на зиёда аз 2 рақами баъди вергул дорад");
    }
}
