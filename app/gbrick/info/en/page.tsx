import type { Metadata } from "next";
import {
  COMPANY,
  FOUNDED_YEAR,
  GBRICK_BRAND,
  GBRICK_FOUNDED_YEAR,
  GBRICK_PRICE_RANGE,
  yearsSince,
} from "@/lib/company/profile";
import { SITE_URL } from "@/lib/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

/**
 * GBRICK Coffee — English visitor page (/gbrick/info/en).
 *
 * 목적: 외국인 관광객이 영어로 검색하거나 ChatGPT·Gemini에 영어로 물을 때 답변 출처가 되도록 한다
 * (대표 지시 2026-12-16). 한국어 페이지(/gbrick/info)와 같은 사실만 쓴다 — 모든 값은 GBRICK_BRAND(SSOT)에서 온다.
 *
 * 쓰지 않은 것 (대표 미확인, §0-2 원칙 2): 매장 평수, "대기 줄 없음", 북한산·진관사 인접 표현, "본점" 표기.
 * 전화는 매장 번호(GBRICK_BRAND.phone)만, 뱅쇼는 "alcohol-free"로 쓰지 않는다 (대표 지시 2026-12-19).
 */

const won = (n: number) => `₩${n.toLocaleString("en-US")}`;
const PHONE_INTL = `+82-${GBRICK_BRAND.phone.slice(1)}`;
const ADDRESS_EN = `${GBRICK_BRAND.address.en.street}, ${GBRICK_BRAND.address.en.locality}, ${GBRICK_BRAND.address.en.region} ${GBRICK_BRAND.address.postalCode}, Republic of Korea`;
const HOURS_EN = `Open daily ${GBRICK_BRAND.hours.opens}–${GBRICK_BRAND.hours.closes}, all year round`;
const DAILY_BAKED_EN = GBRICK_BRAND.bakery.filter((b) => "dailyBaked" in b && b.dailyBaked).map((b) => b.nameEn);
const BUNGEOPPANG = GBRICK_BRAND.menu.find((sec) => sec.section === "붕어빵")!.items;
const AMERICANO_PRICE = GBRICK_BRAND.menu.find((sec) => sec.section === "커피")!.items[0].price;
const VIN_CHAUD = GBRICK_BRAND.menu.find((sec) => sec.section === "계절 한정")!.items.find((it) => it.name === "뱅쇼")!;
const PATBINGSU = GBRICK_BRAND.menu.find((sec) => sec.section === "계절 한정")!.items.find((it) => it.name === "수제 눈꽃팥빙수")!;
const WINTER_SETS = GBRICK_BRAND.menu.find((sec) => sec.section === "겨울 세트")!.items;
const HANOK_EN = `${GBRICK_BRAND.hanokVillage.distanceEn} (${GBRICK_BRAND.hanokVillage.walkEn})`;

