using Application.DTOs.Product;
using FluentValidation;

namespace Application.Validators.Product;

public class UpdateProductValidator : AbstractValidator<UpdateProductDto>
{
    public UpdateProductValidator()
    {
        RuleFor(x => x.Name).ProductName();
        RuleFor(x => x.Category).IsInEnum().WithMessage("Категория нодуруст аст");
        RuleFor(x => x.Price).ProductPrice();
    }
}
