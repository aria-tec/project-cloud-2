import { useEffect, useState, useMemo } from 'react'
import { supabase } from './lib/supabase'

// 1. DESTINATIONS tetap di luar agar statis seperti NavKey di App.kt
const DESTINATIONS = {
  WELCOME: 'welcome',
  ADD_ACCOUNT: 'add_account',
  TASK_LIST: 'task_list',
  SETTINGS: 'settings',
  LINK_DESKTOP: 'link_desktop',
  DESKTOP_PRO: 'desktop_pro'
};

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentDestination, setCurrentDestination] = useState(null) // Mulai dengan null untuk loading

  // Padanan uriHandler di App.kt (Sudah diperbaiki penulisan string-nya)
  const openUrl = useMemo(() => {
    return (url) => {
      const normalized = url.includes('://') ? url : `https://${url}`;
      window.open(normalized, '_blank');
    };
  }, []);
  
  const configuration = useMemo(() => ({
    isLibre: false,
    supportsBackupImport: true
  }), [])

  // Logika Auth: Menentukan rute berdasarkan session (Padanan hasAccount di App.kt)
  useEffect(() => {
    const initApp = async () => {
      const { data } = await supabase.auth.getSession()
      setSession(data.session)

      if (data.session) {
        setCurrentDestination(DESTINATIONS.TASK_LIST)
      }
      setLoading(false) // Selesai loading, mirip 'if (hasAccount == null) return'
    }
    initApp()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (!nextSession) setCurrentDestination(DESTINATIONS.WELCOME)
    })

    return () => subscription.unsubscribe();
  }, []);

  // Tampilkan loading jika status auth belum ditentukan
  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <p>Inisialisasi Tasks...</p>
      </div>
    )
  }

  return (
    <div className='task-theme' style={{ minHeight: '100vh', backgroundColor: 'var(--bg-color)' }}>
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '40px 20px' }}>
        
        {/* --- NavDisplay: Render konten berdasarkan tujuan saat ini --- */}
        
        {currentDestination === DESTINATIONS.WELCOME && (
          <section>
            <h1>Welcome to Tasks</h1>
            <p>Inspirasi dari Tasks.org</p>
            <button onClick={() => setCurrentDestination(DESTINATIONS.ADD_ACCOUNT)}>
              Get Started
            </button>
          </section>
        )}

        {currentDestination === DESTINATIONS.ADD_ACCOUNT && (
          <section>
            <h1>Add Account</h1>
            <p>Silakan Login atau Register</p>
            <button onClick={() => setCurrentDestination(DESTINATIONS.WELCOME)}>Back</button>
            {/* Form Login Anda akan diletakkan di sini nanti */}
          </section>
        )}

        {currentDestination === DESTINATIONS.TASK_LIST && (
          <section>
            <h1>Your Task List</h1>
            <p>Login sebagai: {session?.user?.email}</p>
            <button onClick={() => supabase.auth.signOut()}>Logout</button>
          </section>
        )}

      </main>
    </div>
  );
}