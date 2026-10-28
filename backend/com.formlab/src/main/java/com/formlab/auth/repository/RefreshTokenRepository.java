package com.formlab.auth.repository;

import com.formlab.auth.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, UUID> {

    Optional<RefreshToken> findByTokenHash(String tokenHash);

    @Query("""
            SELECT rt
            FROM RefreshToken rt
            WHERE rt.familyId = :familyId
              AND rt.revokedAt IS NULL
            """)
    List<RefreshToken> findActiveByFamilyId(@Param("familyId") UUID familyId);

    @Query("""
            SELECT rt
            FROM RefreshToken rt
            WHERE rt.user.id = :userId
              AND rt.revokedAt IS NULL
            """)
    List<RefreshToken> findActiveByUserId(@Param("userId") UUID userId);
}
