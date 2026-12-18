import { useEffect, useState } from 'react'
import { ArrowDownUp, BriefcaseBusiness, Check, ChevronRight, CircleAlert, LoaderCircle, Pencil, Plus, RefreshCw, Search, Trash2, Users, X } from 'lucide-react'
import './App.css'

const emptyForm = { eid: '', name: '', age: '', salary: '', designation: '', department: '' }
const apiBase = import.meta.env.VITE_API_URL || '/api'

async function request(path, options = {}) {
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(typeof data?.detail === 'string' ? data.detail : 'Something went wrong. Please try again.')
  }
  return data
}

function initials(name) {
  return (name || '?').trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function App() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('all')
  const [sortAscending, setSortAscending] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadEmployees() {
    setLoading(true)
    setError('')
    try {
      setEmployees(await request('/employees'))
    } catch (err) {
      setError(err.message === 'Failed to fetch' ? 'Cannot connect to the employee API. Check that the backend is running.' : err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    request('/employees')
      .then((data) => { if (active) setEmployees(data) })
      .catch((err) => { if (active) setError(err.message === 'Failed to fetch' ? 'Cannot connect to the employee API. Check that the backend is running.' : err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const departments = [...new Set(employees.map((employee) => employee.department).filter(Boolean))].sort()
  const filtered = employees.filter((employee) => {
    const matchesSearch = [employee.id, employee.name, employee.designation, employee.department]
      .some((value) => String(value ?? '').toLowerCase().includes(search.toLowerCase().trim()))
    return matchesSearch && (department === 'all' || employee.department === department)
  }).sort((first, second) => (first.name || '').localeCompare(second.name || '') * (sortAscending ? 1 : -1))

  function openForm(employee) {
    setForm(employee ? {
      eid: employee.id, name: employee.name ?? '', age: employee.age ?? '', salary: employee.salary ?? '',
      designation: employee.designation ?? '', department: employee.department ?? '',
    } : emptyForm)
    setFormError('')
    setModal({ type: employee ? 'edit' : 'add', employee })
  }

  async function saveEmployee(event) {
    event.preventDefault()
    setSaving(true)
    setFormError('')
    try {
      const payload = { ...form, eid: Number(form.eid), age: Number(form.age), salary: Number(form.salary), name: form.name.trim(), designation: form.designation.trim(), department: form.department.trim() || null }
      if (!payload.name || !payload.designation) throw new Error('Name and designation are required.')
      await request(modal.type === 'add' ? '/employees' : `/employees/${modal.employee.id}`, {
        method: modal.type === 'add' ? 'POST' : 'PUT', body: JSON.stringify(payload),
      })
      setModal(null)
      setNotice(modal.type === 'add' ? 'Employee added successfully.' : 'Employee updated successfully.')
      await loadEmployees()
    } catch (err) {
      setFormError(err.message === 'Failed to fetch' ? 'Cannot connect to the employee API.' : err.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteEmployee() {
    setSaving(true)
    setFormError('')
    try {
      await request(`/employees/${modal.employee.id}`, { method: 'DELETE' })
      setModal(null)
      setNotice('Employee removed successfully.')
      await loadEmployees()
    } catch (err) {
      setFormError(err.message === 'Failed to fetch' ? 'Cannot connect to the employee API.' : err.message)
    } finally {
      setSaving(false)
    }
  }

  function changeField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><span></span><span></span><span></span><span></span></div><div><strong>people<span> / </span>desk</strong><small>EMPLOYEE MANAGEMENT</small></div></div>
        <div className="nav-label">WORKSPACE</div>
        <div className="nav-item"><Users size={18} /><span>Employees</span><ChevronRight size={15} /></div>
        <div className="sidebar-bottom"><div className="sidebar-icon"><BriefcaseBusiness size={17} /></div><div><strong>People workspace</strong><small>Employee directory</small></div></div>
      </aside>
      <main className="main">
        <header className="topbar"><div className="breadcrumb">Workspace <ChevronRight size={14} /> <span>Employees</span></div><div className="topbar-right"><span className="status-dot"></span> PEOPLE OPERATIONS</div></header>
        <div className="content">
          <div className="page-heading"><div><div className="eyebrow"><span></span> PEOPLE DIRECTORY</div><h1>Employees<span>.</span></h1><p>Manage your people, all in one place.</p></div><button className="button primary" onClick={() => openForm()}><Plus size={17} /> Add employee</button></div>
          <div className="overview"><div className="overview-icon"><Users size={21} /></div><div><span className="overview-label">TOTAL EMPLOYEES</span><div className="overview-number">{loading ? '--' : employees.length}<span> people</span></div></div><div className="overview-divider"></div><div className="overview-note"><span className="mini-dot"></span> {departments.length} {departments.length === 1 ? 'department' : 'departments'}</div><div className="overview-decoration">01 <span>/</span> DIRECTORY</div></div>
          <section className="directory" aria-label="Employee directory">
            <div className="section-heading"><div><div className="section-kicker">YOUR TEAM</div><h2>Employee directory <span>{loading ? '--' : filtered.length}</span></h2></div><button className="icon-button refresh" title="Refresh employees" aria-label="Refresh employees" onClick={loadEmployees} disabled={loading}><RefreshCw size={17} /></button></div>
            <div className="toolbar"><div className="search-box"><Search size={17} /><input aria-label="Search employees" placeholder="Search by name, ID, or role..." value={search} onChange={(event) => setSearch(event.target.value)} />{search && <button className="clear-search" aria-label="Clear search" onClick={() => setSearch('')}><X size={15} /></button>}</div><select aria-label="Filter by department" value={department} onChange={(event) => setDepartment(event.target.value)}><option value="all">All departments</option>{departments.map((item) => <option key={item} value={item}>{item}</option>)}</select></div>
            {notice && <div className="notice" role="status"><Check size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message"><X size={15} /></button></div>}
            {error && <div className="error-banner" role="alert"><CircleAlert size={17} />{error}<button onClick={loadEmployees}>Retry</button></div>}
            <div className="table-wrap"><table><thead><tr><th><button className="sort-button" onClick={() => setSortAscending(!sortAscending)}>EMPLOYEE <ArrowDownUp size={13} /></button></th><th>EMPLOYEE ID</th><th>DESIGNATION</th><th>DEPARTMENT</th><th>AGE</th><th>SALARY</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
              {!loading && !error && filtered.map((employee) => <tr key={employee.id}><td><div className="employee-cell"><div className="avatar">{initials(employee.name)}</div><div><strong>{employee.name || 'Unnamed employee'}</strong><small>Team member</small></div></div></td><td className="id-cell">#{employee.id}</td><td>{employee.designation || <span className="muted">Not specified</span>}</td><td>{employee.department ? <span className="department-tag"><span></span>{employee.department}</span> : <span className="muted">Not specified</span>}</td><td>{employee.age ?? <span className="muted">--</span>}</td><td className="salary">{employee.salary == null ? '--' : Number(employee.salary).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td><td><div className="actions"><button className="icon-button" title="Edit employee" aria-label={`Edit ${employee.name || employee.id}`} onClick={() => openForm(employee)}><Pencil size={16} /></button><button className="icon-button delete-icon" title="Delete employee" aria-label={`Delete ${employee.name || employee.id}`} onClick={() => { setFormError(''); setModal({ type: 'delete', employee }) }}><Trash2 size={16} /></button></div></td></tr>)}
            </tbody></table></div>
            {loading && <div className="empty-state"><LoaderCircle className="spinner" size={22} /><strong>Loading employees</strong></div>}
            {!loading && !error && filtered.length === 0 && <div className="empty-state"><div className="empty-icon"><Users size={22} /></div><strong>{employees.length ? 'No matching employees' : 'No employees yet'}</strong><p>{employees.length ? 'Try another search or department.' : 'Add your first employee to get started.'}</p>{!employees.length && <button className="text-button" onClick={() => openForm()}>Add an employee <ChevronRight size={15} /></button>}</div>}
            <div className="table-footer"><span>Showing <strong>{filtered.length}</strong> of <strong>{employees.length}</strong> employees</span><span>EMPLOYEE DIRECTORY</span></div>
          </section>
          <footer className="page-footer"><span>PEOPLE / DESK</span><span>Made for the people behind the work.</span></footer>
        </div>
      </main>
      {modal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setModal(null) }}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-header"><div><div className="section-kicker">EMPLOYEE DIRECTORY</div><h2 id="modal-title">{modal.type === 'add' ? 'Add employee' : modal.type === 'edit' ? 'Edit employee' : 'Remove employee'}</h2></div><button className="icon-button" aria-label="Close dialog" onClick={() => setModal(null)} disabled={saving}><X size={20} /></button></div>
        {modal.type === 'delete' ? <div className="modal-body"><p>Remove <strong>{modal.employee.name || `employee #${modal.employee.id}`}</strong> from the directory? This action cannot be undone.</p>{formError && <div className="form-error" role="alert">{formError}</div>}<div className="modal-actions"><button className="button secondary" onClick={() => setModal(null)} disabled={saving}>Cancel</button><button className="button danger" onClick={deleteEmployee} disabled={saving}>{saving ? 'Removing...' : 'Remove employee'}</button></div></div> : <form onSubmit={saveEmployee}><div className="modal-body"><div className="form-grid"><label>Employee ID <span>*</span><input name="eid" type="number" min="1" max="2147483647" step="1" required disabled={modal.type === 'edit'} value={form.eid} onChange={changeField} placeholder="e.g. 1001" /></label><label>Full name <span>*</span><input name="name" maxLength="100" required value={form.name} onChange={changeField} placeholder="e.g. Alex Morgan" /></label><label>Age <span>*</span><input name="age" type="number" min="0" max="2147483647" step="1" required value={form.age} onChange={changeField} placeholder="e.g. 28" /></label><label>Salary <span>*</span><input name="salary" type="number" min="0" max="99999999.99" step="0.01" required value={form.salary} onChange={changeField} placeholder="e.g. 50000.00" /></label><label>Designation <span>*</span><input name="designation" maxLength="50" required value={form.designation} onChange={changeField} placeholder="e.g. Software Engineer" /></label><label>Department<input name="department" maxLength="50" value={form.department} onChange={changeField} placeholder="e.g. Engineering" /></label></div>{formError && <div className="form-error" role="alert">{formError}</div>}<div className="modal-actions"><button type="button" className="button secondary" onClick={() => setModal(null)} disabled={saving}>Cancel</button><button type="submit" className="button primary" disabled={saving}>{saving ? 'Saving...' : modal.type === 'add' ? 'Add employee' : 'Save changes'}</button></div></div></form>}
      </div></div>}
    </div>
  )
}

export default App