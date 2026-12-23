using Application.DTOs.User;
using Domain.Constants;
using FluentValidation;

namespace Application.Validators.User;

public class UserFilterValidator : AbstractValidator<UserFilter>
{
    public UserFilterValidator()
    {
        RuleFor(x => x.Search).MaximumLength(100).WithMessage("Матни ҷустуҷӯ аз 100 ҳарф зиёд набошад");
        RuleFor(x => x.Role).Must(x => string.IsNullOrEmpty(x) || Roles.All.Contains(x)).WithMessage("Чунин нақш нест");
    }
}
