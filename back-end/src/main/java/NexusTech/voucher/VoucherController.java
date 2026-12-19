package NexusTech.voucher;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import NexusTech.common.ApiResponse;
import NexusTech.voucher.dto.CreateVoucherRequest;
import NexusTech.voucher.dto.VoucherResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class VoucherController {

    private final VoucherService voucherService;

    @GetMapping("/vouchers")
    public ResponseEntity<ApiResponse<List<VoucherResponse>>> listPublicVouchers() {
        return ResponseEntity.ok(ApiResponse.ok(voucherService.listPublicVouchers()));
    }

    @GetMapping("/admin/vouchers")
    public ResponseEntity<ApiResponse<List<VoucherResponse>>> listAdminVouchers() {
        return ResponseEntity.ok(ApiResponse.ok(voucherService.listAdminVouchers()));
    }

    @PostMapping("/admin/vouchers")
    public ResponseEntity<ApiResponse<VoucherResponse>> createVoucher(
        @Valid @RequestBody CreateVoucherRequest request
    ) {
        VoucherResponse created = voucherService.createVoucher(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Tạo voucher thành công", created));
    }

    @PatchMapping("/admin/vouchers/{id}/toggle")
    public ResponseEntity<ApiResponse<VoucherResponse>> toggleVoucher(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Đã cập nhật trạng thái voucher", voucherService.toggleVoucher(id)));
    }

    @DeleteMapping("/admin/vouchers/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteVoucher(@PathVariable Long id) {
        voucherService.deleteVoucher(id);
        return ResponseEntity.ok(ApiResponse.okMessage("Đã xóa voucher thành công"));
    }
}
