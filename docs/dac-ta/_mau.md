# Mẫu đặc tả Use Case

Dùng cho mọi file `docs/dac-ta/UCx.html`. Mẫu lấy từ `UC1.html`, copy phần `<style>` và cấu trúc bảng ở đó.

## 1. Nguồn và nguyên tắc

- Chỉ dựa trên code đã làm, `CLAUDE.md` và `docs/business-rules.md`. Không tự nghĩ thêm nghiệp vụ.
- Thông báo trong luồng ghi CHÍNH XÁC chữ trên giao diện, kèm mã MSG, vd: “Vui lòng nhập họ tên.” (MSG-TK-16).
- Giá trị thay đổi theo dữ liệu ghi trong `<...>`, vd: “Mã xác thực đã được gửi tới số <SĐT che>.”
- Không ghi các chi tiết chỉ có ở bản mô phỏng (vd mã demo, “mô phỏng”) trong đặc tả.
- Mỗi UC lớn tách thành các use case con (x.1, x.2...), mỗi use case con là 1 bảng.

## 2. Định dạng file HTML

- Font Times New Roman 13pt; bảng viền đen mảnh (1px solid #000); cột trái rộng 25%, in đậm.
- Danh sách dùng thẻ `<ol>` (Main flow) và `<ul>` (các mục còn lại) để dán sang Word giữ đúng định dạng.
- Luồng có mã (Alternative / Exception flows) dùng `<ul class="ma">` (không có dấu đầu dòng, mã viết ở đầu dòng).
- Đầu file: tiêu đề `Đặc tả UCx. <Tên UC>`. Trước mỗi bảng: tiêu đề nhỏ `x.y. <Tên use case con>`.
- Cuối file: mục **Điểm cần xác nhận** – liệt kê chỗ code và CLAUDE.md / business-rules.md không khớp hoặc chưa rõ, kèm đề xuất.

## 3. Cấu trúc bảng (2 cột, đúng thứ tự các dòng)

| Dòng | Cách viết |
|---|---|
| Use case ID | Số use case con, vd `1.1` |
| Use case name | Tên use case con |
| Description | Theo mẫu: “Là một <actor>, tôi muốn <làm gì> để <mục đích>.” |
| Actors | Các actor thực hiện (Gia sư, Học sinh, Phụ huynh, Admin, Hệ thống Zalo...) |
| Priority | Cao / Trung bình / Thấp |
| Triggers | Người dùng bấm gì, ở đâu |
| Pre-conditions | Gạch đầu dòng (`<ul>`) |
| Post-conditions | Gạch đầu dòng (`<ul>`) |
| Main flow | Đánh số 1, 2, 3... (`<ol>`); mỗi bước bắt đầu bằng “Người dùng ...” hoặc “Hệ thống ...” |
| Alternative flows | Mã theo bước: “2a. ...”, bước con “2a1. ...”, “2a2. ...” |
| Exception flows | Mã theo bước: “3b. Nếu ... thì hệ thống hiển thị thông báo “...” (MSG-xx-yy).” Không có thì ghi “Không có.” |
| Business rules | Liệt kê `BR-xx-yy: <nội dung ngắn>` |
| Non-functional requirement | Chọn mục phù hợp: bảo mật, validation, hiệu năng (thời gian phản hồi ≤ 3 giây), giao diện (điện thoại ≥ 360px và máy tính), khả dụng... |

## 4. Khung HTML của 1 bảng

```html
<h2>x.y. Tên use case con</h2>
<table>
<colgroup><col style="width:25%"><col style="width:75%"></colgroup>
<tr><td class="k">Use case ID</td><td>x.y</td></tr>
<tr><td class="k">Use case name</td><td>...</td></tr>
<tr><td class="k">Description</td><td>Là một ..., tôi muốn ... để ....</td></tr>
<tr><td class="k">Actors</td><td>...</td></tr>
<tr><td class="k">Priority</td><td>...</td></tr>
<tr><td class="k">Triggers</td><td>...</td></tr>
<tr><td class="k">Pre-conditions</td><td><ul><li>...</li></ul></td></tr>
<tr><td class="k">Post-conditions</td><td><ul><li>...</li></ul></td></tr>
<tr><td class="k">Main flow</td><td><ol><li>Người dùng ...</li><li>Hệ thống ...</li></ol></td></tr>
<tr><td class="k">Alternative flows</td><td>
  <ul class="ma">
    <li>2a. ...
      <ul class="ma"><li>2a1. ...</li><li>2a2. ...</li></ul>
    </li>
  </ul>
</td></tr>
<tr><td class="k">Exception flows</td><td>
  <ul class="ma"><li>3b. Nếu ... thì hệ thống hiển thị thông báo “...” (MSG-xx-yy).</li></ul>
</td></tr>
<tr><td class="k">Business rules</td><td><ul><li>BR-xx-yy: ...</li></ul></td></tr>
<tr><td class="k">Non-functional requirement</td><td><ul><li>...</li></ul></td></tr>
</table>
```
