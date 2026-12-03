package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.DeliveryStatusEnum;
import com.nexustech.model.Delivery;

public interface DeliveryRepository extends JpaRepository<Delivery, Long> {

    List<Delivery> findByOrderId(Long orderId);

    List<Delivery> findByStatus(DeliveryStatusEnum status);
}
