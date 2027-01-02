import { useEffect, useState } from 'react'

const STATUSES = ['applied', 'interview', 'offer', 'rejected']
const input = 'w-full border rounded p-2'
const options = STATUSES.map((s) => (
  <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>
))

export default function App() {
  const [token, setToken] = useState(sessionStorage.getItem('token'))
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  function logout() {
    sessionStorage.removeItem('token')
    setToken(null)
    setJobs([])
    setError('')
  }

  async function login(e) {
    e.preventDefault()
    const res = await fetch('/api/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(e.target))),
    })
    if (!res.ok) {
      return setError(res.status === 401 ? 'Wrong username or password' : 'Is Django running?')
    }
    const data = await res.json()
    sessionStorage.setItem('token', data.access)
    setToken(data.access)
    setError('')
  }

  async function api(url, method = 'GET', body) {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: body && JSON.stringify(body),
    })
    if (res.status === 401) logout()
    else setError(res.ok ? '' : 'Something went wrong')
    return res
  }

  async function addJob(e) {
    e.preventDefault()
    const form = e.target
    const res = await api('/api/jobs/', 'POST', Object.fromEntries(new FormData(form)))
    if (!res.ok) return
    const job = await res.json()
    setJobs([job, ...jobs])
    form.reset()
  }

  async function changeStatus(id, status) {
    const res = await api(`/api/jobs/${id}/`, 'PATCH', { status })
    if (!res.ok) return
    const updated = await res.json()
    setJobs(jobs.map((job) => (job.id === id ? updated : job)))
  }

  async function deleteJob(id) {
    if (!window.confirm('Delete this job?')) return
    const res = await api(`/api/jobs/${id}/`, 'DELETE')
    if (res.ok) setJobs(jobs.filter((job) => job.id !== id))
  }

  useEffect(() => {
    if (!token) return
    api('/api/jobs/').then((res) => {
      if (res.ok) res.json().then(setJobs)
    })
  }, [token])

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

  const shown = jobs.filter((job) =>
    `${job.company} ${job.role}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">My Applications</h1>
        <button onClick={logout} className="text-blue-600">Log out</button>
      </div>
      <div className="grid grid-cols-4 gap-3 mb-6">
        {STATUSES.map((status) => (
          <div key={status} className="border rounded-xl p-3 text-center shadow">
            <p className="text-2xl font-bold">{jobs.filter((job) => job.status === status).length}</p>
            <p className="capitalize text-gray-600">{status}</p>
          </div>
        ))}
      </div>

      <form onSubmit={addJob} className="border rounded-xl p-4 mb-6 shadow space-y-3">
        <input name="company" placeholder="Company" required className={input} />
        <input name="role" placeholder="Role" required className={input} />
        <select name="status" className={input}>{options}</select>
        <input name="applied_date" type="date" required className={input} />
        <textarea name="description" placeholder="Job description" className={input} />
        <button className="w-full bg-blue-600 text-white rounded p-2">Add Job</button>
      </form>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search company or role"
        className={`${input} mb-3`}
      />
      {error && <p className="text-red-600 mb-3">{error}</p>}

      {shown.map((job) => (
        <div key={job.id} className="border rounded-xl p-4 mb-3 shadow">
          <h2 className="font-semibold">{job.role}</h2>
          <p>{job.company} · {job.applied_date}</p>
          <div className="flex justify-between mt-3">
            <select
              value={job.status}
              onChange={(e) => changeStatus(job.id, e.target.value)}
              className="border rounded p-1"
            >
              {options}
            </select>
            <button onClick={() => deleteJob(job.id)} className="text-red-600">Delete</button>
          </div>
        </div>
      ))}
    </div>
  )
}