namespace FreightAudit.Business.Domain;

/// <summary>Overcharge categories. Names are stored in dbo.AuditFinding.ErrorType.</summary>
public enum AuditErrorType
{
    WeightAboveWeighbridge,
    RateAboveContract,
    FuelSurchargeAboveContract,
    ExcessDetention,
    ExcessLoading,
    ShortDeliveryBilledInFull,
    DuplicateInvoice,
}
