export const instant = false

import AuthForm from '@/components/AuthForm'

export default function LoginPage() {
  return (
    <main className="min-h-screen flex flex-col" style={{ background: 'linear-gradient(160deg, #3d1f0d 0%, #7c3a1e 40%, #c2612a 100%)' }}>
      {/* Zone décorative haute */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-16 pb-8">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/10 backdrop-blur-sm mb-4 text-4xl shadow-lg">
            🏡
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Vide-Maison</h1>
          <p className="mt-2 text-white/60 text-sm">
            Accès réservé aux invités
          </p>
        </div>

        <div className="w-full max-w-sm">
          <AuthForm />
        </div>
      </div>

      {/* Vague décorative basse */}
      <div className="h-24" style={{ background: 'linear-gradient(to top, #faf9f7 0%, transparent 100%)' }} />
    </main>
  )
}
