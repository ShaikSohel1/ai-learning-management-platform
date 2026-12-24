package com.sohel.ailms.repository;

import com.sohel.ailms.entity.AIRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AIRecommendationRepository extends JpaRepository<AIRecommendation, Integer> {

    List<AIRecommendation> findByUserIdOrderByGeneratedAtDesc(Integer userId);
}
