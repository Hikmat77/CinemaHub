using Application.DTOs;
using FluentValidation;

namespace Application.Validators;

public class UpdateReviewValidator : AbstractValidator<UpdateReviewDto>
{
    public UpdateReviewValidator()
    {
        RuleFor(x => x.Score).InclusiveBetween(1, 10).WithMessage("Баҳо аз 1 то 10 бошад");
        RuleFor(x => x.Text).MaximumLength(1000).WithMessage("Матн аз 1000 ҳарф зиёд набошад");
    }
}
