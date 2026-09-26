// Khung 1 ô nhập trong form: nhãn + ô nhập + gợi ý + câu báo lỗi
// Cách dùng:
//   <FormField label="Họ tên" htmlFor="fullName" required error={errors.fullName}>
//     <TextInput id="fullName" ... />
//   </FormField>
export default function FormField({ label, htmlFor, required = false, hint, error, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  )
}
