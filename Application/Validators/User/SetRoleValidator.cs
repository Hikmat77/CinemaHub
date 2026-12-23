using Application.DTOs.User;
using Domain.Constants;
using FluentValidation;

namespace Application.Validators.User;

public class SetRoleValidator : AbstractValidator<SetRoleDto>
{
    public SetRoleValidator() =>
        RuleFor(x => x.Role).NotEmpty().WithMessage("Нақш ҳатмист")
                            .Must(x => Roles.All.Contains(x)).WithMessage("Чунин нақш нест");
}
