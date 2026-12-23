using Application.DTOs.TicketMarket;
using Application.Validators.Payment;
using FluentValidation;

namespace Application.Validators.TicketMarket;

public class BuyTicketValidator : AbstractValidator<BuyTicketDto>
{
    public BuyTicketValidator() => RuleFor(x => x.TestCard).TestCard();
}
