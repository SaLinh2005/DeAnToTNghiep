// Báo cáo thống kê – UC12 Xem báo cáo thống kê.
import { useEffect, useMemo, useState } from 'react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import { formatDate, todayISO } from '../../utils/format'
import { monthRange } from '../../utils/dates'
import {
  PERIOD_OPTIONS, presetRange, monthsBetween, validateCustomRange, resultReport,
} from '../../utils/report'
import Select from '../../components/common/Select'
import TextInput from '../../components/common/TextInput'
import FormField from '../../components/common/FormField'
import Loading from '../../components/common/Loading'
import Alert from '../../components/common/Alert'
import ResultReport from './BaoCaoKetQua'
import AttendanceReport from './BaoCaoChuyenCan'
import FeeReport from './BaoCaoHocPhi'

export default function ReportPage() {
  const { db } = useData()
  const { currentUser } = useAuth()

  const [activeTab, setActiveTab] = useState('result')
  const [classId, setClassId] = useState('')
  const [studentId, setStudentId] = useState('')
  const [period, setPeriod] = useState('thisMonth')
  const [customFrom, setCustomFrom] = useState(() => monthRange(todayISO()).from)
  const [customTo, setCustomTo] = useState(() => monthRange(todayISO()).to)
  const [loading, setLoading] = useState(false)

  const classes = useMemo(() => db.classes.filter((c) => c.tutorId === currentUser.id), [db, currentUser.id])

  // Học sinh của lớp đang chọn (kể cả đã rời lớp, vì vẫn có số liệu cũ)
  const studentOptions = classId
    ? db.classMembers
        .filter((m) => m.classId === classId)
        .map((m) => ({ member: m, profile: db.studentProfiles.find((p) => p.id === m.studentId) }))
        .filter((x) => x.profile)
    : []

  // Khoảng thời gian
  const rangeError = period === 'custom' ? validateCustomRange(customFrom, customTo) : ''
  const range = period === 'custom' ? { from: customFrom, to: customTo } : presetRange(period)

  // Phạm vi báo cáo + số liệu kết quả học tập (chỉ tính lại khi dữ liệu hoặc bộ lọc đổi)
  const reports = useMemo(() => {
    if (rangeError) return null
    const scope = {
      classes: classId ? classes.filter((c) => c.id === classId) : classes,
      studentId,
      from: range.from,
      to: range.to,
      months: monthsBetween(range.from, range.to),
    }
    return {
      result: resultReport(db, scope),
      scope,
    }
  }, [db, classes, classId, studentId, range.from, range.to, rangeError])

  // Đổi bộ lọc -> hiện Loading ngắn rồi mới hiện số liệu mới
  useEffect(() => {
    setLoading(true)
    const timer = setTimeout(() => setLoading(false), 300)
    return () => clearTimeout(timer)
  }, [classId, studentId, range.from, range.to])

  const studentMode = !!studentId
  const selectedStudent = studentOptions.find((x) => x.profile.id === studentId)?.profile

  return (
    <>
      {/* ----- Bộ lọc ----- */}
      <div className="mb-4 rounded-xl border border-slate-200 bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <FormField label="Lớp" htmlFor="report-class">
            <Select
              id="report-class"
              value={classId}
              onChange={(e) => {
                setClassId(e.target.value)
                setStudentId('')
              }}
            >
              <option value="">Tất cả lớp</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name}{c.status === 'ended' ? ' (đã kết thúc)' : ''}</option>
              ))}
            </Select>
          </FormField>
          {classId && (
            <FormField label="Học sinh" htmlFor="report-student" hint="Không bắt buộc.">
              <Select id="report-student" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                <option value="">Tất cả học sinh của lớp</option>
                {studentOptions.map(({ member, profile }) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.fullName}{member.status === 'removed' ? ' (đã rời lớp)' : ''}
                  </option>
                ))}
              </Select>
            </FormField>
          )}
          <FormField label="Khoảng thời gian" htmlFor="report-period">
            <Select id="report-period" value={period} onChange={(e) => setPeriod(e.target.value)}>
              {Object.entries(PERIOD_OPTIONS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </Select>
          </FormField>
        </div>

        {period === 'custom' && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:w-2/3">
            <FormField label="Từ ngày" htmlFor="report-from" required>
              <TextInput id="report-from" type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} error={rangeError} />
            </FormField>
            <FormField label="Đến ngày" htmlFor="report-to" required>
              <TextInput id="report-to" type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} error={rangeError} />
            </FormField>
          </div>
        )}
        {rangeError ? (
          <Alert type="error" className="mt-3">{rangeError}</Alert>
        ) : (
          <p className="mt-3 text-xs text-slate-500">
            Từ {formatDate(range.from)} đến {formatDate(range.to)}
            {selectedStudent && <> · Học sinh: <strong className="text-ink">{selectedStudent.fullName}</strong></>}
          </p>
        )}
      </div>

      {/* ----- Thanh chuyển Tab ----- */}
      <div className="mb-4 inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('result')}
          className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
            activeTab === 'result'
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Kết quả học tập
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('attendance')}
          className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
            activeTab === 'attendance'
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Tình trạng đi học
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('fee')}
          className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
            activeTab === 'fee'
              ? 'bg-white text-emerald-700 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Học phí
        </button>
      </div>

      {/* ----- Nội dung báo cáo ----- */}
      {!reports ? null : loading ? (
        <Loading text="Đang tính số liệu..." />
      ) : activeTab === 'result' ? (
        <ResultReport report={reports.result} studentMode={studentMode} />
      ) : activeTab === 'attendance' ? (
        <AttendanceReport db={db} scope={reports.scope} studentMode={studentMode} />
      ) : (
        <FeeReport db={db} scope={reports.scope} studentMode={studentMode} />
      )}
    </>
  )
}