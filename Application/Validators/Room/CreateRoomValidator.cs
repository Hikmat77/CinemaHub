using Application.DTOs.Room;
using FluentValidation;

namespace Application.Validators.Room;

public class CreateRoomValidator : AbstractValidator<CreateRoomDto>
{
    public CreateRoomValidator() =>
        RuleFor(x => x.Name).NotEmpty().WithMessage("Номи хона ҳатмист")
                            .MaximumLength(150).WithMessage("Ном аз 150 ҳарф зиёд набошад");
}
