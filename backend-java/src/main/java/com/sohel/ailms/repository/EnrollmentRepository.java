package com.sohel.ailms.repository;

import com.sohel.ailms.entity.Enrollment;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Integer> {

    @Query("SELECT e FROM Enrollment e LEFT JOIN FETCH e.course LEFT JOIN FETCH e.user WHERE e.user.id = :userId ORDER BY e.id DESC")
    List<Enrollment> findByUserIdWithCourse(@Param("userId") Integer userId);

    @Query("SELECT e FROM Enrollment e LEFT JOIN FETCH e.course LEFT JOIN FETCH e.user WHERE e.id = :id AND e.user.id = :userId")
    Optional<Enrollment> findByIdAndUserId(@Param("id") Integer id, @Param("userId") Integer userId);

    Optional<Enrollment> findByUserIdAndCourseId(Integer userId, Integer courseId);

    boolean existsByUserIdAndCourseId(Integer userId, Integer courseId);

    long countByUserIdAndStatus(Integer userId, String status);
}
