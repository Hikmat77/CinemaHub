using Application.DTOs;
using FluentValidation;

namespace Application.Validators;

public class SaveMovieValidator : AbstractValidator<SaveMovieDto>
{
    private static readonly int[] AgeLimits = { 0, 6, 12, 16, 18 };

    public SaveMovieValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessage("Номи филм ҳатмист")
                             .MaximumLength(200).WithMessage("Ном аз 200 ҳарф зиёд набошад");
        RuleFor(x => x.Description).MaximumLength(2000).WithMessage("Тавсиф аз 2000 ҳарф зиёд набошад");
        RuleFor(x => x.PosterUrl).MaximumLength(500).WithMessage("Линки постер аз 500 аломат зиёд набошад");
        RuleFor(x => x.TrailerUrl).MaximumLength(500).WithMessage("Линки трейлер аз 500 аломат зиёд набошад");
        RuleFor(x => x.Director).MaximumLength(100).WithMessage("Номи коргардон аз 100 ҳарф зиёд набошад");
        RuleFor(x => x.Language).NotEmpty().WithMessage("Забон ҳатмист")
                                .MaximumLength(50).WithMessage("Забон аз 50 ҳарф зиёд набошад");
        RuleFor(x => x.DurationMinutes).InclusiveBetween(1, 400).WithMessage("Давомнокӣ аз 1 то 400 дақиқа бошад");
        RuleFor(x => x.AgeLimit).Must(x => AgeLimits.Contains(x)).WithMessage("Маҳдудияти синну сол: 0, 6, 12, 16 ё 18");
        RuleFor(x => x.GenreIds).NotEmpty().WithMessage("Ҳадди ақал як жанр интихоб кунед");
    }
}
