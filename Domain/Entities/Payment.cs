using Domain.Common;
using Domain.Enums;

namespace Domain.Entities;

public class Payment : BaseEntity
{
    public PaymentPurpose Purpose { get; set; }
    public int ReferenceId { get; set; }
    public int CinemaId { get; set; }
    public Cinema Cinema { get; set; } = null!;
    public int? UserId { get; set; }
    public AppUser? User { get; set; }
    public decimal Amount { get; set; }
    public decimal RefundedAmount { get; set; }
    public PaymentMethod Method { get; set; }
    public PaymentStatus Status { get; set; } = PaymentStatus.Completed;
    public DateTime PaidAt { get; set; }
}
