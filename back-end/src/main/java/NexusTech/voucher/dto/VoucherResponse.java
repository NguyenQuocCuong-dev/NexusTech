package NexusTech.voucher.dto;

import NexusTech.voucher.Voucher;

public record VoucherResponse(
    Long id,
    String code,
    Long discountAmount,
    String conditionText,
    Boolean active,
    Long used
) {
    public static VoucherResponse from(Voucher voucher, long used) {
        return new VoucherResponse(
            voucher.getId(),
            voucher.getCode(),
            voucher.getDiscountAmount(),
            voucher.getConditionText() != null ? voucher.getConditionText() : "",
            Boolean.TRUE.equals(voucher.getActive()),
            used
        );
    }
}
