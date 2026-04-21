import { useState, useEffect } from 'react'
import { studentsApi, coursesApi, getErrorMessage } from '../../services/api'
import { X, Loader2, User, Mail, BookOpen, Calendar, BarChart2, Phone } from 'lucide-react'
import toast from 'react-hot-toast'

const YEARS = [1, 2, 3, 4, 5, 6]
const STATUSES = ['ACTIVE', 'INACTIVE', 'GRADUATED']

export default function StudentModal({ student, onClose, onSaved }) {
  const isEdit = !!student
  const [form, setForm] = useState({
    name: student?.name || '',
    email: student?.email || '',
    courseId: student?.courseId || '',
    year: student?.year || 1,
    marks: student?.marks ?? '',
    phone: student?.phone || '',
    status: student?.status || 'ACTIVE',
  })
  const [courses, setCourses] = useState([])
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    coursesApi.getAll().then(res => setCourses(res.data.data || [])).catch(() => {})
  }, [])

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }))
    setErrors(e => ({ ...e, [key]: '' }))
  }

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!form.email.trim()) errs.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email'
    if (!form.courseId) errs.courseId = 'Course is required'
    if (!form.year) errs.year = 'Year is required'
    if (form.marks === '' || form.marks === null) errs.marks = 'Marks are required'
    else if (Number(form.marks) < 0 || Number(form.marks) > 100) errs.marks = 'Marks must be 0–100'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    const payload = { ...form, courseId: Number(form.courseId), marks: Number(form.marks) }
    try {
      if (isEdit) {
        await studentsApi.update(student.id, payload)
        toast.success('Student updated successfully')
      } else {
        await studentsApi.create(payload)
        toast.success('Student added successfully')
      }
      onSaved()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink-800">
          <div>
            <h2 className="font-display font-bold text-ink-50">
              {isEdit ? 'Edit Student' : 'Add Student'}
            </h2>
            <p className="text-xs text-ink-500 mt-0.5">
              {isEdit ? `Editing ${student.name}` : 'Fill in the details below'}
            </p>
          </div>
          <button onClick={onClose} className="text-ink-500 hover:text-ink-200 transition-colors p-1">
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* Name + Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
                <input
                  className={`input pl-9 ${errors.name ? 'border-coral-500' : ''}`}
                  placeholder="Aarav Sharma"
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                />
              </div>
              {errors.name && <p className="text-xs text-coral-400 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="input-label">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
                <input
                  className={`input pl-9 ${errors.email ? 'border-coral-500' : ''}`}
                  type="email"
                  placeholder="aarav@email.com"
                  value={form.email}
                  onChange={e => set('email', e.target.value)}
                />
              </div>
              {errors.email && <p className="text-xs text-coral-400 mt-1">{errors.email}</p>}
            </div>
          </div>

          {/* Course */}
          <div>
            <label className="input-label">Course</label>
            <div className="relative">
              <BookOpen size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
              <select
                className={`input pl-9 appearance-none ${errors.courseId ? 'border-coral-500' : ''}`}
                value={form.courseId}
                onChange={e => set('courseId', e.target.value)}
              >
                <option value="">Select a course…</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            {errors.courseId && <p className="text-xs text-coral-400 mt-1">{errors.courseId}</p>}
          </div>

          {/* Year + Marks */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Year</label>
              <div className="relative">
                <Calendar size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
                <select
                  className={`input pl-9 appearance-none ${errors.year ? 'border-coral-500' : ''}`}
                  value={form.year}
                  onChange={e => set('year', Number(e.target.value))}
                >
                  {YEARS.map(y => (
                    <option key={y} value={y}>Year {y}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="input-label">Marks (%)</label>
              <div className="relative">
                <BarChart2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
                <input
                  className={`input pl-9 ${errors.marks ? 'border-coral-500' : ''}`}
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  placeholder="85.5"
                  value={form.marks}
                  onChange={e => set('marks', e.target.value)}
                />
              </div>
              {errors.marks && <p className="text-xs text-coral-400 mt-1">{errors.marks}</p>}
            </div>
          </div>

          {/* Phone + Status */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="input-label">Phone (optional)</label>
              <div className="relative">
                <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
                <input
                  className="input pl-9"
                  placeholder="+91-9876543210"
                  value={form.phone}
                  onChange={e => set('phone', e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="input-label">Status</label>
              <select
                className="input appearance-none"
                value={form.status}
                onChange={e => set('status', e.target.value)}
              >
                {STATUSES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-ink-800">
          <button onClick={onClose} className="btn-secondary" disabled={loading}>
            Cancel
          </button>
          <button onClick={handleSubmit} className="btn-primary" disabled={loading}>
            {loading ? <Loader2 size={15} className="animate-spin" /> : null}
            {isEdit ? 'Save Changes' : 'Add Student'}
          </button>
        </div>
      </div>
    </div>
  )
}
