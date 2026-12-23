using Application.DTOs.TicketMarket;
using FluentValidation;

namespace Application.Validators.TicketMarket;

public class CreateListingValidator : AbstractValidator<CreateListingDto>
{
    public CreateListingValidator()
    {
        RuleFor(x => x.TicketId).GreaterThan(0).WithMessage("Билет ҳатмист");
        RuleFor(x => x.Price).GreaterThan(0).WithMessage("Нарх бояд аз 0 зиёд бошад")
                             .PrecisionScale(18, 2, true).WithMessage("Нарх то 2 рақам баъди вергул");
    }
}
