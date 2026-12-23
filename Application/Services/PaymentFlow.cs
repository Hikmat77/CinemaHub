using Application.Common;
using Application.Contracts;
using Application.Interfaces;
using Domain.Constants;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

// Шартнома барои модулҳои дигар: пул гирифтан ва баргардонидан
public class PaymentFlow(
    IPaymentRepository repository,
    ICurrentUser currentUser,
    IUnitOfWork unitOfWork) : IPaymentFlow
{
    private readonly IPaymentRepository _repository = repository;
    private readonly ICurrentUser _currentUser = currentUser;
    private readonly IUnitOfWork _unitOfWork = unitOfWork;

    public Task<GenericResponse<int>> ChargeAsync(ChargeRequest request) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (request.Amount < 0) return GenericResponse<int>.Fail("Маблағ нодуруст аст");

            if (request.Method == PaymentMethod.Cash)
            {
                if (!CanTakeCash(request))
                    return GenericResponse<int>.Fail("Пули нақдро фақат корманди ҳамин филиал мегирад", 403);
            }
            else if (request.TestCard == "fail") return GenericResponse<int>.Fail("Пардохт рад шуд", 402);
            else if (request.TestCard != "ok") return GenericResponse<int>.Fail("Корти тестӣ нодуруст аст");

            var payment = new Payment
            {
                Purpose = request.Purpose,
                ReferenceId = request.ReferenceId,
                CinemaId = request.CinemaId,
                UserId = request.UserId,
                Amount = request.Amount,
                Method = request.Method,
                PaidAt = DateTime.UtcNow
            };

            // Индекси уникалии (Purpose, ReferenceId): барои як чиз ду бор пул гирифта намешавад
            return await _repository.AddAsync(payment)
                ? GenericResponse<int>.Ok(payment.Id, "Пардохт қабул шуд", 201)
                : GenericResponse<int>.Fail("Ин аллакай пардохт шудааст", 409);
        });

    public Task<GenericResponse<int>> RefundAsync(int paymentId, decimal amount, string reason) =>
        _unitOfWork.ExecuteAsync(async () =>
        {
            if (amount <= 0) return GenericResponse<int>.Fail("Маблағ бояд аз 0 зиёд бошад");
            if (!await _repository.TryRefundAsync(paymentId, amount))
                return GenericResponse<int>.Fail("Аз маблағи пардохт зиёд баргардонидан намешавад", 409);

            var refundId = await _repository.AddRefundAsync(
                new Refund { PaymentId = paymentId, Amount = amount, Reason = reason });
            return GenericResponse<int>.Ok(refundId, "Пул баргашт");
        });

    // Дар бар пули нақдро BarEmployee ҳам мегирад
    private bool CanTakeCash(ChargeRequest request) =>
        _currentUser.CanManageCinema(request.CinemaId) &&
        (Roles.Desk.Split(',').Any(_currentUser.IsInRole) ||
         (request.Purpose == PaymentPurpose.FoodOrder && _currentUser.IsInRole(Roles.BarEmployee)));
}
