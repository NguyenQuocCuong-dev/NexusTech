package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.OrderChannelEnum;
import com.nexustech.enums.OrderStatusEnum;
import com.nexustech.model.Order;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByAccountId(Long accountId);

    List<Order> findByStoreId(Long storeId);

    List<Order> findByStatus(OrderStatusEnum status);

    List<Order> findByChannel(OrderChannelEnum channel);
}
