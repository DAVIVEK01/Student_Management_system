import { useState, useEffect, useCallback } from 'react'
import { studentsApi, getErrorMessage } from '../../services/api'
import StudentModal from './StudentModal'
import DeleteModal from './DeleteModal'
import {
  Plus, Search, Filter, Edit2, Trash2,
  ChevronLeft, ChevronRight, X, SlidersHorizontal,
  Users, Loader2
} from 'lucide-react'
import clsx from 'clsx'

const GRADE = (m) => {
  if (m >= 90) return { label: 'A', cls: 'grade-a' }
  if (m >= 75) return { label: 'B', cls: 'grade-b' }
  if (m >= 60) return { label: 'C', cls: 'text-yellow-400' }
  if (m >= 45) return { label: 'D', cls: 'text-orange-400' }
  return { label: 'F', cls: 'grade-f' }
}

const STATUS_CLS = {
  ACTIVE: 'badge-active',
  INACTIVE: 'badge-inactive',
  GRADUATED: 'badge-graduated',
}

export default function StudentsPage() {
  const [students, setStudents] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Filters
  const [search, setSearch] = useState('')
  const [filterYear, setFilterYear] = useState('')
  const [filterCourse, setFilterCourse] = useState('')
  const [filterMinMarks, setFilterMinMarks] = useState('')
  const [filterMaxMarks, setFilterMaxMarks] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [searchInput, setSearchInput] = useState('')

  // Modals
  const [showAdd, setShowAdd] = useState(false)
  const [editStudent, setEditStudent] = useState(null)
  const [deleteStudent, setDeleteStudent] = useState(null)

  const PAGE_SIZE = 10

  const fetchStudents = useCallback(() => {
    setLoading(true)
    setError('')
    const params = {
      page,
      size: PAGE_SIZE,
      ...(search && { search }),
      ...(filterYear && { year: filterYear }),
      ...(filterCourse && { course: filterCourse }),
      ...(filterMinMarks && { minMarks: filterMinMarks }),
      ...(filterMaxMarks && { maxMarks: filterMaxMarks }),
    }
    studentsApi.getAll(params)
      .then(res => {
        const data = res.data.data
        setStudents(data.content || [])
        setTotal(data.totalElements || 0)
      })
      .catch(err => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [page, search, filterYear, filterCourse, filterMinMarks, filterMaxMarks])

  useEffect(() => { fetchStudents() }, [fetchStudents])

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput)
      setPage(0)
    }, 400)
    return () => clearTimeout(t)
  }, [searchInput])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  const clearFilters = () => {
    setSearchInput('')
    setFilterYear('')
    setFilterCourse('')
    setFilterMinMarks('')
    setFilterMaxMarks('')
    setPage(0)
  }

  const hasActiveFilters = filterYear || filterCourse || filterMinMarks || filterMaxMarks

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-50">Students</h1>
          <p className="text-ink-500 text-sm mt-0.5">
            {total.toLocaleString()} student{total !== 1 ? 's' : ''} total
          </p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus size={16} />
          <span className="hidden sm:inline">Add Student</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>

      {/* Search + Filter bar */}
      <div className="card p-4 mb-6 space-y-3">
        <div className="flex gap-3">
          {/* Search input */}
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
            <input
              className="input pl-9 pr-9"
              placeholder="Search by name or email…"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-200"
                onClick={() => setSearchInput('')}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(v => !v)}
            className={clsx(
              'btn-secondary gap-2 flex-shrink-0',
              hasActiveFilters && 'border-acid-500/50 text-acid-400'
            )}
          >
            <SlidersHorizontal size={15} />
            <span className="hidden sm:inline">Filters</span>
            {hasActiveFilters && (
              <span className="w-1.5 h-1.5 bg-acid-500 rounded-full" />
            )}
          </button>
        </div>

        {/* Expanded filters */}
        {showFilters && (
          <div className="pt-3 border-t border-ink-800 grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in">
            <div>
              <label className="input-label">Year</label>
              <select
                className="input appearance-none"
                value={filterYear}
                onChange={e => { setFilterYear(e.target.value); setPage(0) }}
              >
                <option value="">All Years</option>
                {[1,2,3,4,5,6].map(y => (
                  <option key={y} value={y}>Year {y}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">Course</label>
              <input
                className="input"
                placeholder="e.g. Computer"
                value={filterCourse}
                onChange={e => { setFilterCourse(e.target.value); setPage(0) }}
              />
            </div>
            <div>
              <label className="input-label">Min Marks</label>
              <input
                className="input"
                type="number"
                min="0"
                max="100"
                placeholder="0"
                value={filterMinMarks}
                onChange={e => { setFilterMinMarks(e.target.value); setPage(0) }}
              />
            </div>
            <div>
              <label className="input-label">Max Marks</label>
              <input
                className="input"
                type="number"
                min="0"
                max="100"
                placeholder="100"
                value={filterMaxMarks}
                onChange={e => { setFilterMaxMarks(e.target.value); setPage(0) }}
              />
            </div>
            {hasActiveFilters && (
              <div className="col-span-full">
                <button onClick={clearFilters} className="text-xs text-coral-400 hover:text-coral-300 flex items-center gap-1">
                  <X size={12} /> Clear all filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {error ? (
          <div className="p-10 text-center text-coral-400">{error}</div>
        ) : loading ? (
          <TableSkeleton />
        ) : students.length === 0 ? (
          <EmptyState onAdd={() => setShowAdd(true)} hasFilters={!!(search || hasActiveFilters)} onClear={clearFilters} />
        ) : (
          <>
            {/* Desktop table */}
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student</th>
                    <th className="hidden md:table-cell">Course</th>
                    <th className="hidden sm:table-cell">Year</th>
                    <th>Marks</th>
                    <th className="hidden lg:table-cell">Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, idx) => {
                    const grade = GRADE(s.marks)
                    return (
                      <tr key={s.id} className="animate-fade-in">
                        <td className="text-ink-600 font-mono text-xs w-10">
                          {page * PAGE_SIZE + idx + 1}
                        </td>
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-ink-800 flex items-center justify-center text-xs font-bold text-acid-400 flex-shrink-0">
                              {s.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-ink-100 text-sm">{s.name}</p>
                              <p className="text-xs text-ink-500">{s.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="hidden md:table-cell">
                          <span className="text-ink-300">{s.courseName}</span>
                        </td>
                        <td className="hidden sm:table-cell">
                          <span className="font-mono text-ink-400 text-xs">Y{s.year}</span>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <span className={clsx('font-mono font-bold text-sm', grade.cls)}>
                              {Number(s.marks).toFixed(1)}
                            </span>
                            <span className={clsx('text-xs font-semibold', grade.cls)}>
                              ({grade.label})
                            </span>
                          </div>
                        </td>
                        <td className="hidden lg:table-cell">
                          <span className={STATUS_CLS[s.status] || 'badge'}>
                            {s.status}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setEditStudent(s)}
                              className="p-2 rounded-lg text-ink-500 hover:text-sky-400 hover:bg-sky-500/10 transition-all"
                              title="Edit"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={() => setDeleteStudent(s)}
                              className="p-2 rounded-lg text-ink-500 hover:text-coral-400 hover:bg-coral-500/10 transition-all"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-ink-800">
                <p className="text-xs text-ink-500">
                  Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} of {total}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="p-2 rounded-lg text-ink-500 hover:text-ink-200 hover:bg-ink-800 disabled:opacity-30 transition-all"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <div className="flex gap-1">
                    {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                      const p = i
                      return (
                        <button
                          key={i}
                          onClick={() => setPage(p)}
                          className={clsx(
                            'w-8 h-8 rounded-lg text-xs font-medium transition-all',
                            page === p
                              ? 'bg-acid-500 text-ink-950'
                              : 'text-ink-500 hover:text-ink-200 hover:bg-ink-800'
                          )}
                        >
                          {p + 1}
                        </button>
                      )
                    })}
                  </div>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                    disabled={page >= totalPages - 1}
                    className="p-2 rounded-lg text-ink-500 hover:text-ink-200 hover:bg-ink-800 disabled:opacity-30 transition-all"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      {showAdd && (
        <StudentModal
          onClose={() => setShowAdd(false)}
          onSaved={() => { setShowAdd(false); fetchStudents() }}
        />
      )}
      {editStudent && (
        <StudentModal
          student={editStudent}
          onClose={() => setEditStudent(null)}
          onSaved={() => { setEditStudent(null); fetchStudents() }}
        />
      )}
      {deleteStudent && (
        <DeleteModal
          student={deleteStudent}
          onClose={() => setDeleteStudent(null)}
          onDeleted={() => { setDeleteStudent(null); fetchStudents() }}
        />
      )}
    </div>
  )
}

function TableSkeleton() {
  return (
    <div className="p-4 space-y-3">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <div className="h-8 w-8 skeleton rounded-full flex-shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3.5 w-36 skeleton" />
            <div className="h-3 w-48 skeleton" />
          </div>
          <div className="h-3.5 w-24 skeleton hidden md:block" />
          <div className="h-3.5 w-12 skeleton hidden sm:block" />
          <div className="h-3.5 w-16 skeleton" />
          <div className="h-3.5 w-16 skeleton hidden lg:block" />
          <div className="flex gap-2">
            <div className="h-8 w-8 skeleton rounded-lg" />
            <div className="h-8 w-8 skeleton rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  )
}

function EmptyState({ onAdd, hasFilters, onClear }) {
  return (
    <div className="py-16 flex flex-col items-center gap-4 text-center px-4">
      <div className="w-16 h-16 bg-ink-800 rounded-2xl flex items-center justify-center">
        <Users size={28} className="text-ink-600" />
      </div>
      <div>
        <p className="font-display font-semibold text-ink-300">
          {hasFilters ? 'No students match your filters' : 'No students yet'}
        </p>
        <p className="text-sm text-ink-600 mt-1">
          {hasFilters ? 'Try adjusting your search or filters' : 'Add your first student to get started'}
        </p>
      </div>
      {hasFilters ? (
        <button onClick={onClear} className="btn-secondary text-sm">
          <X size={14} /> Clear filters
        </button>
      ) : (
        <button onClick={onAdd} className="btn-primary text-sm">
          <Plus size={14} /> Add Student
        </button>
      )}
    </div>
  )
}
