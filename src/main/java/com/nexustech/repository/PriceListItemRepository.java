package com.nexustech.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.model.PriceListItem;

public interface PriceListItemRepository extends JpaRepository<PriceListItem, Long> {

    List<PriceListItem> findByPriceListId(Long priceListId);

    List<PriceListItem> findByProductVariantId(Long productVariantId);

    Optional<PriceListItem> findByPriceListIdAndProductVariantId(Long priceListId, Long productVariantId);

    boolean existsByPriceListIdAndProductVariantId(Long priceListId, Long productVariantId);
}
