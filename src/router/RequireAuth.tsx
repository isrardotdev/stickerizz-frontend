import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAppSelector } from '../store/hooks'

const MOBILE_BREAKPOINT = 768

type RequireAuthProps = {
  children: ReactNode
}

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < MOBILE_BREAKPOINT)

  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  return isMobile
}

const MobileGate = ({ name }: { name: string | null }) => {
  const greeting = name ? `Hi ${name.split(' ')[0]},` : 'Hi there,'

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100dvh',
        padding: '2rem',
        textAlign: 'center',
        background: '#0f0f0f',
        color: '#fff',
        fontFamily: 'sans-serif',
      }}
    >
      <svg
        width="56"
        height="56"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#888"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ marginBottom: '1.5rem' }}
      >
        <rect x="4" y="3" width="16" height="18" rx="2" ry="2" />
        <line x1="9" y1="21" x2="15" y2="21" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.75rem' }}>
        {greeting} we're still tuning things up here
      </h1>
      <p style={{ fontSize: '0.95rem', color: '#aaa', maxWidth: '320px', lineHeight: 1.6 }}>
        Stickerizz's design tools are built for a bigger canvas. We're actively working on a mobile
        experience — until then, please hop onto a laptop or desktop to get the full experience.
      </p>
    </div>
  )
}

const RequireAuth = ({ children }: RequireAuthProps) => {
  const location = useLocation()
  const { user, status } = useAppSelector((state) => state.auth)
  const isMobile = useIsMobile()

  const isAuthed = Boolean(user) && status === 'authenticated'

  if (!user && status !== 'loading') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!isAuthed || !user) {
    return <div className="p-6 text-sm text-slate-300">Loading...</div>
  }

  if (isMobile) {
    return <MobileGate name={user.name} />
  }

  return children
}

export default RequireAuth
