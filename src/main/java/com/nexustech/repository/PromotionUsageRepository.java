package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.model.PromotionUsage;

public interface PromotionUsageRepository extends JpaRepository<PromotionUsage, Long> {

    List<PromotionUsage> findByPromotionId(Long promotionId);

    List<PromotionUsage> findByOrderId(Long orderId);

    List<PromotionUsage> findByCustomerId(Long customerId);

    long countByPromotionId(Long promotionId);
}
