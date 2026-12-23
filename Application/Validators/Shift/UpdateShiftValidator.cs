using Application.DTOs.Shift;
using FluentValidation;

namespace Application.Validators.Shift;

public class UpdateShiftValidator : AbstractValidator<UpdateShiftDto>
{
    public UpdateShiftValidator()
    {
        RuleFor(x => x.StartsAt).WithZone();
        RuleFor(x => x.EndsAt).WithZone();
        RuleFor(x => x.EndsAt).ShiftEnd(x => x.StartsAt);
        RuleFor(x => x.Comment).ShiftComment();
    }
}
