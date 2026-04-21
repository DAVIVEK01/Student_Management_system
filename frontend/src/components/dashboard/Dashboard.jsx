import { useEffect, useState } from 'react'
import { dashboardApi, getErrorMessage } from '../../services/api'
import {
  Users, TrendingUp, BookOpen, Activity,
  Award, Clock, CheckCircle, XCircle, RefreshCw
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts'
import clsx from 'clsx'

const PIE_COLORS = ['#8de619', '#74b9ff', '#ffeaa7', '#fd79a8', '#a29bfe']

function StatCard({ icon: Icon, label, value, sub, color = 'acid', trend }) {
  const colors = {
    acid: 'bg-acid-500/10 text-acid-400',
    sky: 'bg-sky-500/10 text-sky-400',
    coral: 'bg-coral-500/10 text-coral-400',
    purple: 'bg-purple-500/10 text-purple-400',
  }
  return (
    <div className="card-hover p-5 animate-fade-in">
      <div className="flex items-start justify-between mb-4">
        <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', colors[color])}>
          <Icon size={20} />
        </div>
        {trend !== undefined && (
          <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full',
            trend >= 0 ? 'bg-acid-500/10 text-acid-400' : 'bg-coral-500/10 text-coral-400'
          )}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <div className="stat-number">{value ?? '—'}</div>
      <div className="text-sm text-ink-400 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-ink-600 mt-1">{sub}</div>}
    </div>
  )
}

function ActivityBadge({ type }) {
  const map = {
    CREATE: { label: 'Added', cls: 'bg-acid-500/10 text-acid-400', icon: CheckCircle },
    UPDATE: { label: 'Updated', cls: 'bg-sky-500/10 text-sky-400', icon: RefreshCw },
    DELETE: { label: 'Deleted', cls: 'bg-coral-500/10 text-coral-400', icon: XCircle },
    LOGIN:  { label: 'Login',   cls: 'bg-purple-500/10 text-purple-400', icon: Activity },
  }
  const { label, cls, icon: Icon } = map[type] || map.LOGIN
  return (
    <span className={clsx('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', cls)}>
      <Icon size={10} />
      {label}
    </span>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-ink-800 border border-ink-700 rounded-xl px-3 py-2 text-xs">
      <p className="text-ink-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-ink-100 font-medium">{p.name}: {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    dashboardApi.getStats()
      .then(res => setStats(res.data.data))
      .catch(err => setError(getErrorMessage(err)))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <DashboardSkeleton />
  if (error) return (
    <div className="p-8 text-center text-coral-400">
      <p>{error}</p>
    </div>
  )

  const gradeData = stats?.marksDistribution || []
  const courseData = (stats?.courseDistribution || []).map(c => ({
    name: String(c.course_name || '').split(' ')[0],
    students: Number(c.student_count),
    avg: Number(c.avg_marks || 0),
  }))

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-ink-50">Dashboard</h1>
        <p className="text-ink-500 text-sm mt-0.5">Overview of your student management system</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Total Students"
          value={stats?.totalStudents?.toLocaleString()}
          color="acid"
          trend={12}
        />
        <StatCard
          icon={TrendingUp}
          label="Average Marks"
          value={`${stats?.averageMarks?.toFixed(1)}%`}
          color="sky"
          trend={3}
        />
        <StatCard
          icon={Activity}
          label="Active Students"
          value={stats?.activeStudents?.toLocaleString()}
          sub={`${stats?.totalStudents ? Math.round(stats.activeStudents / stats.totalStudents * 100) : 0}% of total`}
          color="coral"
        />
        <StatCard
          icon={BookOpen}
          label="Courses"
          value={stats?.totalCourses}
          color="purple"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar chart — course distribution */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-display font-semibold text-ink-100 mb-1">Students per Course</h3>
          <p className="text-xs text-ink-500 mb-5">Enrollment distribution across courses</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={courseData} barSize={28}>
              <XAxis dataKey="name" tick={{ fill: '#6666a0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6666a0', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#ffffff08' }} />
              <Bar dataKey="students" name="Students" fill="#8de619" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart — grade distribution */}
        <div className="card p-5">
          <h3 className="font-display font-semibold text-ink-100 mb-1">Grade Distribution</h3>
          <p className="text-xs text-ink-500 mb-4">Students by grade band</p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={gradeData}
                dataKey="count"
                nameKey="grade"
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={72}
                paddingAngle={3}
              >
                {gradeData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {gradeData.map((d, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                  <span className="text-ink-400">{d.grade}</span>
                </div>
                <span className="text-ink-200 font-medium font-mono">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top performers */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Award size={16} className="text-acid-400" />
            <h3 className="font-display font-semibold text-ink-100">Top Performers</h3>
          </div>
          <div className="space-y-3">
            {(stats?.topPerformers || []).map((s, i) => (
              <div key={s.id} className="flex items-center gap-3">
                <span className="font-mono text-xs text-ink-600 w-4">#{i + 1}</span>
                <div className="w-8 h-8 rounded-full bg-ink-800 flex items-center justify-center text-xs font-bold text-acid-400 flex-shrink-0">
                  {String(s.name).charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-ink-100 truncate">{s.name}</p>
                  <p className="text-xs text-ink-500 truncate">{s.course}</p>
                </div>
                <span className={clsx('font-mono text-sm font-bold', s.marks >= 90 ? 'grade-a' : s.marks >= 75 ? 'grade-b' : 'grade-c')}>
                  {Number(s.marks).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={16} className="text-sky-400" />
            <h3 className="font-display font-semibold text-ink-100">Recent Activity</h3>
          </div>
          <div className="space-y-3">
            {(stats?.recentActivity || []).slice(0, 6).map(log => (
              <div key={log.id} className="flex items-start gap-3">
                <ActivityBadge type={log.actionType} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-ink-200 truncate">{log.description}</p>
                  <p className="text-xs text-ink-600 mt-0.5">{log.createdAt}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="h-8 w-40 skeleton" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="card p-5 space-y-3">
            <div className="h-10 w-10 skeleton rounded-xl" />
            <div className="h-8 w-24 skeleton" />
            <div className="h-4 w-32 skeleton" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-5 lg:col-span-2 h-72 skeleton" />
        <div className="card p-5 h-72 skeleton" />
      </div>
    </div>
  )
}
