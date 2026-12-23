using Application.DTOs.Payment;
using Domain.Enums;
using FluentValidation;

namespace Application.Validators.Payment;

public class PayValidator : AbstractValidator<PayDto>
{
    public PayValidator()
    {
        RuleFor(x => x.Method).IsInEnum().WithMessage("Тарзи пардохт нодуруст аст");
        RuleFor(x => x.TestCard).TestCard().When(x => x.Method == PaymentMethod.TestCard);
    }
}