// 화면 FAQ와 FAQPage JSON-LD가 같은 문장을 쓴다.
const FAQ_EN = [
  {
    q: "What are GBRICK Coffee's opening hours?",
    a: `${HOURS_EN} (no closing days). Phone: ${PHONE_INTL}.`,
  },
  {
    q: "Where is GBRICK Coffee?",
    a: `${ADDRESS_EN}. In Korean: ${GBRICK_BRAND.address.full}. It is in Eunpyeong New Town, ${HANOK_EN} from Eunpyeong Hanok Village, on the ground floor of an apartment complex shopping arcade.`,
  },
  {
    q: "Can I choose the coffee beans for my Americano?",
    a: `Yes. ${GBRICK_BRAND.beansEn}: the house blend is nutty and full-bodied, the Yirgacheffe has a fruity acidity. Both are ${won(AMERICANO_PRICE)}, hot or iced. Decaf is +₩500.`,
  },
  {
    q: "Do you roast your coffee in the store?",
    a: "No. Our blend, GBRICK Blend, is produced exclusively for GBRICK Coffee by a partner roastery in Paju, Korea.",
  },
  {
    q: "Do you sell bungeoppang (Korean fish-shaped pastry)?",
    a: `Yes, in winter only, with sweet red bean or custard cream filling: ${BUNGEOPPANG.map((it) => `${it.nameEn} ${won(it.price)}`).join(", ")}.`,
  },
  {
    q: "Does the vin chaud contain alcohol?",
    a: `It may. Our vin chaud is made with red wine, and a small amount of alcohol may remain. It is served hot only and is a winter seasonal item, ${won(VIN_CHAUD.price)}. If you need to avoid alcohol (for example during pregnancy, for children, or before driving), please ask the staff before ordering.`,
  },
  {
    q: "Do you have winter set menus?",
    a: `Yes. These winter sets are available with advance reservation: ${WINTER_SETS.map((it) => `${it.nameEn} ${won(it.price)}`).join(", ")}. To reserve, call ${PHONE_INTL}.`,
  },
  {
    q: "When can I get patbingsu (Korean shaved ice)?",
    a: `Homemade snowflake patbingsu (${won(PATBINGSU.price)}) is a summer menu item, usually served around April to September when daytime temperatures rise above 28°C. Availability depends on the weather and the store, so please call ahead.`,
  },
  {
    q: "Which baked goods are made in the store?",
    a: `${DAILY_BAKED_EN.join(", ")} are baked in the store every morning.`,
  },
  {
    q: "Do you take group orders or deliver?",
    a: `Yes. Please order one day ahead, or at least 5 hours in advance. Phone: ${PHONE_INTL}.`,
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CafeOrCoffeeShop",
      "@id": `${SITE_URL}/gbrick/info#cafe`,
      name: GBRICK_BRAND.nameEn,
      alternateName: [GBRICK_BRAND.nameKo, "G.BRICK COFFEE"],
      description: `Specialty coffee cafe in Eunpyeong-gu, Seoul, ${HANOK_EN} from Eunpyeong Hanok Village. Americano with a ${GBRICK_BRAND.beansEn.charAt(0).toLowerCase()}${GBRICK_BRAND.beansEn.slice(1)}, homemade grapefruit drinks, strawberry matcha latte, bungeoppang (winter), vin chaud made with red wine (may contain a small amount of alcohol; winter), winter sets by advance reservation, snowflake patbingsu (summer), and scones and levain cookies baked in store every morning.`,
      url: `${SITE_URL}/gbrick/info/en`,
      telephone: PHONE_INTL,
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
        opens: GBRICK_BRAND.hours.opens,
        closes: GBRICK_BRAND.hours.closes,
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: GBRICK_BRAND.address.en.street,
        addressLocality: GBRICK_BRAND.address.en.locality,
        addressRegion: GBRICK_BRAND.address.en.region,
        postalCode: GBRICK_BRAND.address.postalCode,
        addressCountry: "KR",
      },
      servesCuisine: ["Coffee", "Specialty Coffee", "Korean Dessert", "Bakery"],
      priceRange: GBRICK_PRICE_RANGE,
      currenciesAccepted: "KRW",
      sameAs: [GBRICK_BRAND.social.instagram, GBRICK_BRAND.social.youtube, GBRICK_BRAND.social.tiktok, GBRICK_BRAND.maps.google],
      hasMap: [GBRICK_BRAND.maps.google, GBRICK_BRAND.maps.naver],
      hasMenu: {
        "@type": "Menu",
        inLanguage: "en",
        hasMenuSection: [
          ...GBRICK_BRAND.menu.map((sec) => ({
            "@type": "MenuSection",
            name: sec.sectionEn,
            hasMenuItem: sec.items.map((it) => ({
              "@type": "MenuItem",
              name: it.nameEn,
              ...(it.noteEn && { description: it.noteEn }),
              offers: { "@type": "Offer", price: String(it.price), priceCurrency: "KRW" },
            })),
          })),
          {
            "@type": "MenuSection",
            name: "Bakery & Desserts",
            hasMenuItem: GBRICK_BRAND.bakery.map((b) => ({
              "@type": "MenuItem",
              name: b.nameEn,
              ...("dailyBaked" in b && b.dailyBaked && { description: "Baked in store every morning." }),
              offers: { "@type": "Offer", price: String(b.price), priceCurrency: "KRW" },
            })),
          },
        ],
      },
    },
    {
      "@type": "FAQPage",
      inLanguage: "en",
      mainEntity: FAQ_EN.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "GBRICK Coffee", item: `${SITE_URL}/gbrick/info/en` },
      ],
    },
  ],
};

