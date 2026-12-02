-- ================================================================
-- SCHÉMA VIDE-MAISON
-- À exécuter dans Supabase > SQL Editor
-- ================================================================

-- ── Tables ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.items (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  title       TEXT        NOT NULL,
  description TEXT,
  origine     TEXT,
  status      TEXT        NOT NULL DEFAULT 'available'
              CHECK (status IN ('available', 'chosen')),
  photo_path  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.interests (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  item_id    UUID        NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  user_id    UUID        NOT NULL REFERENCES auth.users(id)   ON DELETE CASCADE,
  user_email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (item_id, user_id)
);

-- ── Row Level Security ────────────────────────────────────────────

ALTER TABLE public.items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;

-- Items : lecture réservée aux utilisateurs authentifiés
-- (écriture uniquement via le service_role côté serveur Next.js)
CREATE POLICY "items_select_authenticated"
  ON public.items FOR SELECT
  TO authenticated USING (true);

-- Interests : lecture par tous les utilisateurs authentifiés
CREATE POLICY "interests_select_authenticated"
  ON public.interests FOR SELECT
  TO authenticated USING (true);

-- Interests : un utilisateur peut ajouter son propre intérêt
CREATE POLICY "interests_insert_own"
  ON public.interests FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Interests : un utilisateur peut retirer son propre intérêt
CREATE POLICY "interests_delete_own"
  ON public.interests FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- ── Table multi-photos ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.item_photos (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  item_id     UUID        NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  photo_path  TEXT        NOT NULL,
  position    INTEGER     NOT NULL DEFAULT 0,
  is_cover    BOOLEAN     NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.item_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "item_photos_select_authenticated"
  ON public.item_photos FOR SELECT
  TO authenticated USING (true);

GRANT ALL PRIVILEGES ON public.item_photos TO service_role;
GRANT ALL PRIVILEGES ON public.item_photos TO authenticated;
GRANT ALL PRIVILEGES ON public.item_photos TO anon;

-- ── Migration : photos existantes → item_photos ───────────────────
-- À exécuter UNE SEULE FOIS après création de la table
-- INSERT INTO public.item_photos (item_id, photo_path, position, is_cover)
-- SELECT id, photo_path, 0, true FROM public.items WHERE photo_path IS NOT NULL;

-- ── Storage ───────────────────────────────────────────────────────

-- Bucket privé pour les photos (accès via URL signées uniquement)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'items-photos',
  'items-photos',
  false,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Lecture des photos : utilisateurs authentifiés seulement
CREATE POLICY "storage_select_authenticated"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'items-photos');

-- Upload des photos : effectué côté serveur avec le service_role key
-- (aucune policy INSERT nécessaire ici — le service_role contourne le RLS)
