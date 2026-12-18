import { COMPANY, FOUNDED_YEAR, yearsSince } from "@/lib/company/profile";

const YEAR = new Date().getFullYear();

/** 상단 메뉴에서 내린 항목은 지우지 않고 여기로 옮겼다(2026-12-18). 점주 포탈은 이곳과 로그인 화면에서 진입. */
const FOOTER_LINKS = {
  designfobee: [
    { label: "AI 인테리어", href: "/design" },
    { label: "서비스", href: "/#services" },
    { label: "프로세스", href: "/#process" },
    { label: "포트폴리오", href: "/#portfolio" },
    { label: "상담 신청", href: "/#contact" },
    { label: "자서전", href: "/memoir" },
  ],
  gbrick: [
    { label: "브랜드 소개", href: "/#gbrick" },
    { label: "매장 안내", href: "/gbrick/info" },
    { label: "가맹 상담", href: "/franchise" },
    { label: "점주 포탈", href: "/owner" },
  ],
};

/**
 * 회사 정보 / 사업자 정보 / SNS 링크.
 * 사업자등록번호는 COMPANY(lib/company/profile.ts)에서 가져온다.
 */
export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="container-px mx-auto max-w-6xl py-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="text-lg font-bold">DesignFOBEE</p>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              {yearsSince(FOUNDED_YEAR)}년간 공간을 디자인해온 공간 브랜딩 기업.
              <br />
              사람의 경험을 디자인합니다.
            </p>
          </div>

          <div className="text-sm text-muted-foreground space-y-1">
            <p>주식회사 디자인포비</p>
            <p>대표이사 이대성</p>
            <p>설립 2000.10.27</p>
            <p>사업자등록번호 {COMPANY.businessNumber}</p>
            <p>
              전화{" "}
              <a href="tel:0225171474" className="hover:text-accent">
                02-517-1474
              </a>
            </p>
            <p>
              이메일{" "}
              <a href="mailto:ceo@fobee.co.kr" className="hover:text-accent">
                ceo@fobee.co.kr
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm text-muted-foreground">
            <nav aria-label="DesignFOBEE 바로가기" className="flex flex-col gap-2">
              <p className="font-medium text-foreground">DesignFOBEE</p>
              {FOOTER_LINKS.designfobee.map((link) => (
                <a key={link.href} href={link.href} className="hover:text-accent">
                  {link.label}
                </a>
              ))}
            </nav>
            <nav aria-label="GBRICK Coffee 바로가기" className="flex flex-col gap-2">
              <p className="font-medium text-foreground">GBRICK Coffee</p>
              {FOOTER_LINKS.gbrick.map((link) => (
                <a key={link.href} href={link.href} className="hover:text-accent">
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-xs text-muted-foreground">
          © {YEAR} DesignFOBEE Inc. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
