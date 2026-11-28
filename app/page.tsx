export const instant = false

import AuthForm from '@/components/AuthForm'

export default function LoginPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-amber-50 to-white">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🏡</div>
          <h1 className="text-3xl font-bold text-amber-900">Vide-Maison</h1>
          <p className="mt-2 text-gray-500 text-sm">
            Connectez-vous pour accéder au catalogue
          </p>
        </div>
        <AuthForm />
      </div>
    </main>
  )
}
