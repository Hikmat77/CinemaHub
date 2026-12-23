using Application.DTOs.Room;
using FluentValidation;

namespace Application.Validators.Room;

public class AddRoomOptionValidator : AbstractValidator<AddRoomOptionDto>
{
    public AddRoomOptionValidator() =>
        RuleFor(x => x.ShowtimeId).GreaterThan(0).WithMessage("Сеанс ҳатмист");
}
