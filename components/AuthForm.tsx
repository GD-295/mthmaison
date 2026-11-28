'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Mode = 'password' | 'magic'

export default function AuthForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<Mode>('password')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    // Client créé à la demande (jamais pendant le SSR)
    const supabase = createClient()

    if (mode === 'magic') {
      const { error: err } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      })
      setLoading(false)
      if (err) return setError(err.message)
      return setMessage('✉️ Vérifiez votre e-mail, un lien de connexion vous a été envoyé !')
    }

    if (isSignUp) {
      const { error: err } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      })
      setLoading(false)
      if (err) return setError(err.message)
      return setMessage('✅ Vérifiez votre e-mail pour confirmer votre inscription !')
    }

    // Connexion classique — le proxy redirige automatiquement vers /catalogue
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (err) setError('E-mail ou mot de passe incorrect.')
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      {/* Bascule mode */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-xl p-1">
        {(['password', 'magic'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setError(null); setMessage(null) }}
            className={`flex-1 py-2 text-sm rounded-lg font-medium transition ${
              mode === m ? 'bg-white shadow text-gray-900' : 'text-gray-500'
            }`}
          >
            {m === 'password' ? 'Mot de passe' : 'Lien magique'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Adresse e-mail
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="vous@exemple.fr"
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        {mode === 'password' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mot de passe
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="6 caractères minimum"
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        )}

        {error && (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
        )}
        {message && (
          <p className="text-sm text-green-700 bg-green-50 rounded-lg px-3 py-2">{message}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50"
        >
          {loading
            ? 'Chargement…'
            : mode === 'magic'
            ? 'Envoyer le lien'
            : isSignUp
            ? "S'inscrire"
            : 'Se connecter'}
        </button>
      </form>

      {mode === 'password' && (
        <p className="text-center text-sm text-gray-500 mt-4">
          {isSignUp ? 'Déjà inscrit ?' : 'Pas encore de compte ?'}{' '}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-amber-700 font-medium underline"
          >
            {isSignUp ? 'Se connecter' : "S'inscrire"}
          </button>
        </p>
      )}
    </div>
  )
}
