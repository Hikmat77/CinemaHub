using Application.DTOs;
using FluentValidation;

namespace Application.Validators;

public class SaveCinemaValidator : AbstractValidator<SaveCinemaDto>
{
    public SaveCinemaValidator()
    {
        RuleFor(x => x.CityId).GreaterThan(0).WithMessage("Шаҳрро интихоб кунед");
        RuleFor(x => x.Name).NotEmpty().WithMessage("Номи кинотеатр ҳатмист")
                            .MaximumLength(100).WithMessage("Ном аз 100 ҳарф зиёд набошад");
        RuleFor(x => x.Address).NotEmpty().WithMessage("Суроға ҳатмист")
                               .MaximumLength(200).WithMessage("Суроға аз 200 ҳарф зиёд набошад");
        RuleFor(x => x.Phone).NotEmpty().WithMessage("Телефон ҳатмист")
                             .MaximumLength(20).WithMessage("Телефон аз 20 аломат зиёд набошад");
        RuleFor(x => x.ClosesAt).NotEqual(x => x.OpensAt).WithMessage("Вақти кушодан ва пӯшидан як хел набошад");
    }
}
