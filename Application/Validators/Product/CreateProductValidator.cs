using Application.DTOs.Product;
using FluentValidation;

namespace Application.Validators.Product;

public class CreateProductValidator : AbstractValidator<CreateProductDto>
{
    public CreateProductValidator()
    {
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр ҳатмист");
        RuleFor(x => x.Name).ProductName();
        RuleFor(x => x.Category).IsInEnum().WithMessage("Категория нодуруст аст");
        RuleFor(x => x.Price).ProductPrice();
        RuleFor(x => x.Stock).InclusiveBetween(0, 100_000).WithMessage("Анбор аз 0 то 100000 бошад");
    }
}
