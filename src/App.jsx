import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

// 1. Definisikan rute di luar agar statis (Meniru App.kt)
const DESTINATIONS = {
  WELCOME: 'welcome',
  ADD_ACCOUNT: 'add_account',
  TASK_LIST: 'task_list',
};

export default function App() {
  // --- STATE MANAGEMENT ---
  const [session, setSession] = useState(null)
  const [currentDestination, setCurrentDestination] = useState(null) // Loading state
  const [loading, setLoading] = useState(false)
  
  // State untuk Auth
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  
  // State untuk CRUD
  const [todos, setTodos] = useState([])
  const [title, setTitle] = useState('')

  // --- LOGIKA NAVIGASI & AUTH (Meniru App.kt) ---
  useEffect(() => {
    // Cek session saat pertama kali buka
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setCurrentDestination(session ? DESTINATIONS.TASK_LIST : DESTINATIONS.WELCOME)
    })

    // Pantau perubahan login/logout
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setCurrentDestination(session ? DESTINATIONS.TASK_LIST : DESTINATIONS.WELCOME)
    })

    return () => subscription.unsubscribe()
  }, [])

  // --- LOGIKA CRUD (Database) ---
  useEffect(() => {
    if (session) fetchTodos()
  }, [session])

  async function fetchTodos() {
    const { data } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false })
    setTodos(data || [])
  }

  async function handleAdd(e) {
    e.preventDefault()
    if (!title.trim() || !session) return
    
    setLoading(true)
    const { error } = await supabase.from('todos').insert({
      user_id: session.user.id, // Pastikan user_id masuk agar RLS aman
      title: title,
      created_at: Date.now(),
      completed_at: 0
    })
    
    if (!error) {
      setTitle('')
      fetchTodos()
    }
    setLoading(false)
  }

  async function handleToggle(id, currentStatus) {
    const { error } = await supabase
      .from('todos')
      .update({ completed_at: currentStatus === 0 ? Date.now() : 0 })
      .eq('id', id)
    if (!error) fetchTodos()
  }

  async function handleDelete(id) {
    const { error } = await supabase.from('todos').delete().eq('id', id)
    if (!error) fetchTodos()
  }

  // --- FUNGSI AUTH ---
  async function handleSignUp(e) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signUp({ email, password })
    if (error) alert(error.message)
    else alert('Cek email Anda untuk konfirmasi!')
    setLoading(false)
  }

  async function handleSignIn(e) {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) alert(error.message)
    setLoading(false)
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  // Tampilan Loading Awal
  if (currentDestination === null) {
    return <div style={{ padding: '20px' }}>Inisialisasi Tasks...</div>
  }

  return (
    <div className='task-theme' style={{ minHeight: '100vh', backgroundColor: '#f5f5f5', fontFamily: 'sans-serif' }}>
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '40px 20px' }}>
        
        {/* --- 1. HALAMAN WELCOME --- */}
        {currentDestination === DESTINATIONS.WELCOME && (
          <section style={{ textAlign: 'center', marginTop: '50px' }}>
            <h1>Welcome to Tasks</h1>
            <p>Aplikasi pengelola tugas sederhana namun perkasa.</p>
            <button 
              onClick={() => setCurrentDestination(DESTINATIONS.ADD_ACCOUNT)}
              style={{ padding: '10px 20px', fontSize: '1rem', cursor: 'pointer', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px' }}
            >
              Get Started
            </button>
          </section>
        )}

        {/* --- 2. HALAMAN LOGIN (ADD_ACCOUNT) --- */}
        {currentDestination === DESTINATIONS.ADD_ACCOUNT && (
          <section style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '12px', backgroundColor: 'white' }}>
            <button onClick={() => setCurrentDestination(DESTINATIONS.WELCOME)} style={{ marginBottom: '20px' }}>
              ← Kembali
            </button>
            <h2>Masuk atau Daftar</h2>
            <form style={{ display: 'grid', gap: '12px' }}>
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '10px' }} />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: '10px' }} />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={handleSignIn} disabled={loading} style={{ flex: 1, padding: '10px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '6px' }}>
                  Login
                </button>
                <button type="button" onClick={handleSignUp} disabled={loading} style={{ flex: 1, padding: '10px', border: '1px solid #3b82f6', borderRadius: '6px' }}>
                  Daftar
                </button>
              </div>
            </form>
          </section>
        )}

        {/* --- 3. HALAMAN UTAMA (TASK_LIST + CRUD) --- */}
        {currentDestination === DESTINATIONS.TASK_LIST && (
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h1>My Tasks</h1>
              <button onClick={handleSignOut} style={{ color: 'red', border: '1px solid red', padding: '5px 10px', borderRadius: '5px', background: 'none', cursor: 'pointer' }}>
                Logout
              </button>
            </div>

            <p style={{ color: '#666' }}>Login sebagai: <strong>{session?.user?.email}</strong></p>

            <form onSubmit={handleAdd} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <input 
                type="text" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="Tulis tugas baru..."
                style={{ flex: 1, padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
              />
              <button type="submit" disabled={loading} style={{ padding: '10px 20px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px' }}>
                {loading ? '...' : 'Tambah'}
              </button>
            </form>

            <ul style={{ listStyle: 'none', padding: 0 }}>
              {todos.map(todo => (
                <li key={todo.id} style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  padding: '12px',
                  borderBottom: '1px solid #eee',
                  background: '#fff',
                  borderRadius: '8px',
                  marginBottom: '8px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}>
                  <span 
                    onClick={() => handleToggle(todo.id, todo.completed_at)}
                    style={{ 
                      cursor: 'pointer',
                      flex: 1,
                      textDecoration: todo.completed_at > 0 ? 'line-through' : 'none',
                      color: todo.completed_at > 0 ? '#aaa' : '#000'
                    }}
                  >
                    {todo.title}
                  </span>
                  <button onClick={() => handleDelete(todo.id)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>
                    ×
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </div>
  )
}