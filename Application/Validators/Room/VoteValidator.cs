using Application.DTOs.Room;
using FluentValidation;

namespace Application.Validators.Room;

public class VoteValidator : AbstractValidator<VoteDto>
{
    public VoteValidator() =>
        RuleFor(x => x.OptionId).GreaterThan(0).WithMessage("Вариант ҳатмист");
}
