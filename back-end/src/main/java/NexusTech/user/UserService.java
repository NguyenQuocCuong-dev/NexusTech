package NexusTech.user;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import NexusTech.order.Order;
import NexusTech.order.OrderRepository;
import NexusTech.user.dto.AdminUserSummary;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final UserMapper userMapper;

    @Transactional(readOnly = true)
    public List<AdminUserSummary> listAdminUsers() {
        List<Order> allOrders = orderRepository.findAllByOrderByCreatedAtDesc();
        Map<Long, Integer> countsByUser = new HashMap<>();
        Map<Long, Long> spentByUser = new HashMap<>();

        for (Order ord : allOrders) {
            if (ord.getUserId() == null || "Đã hủy".equalsIgnoreCase(ord.getStatus())) {
                continue;
            }
            countsByUser.merge(ord.getUserId(), 1, Integer::sum);
            spentByUser.merge(ord.getUserId(), ord.getTotal() != null ? ord.getTotal() : 0L, Long::sum);
        }

        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "id"))
            .stream()
            .map(u -> userMapper.toAdminUserSummary(
                u,
                countsByUser.getOrDefault(u.getId(), 0),
                spentByUser.getOrDefault(u.getId(), 0L)
            ))
            .toList();
    }
}
