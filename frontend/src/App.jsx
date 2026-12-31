import { useEffect, useState } from 'react'

export default function App() {
  const [token, setToken] = useState(sessionStorage.getItem('token'))
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState('')

  function logout() {
    sessionStorage.removeItem('token')
    setToken(null)
    setJobs([])
    setError('')
  }

  async function login(e) {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.target))
    const res = await fetch('/api/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) {
      setError(res.status === 401 ? 'Wrong username or password' : 'Is Django running?')
      return
    }
    const data = await res.json()
    sessionStorage.setItem('token', data.access)
    setToken(data.access)
    setError('')
  }

  async function addJob(e) {
    e.preventDefault()
    const form = e.target
    const res = await fetch('/api/jobs/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    })
    if (res.status === 401) return logout()
    if (!res.ok) return setError('Could not save the job')
    const job = await res.json()
    setJobs([job, ...jobs])
    setError('')
    form.reset()
  }

  useEffect(() => {
    if (!token) return
    fetch('/api/jobs/', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (res.status === 401) return logout()
        if (res.ok) return res.json().then(setJobs)
      })
  }, [token])

  const input = 'w-full border rounded p-2'

  if (!token) {
    return (
      <form onSubmit={login} className="max-w-sm mx-auto mt-24 p-6 border rounded-xl shadow space-y-4">
        <h1 className="text-2xl font-bold">Job Tracker</h1>
        <input name="username" placeholder="Username" required className={input} />
        <input name="password" type="password" placeholder="Password" required className={input} />
        {error && <p className="text-red-600">{error}</p>}
        <button className="w-full bg-blue-600 text-white rounded p-2">Log in</button>
      </form>
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">My Applications</h1>
        <button onClick={logout} className="text-blue-600">Log out</button>
      </div>

      <form onSubmit={addJob} className="border rounded-xl p-4 mb-6 shadow space-y-3">
        <input name="company" placeholder="Company" required className={input} />
        <input name="role" placeholder="Role" required className={input} />
        <select name="status" className={input}>
          <option value="applied">Applied</option>
          <option value="interview">Interview</option>
          <option value="offer">Offer</option>
          <option value="rejected">Rejected</option>
        </select>
        <input name="applied_date" type="date" required className={input} />
        <textarea name="description" placeholder="Job description" className={input} />
        {error && <p className="text-red-600">{error}</p>}
        <button className="w-full bg-blue-600 text-white rounded p-2">Add Job</button>
      </form>

      {jobs.map((job) => (
        <div key={job.id} className="border rounded-xl p-4 mb-3 shadow">
          <h2 className="font-semibold">{job.role}</h2>
          <p>{job.company} · {job.status} · {job.applied_date}</p>
        </div>
      ))}
    </div>
  )
}