// Nội dung buổi học – phía gia sư (UC7 – 7.2 Xem nội dung buổi học, 7.3 Thêm nội dung buổi học, 7.4 Sửa nội dung buổi học)
// Nội dung buổi học = nội dung đã dạy + tài liệu + bài tập của buổi.
// - Chế độ XEM (mặc định): xem nội dung đã dạy, tải tài liệu, mở bài tập đã giao.
// - Bấm "Sửa nội dung" (14/11/2026: trước là "Sửa nội dung buổi học") -> chế độ SỬA cả 3 phần (21/10/2026 – bỏ Thư viện):
//   + Nội dung đã dạy: gõ trực tiếp.
//   + Tài liệu: "Chọn từ Tài liệu" (chọn tài liệu đã tải lên ở menu Tài liệu – 24/10/2026), "Xóa" (bỏ khỏi buổi, tệp vẫn còn trong menu Tài liệu).
//   + Bài tập (24/10/2026): "Giao bài" (chọn bài trong menu Bài tập -> mở ngay hộp "Giao bài tập", giao xong là bài ĐÃ GIAO
//     của buổi này – UC9.3), "Sửa", "Xóa" (có hộp xác nhận). Bài tập bắt buộc gắn buổi học, chỉ giao được ở đây.
//   Nội dung đã dạy và tài liệu thêm / xóa CHƯA lưu; bấm "Lưu" mới ghi hết (không có thay đổi thì chỉ thoát chế độ sửa).
//   Đã bỏ nút "Hủy" (21/10/2026): không muốn lưu thì rời trang / đổi tab, thay đổi chưa lưu bị bỏ.
//   "Giao bài" (giao là lưu ngay) / "Sửa" bài tập (mở trang khác) chỉ bấm được khi không còn thay đổi chưa lưu.
// - Xóa bài tập đã có học sinh nộp: vẫn xóa được, hộp xác nhận ghi số bài nộp sẽ mất (bài làm, điểm bị xóa khi bấm "Lưu").
// - Không hiện toast khi lưu (21/10/2026).
// editable = false (lớp đã kết thúc / buổi đã hủy): chỉ xem.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, FileText, FolderOpen, ClipboardList, Pencil, Plus } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { wait } from '../../utils/auth'
import { getDocuments, addDocument, removeDocument, updateSession, formatFileSize, CONTENT_MAX } from '../../utils/sessions'
import { ASSIGNMENT_TYPES, formatDue, deleteAssignment } from '../../utils/assignments'
import Button, { LinkButton } from '../../components/common/Button'
import Badge from '../../components/common/Badge'
import ViewFileButton from '../../components/common/FilePreview'
import TextArea from '../../components/common/TextArea'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import AssignModal from '../bai-tap/HopGiaoBaiTap'
import PickDocumentsModal from './HopChonTaiLieu'
import PickAssignmentModal from './HopChonBaiTap'

// Tiêu đề từng phần trong khung
function SectionTitle({ children }) {
  return <h3 className="mb-2 text-sm font-semibold">{children}</h3>
}

// Nút xóa dạng chữ đỏ (label: chữ trên nút, mặc định "Xóa")
function DeleteButton({ onClick, label = 'Xóa' }) {
  return (
    <button type="button" onClick={onClick} className="shrink-0 rounded-lg px-2.5 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50">
      {label}
    </button>
  )
}

