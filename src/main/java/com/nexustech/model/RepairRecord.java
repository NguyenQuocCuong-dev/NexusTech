package com.nexustech.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import com.nexustech.enums.RepairRecordStatusEnum;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Entity
@Table(name = "repair_records")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Builder
@ToString(onlyExplicitlyIncluded = true)
public class RepairRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(updatable = false, nullable = false)
    @ToString.Include
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "warranty_request_id", referencedColumnName = "id", nullable = false)
    private WarrantyRequest warrantyRequest;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "technician_account_id", referencedColumnName = "id")
    private Account technicianAccount;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "closed_by_account_id", referencedColumnName = "id")
    private Account closedByAccount;

    @Column(length = 1000)
    private String diagnosis;

    @Column(name = "work_performed", length = 1000)
    private String workPerformed;

    @Column(precision = 19, scale = 2)
    @ToString.Include
    private BigDecimal cost;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    @Builder.Default
    @ToString.Include
    private RepairRecordStatusEnum status = RepairRecordStatusEnum.IN_PROGRESS;

    @Column(name = "closed_at")
    private LocalDateTime closedAt;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false, nullable = false)
    private LocalDateTime createdAt;
}
