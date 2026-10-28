package com.formlab.auth.service;

import java.time.OffsetDateTime;

/**
 * Internal transport type carrying both halves of an auth response —
 * the access token for the JSON body and the raw refresh token for the
 * HTTP-only cookie. Never serialized directly.
 */
public record AuthTokens(
        String accessToken,
        String refreshToken,
        OffsetDateTime refreshTokenExpiresAt
) {
}