export default function SessionContent({ session, classItem, editable }) {
  const { db, setDb } = useData()

  const [editing, setEditing] = useState(false) // đang ở chế độ Sửa
  // Các thay đổi CHƯA lưu (chỉ có khi đang sửa)
  const [content, setContent] = useState(session.content || '')
  const [newDocs, setNewDocs] = useState([]) // tài liệu vừa chọn từ menu Tài liệu (bản ghi bảng documents)
  const [removedDocIds, setRemovedDocIds] = useState([]) // tài liệu đã lưu bị bấm Xóa
  const [removedAssignmentIds, setRemovedAssignmentIds] = useState([]) // bài tập đã lưu bị bấm Xóa
  const [picking, setPicking] = useState(false) // đang mở hộp "Chọn từ Tài liệu"
  const [saving, setSaving] = useState(false)
  const [pickingAssignment, setPickingAssignment] = useState(false) // đang mở hộp "Giao bài"
  const [assignTarget, setAssignTarget] = useState(null) // bài trong kho đang mở hộp "Giao bài tập"
  // Hộp xác nhận xóa: { kind: 'doc' | 'newDoc' | 'assignment', id, name } | null
  const [deleteTarget, setDeleteTarget] = useState(null)

  // Đang sửa thì ẩn các dòng đã bấm Xóa
  const savedDocs = getDocuments(db, session.id).filter((d) => !removedDocIds.includes(d.id))
  // Bài tập đã gắn buổi này, mới tạo lên trước
  const savedAssignments = db.assignments
    .filter((a) => a.classId === classItem.id && a.sessionId === session.id && !removedAssignmentIds.includes(a.id))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const dirty =
    content.trim() !== (session.content || '') ||
    newDocs.length > 0 ||
    removedDocIds.length > 0 ||
    removedAssignmentIds.length > 0

  // Bỏ mọi thay đổi chưa lưu
  function resetChanges() {
    setContent(session.content || '')
    setNewDocs([])
    setRemovedDocIds([])
    setRemovedAssignmentIds([])
  }

  function startEdit() {
    resetChanges()
    setEditing(true)
  }

  // Chọn tài liệu từ menu Tài liệu: thêm vào danh sách chờ lưu
  function handlePick(docs) {
    setNewDocs((old) => [...old, ...docs])
  }

  // Xác nhận Xóa: chỉ bỏ khỏi danh sách, bấm "Lưu" mới xóa thật
  function handleConfirmDelete() {
    const { kind, id } = deleteTarget
    if (kind === 'doc') setRemovedDocIds([...removedDocIds, id])
    if (kind === 'newDoc') setNewDocs(newDocs.filter((d) => d.id !== id))
    if (kind === 'assignment') setRemovedAssignmentIds([...removedAssignmentIds, id])
    setDeleteTarget(null)
  }

  // Lưu tất cả: nội dung đã dạy + tài liệu (thêm và xóa) + bài tập bị xóa
  async function handleSave() {
    // Không có thay đổi -> chỉ thoát chế độ sửa (đã bỏ nút "Hủy" – 21/10/2026)
    if (!dirty) {
      setEditing(false)
      return
    }
    setSaving(true)
    await wait(300)
    // updateSession tự lưu buổi "ảo" thành buổi thật -> dùng buổi trả về để gắn tài liệu
    const result = updateSession(db, session, { content: content.trim() || null })
    let next = result.db
    const saved = result.session
    removedDocIds.forEach((docId) => {
      next = removeDocument(next, docId)
    })
    newDocs.forEach((doc) => {
      next = addDocument(next, saved, doc.id).db
    })
    removedAssignmentIds.forEach((assignmentId) => {
      next = deleteAssignment(next, assignmentId) // xóa luôn bài nộp của bài đó
    })
    setDb(next)
    setNewDocs([])
    setRemovedDocIds([])
    setRemovedAssignmentIds([])
    setContent(content.trim())
    setSaving(false)
    setEditing(false)
  }

  // UC 7.3 / 7.4 (17/11/2026): buổi CHƯA ghi gì (nội dung, tài liệu, bài tập) -> nút "Thêm nội dung" (7.3 – trước tên "Ghi nhận nội dung");
  // đã có -> nút "Sửa nội dung" (7.4). Cả 2 mở cùng chế độ sửa, lưu bằng nút "Lưu".
  const hasRecorded = !!session.content || getDocuments(db, session.id).length > 0 || savedAssignments.length > 0
  const noDocs = savedDocs.length === 0 && newDocs.length === 0
  const noAssignments = savedAssignments.length === 0

  return (
    <div className="space-y-6">
      {/* Nút vào chế độ sửa (chế độ xem) */}
      {editable && !editing && (
        <div className="flex justify-end">
          <Button variant="secondary" onClick={startEdit}>
            {hasRecorded ? <Pencil size={16} /> : <Plus size={16} />} {hasRecorded ? 'Sửa nội dung' : 'Thêm nội dung'}
          </Button>
        </div>
      )}

      {/* ----- Nội dung đã dạy ----- */}
      <section>
        <SectionTitle>Nội dung đã dạy</SectionTitle>
        {editing ? (
          <TextArea
            rows={3}
            maxLength={CONTENT_MAX}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="vd: Giải hệ phương trình bằng phương pháp thế, bài tập 1-5 trang 20."
            aria-label="Nội dung đã dạy"
            autoFocus
          />
        ) : session.content ? (
          <p className="text-sm whitespace-pre-line">{session.content}</p>
        ) : (
          <p className="text-sm text-slate-500">Chưa ghi nội dung.</p>
        )}
      </section>

      {/* ----- Tài liệu ----- */}
      <section>
        <SectionTitle>Tài liệu</SectionTitle>
        {noDocs ? (
          <p className="text-sm text-slate-500">Chưa có tài liệu.</p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {[...savedDocs.map((doc) => ({ doc, isNew: false })), ...newDocs.map((doc) => ({ doc, isNew: true }))].map(({ doc, isNew }) => (
              <li key={doc.id} className="flex items-center justify-between gap-2 px-4 py-2.5">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText size={18} className="shrink-0 text-slate-400" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{doc.name}</p>
                    <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      {formatFileSize(doc.size)}
                      {isNew && <Badge color="yellow">Chưa lưu</Badge>}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <ViewFileButton file={doc} />
                  <a
                    href={doc.dataUrl}
                    download={doc.name}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium hover:bg-slate-100"
                  >
                    <Download size={16} /> <span className="hidden sm:inline">Tải xuống</span>
                  </a>
                  {editing && (
                    <DeleteButton
                      onClick={() => setDeleteTarget({ kind: isNew ? 'newDoc' : 'doc', id: doc.id, name: doc.name })}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        {editing && (
          <div className="mt-2 space-y-1">
            <Button variant="secondary" onClick={() => setPicking(true)}>
              <FolderOpen size={16} /> Chọn từ Tài liệu
            </Button>
            <p className="text-xs text-slate-500">Tài liệu tải lên ở menu “Tài liệu”. Bấm “Xóa” chỉ bỏ tài liệu khỏi buổi này.</p>
          </div>
        )}
      </section>

      {/* ----- Bài tập ----- */}
      <section>
        <SectionTitle>Bài tập</SectionTitle>
        {noAssignments ? (
          <p className="text-sm text-slate-500">Chưa có bài tập gắn buổi này.</p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {savedAssignments.map((a) => (
              <li key={a.id} className="flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                <Link to={`/day-hoc/bai-tap/${a.id}`} className="flex min-w-0 items-center gap-3 hover:text-brand-700">
                  <ClipboardList size={18} className="shrink-0 text-slate-400" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium break-words">{a.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <Badge color={ASSIGNMENT_TYPES[a.type].color}>{ASSIGNMENT_TYPES[a.type].label}</Badge>
                      <span>Hạn nộp: {formatDue(a)}</span>
                    </p>
                  </div>
                </Link>
                {/* Chế độ sửa: sửa, xóa */}
                {editing && (
                  <div className="flex shrink-0 gap-1">
                    {dirty ? (
                      <Button variant="ghost" className="px-2.5 py-1.5" disabled>
                        <Pencil size={16} /> Sửa bài tập
                      </Button>
                    ) : (
                      <LinkButton to={`/day-hoc/bai-tap/${a.id}/sua`} variant="ghost" className="px-2.5 py-1.5">
                        <Pencil size={16} /> Sửa bài tập
                      </LinkButton>
                    )}
                    <DeleteButton label="Xóa bài tập" onClick={() => setDeleteTarget({ kind: 'assignment', id: a.id, name: a.title })} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {editing && (
          <>
            <div className="mt-2">
              {/* 14/11/2026: giao bài được cả khi còn thay đổi chưa lưu (bài giao lưu ngay, nội dung / tài liệu vẫn chờ nút "Lưu") */}
              <Button variant="secondary" onClick={() => setPickingAssignment(true)}>
                <ClipboardList size={16} /> Giao bài
              </Button>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {dirty
                ? 'Bài giao xong được lưu ngay. Muốn sửa bài tập thì bấm “Lưu” các thay đổi trước.'
                : 'Chọn bài đã tạo ở menu “Bài tập”, đặt hạn nộp rồi giao cho buổi này.'}
            </p>
          </>
        )}
      </section>

      {/* ----- Chế độ sửa: Hủy / Lưu (lưu hết mọi thay đổi cùng lúc) ----- */}
      {editing && (
        <div className="flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-end">
          {dirty && <p className="text-sm text-amber-700 sm:mr-auto">Có thay đổi chưa lưu. Bấm “Lưu” trước khi rời trang.</p>}
          <Button onClick={handleSave} loading={saving}>Lưu</Button>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={
          deleteTarget?.kind === 'assignment'
            ? `Xóa bài tập "${deleteTarget.name}"?`
            : `Bỏ tài liệu "${deleteTarget?.name || ''}" khỏi buổi học?`
        }
        hideCancel
        confirmText={deleteTarget?.kind === 'assignment' ? 'Xóa bài tập' : 'Xóa'}
        danger
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <PickDocumentsModal
        open={picking}
        excludeIds={[...savedDocs.map((d) => d.documentId), ...newDocs.map((d) => d.id)]}
        onPick={handlePick}
        onClose={() => setPicking(false)}
      />
      {pickingAssignment && (
        <PickAssignmentModal
          onPick={(a) => {
            setPickingAssignment(false)
            setAssignTarget(a)
          }}
          onClose={() => setPickingAssignment(false)}
        />
      )}
      {assignTarget && (
        <AssignModal assignment={assignTarget} session={session} classItem={classItem} onClose={() => setAssignTarget(null)} />
      )}
    </div>
  )
}
