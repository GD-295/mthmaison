'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    const supabase = createClient()

    if (mode === 'magic') {
      const { error: err } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      })
      setLoading(false)
      if (err) return setError(err.message)
      return setMessage('✉️ Un lien de connexion vous a été envoyé par e-mail !')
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

    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (err) {
      setError(`Erreur : ${err.message}`)
    } else if (data.session) {
      router.refresh()
      router.push('/catalogue')
    } else {
      setError('Connexion échouée — aucune session reçue.')
    }
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
      {/* Bascule mode */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-2xl p-1">
        {(['password', 'magic'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setError(null); setMessage(null) }}
            className={`flex-1 py-3 text-sm rounded-xl font-medium transition ${
              mode === m ? 'bg-white shadow text-gray-900' : 'text-gray-500'
            }`}
          >
            {m === 'password' ? '🔑 Mot de passe' : '✨ Lien magique'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* E-mail */}
        <div>
          <label className="block text-base font-medium text-gray-700 mb-2">
            Adresse e-mail
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="vous@exemple.fr"
            autoComplete="email"
            inputMode="email"
            className="w-full border-2 border-gray-200 rounded-2xl px-5 py-4 text-lg focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Mot de passe */}
        {mode === 'password' && (
          <div>
            <label className="block text-base font-medium text-gray-700 mb-2">
              Mot de passe
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Votre mot de passe"
                autoComplete="current-password"
                className="w-full border-2 border-gray-200 rounded-2xl px-5 py-4 text-lg focus:outline-none focus:border-amber-500"
                style={{ paddingRight: '4rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl leading-none"
                tabIndex={-1}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
        )}

        {/* Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {message && (
          <div className="bg-green-50 border border-green-200 rounded-2xl px-4 py-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* Bouton principal */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold py-5 text-lg rounded-2xl transition disabled:opacity-50"
        >
          {loading
            ? 'Connexion…'
            : mode === 'magic'
            ? 'Envoyer le lien'
            : isSignUp
            ? "S'inscrire"
            : 'Se connecter'}
        </button>
      </form>

      {/* Basculer inscription / connexion */}
      {mode === 'password' && (
        <button
          onClick={() => setIsSignUp(!isSignUp)}
          className="w-full text-center text-sm text-gray-500 mt-5 py-2"
        >
          {isSignUp ? 'Déjà inscrit ? ' : 'Pas encore de compte ? '}
          <span className="text-amber-700 font-semibold underline">
            {isSignUp ? 'Se connecter' : "S'inscrire"}
          </span>
        </button>
      )}
    </div>
  )
}
