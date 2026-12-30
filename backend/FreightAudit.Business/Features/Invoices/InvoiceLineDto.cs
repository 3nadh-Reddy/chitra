namespace FreightAudit.Business.Features.Invoices;

public sealed record InvoiceLineDto(
    int Id, int InvoiceId, string InvoiceNo, DateTime InvoiceDate, string CarrierName, string SourceType, string Status,
    string ShipmentReference, decimal BilledWeightKg, decimal RatePerKg, decimal FreightAmount, decimal FuelSurchargePct,
    decimal FuelSurchargeAmount, decimal DetentionAmount, decimal LoadingAmount, decimal TotalAmount);
