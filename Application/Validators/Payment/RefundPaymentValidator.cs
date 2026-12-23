using Application.DTOs.Payment;
using FluentValidation;

namespace Application.Validators.Payment;

public class RefundPaymentValidator : AbstractValidator<RefundPaymentDto>
{
    public RefundPaymentValidator()
    {
        RuleFor(x => x.Amount).GreaterThan(0).WithMessage("Маблағ бояд аз 0 зиёд бошад")
                              .PrecisionScale(18, 2, true).WithMessage("Маблағ то 2 рақам баъди вергул");
        RuleFor(x => x.Reason).NotEmpty().WithMessage("Сабаб ҳатмист")
                              .MaximumLength(500).WithMessage("Сабаб аз 500 ҳарф зиёд набошад");
    }
}
