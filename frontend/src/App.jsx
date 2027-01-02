import '@google/model-viewer'
import { useEffect, useState } from 'react'

const STATUSES = ['applied', 'interview', 'offer', 'rejected']
const COLORS = {
  applied: 'bg-blue-50 text-blue-800 border-blue-300',
  interview: 'bg-amber-50 text-amber-800 border-amber-300',
  offer: 'bg-emerald-50 text-emerald-800 border-emerald-300',
  rejected: 'bg-rose-50 text-rose-800 border-rose-300',
}
const input =
  'w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500'
const button =
  'w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg p-2.5 transition-colors'
const card = 'bg-white border border-slate-200 rounded-2xl shadow-sm'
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
      <div className="min-h-screen bg-indigo-950 flex items-center justify-center p-4">
        <form onSubmit={login} className={`${card} w-full max-w-sm p-8 space-y-4`}>
          <h1 className="text-3xl font-bold text-slate-900">Job Tracker</h1>
          <p className="text-slate-600">Log in to see your applications.</p>
          <input name="username" placeholder="Username" required className={input} />
          <input name="password" type="password" placeholder="Password" required className={input} />
          {error && <p className="text-rose-700">{error}</p>}
          <button className={button}>Log in</button>
        </form>
      </div>
    )
  }

  const shown = jobs.filter((job) =>
    `${job.company} ${job.role}`.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="bg-indigo-950 text-white">
        <div className="max-w-5xl mx-auto flex justify-between items-center px-6 py-4">
          <h1 className="text-2xl font-bold">Job Tracker</h1>
          <button onClick={logout} className="border border-indigo-300 rounded-lg px-4 py-1.5 hover:bg-indigo-800">
            Log out
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
      
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {STATUSES.map((status) => (
  <div key={status} className={`border-2 rounded-2xl p-4 ${COLORS[status]}`}>
    <p className="text-4xl font-bold">{jobs.filter((job) => job.status === status).length}</p>
    <p className="capitalize font-medium">{status}</p>
    {{ applied: 'plane', interview: 'laptop', offer: 'trophy' }[status] && (
  <model-viewer
  src={'/models/' + { applied: 'plane', interview: 'laptop-small', offer: 'trophy' }[status] + '.glb'}
    alt={status}
    auto-rotate="true"
    auto-rotate-delay="0"
    rotation-per-second="45deg"
    interaction-prompt="none"
    environment-image="neutral"
    style={{ width: '100%', height: '100px', pointerEvents: 'none', '--progress-bar-color': 'transparent' }}
  />
)}

    
    </div>
  ))}
  
        </div>

        {error && <p className="text-rose-700 mb-3">{error}</p>}

        <div className="grid md:grid-cols-[320px_1fr] gap-6 items-start">
          <form onSubmit={addJob} className={`${card} p-5 space-y-3`}>
            <h2 className="text-lg font-semibold">Add a job</h2>
            <input name="company" placeholder="Company" required className={input} />
            <input name="role" placeholder="Role" required className={input} />
            <select name="status" className={input}>{options}</select>
            <input name="applied_date" type="date" required className={input} />
            <textarea name="description" placeholder="Job description" rows="3" className={input} />
            <button className={button}>Add Job</button>
          </form>

          <section>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company or role"
              className={`${input} mb-3`}
            />
            {shown.length === 0 && (
              <p className="text-center text-slate-600 py-10">
                {jobs.length === 0 ? 'No jobs yet. Add your first application.' : 'No jobs match your search.'}
              </p>
            )}
            {shown.map((job) => (
              <div key={job.id} className={`${card} p-5 mb-3 hover:shadow-md transition-shadow`}>
                <h3 className="text-lg font-semibold">{job.role}</h3>
                <p className="text-slate-600">{job.company}</p>
                <p className="text-sm text-slate-500">Applied on {job.applied_date}</p>
                <div className="flex justify-between items-center mt-3">
                  <select
                    value={job.status}
                    onChange={(e) => changeStatus(job.id, e.target.value)}
                    className={`border rounded-full px-3 py-1 font-medium ${COLORS[job.status]}`}
                  >
                    {options}
                  </select>
                  <button onClick={() => deleteJob(job.id)} className="text-rose-700 hover:underline">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </section>
        </div>
      </main>
    </div>
  )
}