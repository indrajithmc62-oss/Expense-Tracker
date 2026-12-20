import { useEffect, useState } from 'react'
import api from './api'

export default function App() {
  const [status, setStatus] = useState('Checking backend...')

  useEffect(() => {
    api
      .get('/openapi.json')
      .then(() => setStatus('Backend connected ✅'))
      .catch(() => setStatus('Cannot reach backend ❌'))
  }, [])

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-indigo-600 to-violet-700">
      <h1 className="text-3xl font-bold text-white">{status}</h1>
    </div>
  )
}