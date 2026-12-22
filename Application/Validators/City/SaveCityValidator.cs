using Application.DTOs.City;
using FluentValidation;

namespace Application.Validators.City;

public class SaveCityValidator : AbstractValidator<SaveCityDto>
{
    public SaveCityValidator() =>
        RuleFor(x => x.Name).NotEmpty().WithMessage("Номи шаҳр ҳатмист")
                            .MaximumLength(100).WithMessage("Ном аз 100 ҳарф зиёд набошад");
}
