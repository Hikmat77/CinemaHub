using Application.DTOs.Employee;
using Application.Validators.Auth;
using Domain.Constants;
using FluentValidation;

namespace Application.Validators.Employee;

public class CreateEmployeeValidator : AbstractValidator<CreateEmployeeDto>
{
    public CreateEmployeeValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().WithMessage("Ному насаб ҳатмист")
                                .MaximumLength(150).WithMessage("Ному насаб аз 150 ҳарф зиёд набошад");
        RuleFor(x => x.Email).NotEmpty().WithMessage("Email ҳатмист")
                             .MaximumLength(256).WithMessage("Email аз 256 аломат зиёд набошад")
                             .EmailAddress().WithMessage("Email нодуруст аст");
        RuleFor(x => x.Password).StrongPassword();
        RuleFor(x => x.Role).NotEmpty().WithMessage("Нақш ҳатмист")
                            .Must(x => Roles.Employees.Contains(x)).WithMessage("Ин нақш барои корманд нест");
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр ҳатмист");
        RuleFor(x => x.Position).NotEmpty().WithMessage("Вазифа ҳатмист")
                                .MaximumLength(100).WithMessage("Вазифа аз 100 ҳарф зиёд набошад");
        RuleFor(x => x.HiredAt).NotEmpty().WithMessage("Санаи қабул ҳатмист");
    }
}
