using Application.DTOs.Hall;
using FluentValidation;

namespace Application.Validators.Hall;

public class UpdateHallValidator : AbstractValidator<UpdateHallDto>
{
    public UpdateHallValidator()
    {
        RuleFor(x => x.Name).HallName();
        RuleFor(x => x.Type).IsInEnum().WithMessage("Навъи зал нодуруст аст");
        RuleFor(x => x.RowsCount).HallRows();
        RuleFor(x => x.SeatsPerRow).HallSeatsPerRow();
        RuleFor(x => x.VipRows).HallVipRows(x => x.RowsCount);
    }
}
