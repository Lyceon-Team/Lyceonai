/**
 * GENERATED FILE — DO NOT EDIT.
 * Written by scripts/build/generate-event-registry.mjs from infra/event-schema-registry.yaml.
 * Regenerate with: pnpm run generate:event-registry
 *
 * The event-schema registry, inlined so the serverless bundle carries it. Parsed with
 * `eventRegistrySchema` (packages/shared/src/event-registry-schema.ts) where it is used.
 */
export const GENERATED_EVENT_REGISTRY: unknown = {
  "schema_version": "1.0.0",
  "last_updated": "2026-11-30",
  "owner_doc": "07A V1.0",
  "events": [
    {
      "event_name": "user_signed_up",
      "schema_tier": "strict",
      "canonical_event_class": "auth",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Emitted when a new user completes initial account creation (post-email-verification). Does not include the email itself; only opaque analytics_user_id.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "signup_source"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "user_signed_up"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "signup_source": {
            "type": "string",
            "enum": [
              "direct",
              "referral",
              "paid_ad",
              "organic_search",
              "unknown"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "signup_source": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "user_signed_in",
      "schema_tier": "strict",
      "canonical_event_class": "auth",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Emitted when an authenticated session begins (post-credential-verification, post-Supabase-auth-success). Per §3 threat 9, this is the auth-state-transition event, NOT a session-boundary event (PostHog session tracking owns session boundaries natively).",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "user_signed_in"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "user_signed_out",
      "schema_tier": "strict",
      "canonical_event_class": "auth",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Emitted when an authenticated session ends (explicit sign-out OR session expiry). Auth-state-transition event.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "signout_trigger"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "user_signed_out"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "signout_trigger": {
            "type": "string",
            "enum": [
              "explicit",
              "session_expiry",
              "security_logout"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "signout_trigger": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "exam_started",
      "schema_tier": "strict",
      "canonical_event_class": "exam",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Emitted when a student starts a full-length SAT exam. BI-side observation; Doc 04A V2.2 `test_sessions` table is canonical for exam state.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "test_session_id",
          "test_form_id"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "exam_started"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "test_session_id": {
            "type": "string",
            "format": "uuid"
          },
          "test_form_id": {
            "type": "string",
            "format": "uuid"
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "test_session_id": "not_pii",
        "test_form_id": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "exam_section_submitted",
      "schema_tier": "strict",
      "canonical_event_class": "exam",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Emitted when a student submits an exam section (RW or Math). BI-side observation; Doc 04A V2.2 `test_session_sections` is canonical.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "test_session_id",
          "section",
          "module",
          "section_duration_ms"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "exam_section_submitted"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "test_session_id": {
            "type": "string",
            "format": "uuid"
          },
          "section": {
            "type": "string",
            "enum": [
              "RW",
              "M"
            ]
          },
          "module": {
            "type": "string",
            "enum": [
              "1",
              "2A",
              "2B"
            ]
          },
          "section_duration_ms": {
            "type": "integer",
            "minimum": 0
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "test_session_id": "not_pii",
        "section": "not_pii",
        "module": "not_pii",
        "section_duration_ms": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "tutor_session_started",
      "schema_tier": "strict",
      "canonical_event_class": "tutor",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Emitted when a student initiates a LISA tutor session. BI-side observation; Doc 03 Main §11 owns LISA usage caps + Doc 03 Main §24 owns LISA cost discipline. Does NOT include tutor prompt content.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "tutor_session_id",
          "tutor_entry_mode"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "tutor_session_started"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "tutor_session_id": {
            "type": "string",
            "format": "uuid"
          },
          "tutor_entry_mode": {
            "type": "string",
            "enum": [
              "scoped_question",
              "scoped_session",
              "general"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "tutor_session_id": "not_pii",
        "tutor_entry_mode": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "tutor_session_ended",
      "schema_tier": "strict",
      "canonical_event_class": "tutor",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Emitted when a LISA tutor session ends. NO helped/failed/effectiveness measurement at V1 per Parent §10.6 KPI-TUT-02 carve-out — attribution is non-deterministic at V1; the canonical name is reserved for V1.1+ when attribution is solved.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "tutor_session_id",
          "session_duration_ms",
          "turn_count"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "tutor_session_ended"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "tutor_session_id": {
            "type": "string",
            "format": "uuid"
          },
          "session_duration_ms": {
            "type": "integer",
            "minimum": 0
          },
          "turn_count": {
            "type": "integer",
            "minimum": 0
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "tutor_session_id": "not_pii",
        "session_duration_ms": "not_pii",
        "turn_count": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "consent_captured",
      "schema_tier": "strict",
      "canonical_event_class": "system",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Emitted when a user captures a consent event (COPPA / FERPA / general TOS acknowledgment). Does NOT include the consent body itself — only consent_type + consent_version metadata for analytics correlation.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "consent_type",
          "consent_version"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "consent_captured"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "consent_type": {
            "type": "string",
            "enum": [
              "coppa_parental",
              "ferpa_acknowledgment",
              "tos",
              "privacy_policy",
              "marketing_optin"
            ]
          },
          "consent_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "consent_type": "not_pii",
        "consent_version": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "qotd_viewed",
      "schema_tier": "strict",
      "canonical_event_class": "practice",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Home Question of the Day card shown to a signed-in student (owner brief 2026-10-09). The question and the student's answer are never carried.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "qotd_state"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "qotd_viewed"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "qotd_state": {
            "type": "string",
            "enum": [
              "unanswered",
              "answered"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "qotd_state": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "qotd_answered",
      "schema_tier": "strict",
      "canonical_event_class": "practice",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "A signed-in student answered the Question of the Day on Home (first answer of the day only; replays are not re-emitted). Correctness only; never the choice or the question.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "is_correct",
          "section"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "qotd_answered"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "is_correct": {
            "type": "boolean"
          },
          "section": {
            "type": "string",
            "enum": [
              "M",
              "RW"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "is_correct": "not_pii",
        "section": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "qotd_email_prompt_shown",
      "schema_tier": "strict",
      "canonical_event_class": "practice",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "The daily-email prompt was shown after a Question of the Day answer. ask_number counts asks, one per Chicago day.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "ask_number"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "qotd_email_prompt_shown"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "ask_number": {
            "type": "integer",
            "minimum": 1
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "ask_number": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "qotd_email_consent",
      "schema_tier": "strict",
      "canonical_event_class": "system",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "The student's decision on the daily-email prompt. No email address or consent text.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "decision"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "qotd_email_consent"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "decision": {
            "type": "string",
            "enum": [
              "grant",
              "not_now",
              "never"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "decision": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "streak_extended",
      "schema_tier": "strict",
      "canonical_event_class": "practice",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "The student's first answered question of a Chicago day extended (or started) the daily streak.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "streak_current"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "streak_extended"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "streak_current": {
            "type": "integer",
            "minimum": 1
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "streak_current": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "review_ask_shown",
      "schema_tier": "strict",
      "canonical_event_class": "system",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "The in-app review ask was shown and counted (Karl, 2026-10-20). Counts only: the ask number (1 or 2), the audience and an age band; never a rating, text or date of birth.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "audience",
          "age_band",
          "ask_number"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "review_ask_shown"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "audience": {
            "type": "string",
            "enum": [
              "student",
              "guardian"
            ]
          },
          "age_band": {
            "type": "string",
            "enum": [
              "13_17",
              "18_plus"
            ]
          },
          "ask_number": {
            "type": "integer",
            "minimum": 1,
            "maximum": 2
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "audience": "not_pii",
        "age_band": "not_pii",
        "ask_number": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "review_ask_clicked",
      "schema_tier": "strict",
      "canonical_event_class": "system",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "The person chose an option on the review ask: Trustpilot, an in-app review stored, or private feedback sent from the ask. The destination only; never the rating or any text.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "audience",
          "age_band",
          "destination"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "review_ask_clicked"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "audience": {
            "type": "string",
            "enum": [
              "student",
              "guardian"
            ]
          },
          "age_band": {
            "type": "string",
            "enum": [
              "13_17",
              "18_plus"
            ]
          },
          "destination": {
            "type": "string",
            "enum": [
              "trustpilot",
              "in_app_review",
              "private_feedback"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "audience": "not_pii",
        "age_band": "not_pii",
        "destination": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "review_ask_snoozed",
      "schema_tier": "strict",
      "canonical_event_class": "system",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "The review ask was put off for 30 days: Not now or the close button.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "audience",
          "age_band",
          "via"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "review_ask_snoozed"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "audience": {
            "type": "string",
            "enum": [
              "student",
              "guardian"
            ]
          },
          "age_band": {
            "type": "string",
            "enum": [
              "13_17",
              "18_plus"
            ]
          },
          "via": {
            "type": "string",
            "enum": [
              "not_now",
              "close"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "audience": "not_pii",
        "age_band": "not_pii",
        "via": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "review_ask_email_sent",
      "schema_tier": "strict",
      "canonical_event_class": "system",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "The one follow-up review email was sent (adults only, 18+). The audience only.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "audience"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "review_ask_email_sent"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "audience": {
            "type": "string",
            "enum": [
              "student",
              "guardian"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "audience": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "feedback_submitted",
      "schema_tier": "strict",
      "canonical_event_class": "system",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "A student or guardian sent private feedback (final brief, Karl 2026-10-20). Counts only: the type and the role; never the text, the page or anything about the person.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "type",
          "role"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "feedback_submitted"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "type": {
            "type": "string",
            "enum": [
              "bug",
              "idea",
              "other"
            ]
          },
          "role": {
            "type": "string",
            "enum": [
              "student",
              "guardian"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "type": "not_pii",
        "role": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "onboarding_completed",
      "schema_tier": "strict",
      "canonical_event_class": "auth",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Server-side funnel (Karl, 2026-10-21): a student or guardian completed onboarding for the first time. Sent once ever, about ten seconds after completion so the separately saved SAT date and target score are seen. Coarse facts only: role, age band, and whether a test date and a target score were given; never the date, the score, a name or a birth date.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "role",
          "age_band",
          "has_test_date",
          "has_target_score"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "onboarding_completed"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "role": {
            "type": "string",
            "enum": [
              "student",
              "guardian"
            ]
          },
          "age_band": {
            "type": "string",
            "enum": [
              "13-17",
              "18+"
            ]
          },
          "has_test_date": {
            "type": "boolean"
          },
          "has_target_score": {
            "type": "boolean"
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "role": "not_pii",
        "age_band": "not_pii",
        "has_test_date": "not_pii",
        "has_target_score": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "first_answer",
      "schema_tier": "strict",
      "canonical_event_class": "practice",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Server-side funnel (Karl, 2026-10-21): the student's first answered question of any kind. Sent once ever. Which surface, and whole hours since the account was created; never the question, the answer or its correctness.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "source",
          "hours_since_signup"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "first_answer"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "source": {
            "type": "string",
            "enum": [
              "qotd",
              "practice",
              "diagnostic"
            ]
          },
          "hours_since_signup": {
            "type": "integer",
            "minimum": 0
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "source": "not_pii",
        "hours_since_signup": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "first_practice",
      "schema_tier": "strict",
      "canonical_event_class": "practice",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Server-side funnel (Karl, 2026-10-21): the student's first answered item outside the Question of the Day. Sent once ever. Which surface, and whole hours since the account was created.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "source",
          "hours_since_signup"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "first_practice"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "source": {
            "type": "string",
            "enum": [
              "practice",
              "diagnostic"
            ]
          },
          "hours_since_signup": {
            "type": "integer",
            "minimum": 0
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "source": "not_pii",
        "hours_since_signup": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "diagnostic_completed",
      "schema_tier": "strict",
      "canonical_event_class": "practice",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Server-side funnel (Karl, 2026-10-21): the student's diagnostic was completed (the one completion path, complete_diagnostic_session). Sent once ever. Whole days since the account was created; never a score, a projection or an item.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "days_since_signup"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "diagnostic_completed"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "days_since_signup": {
            "type": "integer",
            "minimum": 0
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "days_since_signup": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "plan_created",
      "schema_tier": "strict",
      "canonical_event_class": "practice",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Server-side funnel (Karl, 2026-10-21): the student's first study plan was generated (first accepted calendar version). Sent once ever. Whole days since the account was created; never the plan's contents.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "days_since_signup"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "plan_created"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "days_since_signup": {
            "type": "integer",
            "minimum": 0
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "days_since_signup": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "upgraded",
      "schema_tier": "strict",
      "canonical_event_class": "billing",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Server-side funnel (Karl, 2026-10-21): the student's entitlement became active for the first time. Sent once ever. How (a 100%-off code, a guardian's payment, or their own) and whole days since the account was created; never an amount, a Stripe id or the payer.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "via",
          "days_since_signup"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "upgraded"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "via": {
            "type": "string",
            "enum": [
              "alpha",
              "paid",
              "guardian_paid"
            ]
          },
          "days_since_signup": {
            "type": "integer",
            "minimum": 0
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "via": "not_pii",
        "days_since_signup": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "landing_assigned",
      "schema_tier": "strict",
      "canonical_event_class": "experiment",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.1.0",
      "description": "Smart landing (Karl, 2026-10-26): the student's landing for a 48-hour window was assigned, at the window's first app open. Once per window. The window index, the arm and the coarse device class only. 1.1.0 (Karl, 2026-10-26): set_math_5 added; set_mixed and set_math_first retired (never assigned again, still valid on events already sent).",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "window_index",
          "arm",
          "device_class"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "landing_assigned"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "window_index": {
            "type": "integer",
            "minimum": 0
          },
          "arm": {
            "type": "string",
            "enum": [
              "dashboard",
              "qotd_then_more",
              "set_math_5",
              "calendar_today",
              "session_today",
              "plan_builder",
              "set_mixed",
              "set_math_first"
            ]
          },
          "device_class": {
            "type": "string",
            "enum": [
              "phone",
              "tablet",
              "desktop"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "window_index": "not_pii",
        "arm": "not_pii",
        "device_class": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "landing_shown",
      "schema_tier": "strict",
      "canonical_event_class": "experiment",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.1.0",
      "description": "Smart landing (Karl, 2026-10-26): a landing was shown, at the first app open of a Chicago day within the window. fallback_reason is set when the arm could not be served and Home was shown instead (ruling B), else null.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "window_index",
          "arm",
          "device_class",
          "fallback_reason"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "landing_shown"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "window_index": {
            "type": "integer",
            "minimum": 0
          },
          "arm": {
            "type": "string",
            "enum": [
              "dashboard",
              "qotd_then_more",
              "set_math_5",
              "calendar_today",
              "session_today",
              "plan_builder",
              "set_mixed",
              "set_math_first"
            ]
          },
          "device_class": {
            "type": "string",
            "enum": [
              "phone",
              "tablet",
              "desktop"
            ]
          },
          "fallback_reason": {
            "type": [
              "string",
              "null"
            ],
            "enum": [
              "quota_exhausted",
              "session_limit",
              "no_questions",
              "qotd_unavailable",
              "no_block_today",
              "not_entitled",
              "arm_retired",
              "error",
              null
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "window_index": "not_pii",
        "arm": "not_pii",
        "device_class": "not_pii",
        "fallback_reason": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "landing_escaped",
      "schema_tier": "strict",
      "canonical_event_class": "experiment",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.1.0",
      "description": "Smart landing (Karl, 2026-10-26): the student went Home within 30 seconds of a non-dashboard landing being shown, measured by the server's clock.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "window_index",
          "arm",
          "device_class"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "landing_escaped"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "window_index": {
            "type": "integer",
            "minimum": 0
          },
          "arm": {
            "type": "string",
            "enum": [
              "dashboard",
              "qotd_then_more",
              "set_math_5",
              "calendar_today",
              "session_today",
              "plan_builder",
              "set_mixed",
              "set_math_first"
            ]
          },
          "device_class": {
            "type": "string",
            "enum": [
              "phone",
              "tablet",
              "desktop"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "window_index": "not_pii",
        "arm": "not_pii",
        "device_class": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "landing_session_summary",
      "schema_tier": "strict",
      "canonical_event_class": "experiment",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.1.0",
      "description": "Smart landing (Karl, 2026-10-26; ruling D, nightly): the questions the student answered from a landing until their next landing or the end of that Chicago day. A count only; never which questions or how they were answered.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "window_index",
          "arm",
          "device_class",
          "questions_answered"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "landing_session_summary"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "window_index": {
            "type": "integer",
            "minimum": 0
          },
          "arm": {
            "type": "string",
            "enum": [
              "dashboard",
              "qotd_then_more",
              "set_math_5",
              "calendar_today",
              "session_today",
              "plan_builder",
              "set_mixed",
              "set_math_first"
            ]
          },
          "device_class": {
            "type": "string",
            "enum": [
              "phone",
              "tablet",
              "desktop"
            ]
          },
          "questions_answered": {
            "type": "integer",
            "minimum": 0
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "window_index": "not_pii",
        "arm": "not_pii",
        "device_class": "not_pii",
        "questions_answered": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "invite_parent_shared",
      "schema_tier": "strict",
      "canonical_event_class": "cohort",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Show my parent (Karl, 2026-11-30): a student used Invite a parent to share their link with a parent, by the share sheet, a copied link or their own email app. How they shared only; never the code, the link, the message or a recipient. Not sent for an under-13 account (emitEvent's exclusion).",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version",
          "method"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "invite_parent_shared"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          },
          "method": {
            "type": "string",
            "enum": [
              "share_sheet",
              "copy",
              "email"
            ]
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii",
        "method": "not_pii"
      },
      "retention_class": "standard_analytics"
    },
    {
      "event_name": "guardian_linked_from_share",
      "schema_tier": "strict",
      "canonical_event_class": "cohort",
      "owner": "07A V1.0",
      "V1_active": true,
      "schema_version": "1.0.0",
      "description": "Show my parent (Karl, 2026-11-30): a guardian who arrived from a student's share link linked to a student through the redeem route. Sent for the guardian, once per link created; the base fields only, never the student, the code or the link id.",
      "json_schema": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "event_name",
          "timestamp",
          "analytics_user_id",
          "schema_version"
        ],
        "properties": {
          "event_name": {
            "type": "string",
            "const": "guardian_linked_from_share"
          },
          "timestamp": {
            "type": "string",
            "format": "date-time"
          },
          "analytics_user_id": {
            "type": "string",
            "format": "uuid"
          },
          "schema_version": {
            "type": "string",
            "pattern": "^\\d+\\.\\d+\\.\\d+$"
          }
        }
      },
      "pii_redaction": {
        "event_name": "not_pii",
        "timestamp": "not_pii",
        "analytics_user_id": "opaque_id_only",
        "schema_version": "not_pii"
      },
      "retention_class": "standard_analytics"
    }
  ],
  "person_properties": [
    {
      "property_name": "analytics_user_id",
      "description": "The canonical analytics identifier (Doc 07A §7.1); the PostHog distinct_id for every server event.",
      "type": "string",
      "mutability": "immutable",
      "derivation": "HMAC-SHA256(ANALYTICS_SALT, supabase_user_id) -> first 128 bits -> UUID version 4 + RFC 4122 variant bits -> canonical lowercase 8-4-4-4-12",
      "pii_redaction_method": "opaque_id_only",
      "retention_class": "standard_analytics"
    }
  ],
  "retention_classes": [
    {
      "class_name": "standard_analytics",
      "description": "Placeholder retention class for V1 events; full definition pending Doc 07E V1.0 lock + FWD-06-01 resolution to Doc 06D §9.",
      "pending_07E_resolution": true
    }
  ]
};
