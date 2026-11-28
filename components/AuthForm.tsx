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
      return setMessage('✉️ Un lien de connexion vous a été envoyé !')
    }

    if (isSignUp) {
      const { error: err } = await supabase.auth.signUp({
        email, password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      })
      setLoading(false)
      if (err) return setError(err.message)
      return setMessage('✅ Compte créé ! Connectez-vous.')
    }

    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (err) {
      setError('E-mail ou mot de passe incorrect.')
    } else if (data.session) {
      router.refresh()
      router.push('/catalogue')
    } else {
      setError('Connexion échouée.')
    }
  }

  return (
    <div className="rounded-3xl overflow-hidden shadow-2xl" style={{ background: 'rgba(255,255,255,0.97)' }}>
      {/* Onglets mode */}
      <div className="flex border-b border-gray-100">
        {(['password', 'magic'] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setError(null); setMessage(null) }}
            className={`flex-1 py-4 text-sm font-semibold transition-colors ${
              mode === m
                ? 'text-amber-700 border-b-2 border-amber-600'
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            {m === 'password' ? '🔑 Mot de passe' : '✨ Lien magique'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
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
            className="w-full border border-gray-200 rounded-2xl px-4 py-4 text-base bg-gray-50 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
          />
        </div>

        {mode === 'password' && (
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Mot de passe
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full border border-gray-200 rounded-2xl px-4 py-4 text-base bg-gray-50 focus:outline-none focus:border-amber-500 focus:bg-white transition-colors"
                style={{ paddingRight: '3.5rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}
        {message && (
          <div className="bg-green-50 border border-green-100 rounded-2xl px-4 py-3 text-sm text-green-700">
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full text-white font-bold py-4 rounded-2xl text-base transition active:scale-95 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #c2612a, #9c3a0e)' }}
        >
          {loading ? '…' : mode === 'magic' ? 'Envoyer le lien' : isSignUp ? "S'inscrire" : 'Se connecter'}
        </button>

        {mode === 'password' && (
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="w-full text-center text-sm text-gray-400 py-1"
          >
            {isSignUp ? 'Déjà inscrit ? ' : 'Pas de compte ? '}
            <span className="text-amber-700 font-semibold">{isSignUp ? 'Se connecter' : "S'inscrire"}</span>
          </button>
        )}
      </form>
    </div>
  )
}
