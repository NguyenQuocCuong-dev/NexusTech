package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreateReviewDTO;
import com.nexustech.dto.request.RequestModerateReviewDTO;
import com.nexustech.dto.response.ResponseReviewDTO;
import com.nexustech.enums.ReviewStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.ReviewMapper;
import com.nexustech.model.Account;
import com.nexustech.model.Customer;
import com.nexustech.model.OrderItem;
import com.nexustech.model.Product;
import com.nexustech.model.Review;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.CustomerRepository;
import com.nexustech.repository.OrderItemRepository;
import com.nexustech.repository.ProductRepository;
import com.nexustech.repository.ReviewRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final OrderItemRepository orderItemRepository;
    private final AccountRepository accountRepository;
    private final ReviewMapper reviewMapper;

    @Transactional
    public ResponseReviewDTO createReview(RequestCreateReviewDTO request) {
        Customer customer = customerRepository.findById(request.customerId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Customer not found with id: " + request.customerId()));

        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product not found with id: " + request.productId()));

        OrderItem orderItem = null;
        if (request.orderItemId() != null) {
            orderItem = orderItemRepository.findById(request.orderItemId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Order item not found with id: " + request.orderItemId()));
        }

        Review review = Review.builder()
                .customer(customer)
                .product(product)
                .orderItem(orderItem)
                .rating(request.rating())
                .comment(request.comment())
                .status(ReviewStatusEnum.VISIBLE)
                .build();

        Review saved = reviewRepository.save(review);
        return reviewMapper.toResponseReviewDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponseReviewDTO> getAllReviews() {
        return reviewRepository.findAll()
                .stream()
                .map(reviewMapper::toResponseReviewDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponseReviewDTO getReviewById(Long id) {
        return reviewRepository.findById(id)
                .map(reviewMapper::toResponseReviewDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponseReviewDTO> getReviewsByProductId(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product not found with id: " + productId);
        }
        return reviewRepository.findByProductId(productId)
                .stream()
                .map(reviewMapper::toResponseReviewDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseReviewDTO> getVisibleReviewsByProductId(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product not found with id: " + productId);
        }
        return reviewRepository.findByProductIdAndStatus(productId, ReviewStatusEnum.VISIBLE)
                .stream()
                .map(reviewMapper::toResponseReviewDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponseReviewDTO> getReviewsByCustomerId(Long customerId) {
        if (!customerRepository.existsById(customerId)) {
            throw new ResourceNotFoundException("Customer not found with id: " + customerId);
        }
        return reviewRepository.findByCustomerId(customerId)
                .stream()
                .map(reviewMapper::toResponseReviewDTO)
                .toList();
    }

    @Transactional
    public ResponseReviewDTO moderateReview(Long id, RequestModerateReviewDTO request) {
        Review existing = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));

        Account moderator = accountRepository.findById(request.moderatedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Moderator account not found with id: " + request.moderatedByAccountId()));

        existing.setModeratedByAccount(moderator);
        existing.setStatus(request.status());

        Review updated = reviewRepository.save(existing);
        return reviewMapper.toResponseReviewDTO(updated);
    }
}
