package NexusTech.order;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByCode(String code);
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Order> findAllByOrderByCreatedAtDesc();

    @Query("""
        SELECT UPPER(o.voucherCode), COUNT(o)
        FROM Order o
        WHERE o.voucherCode IS NOT NULL
          AND TRIM(o.voucherCode) <> ''
          AND LOWER(o.status) <> 'đã hủy'
          AND LOWER(o.status) <> 'cancelled'
        GROUP BY UPPER(o.voucherCode)
        """)
    List<Object[]> countUsedVouchers();
}
