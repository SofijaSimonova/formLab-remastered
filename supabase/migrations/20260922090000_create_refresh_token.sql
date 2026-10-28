cCREATE TABLE refresh_token (
                               id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

                               user_id UUID NOT NULL,

                               family_id UUID NOT NULL,

                               token_hash VARCHAR(64) NOT NULL UNIQUE,

                               created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

                               expires_at TIMESTAMPTZ NOT NULL,

                               revoked_at TIMESTAMPTZ,

                               last_used_at TIMESTAMPTZ,

                               CONSTRAINT fk_refresh_token_user
                                   FOREIGN KEY (user_id)
                                       REFERENCES app_user(id)
                                       ON DELETE CASCADE
);

CREATE INDEX idx_refresh_token_user_id ON refresh_token (user_id);

CREATE INDEX idx_refresh_token_family_id ON refresh_token (family_id);

CREATE INDEX idx_refresh_token_token_hash ON refresh_token (token_hash);
