using Application.DTOs.Product;
using FluentValidation;

namespace Application.Validators.Product;

public class ChangeStockValidator : AbstractValidator<ChangeStockDto>
{
    public ChangeStockValidator() =>
        RuleFor(x => x.Change).NotEqual(0).WithMessage("Тағйирот 0 набошад")
                              .InclusiveBetween(-100_000, 100_000).WithMessage("Тағйирот аз ҳад зиёд аст");
}
