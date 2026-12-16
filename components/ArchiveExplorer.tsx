"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { WriteupCollection, WriteupEntry } from "@/lib/github";

const INITIAL_LIMIT = 8;
const fold = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/[_/\s-]+/g, " ").trim();
const field = "min-h-12 w-full min-w-0 rounded-xl border border-line bg-card-strong px-4 text-base text-fg";

export function ArchiveExplorer({ collections }: { collections: WriteupCollection[] }) {
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("");
  const [limit, setLimit] = useState(INITIAL_LIMIT);
  const offline = !collections.some((collection) => collection.entries.length);
  const words = fold(query).split(" ").filter(Boolean);
  const rows = collections.flatMap((collection) => {
    const entries: WriteupEntry[] = offline ? [collection] : collection.entries;
    if (group && group !== collection.id) return [];
    return entries.filter((entry) => {
      const key = fold([collection.title, entry.path, entry.title].join(" "));
      return words.every((word) => key.includes(word));
    }).map((entry) => ({ collection, entry }));
  });

  return (
    <div className="glass mt-8 min-w-0 rounded-3xl p-4 sm:p-7">
      {offline && <p className="mb-4 text-sm text-muted">Chưa tải được danh sách bài từ GitHub. Bạn vẫn có thể duyệt các thư mục đã lưu.</p>}
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(14rem,40%)]">
        <label className="grid min-w-0 gap-1.5 text-sm font-medium">
          Tìm trong kho
          <input ref={search} type="search" placeholder={offline ? "Tìm thư mục…" : "Tìm bài, thư mục…"} value={query} onChange={(event) => { setQuery(event.target.value); setLimit(INITIAL_LIMIT); }} className={field} />
        </label>
        <label className="grid min-w-0 gap-1.5 text-sm font-medium">
          Bộ sưu tập
          <select value={group} onChange={(event) => { setGroup(event.target.value); setLimit(INITIAL_LIMIT); }} className={field}>
            <option value="">Tất cả bộ sưu tập</option>
            {collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.title}</option>)}
          </select>
        </label>
      </div>
      <div className="flex min-h-14 items-center justify-between gap-2 text-sm">
        <p role="status" className="text-muted">{rows.length ? rows.length + (offline ? " thư mục" : " bài viết") : "Không tìm thấy kết quả"}</p>
        {(query || group) && <button type="button" onClick={() => { setQuery(""); setGroup(""); setLimit(INITIAL_LIMIT); search.current?.focus(); }} className="min-h-11 shrink-0 cursor-pointer px-2 text-accent underline underline-offset-4">Xóa bộ lọc</button>}
      </div>
      <div ref={list} className="divide-y divide-line border-t border-line">
        {rows.slice(0, limit).map(({ collection, entry }) => (
          <details key={entry.path + "/" + (entry.file ?? "")} className="group min-w-0">
            <summary className="flex cursor-pointer list-none items-center gap-4 scroll-mt-24 py-4 hover:text-accent [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <span className="block font-mono text-xs text-muted">{offline ? "31b0n3 / write-up" : collection.title}</span>
                <span className="mt-1 block font-semibold">{entry.title}</span>
              </span>
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-xl text-accent group-open:rotate-45">+</span>
            </summary>
            <div className="mb-4 rounded-xl border border-line bg-card-strong p-4 text-sm">
              <p className="font-mono text-xs text-muted [overflow-wrap:anywhere]">{entry.path}</p>
              {entry.file && <p className="mt-2 font-mono">{entry.file}{typeof entry.size === "number" ? " · " + new Intl.NumberFormat("vi-VN").format(entry.size) + " byte" : ""}</p>}
              {entry.readmePath
                ? <Link href={entry.href} className="mt-1 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">Đọc write-up trên web →</Link>
                : <a href={entry.href} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">Mở bộ sưu tập GitHub ↗</a>}
              {entry.githubHref && <a href={entry.githubHref} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center text-muted underline underline-offset-4">Thư mục gốc trên GitHub ↗</a>}
            </div>
          </details>
        ))}
      </div>
      {rows.length > limit && <button type="button" onClick={() => { const next = limit; setLimit(next + INITIAL_LIMIT); requestAnimationFrame(() => list.current?.querySelectorAll("summary")[next]?.focus()); }} className="mt-3 min-h-12 w-full cursor-pointer rounded-xl border border-line bg-card-strong text-sm font-semibold">Xem thêm {Math.min(INITIAL_LIMIT, rows.length - limit)} mục</button>}
    </div>
  );
}
