package com.formlab.auth.controller;

import com.formlab.auth.dto.LoginRequest;
import com.formlab.auth.dto.LoginResponse;
import com.formlab.auth.dto.RegisterRequest;
import com.formlab.auth.service.AuthService;
import com.formlab.auth.service.AuthTokens;
import com.formlab.common.exception.UnauthorizedException;
import com.formlab.user.dto.AppUserResponse;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.formlab.auth.dto.ChangePasswordRequest;
import com.formlab.security.AuthorizationService;
import org.springframework.security.core.Authentication;

import java.time.Duration;
import java.time.OffsetDateTime;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String REFRESH_TOKEN_COOKIE = "refresh_token";
    private static final String REFRESH_TOKEN_COOKIE_PATH = "/api/auth";

    private final AuthService authService;
    private final AuthorizationService authorizationService;

    public AuthController(AuthService authService, AuthorizationService authorizationService) {
        this.authService = authService;
        this.authorizationService = authorizationService;
    }

    @PostMapping("/login")
    public LoginResponse login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {
        AuthTokens tokens = authService.login(request);

        setRefreshTokenCookie(response, tokens);

        return new LoginResponse(tokens.accessToken());
    }

    @PostMapping("/refresh")
    public LoginResponse refresh(
            @CookieValue(name = REFRESH_TOKEN_COOKIE, required = false) String refreshToken,
            HttpServletResponse response
    ) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new UnauthorizedException("Missing refresh token");
        }

        AuthTokens tokens = authService.refresh(refreshToken);

        setRefreshTokenCookie(response, tokens);

        return new LoginResponse(tokens.accessToken());
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(
            @CookieValue(name = REFRESH_TOKEN_COOKIE, required = false) String refreshToken,
            HttpServletResponse response
    ) {
        authService.logout(refreshToken);

        clearRefreshTokenCookie(response);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AppUserResponse register(
            @Valid @RequestBody RegisterRequest request
    ) {
        return authService.register(request);
    }

    @PutMapping("/me/password")
    @PreAuthorize("isAuthenticated()")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        authService.changePassword(
                authorizationService.getCurrentUserId(
                        authentication
                ),
                request
        );
    }

    private void setRefreshTokenCookie(
            HttpServletResponse response,
            AuthTokens tokens
    ) {
        Duration maxAge = Duration.between(
                OffsetDateTime.now(),
                tokens.refreshTokenExpiresAt()
        );

        ResponseCookie cookie = ResponseCookie.from(
                        REFRESH_TOKEN_COOKIE,
                        tokens.refreshToken()
                )
                .httpOnly(true)
                .secure(true)
                .sameSite("None")
                .path(REFRESH_TOKEN_COOKIE_PATH)
                .maxAge(maxAge.isNegative() ? Duration.ZERO : maxAge)
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private void clearRefreshTokenCookie(HttpServletResponse response) {
        ResponseCookie cookie = ResponseCookie.from(REFRESH_TOKEN_COOKIE, "")
                .httpOnly(true)
                .secure(true)
                .sameSite("None")
                .path(REFRESH_TOKEN_COOKIE_PATH)
                .maxAge(Duration.ZERO)
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
