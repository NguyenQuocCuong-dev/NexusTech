package com.nexustech.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.nexustech.enums.PriceListStatusEnum;
import com.nexustech.model.PriceList;

public interface PriceListRepository extends JpaRepository<PriceList, Long> {

    List<PriceList> findByStatus(PriceListStatusEnum status);

    List<PriceList> findByProposedByAccountId(Long proposedByAccountId);
}
