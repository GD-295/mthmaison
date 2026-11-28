# Vide-Maison — Guide du projet

## Stack
- **Next.js 15** · App Router · TypeScript · Tailwind CSS
- **Supabase** · Auth (email + magic link) · PostgreSQL · Storage
- **Vercel** pour le déploiement

## Architecture

```
app/
  page.tsx              → Page de connexion (publique)
  layout.tsx            → Layout racine
  catalogue/page.tsx    → Catalogue d'objets (authentifié)
  admin/page.tsx        → Espace organisateur (admin uniquement)
  auth/callback/        → Callback lien magique Supabase

components/
  AuthForm.tsx          → Formulaire connexion/inscription
  ItemGrid.tsx          → Grille d'objets avec mises à jour optimistes
  ItemCard.tsx          → Carte d'un objet + bouton intérêt
  AdminPanel.tsx        → Formulaire admin (caméra, compression, upload)

lib/
  supabase/client.ts    → Client Supabase navigateur
  supabase/server.ts    → Client Supabase serveur + client admin (service_role)
  actions.ts            → Server Actions : toggleInterest, createItem, updateItemStatus, deleteItem, signOut

types/index.ts          → Types TypeScript partagés
middleware.ts           → Protection des routes + redirection admin
supabase/schema.sql     → Tables + RLS + bucket Storage
```

## Base de données

| Table       | Colonnes principales |
|-------------|----------------------|
| `items`     | id, title, description, origine, status, photo_path, created_at |
| `interests` | id, item_id, user_id, user_email, created_at |

## Variables d'environnement (fichier `.env.local`)

Copiez `.env.example` → `.env.local` et remplissez les 4 valeurs :
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_EMAIL`

## Commandes utiles

```bash
npm run dev       # Lancer en local (http://localhost:3000)
npm run build     # Vérifier la compilation avant déploiement
npm run lint      # Vérifier le code
```

## Déploiement Vercel

1. Pousser le repo sur GitHub
2. Importer dans Vercel
3. Ajouter les 4 variables d'environnement dans Vercel > Settings > Environment Variables
4. Déployer
