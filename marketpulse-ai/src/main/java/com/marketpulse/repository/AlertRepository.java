package com.marketpulse.repository;

import com.marketpulse.entity.AlertEntity;
import com.marketpulse.model.enums.AlertStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<AlertEntity, Long> {

    List<AlertEntity> findByStatus(AlertStatus status);
}
