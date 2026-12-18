"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { MobileNav } from "@/components/layout/MobileNav";

/**
 * 메인 상단은 DesignFOBEE 고객 동선만 둔다(2026-12-18 대표 승인, 11개 → 4개 + 상담 버튼).
 * 서비스·프로세스·자서전·가맹상담·점주 포탈은 지우지 않고 푸터 링크로 옮겼다.
 * GBRICK Coffee는 별도 브랜드 입구(/#gbrick → /franchise, /gbrick)로 하나만 남긴다.
 */
const NAV_ITEMS = [
  { label: "AI 인테리어", href: "/design" },
  { label: "포트폴리오", href: "/#portfolio" },
  { label: "회사소개", href: "/about" },
  { label: "GBRICK Coffee", href: "/#gbrick" },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
      <div className="container-px mx-auto flex h-16 max-w-6xl items-center justify-between">
        <a href="/" className="text-lg font-bold tracking-tight">
          DesignFOBEE
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a href="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            로그인
          </a>
          <a href="/#contact" className={buttonVariants({ size: "sm" })}>
            상담 신청
          </a>
        </div>

        <button
          aria-label="메뉴 열기"
          className="-m-2 p-2 md:hidden"
          onClick={() => setOpen(true)}
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>
    </header>

    {/* 모바일 메뉴는 header 밖에 둔다 — header의 backdrop-blur(backdrop-filter)가 fixed 자식의
        기준 상자를 header(64px)로 묶어, 메뉴가 화면을 덮지 못하고 본문 위에 투명하게 겹쳤다. */}
    <MobileNav open={open} onClose={() => setOpen(false)} items={NAV_ITEMS} />
    </>
  );
}