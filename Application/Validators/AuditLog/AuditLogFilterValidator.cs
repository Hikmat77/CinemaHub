using Application.DTOs.AuditLog;
using FluentValidation;

namespace Application.Validators.AuditLog;

public class AuditLogFilterValidator : AbstractValidator<AuditLogFilter>
{
    public AuditLogFilterValidator()
    {
        RuleFor(x => x.EntityName).MaximumLength(100).WithMessage("Номи ҷадвал аз 100 ҳарф зиёд набошад");
        RuleFor(x => x.UserId).GreaterThan(0).WithMessage("Корбар нодуруст аст");
        RuleFor(x => x.To).Must((filter, to) => to is null || filter.From is null || to >= filter.From)
                          .WithMessage("Санаи охир аз санаи аввал пеш буда наметавонад");
    }
}
