"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const aktif = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={aktif ? "page" : undefined}
      className={
        aktif
          ? "rounded-md border border-zinc-800 bg-white px-4 py-1.5 font-semibold text-zinc-900"
          : "rounded-md border border-transparent px-4 py-1.5 text-zinc-800 hover:bg-zinc-300"
      }
    >
      {children}
    </Link>
  );
}
