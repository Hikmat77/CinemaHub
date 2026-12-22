using Application.DTOs.User;
using FluentValidation;

namespace Application.Validators.User;

public class SetActiveValidator : AbstractValidator<SetActiveDto>
{
    public SetActiveValidator() =>
        RuleFor(x => x.IsActive).NotNull().WithMessage("IsActive ҳатмист");
}
