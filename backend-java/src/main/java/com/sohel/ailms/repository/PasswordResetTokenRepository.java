package com.sohel.ailms.repository;

import com.sohel.ailms.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Integer> {

    Optional<PasswordResetToken> findByTokenHash(String tokenHash);

    @Query("SELECT p FROM PasswordResetToken p WHERE p.user.id = :userId AND p.createdAt >= :cutoff ORDER BY p.createdAt DESC")
    List<PasswordResetToken> findRecentTokensByUserId(@Param("userId") Integer userId, @Param("cutoff") Instant cutoff);

    @Modifying
    @Query("DELETE FROM PasswordResetToken p WHERE p.user.id = :userId AND p.used = false")
    void deleteUnusedTokensByUserId(@Param("userId") Integer userId);

    @Modifying
    @Query("DELETE FROM PasswordResetToken p WHERE p.user.id = :userId")
    void deleteAllTokensByUserId(@Param("userId") Integer userId);
}
