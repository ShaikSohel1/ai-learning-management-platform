package com.sohel.ailms.repository;

import com.sohel.ailms.entity.LearningPath;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LearningPathRepository extends JpaRepository<LearningPath, Integer> {

    List<LearningPath> findByUserId(Integer userId);
}
