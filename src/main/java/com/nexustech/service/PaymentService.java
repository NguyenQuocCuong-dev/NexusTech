package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreatePaymentDTO;
import com.nexustech.dto.request.RequestUpdatePaymentStatusDTO;
import com.nexustech.dto.response.ResponsePaymentDTO;
import com.nexustech.enums.PaymentStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.PaymentMapper;
import com.nexustech.model.Account;
import com.nexustech.model.Order;
import com.nexustech.model.Payment;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.OrderRepository;
import com.nexustech.repository.PaymentRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final AccountRepository accountRepository;
    private final PaymentMapper paymentMapper;

    @Transactional
    public ResponsePaymentDTO createPayment(RequestCreatePaymentDTO request) {
        Order order = orderRepository.findById(request.orderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + request.orderId()));

        Account recordedBy = null;
        if (request.recordedByAccountId() != null) {
            recordedBy = accountRepository.findById(request.recordedByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Recording account not found with id: " + request.recordedByAccountId()));
        }

        Payment payment = Payment.builder()
                .order(order)
                .method(request.method())
                .status(request.status() != null ? request.status() : PaymentStatusEnum.PENDING)
                .amount(request.amount())
                .recordedByAccount(recordedBy)
                .transactionRef(request.transactionRef())
                .build();

        Payment saved = paymentRepository.save(payment);
        return paymentMapper.toResponsePaymentDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponsePaymentDTO> getAllPayments() {
        return paymentRepository.findAll()
                .stream()
                .map(paymentMapper::toResponsePaymentDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponsePaymentDTO getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .map(paymentMapper::toResponsePaymentDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponsePaymentDTO> getPaymentsByOrderId(Long orderId) {
        if (!orderRepository.existsById(orderId)) {
            throw new ResourceNotFoundException("Order not found with id: " + orderId);
        }
        return paymentRepository.findByOrderId(orderId)
                .stream()
                .map(paymentMapper::toResponsePaymentDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponsePaymentDTO> getPaymentsByStatus(PaymentStatusEnum status) {
        return paymentRepository.findByStatus(status)
                .stream()
                .map(paymentMapper::toResponsePaymentDTO)
                .toList();
    }

    @Transactional
    public ResponsePaymentDTO updatePaymentStatus(Long id, RequestUpdatePaymentStatusDTO request) {
        Payment existing = paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with id: " + id));

        if (request.recordedByAccountId() != null) {
            Account recordedBy = accountRepository.findById(request.recordedByAccountId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Recording account not found with id: " + request.recordedByAccountId()));
            existing.setRecordedByAccount(recordedBy);
        }

        existing.setStatus(request.status());
        if (request.transactionRef() != null) {
            existing.setTransactionRef(request.transactionRef());
        }

        Payment updated = paymentRepository.save(existing);
        return paymentMapper.toResponsePaymentDTO(updated);
    }
}
