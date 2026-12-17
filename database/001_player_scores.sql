-- Run in the Happy Honu database as the owner.
-- The server derives player_id from a verified wallet using HMAC-SHA256.
-- A browser-supplied score is never proof of NFT eligibility.
BEGIN;

CREATE TABLE IF NOT EXISTS public.player_scores (
    player_id text PRIMARY KEY CHECK (player_id ~ '^[0-9a-f]{64}$'),
    best_score integer NOT NULL DEFAULT 0 CHECK (best_score >= 0),
    achieved_at timestamptz,
    CHECK ((best_score >= 10) = (achieved_at IS NOT NULL))
);

ALTER TABLE public.player_scores ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.player_scores FROM PUBLIC;

COMMIT;

SELECT current_database() AS database_name, count(*) AS player_count
FROM public.player_scores;
