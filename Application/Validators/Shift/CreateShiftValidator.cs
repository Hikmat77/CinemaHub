using Application.DTOs.Shift;
using FluentValidation;

namespace Application.Validators.Shift;

public class CreateShiftValidator : AbstractValidator<CreateShiftDto>
{
    public CreateShiftValidator()
    {
        RuleFor(x => x.EmployeeId).GreaterThan(0).WithMessage("Корманд ҳатмист");
        RuleFor(x => x.StartsAt).WithZone();
        RuleFor(x => x.EndsAt).WithZone();
        RuleFor(x => x.EndsAt).ShiftEnd(x => x.StartsAt);
        RuleFor(x => x.Comment).ShiftComment();
    }
}
