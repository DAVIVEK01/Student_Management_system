import { useState } from 'react'
import { studentsApi, getErrorMessage } from '../../services/api'
import { AlertTriangle, Loader2, X } from 'lucide-react'
import toast from 'react-hot-toast'

export default function DeleteModal({ student, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    setLoading(true)
    try {
      await studentsApi.delete(student.id)
      toast.success(`${student.name} has been removed`)
      onDeleted()
    } catch (err) {
      toast.error(getErrorMessage(err))
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel max-w-sm">
        <div className="p-6">
          <div className="w-12 h-12 bg-coral-500/10 rounded-2xl flex items-center justify-center mb-4">
            <AlertTriangle size={22} className="text-coral-400" />
          </div>
          <h2 className="font-display font-bold text-ink-50 text-lg mb-2">Delete Student</h2>
          <p className="text-ink-400 text-sm">
            Are you sure you want to delete{' '}
            <span className="text-ink-100 font-medium">{student.name}</span>?
            This action cannot be undone.
          </p>
        </div>
        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onClose} className="btn-secondary flex-1 justify-center" disabled={loading}>
            Cancel
          </button>
          <button onClick={handleDelete} disabled={loading}
            className="flex-1 justify-center bg-coral-500 hover:bg-coral-400 text-white font-semibold px-5 py-2.5 rounded-xl transition-all duration-200 text-sm flex items-center gap-2 active:scale-95 disabled:opacity-50">
            {loading ? <Loader2 size={15} className="animate-spin" /> : null}
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
