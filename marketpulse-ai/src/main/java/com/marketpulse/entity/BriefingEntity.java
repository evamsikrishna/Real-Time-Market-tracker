package com.marketpulse.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;

@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "briefings")
public class BriefingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private LocalDate date;

    @Column(nullable = false, length = 500)
    private String headline;

    @Column(nullable = false, columnDefinition = "CLOB")
    private String jsonBody;

    @Column(nullable = false)
    private String sentiment;

    @Column(nullable = false)
    private Integer sentimentScore;

    @Column(nullable = false)
    private String source; // "AI" or "RULES"

    @Column(nullable = false)
    private Instant generatedAt;
}
