package com.nexustech.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.nexustech.dto.request.RequestCreatePriceListItemDTO;
import com.nexustech.dto.request.RequestUpdatePriceListItemDTO;
import com.nexustech.dto.response.ResponsePriceListItemDTO;
import com.nexustech.enums.PriceListStatusEnum;
import com.nexustech.exception.ResourceAlreadyExistsException;
import com.nexustech.exception.ResourceNotFoundException;
import com.nexustech.mapper.PriceListItemMapper;
import com.nexustech.model.PriceList;
import com.nexustech.model.PriceListItem;
import com.nexustech.model.ProductVariant;
import com.nexustech.repository.PriceListItemRepository;
import com.nexustech.repository.PriceListRepository;
import com.nexustech.repository.ProductVariantRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PriceListItemService {

    private final PriceListItemRepository priceListItemRepository;
    private final PriceListRepository priceListRepository;
    private final ProductVariantRepository productVariantRepository;
    private final PriceListItemMapper priceListItemMapper;

    @Transactional
    public ResponsePriceListItemDTO createPriceListItem(RequestCreatePriceListItemDTO request) {
        if (priceListItemRepository.existsByPriceListIdAndProductVariantId(
                request.priceListId(), request.productVariantId())) {
            throw new ResourceAlreadyExistsException(
                    "Variant " + request.productVariantId() + " already exists in price list " + request.priceListId());
        }

        PriceList priceList = priceListRepository.findById(request.priceListId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Price list not found with id: " + request.priceListId()));

        if (priceList.getStatus() != PriceListStatusEnum.DRAFT && priceList.getStatus() != PriceListStatusEnum.REJECTED) {
            throw new IllegalArgumentException(
                    "Cannot add items to a price list with status: " + priceList.getStatus());
        }

        ProductVariant variant = productVariantRepository.findById(request.productVariantId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product variant not found with id: " + request.productVariantId()));

        PriceListItem item = priceListItemMapper.toPriceListItem(request);
        item.setPriceList(priceList);
        item.setProductVariant(variant);

        PriceListItem saved = priceListItemRepository.save(item);
        return priceListItemMapper.toResponsePriceListItemDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ResponsePriceListItemDTO> getItemsByPriceListId(Long priceListId) {
        if (!priceListRepository.existsById(priceListId)) {
            throw new ResourceNotFoundException("Price list not found with id: " + priceListId);
        }
        return priceListItemRepository.findByPriceListId(priceListId)
                .stream()
                .map(priceListItemMapper::toResponsePriceListItemDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ResponsePriceListItemDTO> getItemsByProductVariantId(Long productVariantId) {
        if (!productVariantRepository.existsById(productVariantId)) {
            throw new ResourceNotFoundException("Product variant not found with id: " + productVariantId);
        }
        return priceListItemRepository.findByProductVariantId(productVariantId)
                .stream()
                .map(priceListItemMapper::toResponsePriceListItemDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ResponsePriceListItemDTO getPriceListItemById(Long id) {
        return priceListItemRepository.findById(id)
                .map(priceListItemMapper::toResponsePriceListItemDTO)
                .orElseThrow(() -> new ResourceNotFoundException("Price list item not found with id: " + id));
    }

    @Transactional
    public ResponsePriceListItemDTO updatePriceListItem(Long id, RequestUpdatePriceListItemDTO request) {
        PriceListItem existing = priceListItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Price list item not found with id: " + id));

        PriceListStatusEnum status = existing.getPriceList().getStatus();
        if (status != PriceListStatusEnum.DRAFT && status != PriceListStatusEnum.REJECTED) {
            throw new IllegalArgumentException(
                    "Cannot update items in a price list with status: " + status);
        }

        priceListItemMapper.updatePriceListItem(existing, request);
        PriceListItem updated = priceListItemRepository.save(existing);
        return priceListItemMapper.toResponsePriceListItemDTO(updated);
    }

    @Transactional
    public void deletePriceListItem(Long id) {
        PriceListItem existing = priceListItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Price list item not found with id: " + id));

        PriceListStatusEnum status = existing.getPriceList().getStatus();
        if (status != PriceListStatusEnum.DRAFT && status != PriceListStatusEnum.REJECTED) {
            throw new IllegalArgumentException(
                    "Cannot delete items from a price list with status: " + status);
        }

        priceListItemRepository.delete(existing);
    }
}
