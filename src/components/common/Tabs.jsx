// Thanh tab dùng chung
// 14/11/2026: thêm overflow-y-hidden – trước đó viền -mb-px của nút làm hiện thanh cuộn dọc (mũi tên ▲▼) bên phải thanh tab
// Cách dùng:
//   <Tabs tabs={[{ value: 'active', label: 'Đang dạy', count: 3 }]} value={tab} onChange={setTab} />
export default function Tabs({ tabs, value, onChange, className = '' }) {
  return (
    <div className={`overflow-x-auto overflow-y-hidden border-b border-slate-200 ${className}`}>
      <div role="tablist" className="flex min-w-max gap-1">
        {tabs.map((tab) => {
          const active = tab.value === value
          return (
            <button
              key={tab.value}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.value)}
              className={`-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap ${
                active
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-slate-500 hover:text-ink'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span
                  className={`rounded-full px-2 text-xs ${
                    active ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
