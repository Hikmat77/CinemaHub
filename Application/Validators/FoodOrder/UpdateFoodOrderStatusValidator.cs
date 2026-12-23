using Application.DTOs.FoodOrder;
using Domain.Enums;
using FluentValidation;

namespace Application.Validators.FoodOrder;

public class UpdateFoodOrderStatusValidator : AbstractValidator<UpdateFoodOrderStatusDto>
{
    public UpdateFoodOrderStatusValidator()
    {
        RuleFor(x => x.Status)
            .Must(x => x is FoodOrderStatus.Ready or FoodOrderStatus.PickedUp or FoodOrderStatus.Cancelled)
            .WithMessage("Ҳолат фақат Ready, PickedUp ё Cancelled мешавад");
        RuleFor(x => x.PickupCode).NotEmpty().When(x => x.Status == FoodOrderStatus.PickedUp)
                                  .WithMessage("Коди фармоиш ҳатмист");
    }
}
