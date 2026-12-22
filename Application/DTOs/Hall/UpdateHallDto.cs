using Domain.Enums;

namespace Application.DTOs.Hall;

// VipRows = null → навъи ҷойҳо иваз намешавад (агар ҳаҷми зал иваз шавад, ҳама Standard мешаванд)
public record UpdateHallDto(
    string Name, HallType Type, int RowsCount, int SeatsPerRow, List<int>? VipRows, bool IsActive = true);
