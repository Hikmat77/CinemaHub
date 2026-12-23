using Application.DTOs.Seat;
using FluentValidation;

namespace Application.Validators.Seat;

public class UpdateSeatValidator : AbstractValidator<UpdateSeatDto>
{
    public UpdateSeatValidator()
    {
        RuleFor(x => x).Must(x => x.Type is not null || x.IsBroken is not null)
            .WithMessage("Type ё IsBroken-ро нависед");
        RuleFor(x => x.Type).IsInEnum().WithMessage("Навъи ҷой нодуруст аст");
    }
}
