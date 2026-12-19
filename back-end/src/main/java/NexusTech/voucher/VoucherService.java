package NexusTech.voucher;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import NexusTech.common.ConflictException;
import NexusTech.common.ResourceNotFoundException;
import NexusTech.config.CacheNames;
import NexusTech.order.OrderRepository;
import NexusTech.voucher.dto.CreateVoucherRequest;
import NexusTech.voucher.dto.VoucherResponse;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class VoucherService {

    private final VoucherRepository voucherRepository;
    private final OrderRepository orderRepository;
    private final VoucherMapper voucherMapper;

    @Transactional(readOnly = true)
    @Cacheable(cacheNames = CacheNames.VOUCHERS_PUBLIC, key = "'active'")
    public List<VoucherResponse> listPublicVouchers() {
        Map<String, Long> usageMap = buildUsageMap();
        return new ArrayList<>(
            voucherRepository.findByActiveTrueOrderByIdAsc()
                .stream()
                .map(v -> voucherMapper.toResponse(v, usageMap.getOrDefault(normalizeCode(v.getCode()), 0L)))
                .toList()
        );
    }

    @Transactional(readOnly = true)
    public List<VoucherResponse> listAdminVouchers() {
        Map<String, Long> usageMap = buildUsageMap();
        return voucherRepository.findAllByOrderByIdDesc()
            .stream()
            .map(v -> voucherMapper.toResponse(v, usageMap.getOrDefault(normalizeCode(v.getCode()), 0L)))
            .toList();
    }

    @Transactional
    @CacheEvict(cacheNames = CacheNames.VOUCHERS_PUBLIC, allEntries = true)
    public VoucherResponse createVoucher(CreateVoucherRequest request) {
        String normalizedCode = normalizeCode(request.code());
        if (voucherRepository.existsByCodeIgnoreCase(normalizedCode)) {
            throw new ConflictException("Mã voucher đã tồn tại: " + normalizedCode);
        }

        Voucher voucher = new Voucher();
        voucher.setCode(normalizedCode);
        voucher.setDiscountAmount(request.discountAmount());
        voucher.setConditionText(request.conditionText() != null ? request.conditionText().trim() : "");
        voucher.setActive(Boolean.TRUE);

        Voucher saved = voucherRepository.save(voucher);
        return voucherMapper.toResponse(saved, 0L);
    }

    @Transactional
    @CacheEvict(cacheNames = CacheNames.VOUCHERS_PUBLIC, allEntries = true)
    public VoucherResponse toggleVoucher(Long id) {
        Voucher voucher = voucherRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy voucher #" + id));
        voucher.setActive(!Boolean.TRUE.equals(voucher.getActive()));
        Voucher saved = voucherRepository.save(voucher);
        long used = buildUsageMap().getOrDefault(normalizeCode(saved.getCode()), 0L);
        return voucherMapper.toResponse(saved, used);
    }

    @Transactional
    @CacheEvict(cacheNames = CacheNames.VOUCHERS_PUBLIC, allEntries = true)
    public void deleteVoucher(Long id) {
        if (!voucherRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy voucher #" + id);
        }
        voucherRepository.deleteById(id);
    }

    private Map<String, Long> buildUsageMap() {
        Map<String, Long> map = new HashMap<>();
        for (Object[] row : orderRepository.countUsedVouchers()) {
            if (row != null && row.length >= 2 && row[0] != null) {
                String code = String.valueOf(row[0]).trim().toUpperCase(Locale.ROOT);
                long count = row[1] instanceof Number num ? num.longValue() : 0L;
                map.put(code, count);
            }
        }
        return map;
    }

    private String normalizeCode(String raw) {
        return raw == null ? "" : raw.trim().toUpperCase(Locale.ROOT);
    }
}
