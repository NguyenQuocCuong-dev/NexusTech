package com.nexustech.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestApprovePriceListDTO;
import com.nexustech.dto.request.RequestCreatePriceListDTO;
import com.nexustech.dto.request.RequestUpdatePriceListDTO;
import com.nexustech.dto.response.ResponsePriceListDTO;
import com.nexustech.enums.PriceListStatusEnum;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.PriceListMapper;
import com.nexustech.model.Account;
import com.nexustech.model.PriceList;
import com.nexustech.repository.AccountRepository;
import com.nexustech.repository.PriceListRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PriceListService {

    private final PriceListRepository priceListRepository;
    private final AccountRepository accountRepository;
    private final PriceListMapper priceListMapper;

    @Transactional
    public ResponsePriceListDTO createPriceList(RequestCreatePriceListDTO request) {
        Account proposer = accountRepository.findById(request.proposedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Proposing account not found with id: " + request.proposedByAccountId()));

        PriceList priceList = priceListMapper.toPriceList(request);
        priceList.setProposedByAccount(proposer);
        priceList.setStatus(PriceListStatusEnum.DRAFT);

        PriceList saved = priceListRepository.save(priceList);
        return priceListMapper.toResponsePriceListDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponsePriceListDTO> getAllPriceLists() {
        return priceListRepository.findAll()
                .stream()
                .map(priceListMapper::toResponsePriceListDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponsePriceListDTO getPriceListById(Long id) {
        return priceListRepository.findById(id)
                .map(priceListMapper::toResponsePriceListDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Price list not found with id: " + id));
    }

    @Transactional(readOnly = true)
    public List<ResponsePriceListDTO> getPriceListsByStatus(PriceListStatusEnum status) {
        return priceListRepository.findByStatus(status)
                .stream()
                .map(priceListMapper::toResponsePriceListDTO)
                .toList();
    }

    @Transactional
    public ResponsePriceListDTO updatePriceList(Long id, RequestUpdatePriceListDTO request) {
        PriceList existing = priceListRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Price list not found with id: " + id));

        if (existing.getStatus() != PriceListStatusEnum.DRAFT && existing.getStatus() != PriceListStatusEnum.REJECTED) {
            throw new IllegalArgumentException(
                    "Only DRAFT or REJECTED price lists can be updated. Current status: " + existing.getStatus());
        }

        priceListMapper.updatePriceList(existing, request);
        PriceList updated = priceListRepository.save(existing);
        return priceListMapper.toResponsePriceListDTO(updated);
    }

    @Transactional
    public ResponsePriceListDTO submitPriceList(Long id) {
        PriceList existing = priceListRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Price list not found with id: " + id));

        if (existing.getStatus() != PriceListStatusEnum.DRAFT && existing.getStatus() != PriceListStatusEnum.REJECTED) {
            throw new IllegalArgumentException(
                    "Only DRAFT or REJECTED price lists can be submitted. Current status: " + existing.getStatus());
        }

        existing.setStatus(PriceListStatusEnum.PENDING);
        PriceList saved = priceListRepository.save(existing);
        return priceListMapper.toResponsePriceListDTO(saved);
    }

    @Transactional
    public ResponsePriceListDTO approvePriceList(Long id, RequestApprovePriceListDTO request) {
        PriceList existing = priceListRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Price list not found with id: " + id));

        if (existing.getStatus() != PriceListStatusEnum.PENDING) {
            throw new IllegalArgumentException(
                    "Only PENDING price lists can be approved. Current status: " + existing.getStatus());
        }

        if (existing.getProposedByAccount().getId().equals(request.approvedByAccountId())) {
            throw new IllegalArgumentException("The proposing account cannot self-approve a price list.");
        }

        Account approver = accountRepository.findById(request.approvedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Approving account not found with id: " + request.approvedByAccountId()));

        existing.setApprovedByAccount(approver);
        existing.setStatus(PriceListStatusEnum.APPROVED);
        existing.setApprovedAt(LocalDateTime.now());

        PriceList saved = priceListRepository.save(existing);
        return priceListMapper.toResponsePriceListDTO(saved);
    }

    @Transactional
    public ResponsePriceListDTO rejectPriceList(Long id, RequestApprovePriceListDTO request) {
        PriceList existing = priceListRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Price list not found with id: " + id));

        if (existing.getStatus() != PriceListStatusEnum.PENDING) {
            throw new IllegalArgumentException(
                    "Only PENDING price lists can be rejected. Current status: " + existing.getStatus());
        }

        if (existing.getProposedByAccount().getId().equals(request.approvedByAccountId())) {
            throw new IllegalArgumentException("The proposing account cannot reject their own price list.");
        }

        Account reviewer = accountRepository.findById(request.approvedByAccountId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Reviewing account not found with id: " + request.approvedByAccountId()));

        existing.setApprovedByAccount(reviewer);
        existing.setStatus(PriceListStatusEnum.REJECTED);

        PriceList saved = priceListRepository.save(existing);
        return priceListMapper.toResponsePriceListDTO(saved);
    }

    @Transactional
    public void deletePriceList(Long id) {
        PriceList existing = priceListRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Price list not found with id: " + id));

        if (existing.getStatus() == PriceListStatusEnum.APPROVED) {
            throw new IllegalArgumentException("Cannot delete an APPROVED price list.");
        }

        priceListRepository.delete(existing);
    }
}
