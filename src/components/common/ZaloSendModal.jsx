// Hộp thoại "Gửi qua Zalo" dùng chung (GĐ5g – UC16, mô phỏng một chiều, không chat).
// Điền sẵn mẫu + đối tượng, gia sư chỉ chọn người nhận, thêm ghi chú (nếu muốn), xem trước rồi Gửi.
// Dùng cho: link mời, dời / hủy / thêm buổi, giao bài, nhắc nộp, nhắc học phí, nhận xét.
// Cách dùng:
//   <ZaloSendModal template="assignment" classItem={lop} target={{ assignment }} onClose={...} />
//   profileIds: chỉ gửi cho các học sinh này (vd nhắc 1 em); intro: lời dẫn sau khi vừa thao tác xong
//   (có intro thì nút đóng là "Không gửi"); allowManual / manualProfile: cho nhập SĐT khác (link liên kết).
import { useData } from '../../context/DataContext'
import { ZALO_TEMPLATES, targetLabel } from '../../utils/zalo'
import Modal from './Modal'
import Alert from './Alert'
import ZaloComposer from './ZaloComposer'

export default function ZaloSendModal({
  template, classItem = null, target, profileIds, allowManual = false, manualProfile = null, intro, onClose,
}) {
  const { db } = useData()
  return (
    <Modal open size="lg" fullScreenMobile title="Gửi qua Zalo" onClose={onClose}>
      <div className="space-y-4">
        {intro && <Alert type="success">{intro}</Alert>}
        <p className="text-sm text-slate-600">
          Mẫu: <strong className="text-ink">{ZALO_TEMPLATES[template]}</strong>
          {classItem && <> · Lớp {classItem.name}</>}
          <span className="block text-xs text-slate-500">{targetLabel(db, template, classItem, target)}</span>
        </p>
        <ZaloComposer
          mode="modal"
          template={template}
          classItem={classItem}
          target={target}
          profileIds={profileIds}
          allowManual={allowManual}
          manualProfile={manualProfile}
          cancelText={intro ? 'Không gửi' : 'Hủy'}
          onCancel={onClose}
          onSent={onClose}
        />
      </div>
    </Modal>
  )
}
