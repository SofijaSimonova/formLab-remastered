package com.formlab.auth.service;

import com.formlab.auth.entity.RefreshToken;
import com.formlab.auth.repository.RefreshTokenRepository;
import com.formlab.common.exception.UnauthorizedException;
import com.formlab.user.repository.AppUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.UUID;

/**
 * Issues, rotates and revokes refresh tokens.
 * <p>
 * Every refresh token belongs to a "family" (all tokens descended from the same
 * login share a familyId). Rotation replaces the presented token with a new one
 * in the same family. If a token that has already been rotated away is presented
 * again, that is treated as a signal that the token was stolen: the entire family
 * is revoked, forcing re-authentication on every device sharing that family.
 */
@Service
public class RefreshTokenService {

    private static final Logger log = LoggerFactory.getLogger(RefreshTokenService.class);
    private static final int TOKEN_BYTE_LENGTH = 32;

    private final RefreshTokenRepository refreshTokenRepository;
    private final AppUserRepository appUserRepository;
    private final SecureRandom secureRandom = new SecureRandom();
    private final long refreshTokenExpirationMillis;

    public RefreshTokenService(
            RefreshTokenRepository refreshTokenRepository,
            AppUserRepository appUserRepository,
            @Value("${jwt.refresh-token.expiration}") long refreshTokenExpirationMillis
    ) {
        this.refreshTokenRepository = refreshTokenRepository;
        this.appUserRepository = appUserRepository;
        this.refreshTokenExpirationMillis = refreshTokenExpirationMillis;
    }

    public record IssuedRefreshToken(String rawToken, OffsetDateTime expiresAt) {
    }

    public record RotatedRefreshToken(UUID userId, String rawToken, OffsetDateTime expiresAt) {
    }

    @Transactional
    public IssuedRefreshToken issue(UUID userId) {
        return issueInternal(userId, UUID.randomUUID());
    }

    @Transactional
    public RotatedRefreshToken rotate(String rawToken) {
        RefreshToken presented = refreshTokenRepository
                .findByTokenHash(hash(rawToken))
                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

        if (presented.isRevoked()) {
            log.warn(
                    "Refresh token reuse detected for user {} in family {} — revoking family",
                    presented.getUser().getId(),
                    presented.getFamilyId()
            );

            revokeFamily(presented.getFamilyId());

            throw new UnauthorizedException(
                    "Refresh token has already been used"
            );
        }

        if (presented.isExpired()) {
            throw new UnauthorizedException("Refresh token has expired");
        }

        OffsetDateTime now = OffsetDateTime.now();
        presented.setRevokedAt(now);
        presented.setLastUsedAt(now);

        UUID userId = presented.getUser().getId();
        IssuedRefreshToken next = issueInternal(userId, presented.getFamilyId());

        return new RotatedRefreshToken(userId, next.rawToken(), next.expiresAt());
    }

    @Transactional
    public void revokeFamily(UUID familyId) {
        OffsetDateTime now = OffsetDateTime.now();

        refreshTokenRepository.findActiveByFamilyId(familyId)
                .forEach(token -> token.setRevokedAt(now));
    }

    @Transactional
    public void revokeAllForUser(UUID userId) {
        OffsetDateTime now = OffsetDateTime.now();

        refreshTokenRepository.findActiveByUserId(userId)
                .forEach(token -> token.setRevokedAt(now));
    }

    @Transactional
    public void revokeByRawToken(String rawToken) {
        refreshTokenRepository.findByTokenHash(hash(rawToken))
                .ifPresent(token -> revokeFamily(token.getFamilyId()));
    }

    private IssuedRefreshToken issueInternal(UUID userId, UUID familyId) {
        String rawToken = generateRawToken();
        OffsetDateTime expiresAt = OffsetDateTime.now()
                .plus(refreshTokenExpirationMillis, ChronoUnit.MILLIS);

        RefreshToken entity = new RefreshToken();
        entity.setUser(appUserRepository.getReferenceById(userId));
        entity.setFamilyId(familyId);
        entity.setTokenHash(hash(rawToken));
        entity.setExpiresAt(expiresAt);

        refreshTokenRepository.save(entity);

        return new IssuedRefreshToken(rawToken, expiresAt);
    }

    private String generateRawToken() {
        byte[] bytes = new byte[TOKEN_BYTE_LENGTH];
        secureRandom.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    private String hash(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(
                    rawToken.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hashBytes);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