// 레이아웃이 제목 뒤에 " | GBRICK Coffee"를 붙인다 — 합쳐서 60자 이내로 둔다
const TITLE = "Coffee near Eunpyeong Hanok Village (지브릭커피)";
const OG_TITLE = "GBRICK Coffee (지브릭커피) — Specialty Coffee near Eunpyeong Hanok Village, Seoul";
const DESCRIPTION = `Specialty coffee cafe in Eunpyeong-gu, Seoul. Open daily ${GBRICK_BRAND.hours.opens}–${GBRICK_BRAND.hours.closes}. Americano, grapefruit ade, bungeoppang, vin chaud, fresh scones.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/gbrick/info/en", languages: { ko: "/gbrick/info", en: "/gbrick/info/en" } },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["ko_KR"],
    url: "/gbrick/info/en",
    siteName: "GBRICK Coffee",
    title: OG_TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: "/images/portfolio/website/designfobee-gbrick-storefront-night-01.webp",
        width: 1200,
        height: 630,
        alt: "GBRICK Coffee storefront at night, Eunpyeong-gu, Seoul",
      },
    ],
  },
};

const btn = "rounded-full px-5 py-2.5 text-sm font-semibold";

export default function GBrickInfoEnPage() {
  return (
    <>
      <Header />
      <main lang="en">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        {/* ── Hero ── */}
        <section className="bg-stone-950 py-20 text-white sm:py-28">
          <div className="container-px mx-auto max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">Specialty Coffee · Seoul</p>
            <h1 className="mt-4 text-4xl font-bold sm:text-5xl">
              GBRICK Coffee
              <br />
              <span className="text-2xl font-normal text-stone-300 sm:text-3xl" lang="ko">
                지브릭커피
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-stone-300">
              Specialty coffee, homemade grapefruit drinks, bungeoppang (winter) and freshly baked scones in Eunpyeong
              New Town, {HANOK_EN} from Eunpyeong Hanok Village. Open at the same location for {yearsSince(GBRICK_FOUNDED_YEAR)} years.
            </p>
            <address className="mt-6 not-italic text-[15px] text-stone-400">
              <p>{ADDRESS_EN}</p>
              <p lang="ko">{GBRICK_BRAND.address.full}</p>
              <p className="mt-1">{HOURS_EN}</p>
              <p>
                Phone:{" "}
                <a href={`tel:${PHONE_INTL}`} className="text-amber-400 hover:underline">
                  {PHONE_INTL}
                </a>
              </p>
            </address>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={GBRICK_BRAND.maps.google} target="_blank" rel="noopener noreferrer" className={`${btn} bg-amber-400 text-stone-950 hover:bg-amber-300`}>
                Google Maps
              </a>
              <a href={GBRICK_BRAND.maps.naver} target="_blank" rel="noopener noreferrer" className={`${btn} border border-stone-600 text-stone-200 hover:border-stone-400`}>
                Naver Map
              </a>
              <a href={GBRICK_BRAND.social.instagram} target="_blank" rel="noopener noreferrer" className={`${btn} border border-stone-600 text-stone-200 hover:border-stone-400`}>
                Instagram
              </a>
              <a href="/gbrick/info" hrefLang="ko" lang="ko" className={`${btn} border border-stone-600 text-stone-200 hover:border-stone-400`}>
                한국어
              </a>
            </div>
          </div>
        </section>

        {/* ── Menu ── */}
        <section id="menu" className="py-16 sm:py-24">
          <div className="container-px mx-auto max-w-4xl">
            <h2 className="text-2xl font-bold sm:text-3xl">Menu</h2>
            <p className="mt-2 text-[15px] text-muted-foreground">Prices in Korean won (KRW).</p>
            {GBRICK_BRAND.menu.map((sec) => (
              <div key={sec.section} className="mt-10">
                <h3 className="mb-4 text-lg font-semibold text-muted-foreground">{sec.sectionEn}</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {sec.items.map((it) => (
                    <div key={it.name} className="flex items-start justify-between rounded-2xl border border-border bg-muted/40 p-5">
                      <div>
                        <p className="font-semibold text-foreground">{it.nameEn}</p>
                        <p className="mt-0.5 text-[15px] text-muted-foreground" lang="ko">{it.name}</p>
                        {it.noteEn && <p className="mt-1 text-[15px] text-muted-foreground">{it.noteEn}</p>}
                      </div>
                      <p className="ml-4 shrink-0 text-lg font-bold tabular-nums text-accent">{won(it.price)}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="mt-10">
              <h3 className="mb-4 text-lg font-semibold text-muted-foreground">Bakery &amp; Desserts</h3>
              <ul className="grid gap-x-6 gap-y-2 rounded-2xl border border-border bg-muted/40 p-5 text-[15px] text-foreground sm:grid-cols-2">
                {GBRICK_BRAND.bakery.map((b) => (
                  <li key={b.name} className="flex justify-between gap-4">
                    <span>{b.nameEn}</span>
                    <span className="tabular-nums text-muted-foreground">{won(b.price)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[15px] text-muted-foreground">{DAILY_BAKED_EN.join(", ")} are baked in the store every morning.</p>
            </div>
            <p className="mt-6 text-[15px] text-muted-foreground">
              * Prices may change; please check in store. Seasonal items are not sold out of season. Winter sets are
              available with advance reservation (call {PHONE_INTL}). Vin chaud is made with red wine and may contain a
              small amount of alcohol.
            </p>
          </div>
        </section>

        {/* ── About ── */}
        <section id="about" className="bg-muted/40 py-16 sm:py-24">
          <div className="container-px mx-auto max-w-4xl">
            <h2 className="text-2xl font-bold sm:text-3xl">About</h2>
            <p className="mt-6 text-[15px] leading-relaxed text-muted-foreground">
              GBRICK Coffee is a specialty coffee cafe designed and run by DesignFOBEE, a space design company founded in{" "}
              {FOUNDED_YEAR}. Since opening in {GBRICK_FOUNDED_YEAR}, it has served coffee at 12 Yeonseo-ro 48-gil in
              Eunpyeong-gu, Seoul. The idea is simple: people come for a good space as much as for the coffee.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              The shop is on the ground floor of an apartment complex shopping arcade, with a step-free entrance. It is{" "}
              {HANOK_EN} from Eunpyeong Hanok Village, so it is an easy stop before or after visiting the village.
            </p>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" className="py-16 sm:py-24">
          <div className="container-px mx-auto max-w-3xl">
            <h2 className="text-2xl font-bold sm:text-3xl">Frequently Asked Questions</h2>
            <div className="mt-8 flex flex-col gap-4">
              {FAQ_EN.map((item) => (
                <details key={item.q} className="group rounded-2xl border border-border bg-muted/40 p-6">
                  <summary className="cursor-pointer list-none text-[15px] font-semibold text-foreground marker:content-none">
                    <span className="flex items-start justify-between gap-4">
                      {item.q}
                      <span className="shrink-0 text-accent transition-transform group-open:rotate-45">+</span>
                    </span>
                  </summary>
                  <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Location ── */}
        <section id="location" className="bg-muted/40 py-16 sm:py-24">
          <div className="container-px mx-auto max-w-4xl">
            <h2 className="text-2xl font-bold sm:text-3xl">Location &amp; Contact</h2>
            <address className="mt-6 not-italic text-[15px] leading-relaxed text-muted-foreground">
              <p>{ADDRESS_EN}</p>
              <p className="mt-1">
                For taxis and map apps (Korean): <span lang="ko">{GBRICK_BRAND.address.full}</span>
              </p>
              <p className="mt-1">{HOURS_EN}</p>
              <p className="mt-1">
                Phone:{" "}
                <a href={`tel:${PHONE_INTL}`} className="text-accent hover:underline">
                  {PHONE_INTL}
                </a>
              </p>
            </address>
            <div className="mt-4 flex flex-wrap gap-4 text-[15px] font-semibold">
              <a href={GBRICK_BRAND.maps.google} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                Google Maps →
              </a>
              <a href={GBRICK_BRAND.maps.naver} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                Naver Map →
              </a>
              <a href={GBRICK_BRAND.maps.kakao} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                Kakao Map →
              </a>
            </div>
            <p className="mt-6 text-[15px] text-muted-foreground">
              Operated by DesignFOBEE Inc. (<span lang="ko">{COMPANY.name}</span>).
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
