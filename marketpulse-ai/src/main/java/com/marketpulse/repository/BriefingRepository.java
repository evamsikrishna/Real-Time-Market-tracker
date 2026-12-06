package com.marketpulse.repository;

import com.marketpulse.entity.BriefingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BriefingRepository extends JpaRepository<BriefingEntity, Long> {

    Optional<BriefingEntity> findByDate(LocalDate date);

    List<BriefingEntity> findTop7ByOrderByDateDesc();
}
