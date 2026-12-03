package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.GoodsReceiptStatusEnum;
import com.nexustech.model.GoodsReceipt;

public interface GoodsReceiptRepository extends JpaRepository<GoodsReceipt, Long> {

    List<GoodsReceipt> findByPurchaseOrderId(Long purchaseOrderId);

    List<GoodsReceipt> findByStoreId(Long storeId);

    List<GoodsReceipt> findByStatus(GoodsReceiptStatusEnum status);
}
