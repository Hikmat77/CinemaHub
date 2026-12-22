using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class ScreeningPledge : BaseEntity
{
    public int ScreeningRequestId { get; set; }
    public ScreeningRequest ScreeningRequest { get; set; } = null!;
    public int UserId { get; set; }
    public AppUser User { get; set; } = null!;
    public int SeatsCount { get; set; }
    public decimal Amount { get; set; }
    public int? PaymentId { get; set; }
    public Payment? Payment { get; set; }
    public PledgeStatus Status { get; set; } = PledgeStatus.Active;
}
