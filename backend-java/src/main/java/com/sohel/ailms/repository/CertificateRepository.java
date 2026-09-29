package com.sohel.ailms.repository;

import com.sohel.ailms.entity.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CertificateRepository extends JpaRepository<Certificate, Integer> {

    @Query("SELECT c FROM Certificate c LEFT JOIN FETCH c.course WHERE c.user.id = :userId AND c.course.id = :courseId")
    Optional<Certificate> findByUserIdAndCourseId(@Param("userId") Integer userId, @Param("courseId") Integer courseId);

    Optional<Certificate> findByCertificateNumber(String certificateNumber);

    List<Certificate> findByUserId(Integer userId);
}
