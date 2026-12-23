using Application.DTOs.Employee;
using FluentValidation;

namespace Application.Validators.Employee;

public class EmployeeFilterValidator : AbstractValidator<EmployeeFilter>
{
    public EmployeeFilterValidator() =>
        RuleFor(x => x.CinemaId).GreaterThan(0).WithMessage("Кинотеатр нодуруст аст");
}
