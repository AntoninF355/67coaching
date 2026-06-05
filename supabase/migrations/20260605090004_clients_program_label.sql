-- ============================================================================
-- 67coaching — add clients.program_label
--
-- The roster (DATA.clients) and the client-detail header show a current
-- program name for every client, even though full program structure
-- (programs/program_days/exercises) only exists for some. Store that display
-- string directly on the client; the relational `programs` table remains the
-- source of truth for the program *builder*.
-- ============================================================================

alter table public.clients
  add column program_label text;
