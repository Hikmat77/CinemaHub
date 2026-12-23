using Application.DTOs.FoodOrder;
using FluentValidation;

namespace Application.Validators.FoodOrder;

public class CreateFoodOrderValidator : AbstractValidator<CreateFoodOrderDto>
{
    public CreateFoodOrderValidator()
    {
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр ҳатмист");
        RuleFor(x => x.Items)
            .Cascade(CascadeMode.Stop)
            .NotEmpty().WithMessage("Ақаллан як маҳсулот интихоб кунед")
            .Must(x => x.Count <= 20).WithMessage("То 20 маҳсулот мумкин")
            .Must(x => x.All(i => i is { ProductId: > 0, Quantity: >= 1 and <= 50 }))
            .WithMessage("Шумора аз 1 то 50 бошад")
            .Must(x => x.Select(i => i.ProductId).Distinct().Count() == x.Count)
            .WithMessage("Як маҳсулот ду бор навишта шудааст");
    }
}
