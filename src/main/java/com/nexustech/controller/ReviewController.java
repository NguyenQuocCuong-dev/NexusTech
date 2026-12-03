package com.nexustech.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.nexustech.dto.request.RequestCreateReviewDTO;
import com.nexustech.dto.request.RequestModerateReviewDTO;
import com.nexustech.dto.response.ResponseReviewDTO;
import com.nexustech.service.ReviewService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<ResponseReviewDTO> createReview(@Valid @RequestBody RequestCreateReviewDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.createReview(request));
    }

    @GetMapping
    public ResponseEntity<List<ResponseReviewDTO>> getAllReviews() {
        return ResponseEntity.ok(reviewService.getAllReviews());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResponseReviewDTO> getReviewById(@PathVariable Long id) {
        return ResponseEntity.ok(reviewService.getReviewById(id));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ResponseReviewDTO>> getReviewsByProductId(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getReviewsByProductId(productId));
    }

    @GetMapping("/product/{productId}/visible")
    public ResponseEntity<List<ResponseReviewDTO>> getVisibleReviewsByProductId(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getVisibleReviewsByProductId(productId));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<ResponseReviewDTO>> getReviewsByCustomerId(@PathVariable Long customerId) {
        return ResponseEntity.ok(reviewService.getReviewsByCustomerId(customerId));
    }

    @PatchMapping("/{id}/moderate")
    public ResponseEntity<ResponseReviewDTO> moderateReview(
            @PathVariable Long id,
            @Valid @RequestBody RequestModerateReviewDTO request) {
        return ResponseEntity.ok(reviewService.moderateReview(id, request));
    }
}
