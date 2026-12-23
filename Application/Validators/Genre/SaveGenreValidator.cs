using Application.DTOs;
using FluentValidation;

namespace Application.Validators;

public class SaveGenreValidator : AbstractValidator<SaveGenreDto>
{
    public SaveGenreValidator() =>
        RuleFor(x => x.Name).NotEmpty().WithMessage("Номи жанр ҳатмист")
                            .MaximumLength(100).WithMessage("Ном аз 100 ҳарф зиёд набошад");
}
