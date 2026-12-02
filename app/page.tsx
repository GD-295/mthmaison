export const instant = false

import AuthForm from '@/components/AuthForm'

export default function LoginPage() {
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-5 py-12"
      style={{ background: 'linear-gradient(160deg, #F9F6F0 0%, #EDE8DF 100%)' }}
    >
      <div className="w-full max-w-sm">

        {/* Illustration maison bretonne */}
        <div className="flex justify-center mb-6">
          <svg
            width="180" height="140"
            viewBox="0 0 180 140"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Ciel / nuage */}
            <ellipse cx="148" cy="28" rx="18" ry="10" fill="#E8E2D6" />
            <ellipse cx="162" cy="24" rx="12" ry="8" fill="#EDE8DF" />
            <ellipse cx="136" cy="26" rx="10" ry="7" fill="#EDE8DF" />

            {/* Toit ardoise */}
            <polygon points="90,8 170,60 10,60" fill="#4A5568" />
            <polygon points="90,8 170,60 155,60" fill="#3D4555" />
            {/* Lignes ardoise */}
            <line x1="90" y1="8" x2="30" y2="60" stroke="#5A6578" strokeWidth="0.6" />
            <line x1="90" y1="8" x2="50" y2="60" stroke="#5A6578" strokeWidth="0.6" />
            <line x1="90" y1="8" x2="70" y2="60" stroke="#5A6578" strokeWidth="0.6" />
            <line x1="90" y1="8" x2="110" y2="60" stroke="#5A6578" strokeWidth="0.6" />
            <line x1="90" y1="8" x2="130" y2="60" stroke="#5A6578" strokeWidth="0.6" />
            <line x1="90" y1="8" x2="150" y2="60" stroke="#5A6578" strokeWidth="0.6" />
            {/* Faîtière */}
            <line x1="90" y1="8" x2="90" y2="60" stroke="#6B7280" strokeWidth="1" />

            {/* Cheminée */}
            <rect x="118" y="18" width="12" height="22" fill="#5A6578" rx="1" />
            <rect x="116" y="16" width="16" height="5" fill="#4A5568" rx="1" />
            {/* Fumée */}
            <path d="M124 14 Q121 8 124 4 Q127 0 124 -2" stroke="#C5BFB3" strokeWidth="1.5" strokeLinecap="round" fill="none" />

            {/* Murs pierre — corps principal */}
            <rect x="10" y="58" width="160" height="80" fill="#E8E0D0" rx="2" />
            {/* Texture pierre */}
            <rect x="10" y="68" width="160" height="2" fill="#D4CCB8" opacity="0.6" />
            <rect x="10" y="80" width="160" height="2" fill="#D4CCB8" opacity="0.6" />
            <rect x="10" y="92" width="160" height="2" fill="#D4CCB8" opacity="0.6" />
            <rect x="10" y="104" width="160" height="2" fill="#D4CCB8" opacity="0.6" />
            <rect x="10" y="116" width="160" height="2" fill="#D4CCB8" opacity="0.6" />
            {/* Joints verticaux alternés */}
            <line x1="35" y1="68" x2="35" y2="70" stroke="#D4CCB8" strokeWidth="1" />
            <line x1="65" y1="68" x2="65" y2="70" stroke="#D4CCB8" strokeWidth="1" />
            <line x1="95" y1="68" x2="95" y2="70" stroke="#D4CCB8" strokeWidth="1" />
            <line x1="125" y1="68" x2="125" y2="70" stroke="#D4CCB8" strokeWidth="1" />
            <line x1="155" y1="68" x2="155" y2="70" stroke="#D4CCB8" strokeWidth="1" />
            <line x1="20" y1="80" x2="20" y2="82" stroke="#D4CCB8" strokeWidth="1" />
            <line x1="50" y1="80" x2="50" y2="82" stroke="#D4CCB8" strokeWidth="1" />
            <line x1="80" y1="80" x2="80" y2="82" stroke="#D4CCB8" strokeWidth="1" />
            <line x1="110" y1="80" x2="110" y2="82" stroke="#D4CCB8" strokeWidth="1" />
            <line x1="140" y1="80" x2="140" y2="82" stroke="#D4CCB8" strokeWidth="1" />

            {/* Fenêtre gauche */}
            <rect x="22" y="68" width="34" height="30" fill="#A8BECC" rx="2" />
            <rect x="22" y="68" width="34" height="30" fill="none" stroke="#8FA5B2" strokeWidth="1.5" rx="2" />
            {/* Volet gauche */}
            <rect x="18" y="67" width="8" height="32" fill="#6B8A6E" rx="1" />
            <line x1="22" y1="75" x2="22" y2="91" stroke="#5A7560" strokeWidth="0.8" />
            {/* Volet droit */}
            <rect x="58" y="67" width="8" height="32" fill="#6B8A6E" rx="1" />
            <line x1="62" y1="75" x2="62" y2="91" stroke="#5A7560" strokeWidth="0.8" />
            {/* Croisée */}
            <line x1="22" y1="83" x2="56" y2="83" stroke="#8FA5B2" strokeWidth="1" />
            <line x1="39" y1="68" x2="39" y2="98" stroke="#8FA5B2" strokeWidth="1" />

            {/* Fenêtre droite */}
            <rect x="124" y="68" width="34" height="30" fill="#A8BECC" rx="2" />
            <rect x="124" y="68" width="34" height="30" fill="none" stroke="#8FA5B2" strokeWidth="1.5" rx="2" />
            {/* Volet gauche */}
            <rect x="120" y="67" width="8" height="32" fill="#6B8A6E" rx="1" />
            <line x1="124" y1="75" x2="124" y2="91" stroke="#5A7560" strokeWidth="0.8" />
            {/* Volet droit */}
            <rect x="160" y="67" width="8" height="32" fill="#6B8A6E" rx="1" />
            <line x1="164" y1="75" x2="164" y2="91" stroke="#5A7560" strokeWidth="0.8" />
            {/* Croisée */}
            <line x1="124" y1="83" x2="158" y2="83" stroke="#8FA5B2" strokeWidth="1" />
            <line x1="141" y1="68" x2="141" y2="98" stroke="#8FA5B2" strokeWidth="1" />

            {/* Porte centrale */}
            <rect x="73" y="88" width="34" height="50" fill="#7A6248" rx="2" />
            <rect x="73" y="88" width="34" height="50" fill="none" stroke="#6A5238" strokeWidth="1.5" rx="2" />
            {/* Arc de porte */}
            <path d="M73 95 Q90 83 107 95" fill="#8A7258" stroke="#6A5238" strokeWidth="1" />
            {/* Panneaux porte */}
            <rect x="76" y="97" width="13" height="16" fill="none" stroke="#6A5238" strokeWidth="0.8" rx="1" />
            <rect x="91" y="97" width="13" height="16" fill="none" stroke="#6A5238" strokeWidth="0.8" rx="1" />
            <rect x="76" y="116" width="13" height="18" fill="none" stroke="#6A5238" strokeWidth="0.8" rx="1" />
            <rect x="91" y="116" width="13" height="18" fill="none" stroke="#6A5238" strokeWidth="0.8" rx="1" />
            {/* Poignée */}
            <circle cx="96" cy="115" r="2" fill="#C5A87A" />

            {/* Sol / marche */}
            <rect x="68" y="136" width="44" height="4" fill="#C8C0AE" rx="1" />

            {/* Contour mur */}
            <rect x="10" y="58" width="160" height="80" fill="none" stroke="#C8BFAA" strokeWidth="1.5" rx="2" />
          </svg>
        </div>

        {/* Branding */}
        <div className="text-center mb-8">
          <h1
            className="font-display leading-none mb-2"
            style={{ fontSize: '2rem', color: '#3D3328' }}
          >
            Vide-Maison
          </h1>
          <p className="text-sm" style={{ color: '#8C7F70' }}>Accès réservé aux invités</p>
        </div>

        <AuthForm />

      </div>
    </main>
  )
}
