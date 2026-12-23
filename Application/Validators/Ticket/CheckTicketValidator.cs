using Application.DTOs.Ticket;
using FluentValidation;

namespace Application.Validators.Ticket;

public class CheckTicketValidator : AbstractValidator<CheckTicketDto>
{
    public CheckTicketValidator() =>
        RuleFor(x => x.Code).NotEmpty().WithMessage("Коди билет ҳатмист")
                            .MaximumLength(20).WithMessage("Коди билет нодуруст аст");
}
