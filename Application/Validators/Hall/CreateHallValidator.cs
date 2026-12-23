using Application.DTOs.Hall;
using FluentValidation;

namespace Application.Validators.Hall;

public class CreateHallValidator : AbstractValidator<CreateHallDto>
{
    public CreateHallValidator()
    {
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр ҳатмист");
        RuleFor(x => x.Name).HallName();
        RuleFor(x => x.Type).IsInEnum().WithMessage("Навъи зал нодуруст аст");
        RuleFor(x => x.RowsCount).HallRows();
        RuleFor(x => x.SeatsPerRow).HallSeatsPerRow();
        RuleFor(x => x.VipRows).HallVipRows(x => x.RowsCount);
    }
}
