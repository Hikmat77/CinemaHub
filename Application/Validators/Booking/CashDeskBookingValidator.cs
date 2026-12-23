using Application.DTOs.Booking;
using FluentValidation;

namespace Application.Validators.Booking;

public class CashDeskBookingValidator : AbstractValidator<CashDeskBookingDto>
{
    public CashDeskBookingValidator()
    {
        RuleFor(x => x.ShowtimeId).GreaterThan(0).WithMessage("Сеанс ҳатмист");
        RuleFor(x => x.SeatIds).SeatIds();
    }
}
