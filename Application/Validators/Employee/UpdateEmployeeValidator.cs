using Application.DTOs.Employee;
using FluentValidation;

namespace Application.Validators.Employee;

public class UpdateEmployeeValidator : AbstractValidator<UpdateEmployeeDto>
{
    public UpdateEmployeeValidator()
    {
        RuleFor(x => x.FullName).NotEmpty().WithMessage("Ному насаб ҳатмист")
                                .MaximumLength(150).WithMessage("Ному насаб аз 150 ҳарф зиёд набошад");
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр ҳатмист");
        RuleFor(x => x.Position).NotEmpty().WithMessage("Вазифа ҳатмист")
                                .MaximumLength(100).WithMessage("Вазифа аз 100 ҳарф зиёд набошад");
        RuleFor(x => x.HiredAt).NotEmpty().WithMessage("Санаи қабул ҳатмист");
    }
}
