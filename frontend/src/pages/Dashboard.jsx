import { useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const navigate = useNavigate()

  const logout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <h1 className="text-2xl font-bold text-indigo-700">Dashboard (coming next)</h1>
      <button onClick={logout} className="mt-4 text-red-600 underline">
        Logout
      </button>
    </div>
  )
}