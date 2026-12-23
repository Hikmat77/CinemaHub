using Application.DTOs.Showtime;
using FluentValidation;

namespace Application.Validators.Showtime;

public class CancelShowtimeValidator : AbstractValidator<CancelShowtimeDto>
{
    public CancelShowtimeValidator() =>
        RuleFor(x => x.Reason).NotEmpty().WithMessage("Сабаби бекоркунӣ ҳатмист")
                              .MaximumLength(200).WithMessage("Сабаб аз 200 ҳарф зиёд набошад");
}
