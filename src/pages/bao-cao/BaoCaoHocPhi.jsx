import { useMemo } from 'react'
import { useAuth } from '../../context/AuthContext'
import { formatMoney } from '../../utils/format'
import { tutorFeeOverview, tutorDebtsByStudent } from '../../utils/fee'
import { StatCards, ReportTable, formatPercent } from './ThanhPhanBaoCao'

function calcRate(paid, total) {
  if (!total) return null
  return Math.round((paid / total) * 1000) / 10
}

function shortLabel(fee) {
  if (fee.perSession) {
    return `đợt ${fee.fromDate.slice(8, 10)}/${fee.fromDate.slice(5, 7)}–${fee.toDate.slice(8, 10)}/${fee.toDate.slice(5, 7)}`
  }
  if (fee.course) return 'cả khóa'
  return (fee.label || '').toLowerCase()
}

export default function BaoCaoHocPhi({ db, scope, studentMode }) {
  const { currentUser } = useAuth()

  const stats = useMemo(() => {
    const classMap = new Map(scope.classes.map((c) => [c.id, c]))
    const rowMap = new Map()

    // 1. Khởi tạo danh sách học sinh thuộc phạm vi lọc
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
        paid: 0,
        debt: 0,
        debtNote: '',
      })
    }

    const ensureRow = (classItem, profile, removed = false) => {
      const key = `${classItem.id}_${profile.id}`
      if (!rowMap.has(key)) {
        rowMap.set(key, {
          key,
          studentId: profile.id,
          studentName: profile.fullName,
          removed,
          className: classItem.name || '',
          paid: 0,
          debt: 0,
          debtNote: '',
        })
      }
      return rowMap.get(key)
    }

    // 2. Lấy số tiền ĐÃ ĐÓNG trong các tháng thuộc bộ lọc từ tutorFeeOverview
    const months = Array.isArray(scope.months) && scope.months.length > 0 ? scope.months : []
    for (const m of months) {
      const overview = tutorFeeOverview(db, currentUser.id, m)
      for (const item of overview.monthPayments || []) {
        const { payment, classItem, profile } = item
        if (!classItem || !classMap.has(classItem.id)) continue
        if (scope.studentId && payment.studentId !== scope.studentId) continue

        const paidDate = String(payment.paidAt || '').slice(0, 10)
        if (paidDate && (paidDate < scope.from || paidDate > scope.to)) continue

        const row = ensureRow(classItem, profile || { id: payment.studentId, fullName: 'Học sinh' })
        row.paid += Number(payment.amount || 0)
      }
    }

    // 3. Lấy số tiền CÒN NỢ từ tutorDebtsByStudent (cộng mọi kỳ đã chốt)
    const debtGroups = tutorDebtsByStudent(db, currentUser.id)
    for (const g of debtGroups) {
      if (scope.studentId && g.profile.id !== scope.studentId) continue
      for (const it of g.items || []) {
        if (!classMap.has(it.classItem.id)) continue
        const row = ensureRow(it.classItem, g.profile, it.member?.status === 'removed')
        row.debt += Number(it.total || 0)
        row.debtNote = (it.months || []).map(shortLabel).join(', ')
      }
    }

    // 4. Tổng hợp danh sách từng học sinh
    const rows = Array.from(rowMap.values())
      .filter((r) => r.paid > 0 || r.debt > 0 || !r.removed)
      .map((r) => {
        const billed = r.paid + r.debt
        return {
          ...r,
          billed,
          rate: calcRate(r.paid, billed),
        }
      })
      .sort((a, b) => b.debt - a.debt || b.paid - a.paid || a.studentName.localeCompare(b.studentName, 'vi'))

    const totalPaid = rows.reduce((sum, r) => sum + r.paid, 0)
    const totalDebt = rows.reduce((sum, r) => sum + r.debt, 0)
    const totalBilled = totalPaid + totalDebt
    const activeRows = rows.filter((r) => r.billed > 0)
    const debtorCount = activeRows.filter((r) => r.debt > 0).length

    return {
      totalBilled,
      totalPaid,
      totalDebt,
      collectionRate: calcRate(totalPaid, totalBilled),
      debtorCount,
      totalActiveStudents: activeRows.length,
      rows,
    }
  }, [db, scope, currentUser.id])

  const cardItems = [
    {
      label: 'Tổng phát sinh (Đã thu + Nợ)',
      value: formatMoney(stats.totalBilled),
    },
    {
      label: 'Đã thu trong kỳ',
      value: formatMoney(stats.totalPaid),
      color: 'text-emerald-700',
    },
    {
      label: 'Tổng còn nợ (đã chốt)',
      value: formatMoney(stats.totalDebt),
      color: stats.totalDebt > 0 ? 'text-rose-600' : 'text-slate-700',
    },
    ...(!studentMode
      ? [
          {
            label: 'Tỷ lệ thu / Còn nợ',
            value: stats.totalActiveStudents
              ? `${formatPercent(stats.collectionRate)} (${stats.debtorCount} HS nợ)`
              : '—',
            color: stats.debtorCount > 0 ? 'text-amber-600' : 'text-emerald-700',
          },
        ]
      : [
          {
            label: 'Tỷ lệ hoàn thành',
            value: formatPercent(stats.collectionRate),
            color: stats.totalDebt > 0 ? 'text-amber-600' : 'text-emerald-700',
          },
        ]),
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
      key: 'paid',
      label: 'Đã đóng (trong kỳ)',
      align: 'right',
      render: (r) => <span className="font-medium text-emerald-700">{formatMoney(r.paid)}</span>,
    },
    {
      key: 'debt',
      label: 'Còn nợ',
      align: 'right',
      render: (r) =>
        r.debt === 0 ? (
          <span className="text-slate-400">{formatMoney(0)}</span>
        ) : (
          <div className="text-right">
            <span className="font-semibold text-rose-600">{formatMoney(r.debt)}</span>
            {r.debtNote && <p className="text-xs text-slate-500">{r.debtNote}</p>}
          </div>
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
            Chưa có dữ liệu học phí trong khoảng thời gian này.
          </div>
        ) : (
          <ReportTable
            columns={columns}
            rows={stats.rows}
            rowKey={(r) => r.key}
            rowClass={(r) => (r.debt > 0 ? 'bg-rose-50/40' : '')}
          />
        )}
      </div>
    </div>
  )
}