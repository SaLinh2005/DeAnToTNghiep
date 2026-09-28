// Dạy học – Gửi qua Zalo (/day-hoc/gui-zalo) – UC16 Gửi thông báo qua Zalo (MÔ PHỎNG, một chiều, không chat)
// 2 tab: Gửi thông báo (3 bước) và Lịch sử gửi.
import { useState } from 'react'
import PageHeader from '../../components/common/PageHeader'
import Tabs from '../../components/common/Tabs'
import ZaloSendTab from './ZaloSendTab'
import ZaloHistoryTab from './ZaloHistoryTab'

export default function ZaloPage() {
  const [tab, setTab] = useState('send')

  return (
    <>
      <PageHeader
        title="Gửi qua Zalo"
        description="Gửi thông báo theo mẫu tới học sinh, phụ huynh (mô phỏng, chỉ gửi một chiều)."
      />
      <Tabs
        className="mb-4"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'send', label: 'Gửi thông báo' },
          { value: 'history', label: 'Lịch sử gửi' },
        ]}
      />
      {tab === 'send' ? <ZaloSendTab /> : <ZaloHistoryTab />}
    </>
  )
}
