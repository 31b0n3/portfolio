This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## To-do overlay cho OBS

### Chạy online trên Vercel (không cần localhost)

1. Trong Vercel Marketplace, cài **Upstash Redis** và kết nối với project portfolio. Chọn môi trường Production. Ứng dụng đọc cặp KV_REST_API_URL / KV_REST_API_TOKEN (hoặc UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN).
2. Trong **Settings → Environment Variables**, đặt `OBS_EDITOR_KEY` là khóa tự chọn từ 3 đến 128 ký tự, không cần hex. Đặt `OBS_OVERLAY_KEY` là khóa ngẫu nhiên riêng, tạo bằng `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Chọn Production. Khóa 3 ký tự dễ đoán; không dùng lại mật khẩu tài khoản và không đưa khóa lên GitHub, chat hay biến NEXT_PUBLIC_.
3. Deploy phiên bản này sau khi đã thêm biến. Mở /obs/index.html trên tên miền, nhập khóa chỉnh sửa, rồi sao chép URL Browser Source vào OBS (480 × 600, Local file tắt). Khi đổi khóa overlay, phải sao chép URL mới vào OBS.

Bảng chỉnh sửa có thể dùng từ điện thoại. OBS cập nhật khoảng 5 giây/lần khi Browser Source hoạt động. Người có URL overlay có quyền đọc danh sách, không thể sửa. Tránh thêm thông tin riêng tư vào checklist; hãy tắt Browser Source khi không stream để tránh gửi yêu cầu không cần thiết.

Checklist online tách riêng khỏi dữ liệu .obs-todo/state.json trên Windows; không tự đưa danh sách cục bộ lên mạng.

### Chạy cục bộ trên Windows

1. Mở PowerShell trong thư mục portfolio, chạy `npm run obs` (không cần chạy Next.js hay cài thêm thư viện).
2. Mở bảng điều khiển tại `http://127.0.0.1:3211/`. Thêm, sửa, sắp xếp hoặc tick việc; chọn màu và có thể ẩn việc đã hoàn tất.
3. Trong OBS chọn **Sources → + → Browser**. Tắt **Local file**, dán `http://127.0.0.1:3211/overlay`, đặt **Width 480**, **Height 600**, rồi kéo đến vị trí mong muốn.

Trang overlay nền trong suốt tự nhận thay đổi khoảng mỗi giây. Giữ máy chủ cục bộ chạy khi stream; danh sách lưu ở `.obs-todo/state.json`, không đồng bộ lên web. Không nhập thông tin riêng tư vào những mục bạn định cho người xem thấy. [Tài liệu Browser Source của OBS](https://obsproject.com/kb/browser-source).

## Viết bài trong repo portfolio

Mỗi bài nằm trong một thư mục dưới `blog/` (tên thư mục chính là slug của URL):

```text
blog/
  ghi-chu-cua-toi/
    README.md
    img/
      so-do.png
```

Trong `README.md`, dòng đầu là `# Tên bài`, đoạn đầu ngắn là lời giới thiệu, các đề mục `##` và `###` tạo mục lục. Chèn ảnh trên một dòng riêng bằng `![Mô tả ảnh](./img/so-do.png)`. Tên ảnh dùng chữ Latin không dấu, số, `-`, `_`; chấp nhận PNG, JPG/JPEG, WebP và GIF tối đa 8 MiB mỗi tệp. Ảnh từ Notion không được tải ngầm; dùng tệp đã chọn để xuất bản.

Không cần `index.json`, không cần chỉnh code khi thêm bài. Commit rồi push vào nhánh production mà Vercel đang theo dõi; bản build mới tự liệt kê bài ở `/blog` và tạo trang `/blog/ghi-chu-cua-toi`. Nếu chỉ sửa Notion hoặc chưa commit/push, blog online không đổi.

Các bài PWN trong thư mục này là bản biên tập để đọc trên blog. Trang Notion gốc không thay đổi. Chỉ đặt nội dung muốn công khai trong thư mục này.

## Đăng bài Markdown từ GitHub

Trong repo `31b0n3/write-up`, nhánh `main`, tạo thư mục xuất bản `portfolio-notes/`. Blog không lấy nội dung từ `PWNTrain/`. Chỉ đưa vào thư mục này các bài đã soát, như ghi chú học tập, phân tích phòng thủ hoặc dự án; không đưa mã, ảnh hoặc hướng dẫn khai thác vào luồng xuất bản.

```text
portfolio-notes/
  index.json
  goc-hoc-tap/
    README.md
    images/
      goc-ban.webp
```

Ví dụ `portfolio-notes/index.json`:

```json
{
  "version": 1,
  "articles": [
    {
      "slug": "goc-hoc-tap",
      "title": "Một góc học tập ít xao nhãng",
      "summary": "Một cách sắp xếp bàn học để dễ bắt đầu hơn.",
      "published": true,
      "reviewed": true
    }
  ]
}
```

Ví dụ định dạng `README.md` (cũng chấp nhận `Readme.md`):

```md
# Một góc học tập ít xao nhãng

## Trước khi bắt đầu

Dành hai phút dọn bàn, rồi viết một mục tiêu có điểm dừng cụ thể.

![Bàn học với sổ mở và đèn đọc sách](./images/goc-ban.webp)
```

Thêm ảnh thật cùng bài, giữ đúng tên tệp. Blog chỉ nhận ảnh PNG, JPEG, WebP và AVIF tương đối dưới `images/` của chính bài. HTML không được thực thi và ảnh từ URL ngoài bị bỏ qua. Dùng tiêu đề Markdown để tạo mục lục. Các bài xuất hiện theo thứ tự trong `index.json`; chỉ mục có `published` và `reviewed` cùng là `true` mới được đọc.

Sau khi push bài, ảnh và manifest, mở `/blog` để xem. Website kiểm tra lại GitHub ở lượt truy cập sau khi cache 5 phút hết hạn; lượt đầu có thể còn thấy bản cũ. Không có webhook và không cần build lại portfolio cho mỗi bài sau khi tính năng đã được deploy. URL ví dụ: `/blog/github/goc-hoc-tap`.
