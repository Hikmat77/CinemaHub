using Application.DTOs.Showtime;
using FluentValidation;

namespace Application.Validators.Showtime;

public class ShowtimeFilterValidator : AbstractValidator<ShowtimeFilter>
{
    public ShowtimeFilterValidator()
    {
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр нодуруст аст");
        RuleFor(x => x.MovieId).GreaterThan(0).WithMessage("Филм нодуруст аст");
        RuleFor(x => x.Date).InclusiveBetween(new DateOnly(2000, 1, 1), new DateOnly(2100, 1, 1))
                            .WithMessage("Сана нодуруст аст");
    }
}
