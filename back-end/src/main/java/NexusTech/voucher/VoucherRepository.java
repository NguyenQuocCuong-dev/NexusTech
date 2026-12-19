package NexusTech.voucher;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface VoucherRepository extends JpaRepository<Voucher, Long> {
    List<Voucher> findByActiveTrueOrderByIdAsc();
    List<Voucher> findAllByOrderByIdDesc();
    boolean existsByCodeIgnoreCase(String code);
}
