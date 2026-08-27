import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-6xl flex-col justify-center px-5 py-20 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.22em] text-muted">
        Lỗi 404
      </p>
      <h1 className="mt-4 font-display text-4xl font-semibold tracking-tighter sm:text-6xl">
        Lạc giữa <span className="text-accent">bầu trời</span> rồi
      </h1>
      <p className="mt-5 max-w-[48ch] leading-relaxed text-muted">
        Trang bạn tìm không tồn tại hoặc đã được di chuyển sang một góc trời
        khác. Quay về trang chủ nhé.
      </p>
      <p className="mt-6 font-mono text-sm text-muted">
        <span className="text-accent">$</span> cd ~/trang-chu
      </p>
      <Link
        href="/"
        className="press mt-8 w-fit rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast"
      >
        Về trang chủ
      </Link>
    </div>
  );
}
