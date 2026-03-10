-- Form Builder Database Schema
-- Spring Boot will run this on startup (spring.sql.init.mode=always)
-- Using CREATE TABLE IF NOT EXISTS to be idempotent

CREATE TABLE IF NOT EXISTS users (
    id         BIGINT       NOT NULL AUTO_INCREMENT,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    email      VARCHAR(100) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS forms (
    id          BIGINT        NOT NULL AUTO_INCREMENT,
    title       VARCHAR(200)  NOT NULL,
    description TEXT,
    public_id   VARCHAR(36)   NOT NULL UNIQUE,
    is_active   BOOLEAN       NOT NULL DEFAULT TRUE,
    user_id     BIGINT        NOT NULL,
    created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_forms_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS form_fields (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    form_id     BIGINT       NOT NULL,
    label       VARCHAR(500) NOT NULL,
    field_type  VARCHAR(30)  NOT NULL,
    options_json TEXT,
    is_required BOOLEAN      NOT NULL DEFAULT FALSE,
    order_index INT          NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    CONSTRAINT fk_fields_form FOREIGN KEY (form_id) REFERENCES forms (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS form_responses (
    id               BIGINT       NOT NULL AUTO_INCREMENT,
    form_id          BIGINT       NOT NULL,
    respondent_email VARCHAR(100),
    submitted_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_responses_form FOREIGN KEY (form_id) REFERENCES forms (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS form_response_answers (
    id           BIGINT NOT NULL AUTO_INCREMENT,
    response_id  BIGINT NOT NULL,
    field_id     BIGINT NOT NULL,
    answer_value TEXT,
    PRIMARY KEY (id),
    CONSTRAINT fk_answers_response FOREIGN KEY (response_id) REFERENCES form_responses (id) ON DELETE CASCADE,
    CONSTRAINT fk_answers_field    FOREIGN KEY (field_id)    REFERENCES form_fields (id)   ON DELETE CASCADE
);
