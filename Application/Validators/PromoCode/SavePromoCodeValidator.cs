using Application.DTOs.PromoCode;
using FluentValidation;

namespace Application.Validators.PromoCode;

public class SavePromoCodeValidator : AbstractValidator<SavePromoCodeDto>
{
    private const string TimeZoneRequired = "Вақтро бо минтақа нависед, масалан 2026-12-25T18:00:00+05:00";

    public SavePromoCodeValidator()
    {
        RuleFor(x => x.Code).NotEmpty().WithMessage("Код ҳатмист")
                            .Length(3, 50).WithMessage("Код аз 3 то 50 аломат бошад")
                            .Matches("^[A-Za-z0-9_-]+$").WithMessage("Код фақат аз ҳарфҳои лотинӣ, рақам, - ва _ иборат бошад");
        RuleFor(x => x.DiscountPercent).InclusiveBetween(1, 100).WithMessage("Тахфиф аз 1 то 100 фоиз бошад");
        RuleFor(x => x.ValidFrom).Must(x => x.Kind != DateTimeKind.Unspecified).WithMessage(TimeZoneRequired);
        RuleFor(x => x.ValidTo).Must(x => x.Kind != DateTimeKind.Unspecified).WithMessage(TimeZoneRequired)
                               .Must((dto, x) => x.ToUniversalTime() > dto.ValidFrom.ToUniversalTime())
                               .WithMessage("Охири мӯҳлат бояд баъди аввали он бошад");
        RuleFor(x => x.MaxUses).GreaterThan(0).WithMessage("Шумораи истифода аз 0 зиёд бошад");
    }
}
