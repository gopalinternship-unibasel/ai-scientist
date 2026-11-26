-- Share links for runs owned by an anonymous browser.
--
-- The browser may write one column of runs, share_token, and only when signed
-- in (migration 20261109200000), so an anonymous owner's "Share" could only
-- say "Sign in to create a share link". This function lets the owner of a run
-- (a signed-in account, or the browser holding the run's anonymous owner
-- token) create its share link without any other write access to runs.
--
-- The caller is identified the same way the owner policies do it: the
-- x-owner-token request header (set by src/lib/supabaseScoped.ts) for an
-- anonymous owner, auth.uid() for an account. A run that an account owns can
-- no longer be reached with its old anonymous token (claim_anonymous_runs
-- clears it, and the check below requires owner_user_id IS NULL for the token
-- path). Anyone else gets NULL, nothing is written and no row is locked.
--
-- search_path is empty, so every object is schema-qualified; the built-ins
-- (replace, current_setting, gen_random_uuid, nullif) resolve from pg_catalog.
--
-- The existing policy "Anyone with share token can view run" is unchanged: a
-- visitor with the link sends x-share-token and can read the run.

CREATE OR REPLACE FUNCTION public.create_share_link(p_run_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  r public.runs%ROWTYPE;
  caller_token text;
  new_token text;
BEGIN
  IF p_run_id IS NULL THEN
    RETURN NULL;
  END IF;

  -- The header setting is absent or empty outside PostgREST requests.
  caller_token := nullif(
    (nullif(current_setting('request.headers', true), '')::json) ->> 'x-owner-token',
    ''
  );

  -- The ownership test is part of the locking select, so only the owner's
  -- call locks the row; anyone else gets no row and nothing is locked.
  SELECT * INTO r
  FROM public.runs
  WHERE id = p_run_id
    AND (
      (auth.uid() IS NOT NULL AND owner_user_id = auth.uid())
      OR (
        owner_user_id IS NULL
        AND owner_token IS NOT NULL
        AND caller_token IS NOT NULL
        AND owner_token = caller_token
      )
    )
  FOR UPDATE;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  -- Reuse the link a run already has, so sharing twice gives the same link.
  IF r.share_token IS NOT NULL AND r.share_token <> '' THEN
    RETURN r.share_token;
  END IF;

  new_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  UPDATE public.runs SET share_token = new_token WHERE id = p_run_id;
  RETURN new_token;
END;
$$;

REVOKE ALL ON FUNCTION public.create_share_link(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_share_link(uuid) TO anon, authenticated, service_role;
