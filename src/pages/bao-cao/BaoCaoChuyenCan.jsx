import { useMemo } from 'react'
import { StatCards, ReportTable, formatPercent } from './ThanhPhanBaoCao'

// Chuẩn hóa trạng thái điểm danh trong db về 3 nhóm: 'present' | 'excused' | 'unexcused'
function normalizeStatus(status) {
  const s = String(status || '').toLowerCase()
  if (['present', 'attended', 'co_mat', 'comat', 'on_time', 'late'].includes(s)) return 'present'
  if (['excused', 'absent_excused', 'vang_co_phep', 'cophep', 'permitted'].includes(s)) return 'excused'
  if (['unexcused', 'absent', 'absent_unexcused', 'vang_khong_phep', 'khongphep'].includes(s)) return 'unexcused'
  return null
}

function calcRate(present, total) {
  if (!total) return null
  return Math.round((present / total) * 1000) / 10
}

export default function BaoCaoChuyenCan({ db, scope, studentMode }) {
  const stats = useMemo(() => {
    const classMap = new Map(scope.classes.map((c) => [c.id, c]))
    const sessions = db.sessions || db.lessons || []
    const attendances = db.attendances || db.attendance || []

    // Lọc các buổi học thuộc phạm vi lớp & khoảng thời gian (bỏ buổi đã hủy)
    const validSessions = sessions.filter((s) => {
      if (!classMap.has(s.classId)) return false
      if (s.status === 'cancelled' || s.status === 'canceled') return false
      const d = (s.date || s.sessionDate || s.startDate || '').slice(0, 10)
      if (!d) return false
      return d >= scope.from && d <= scope.to
    })
    const sessionMap = new Map(validSessions.map((s) => [s.id, s]))

    // Lọc bản ghi điểm danh tương ứng
    const validAttendances = attendances.filter((a) => {
      if (scope.studentId && a.studentId !== scope.studentId) return false
      if (a.sessionId && sessionMap.has(a.sessionId)) return true
      // Trường hợp bản ghi điểm danh lưu trực tiếp classId + date mà không qua sessionId
      if (!a.sessionId && classMap.has(a.classId)) {
        const d = (a.date || '').slice(0, 10)
        return d >= scope.from && d <= scope.to
      }
      return false
    })

    // Gom số liệu theo từng cặp (classId + studentId)
    const rowMap = new Map()

    // Khởi tạo danh sách học sinh thuộc các lớp đang lọc
    const members = (db.classMembers || []).filter((m) => {
      if (!classMap.has(m.classId)) return false
      if (scope.studentId && m.studentId !== scope.studentId) return false
      return true
    })

    for (const m of members) {
      const profile = (db.studentProfiles || []).find((p) => p.id === m.studentId)
      if (!profile) continue
      const cls = classMap.get(m.classId)
      const key = `${m.classId}_${m.studentId}`
      rowMap.set(key, {
        key,
        studentId: m.studentId,
        studentName: profile.fullName,
        removed: m.status === 'removed',
        className: cls?.name || '',
        total: 0,
        present: 0,
        excused: 0,
        unexcused: 0,
      })
    }

    // Cộng dồn dữ liệu điểm danh
    for (const a of validAttendances) {
      const status = normalizeStatus(a.status)
      if (!status) continue
      const session = a.sessionId ? sessionMap.get(a.sessionId) : null
      const cId = session?.classId || a.classId
      const key = `${cId}_${a.studentId}`

      if (!rowMap.has(key)) {
        const profile = (db.studentProfiles || []).find((p) => p.id === a.studentId)
        const cls = classMap.get(cId)
        rowMap.set(key, {
          key,
          studentId: a.studentId,
          studentName: profile?.fullName || 'Học sinh',
          removed: false,
          className: cls?.name || '',
          total: 0,
          present: 0,
          excused: 0,
          unexcused: 0,
        })
      }

      const row = rowMap.get(key)
      row.total += 1
      if (status === 'present') row.present += 1
      else if (status === 'excused') row.excused += 1
      else if (status === 'unexcused') row.unexcused += 1
    }

    const rows = Array.from(rowMap.values())
      .filter((r) => r.total > 0 || !r.removed)
      .map((r) => ({
        ...r,
        absent: r.excused + r.unexcused,
        rate: calcRate(r.present, r.total),
      }))
      .sort((a, b) => a.studentName.localeCompare(b.studentName, 'vi'))

    // Tổng hợp 4 thẻ KPI
    const totalRecords = rows.reduce((sum, r) => sum + r.total, 0)
    const totalPresent = rows.reduce((sum, r) => sum + r.present, 0)
    const totalExcused = rows.reduce((sum, r) => sum + r.excused, 0)
    const totalUnexcused = rows.reduce((sum, r) => sum + r.unexcused, 0)
    const activeRows = rows.filter((r) => r.total > 0)
    const fullAttendanceCount = activeRows.filter((r) => r.absent === 0).length

    return {
      totalSessions: validSessions.length,
      attendanceRate: calcRate(totalPresent, totalRecords),
      totalAbsent: totalExcused + totalUnexcused,
      totalExcused,
      totalUnexcused,
      fullAttendanceCount,
      totalActiveStudents: activeRows.length,
      rows,
    }
  }, [db, scope])

  const cardItems = [
    {
      label: 'Tổng số buổi học',
      value: stats.totalSessions,
    },
    {
      label: 'Tỷ lệ có mặt',
      value: formatPercent(stats.attendanceRate),
      color: 'text-emerald-700',
    },
    {
      label: 'Số lượt vắng (Phép / Không)',
      value: `${stats.totalAbsent} (${stats.totalExcused} / ${stats.totalUnexcused})`,
      color: stats.totalUnexcused > 0 ? 'text-rose-600' : '',
    },
    ...(!studentMode
      ? [
          {
            label: 'Đi học đầy đủ (100%)',
            value: stats.totalActiveStudents
              ? `${stats.fullAttendanceCount}/${stats.totalActiveStudents} học sinh`
              : '—',
            color: 'text-emerald-700',
          },
        ]
      : []),
  ]

  const columns = [
    {
      key: 'student',
      label: 'Học sinh',
      render: (r) => (
        <span>
          {r.studentName}
          {r.removed && <span className="ml-1 text-xs text-slate-400">(đã rời lớp)</span>}
        </span>
      ),
    },
    {
      key: 'class',
      label: 'Lớp',
      render: (r) => <span className="text-slate-600">{r.className}</span>,
    },
    {
      key: 'total',
      label: 'Số buổi học',
      align: 'right',
      render: (r) => r.total,
    },
    {
      key: 'present',
      label: 'Có mặt',
      align: 'right',
      render: (r) => <span className="font-medium text-emerald-700">{r.present}</span>,
    },
    {
      key: 'absent',
      label: 'Vắng (Phép / Không)',
      align: 'right',
      render: (r) =>
        r.absent === 0 ? (
          <span className="text-slate-400">0</span>
        ) : (
          <span className={r.unexcused > 0 ? 'font-medium text-rose-600' : 'text-amber-600'}>
            {r.absent} ({r.excused}/{r.unexcused})
          </span>
        ),
    },
    {
      key: 'rate',
      label: 'Tỷ lệ chuyên cần',
      align: 'right',
      render: (r) => (
        <span
          className={`font-semibold ${
            r.rate === null
              ? 'text-slate-400'
              : r.rate === 100
              ? 'text-emerald-700'
              : r.rate < 80
              ? 'text-rose-600'
              : 'text-amber-600'
          }`}
        >
          {formatPercent(r.rate)}
        </span>
      ),
    },
  ]

  return (
    <div>
      <StatCards items={cardItems} />

      <div className="mt-4">
        <h3 className="mb-2 text-sm font-semibold text-slate-800">Theo học sinh</h3>
        {stats.rows.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500">
            Chưa có dữ liệu điểm danh trong khoảng thời gian này.
          </div>
        ) : (
          <ReportTable
            columns={columns}
            rows={stats.rows}
            rowKey={(r) => r.key}
            rowClass={(r) => (r.unexcused > 0 ? 'bg-rose-50/40' : '')}
          />
        )}
      </div>
    </div>
  )
}