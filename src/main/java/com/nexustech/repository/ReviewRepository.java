package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.ReviewStatusEnum;
import com.nexustech.model.Review;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByProductId(Long productId);

    List<Review> findByProductIdAndStatus(Long productId, ReviewStatusEnum status);

    List<Review> findByCustomerId(Long customerId);

    List<Review> findByStatus(ReviewStatusEnum status);
}
