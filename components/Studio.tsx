'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { FREE_GENERATIONS, ROOM_TYPES, STYLES } from '@/lib/constants';
import CompareSlider from './CompareSlider';
import Reveal from './Reveal';
import { ContactForm } from './home/ContactForm';

const BYOK_STORAGE_KEY = 'designfobee_byok_key';
const BYOK_USES_KEY = 'designfobee_byok_session_uses';
const FREE_EXHAUSTED_TEXT = `무료 체험 ${FREE_GENERATIONS}회를 모두 사용하셨습니다. 아래 "내 Gemini API 키로 계속 이용"을 켜고 본인 API 키를 등록하면 본인 사용량·요금제에 따라 추가로 이용할 수 있습니다. 바로 상담을 원하시면 상담 신청을 남겨 주세요.`;
const SCHEDULE_OPTIONS = ['1개월 이내', '3개월 이내', '6개월 이내', '미정'] as const;

const LOADING_STATUSES = [
  '공간 구조 분석 중...',
  '스타일 요소 배치 중...',
  '조명 및 색상 튜닝 중...',
  '최종 고화질 렌더링 중...',
];

/** 업로드 이미지 전처리 — Canvas로 긴 쪽 maxDim까지 다운스케일 */
function downscaleImage(file: File, maxDim = 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('이미지 처리에 실패했습니다.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('이미지를 불러올 수 없습니다.'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('파일을 읽을 수 없습니다.'));
    reader.readAsDataURL(file);
  });
}

export default function Studio() {
  // 입력 상태
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState(ROOM_TYPES[0].id);
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0].id);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 평면도(선택) — 있으면 AI가 실제 벽·동선 구조를 참고해 디자인한다.
  const [floorPlanImage, setFloorPlanImage] = useState<string | null>(null);
  const [isFloorPlanDragOver, setIsFloorPlanDragOver] = useState(false);
  const floorPlanInputRef = useRef<HTMLInputElement>(null);

  // 무료 체험 남은 횟수 — 서버(HttpOnly 쿠키)가 센 값을 받아 표시만 한다(null = 확인 전).
  const [freeRemaining, setFreeRemaining] = useState<number | null>(null);
  const freeExhausted = freeRemaining !== null && freeRemaining <= 0;

  // 본인 Gemini API 키(BYOK). 기본은 sessionStorage(탭을 닫으면 삭제),
  // "이 기기에 기억하기"를 켠 경우에만 localStorage에 둔다. 서버에는 저장하지 않는다.
  const [byokMode, setByokMode] = useState(false);
  const [byokKey, setByokKey] = useState('');
  const [rememberKey, setRememberKey] = useState(false);
  const [byokSessionUses, setByokSessionUses] = useState(0);

  // 견적 상담 정보(예상 견적은 실측 후 담당 디자이너가 안내 — 화면에서 금액을 지어내지 않는다).
  const [areaPyeong, setAreaPyeong] = useState('');
  const [schedule, setSchedule] = useState<string>(SCHEDULE_OPTIONS[0]);

  // 생성 상태
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [generationTime, setGenerationTime] = useState<number | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 대화형 리파인 상태
  const [refineHistory, setRefineHistory] = useState<{ instruction: string; imageUrl: string }[]>([]);
  const [refineInput, setRefineInput] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);

  useEffect(() => {
    // 스타일 갤러리 카드에서 스타일을 미리 선택했을 때
    const onPickStyle = (e: Event) => {
      const styleId = (e as CustomEvent<string>).detail;
      if (STYLES.some((s) => s.id === styleId)) {
        setSelectedStyle(styleId);
        setResultImage(null);
      }
    };
    window.addEventListener('designfobee:style', onPickStyle);
    return () => window.removeEventListener('designfobee:style', onPickStyle);
  }, []);

  useEffect(() => {
    fetch('/api/generate')
      .then((res) => res.json())
      .then((data) => {
        if (typeof data.remainingFree === 'number') setFreeRemaining(data.remainingFree);
      })
      .catch(() => {});

    try {
      const remembered = localStorage.getItem(BYOK_STORAGE_KEY);
      const sessionKey = sessionStorage.getItem(BYOK_STORAGE_KEY);
      const stored = remembered || sessionKey || '';
      if (stored) {
        setByokKey(stored);
        setByokMode(true);
        setRememberKey(Boolean(remembered));
      }
      setByokSessionUses(Number(sessionStorage.getItem(BYOK_USES_KEY)) || 0);
      // 예전 버전이 브라우저에 남긴 무료 횟수·모드 값은 더 이상 쓰지 않는다.
      localStorage.removeItem('designfobee_free_generations');
      localStorage.removeItem('designfobee_byok_mode');
    } catch {
      // 저장소 접근이 막힌 브라우저(사생활 보호 모드 등) — 키는 이번 화면에서만 쓴다.
    }
  }, []);

  const saveKey = (key: string, remember: boolean) => {
    try {
      localStorage.removeItem(BYOK_STORAGE_KEY);
      sessionStorage.removeItem(BYOK_STORAGE_KEY);
      if (key) (remember ? localStorage : sessionStorage).setItem(BYOK_STORAGE_KEY, key);
    } catch {
      // 저장 실패해도 이번 화면의 상태로는 계속 쓸 수 있다.
    }
  };

  const handleKeyChange = (key: string) => {
    setByokKey(key);
    saveKey(key.trim(), rememberKey);
  };

  const handleRememberToggle = () => {
    const next = !rememberKey;
    setRememberKey(next);
    saveKey(byokKey.trim(), next);
  };

  const handleDeleteKey = () => {
    saveKey('', false);
    setByokKey('');
    setRememberKey(false);
    setByokMode(false);
  };

  const countByokUse = () => {
    setByokSessionUses((prev) => {
      const next = prev + 1;
      try {
        sessionStorage.setItem(BYOK_USES_KEY, String(next));
      } catch {}
      return next;
    });
  };

  const handleByokToggle = () => setByokMode((prev) => !prev);

  const handleImageFile = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('이미지 파일(JPG, PNG, WebP)만 업로드할 수 있습니다.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('파일 크기는 10MB를 초과할 수 없습니다.');
      return;
    }

    downscaleImage(file)
      .then((dataUrl) => {
        setUploadedImage(dataUrl);
        setResultImage(null);
        setErrorMsg(null);
      })
      .catch(() => setErrorMsg('이미지 처리 중 오류가 발생했습니다.'));
  };

  const handleFloorPlanFile = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('평면도는 이미지 파일(JPG, PNG, WebP)만 업로드할 수 있습니다.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('평면도 파일 크기는 10MB를 초과할 수 없습니다.');
      return;
    }

    downscaleImage(file)
      .then((dataUrl) => {
        setFloorPlanImage(dataUrl);
        setErrorMsg(null);
      })
      .catch(() => setErrorMsg('평면도 처리 중 오류가 발생했습니다.'));
  };

  const handleGenerate = async () => {
    if (!uploadedImage) {
      setErrorMsg('공간 인테리어를 위해 먼저 사진을 업로드해 주세요.');
      return;
    }
    if (!byokMode && freeExhausted) {
      setErrorMsg(FREE_EXHAUSTED_TEXT);
      return;
    }
    if (byokMode && !byokKey.trim()) {
      setErrorMsg('API 키가 입력되지 않았습니다. AI Studio에서 발급받은 API 키를 입력해 주세요.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setResultImage(null);
    setLoadingStep(0);

    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % LOADING_STATUSES.length);
    }, 2500);
    const startTime = Date.now();

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: uploadedImage,
          floorPlanImage: floorPlanImage || null,
          roomTypeId: selectedRoom,
          styleId: selectedStyle,
          byokKey: byokMode ? byokKey.trim() : null,
        }),
      });

      const data = await res.json();
      if (typeof data.remainingFree === 'number') setFreeRemaining(data.remainingFree);
      if (!res.ok) {
        throw new Error(data.error || '이미지 생성에 실패했습니다.');
      }

      setResultImage(`data:image/png;base64,${data.image}`);
      setGenerationTime(Number(((Date.now() - startTime) / 1000).toFixed(1)));

      if (byokMode) countByokUse();
    } catch (err) {
      console.error(err);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : '인테리어 생성 중 오류가 발생했습니다. 다시 시도해 주세요.'
      );
    } finally {
      clearInterval(interval);
      setIsLoading(false);
    }
  };

  const handleRefine = async () => {
    if (!resultImage || !refineInput.trim()) return;
    if (!byokMode && freeExhausted) {
      setRefineError(FREE_EXHAUSTED_TEXT);
      return;
    }

    setIsRefining(true);
    setRefineError(null);

    try {
      const res = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: resultImage,
          instruction: refineInput.trim(),
          byokKey: byokMode ? byokKey.trim() : null,
        }),
      });

      const data = await res.json();
      if (typeof data.remainingFree === 'number') setFreeRemaining(data.remainingFree);
      if (!res.ok) {
        throw new Error(data.error || '반영에 실패했습니다.');
      }

      const nextImage = `data:image/png;base64,${data.image}`;
      setRefineHistory((prev) => [...prev, { instruction: refineInput.trim(), imageUrl: nextImage }]);
      setResultImage(nextImage);
      setRefineInput('');

      if (byokMode) countByokUse();
    } catch (err) {
      setRefineError(err instanceof Error ? err.message : '반영 중 오류가 발생했습니다.');
    } finally {
      setIsRefining(false);
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `designfobee_${selectedRoom}_${selectedStyle}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetResult = () => {
    setResultImage(null);
    setGenerationTime(null);
    setRefineHistory([]);
    setRefineInput('');
    setRefineError(null);
  };

  const resetAll = () => {
    setUploadedImage(null);
    setFloorPlanImage(null);
    setResultImage(null);
    setGenerationTime(null);
    setErrorMsg(null);
    setRefineHistory([]);
    setRefineInput('');
    setRefineError(null);
  };

  return (
    <section id="studio" className="w-full scroll-mt-16 border-t border-line">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-clay">
                Studio
              </p>
              <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-ink md:text-4xl">
                AI 디자인 스튜디오
              </h2>
            </div>
            <span className="rounded-full border border-line bg-paper-raised px-4 py-2 text-xs font-semibold text-ink-soft">
              {byokMode
                ? `내 Gemini API 키로 이용 중 · 이번 방문 ${byokSessionUses}회 사용`
                : freeRemaining === null
                  ? `무료 체험 ${FREE_GENERATIONS}회 제공`
                  : `무료 체험 ${FREE_GENERATIONS}회 중 ${freeRemaining}회 남음`}
            </span>
          </div>
        </Reveal>

        <Reveal delay={100} className="mt-10">
          <div className="rounded-3xl border border-line bg-paper-raised p-6 shadow-lift md:p-10">
            {resultImage && uploadedImage ? (
              /* ── 생성 완료 결과 ── */
              <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8 animate-fade-in">
                <div className="text-center">
                  <span className="rounded-full bg-clay px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-paper">
                    Redesign Complete
                  </span>
                  <h3 className="font-display mt-4 text-2xl font-bold text-ink">
                    새로운 공간이 완성되었습니다
                  </h3>
                  <p className="mt-1.5 text-xs text-ink-faint">
                    {STYLES.find((s) => s.id === selectedStyle)?.label} 스타일 · 생성 소요{' '}
                    {generationTime}초
                  </p>
                </div>

                <CompareSlider
                  beforeSrc={uploadedImage}
                  afterSrc={resultImage}
                  beforeAlt="업로드한 원본 공간"
                  afterAlt="리디자인된 공간"
                />

                {/* 대화형 리파인 — 결과에 자연어로 계속 요청해 다듬는다 */}
                <div className="w-full max-w-md rounded-2xl border border-line bg-paper p-5">
                  <p className="text-sm font-bold text-ink">AI와 대화하며 다듬기</p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    예: 소파를 더 밝은 색으로, 조명을 따뜻하게 바꿔줘
                  </p>

                  {refineHistory.length > 0 && (
                    <ul className="mt-3 flex flex-col gap-2">
                      {refineHistory.map((item, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-ink-soft">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.imageUrl} alt="" className="h-8 w-8 rounded-md object-cover" />
                          <span>&quot;{item.instruction}&quot; 반영 완료</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {!byokMode && freeExhausted ? (
                    <p className="mt-3 text-xs text-ink-soft">
                      무료 체험 횟수를 모두 사용했습니다. 아래 &quot;내 Gemini API 키로 계속 이용&quot;을 켜 주세요.
                    </p>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleRefine();
                      }}
                      className="mt-3 flex flex-col gap-2 sm:flex-row"
                    >
                      <input
                        value={refineInput}
                        onChange={(e) => setRefineInput(e.target.value)}
                        placeholder="어떻게 다듬을까요?"
                        disabled={isRefining}
                        maxLength={200}
                        className="w-full rounded-xl border border-line bg-paper-raised px-4 py-3 text-sm text-ink placeholder-ink-faint transition-colors focus:border-clay focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={isRefining || !refineInput.trim()}
                        className={`shrink-0 cursor-pointer rounded-xl px-6 py-3 text-sm font-semibold transition-all duration-200 ${
                          isRefining || !refineInput.trim()
                            ? 'cursor-not-allowed bg-sand text-ink-faint'
                            : 'bg-ink text-paper hover:bg-clay active:scale-95'
                        }`}
                      >
                        {isRefining ? '반영 중...' : '반영하기'}
                      </button>
                    </form>
                  )}

                  {refineError && <p className="mt-2 text-xs text-clay-deep">{refineError}</p>}
                </div>

                <div className="flex w-full flex-wrap justify-center gap-3">
                  <button
                    onClick={handleDownload}
                    className="cursor-pointer rounded-full bg-ink px-8 py-3.5 text-sm font-semibold text-paper shadow-lift transition-all duration-200 hover:bg-clay active:scale-95"
                  >
                    고화질 PNG 다운로드
                  </button>
                  <button
                    onClick={resetResult}
                    className="cursor-pointer rounded-full border border-line-strong bg-paper-raised px-8 py-3.5 text-sm font-semibold text-ink transition-all duration-200 hover:border-ink active:scale-95"
                  >
                    다른 스타일로 다시 디자인
                  </button>
                  <button
                    onClick={resetAll}
                    className="cursor-pointer rounded-full px-6 py-3.5 text-sm font-semibold text-ink-soft transition-colors hover:text-ink"
                  >
                    다른 사진 업로드
                  </button>
                </div>

                {/* 디자인 → 예상 견적 → 전문 상담을 한 화면에서 끊김 없이 잇는다.
                    금액은 화면에서 계산하지 않는다 — prompts/pricing.ts 단가가 임시값이라
                    실제 고객에게 보여줄 수 없다(원칙 2). 면적·일정을 받아 상담 접수에 함께 넘기고,
                    예상 견적은 담당 디자이너가 실측 기준으로 안내한다. */}
                <div className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                  <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-clay">
                    Step 2 · 예상 견적 · 전문 상담
                  </p>
                  <p className="mt-2 text-center text-base font-semibold text-ink">
                    이 디자인으로 예상 견적·전문 상담 받기
                  </p>
                  <p className="mt-1 text-center text-sm leading-relaxed text-ink-soft">
                    면적과 희망 일정을 알려주시면, 지금 보신 디자인을 기준으로 담당 디자이너가 예상
                    견적을 안내해 드립니다. 정확한 금액은 현장 실측 후 확정됩니다.
                  </p>
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
                      공간 면적(평)
                      <input
                        type="number"
                        inputMode="decimal"
                        min="1"
                        value={areaPyeong}
                        onChange={(e) => setAreaPyeong(e.target.value)}
                        placeholder="예: 25"
                        className="w-full rounded-xl border border-line bg-paper-raised px-3 py-2.5 text-base text-ink placeholder-ink-faint focus:border-clay focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
                      희망 시공 시기
                      <select
                        value={schedule}
                        onChange={(e) => setSchedule(e.target.value)}
                        className="w-full rounded-xl border border-line bg-paper-raised px-3 py-2.5 text-base text-ink focus:border-clay focus:outline-none"
                      >
                        {SCHEDULE_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <div className="mt-5">
                    <ContactForm
                      variant="ai_design"
                      context={`[AI 디자인] 공간: ${ROOM_TYPES.find((r) => r.id === selectedRoom)?.label ?? selectedRoom} · 스타일: ${STYLES.find((st) => st.id === selectedStyle)?.label ?? selectedStyle} · 면적: ${areaPyeong ? `${areaPyeong}평` : '미입력'} · 희망 시기: ${schedule}${refineHistory.length ? ` · 추가 요청: ${refineHistory.map((h) => h.instruction).join(' / ')}` : ''}`}
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* ── 입력 단계 ── */
              <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-12">
                {/* 01. 업로드 + 평면도(선택) */}
                <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <p className="flex items-baseline gap-2 text-base font-bold text-ink">
                    <span className="font-display text-sm text-clay">01</span>
                    원본 공간 사진 업로드
                  </p>

                  {!uploadedImage ? (
                    <div
                      role="button"
                      tabIndex={0}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragOver(true);
                      }}
                      onDragLeave={() => setIsDragOver(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragOver(false);
                        if (e.dataTransfer.files?.[0]) handleImageFile(e.dataTransfer.files[0]);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      className={`flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-300 ${
                        isDragOver
                          ? 'scale-[0.99] border-clay bg-clay-soft'
                          : 'border-line-strong bg-paper hover:border-ink-faint'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept="image/png, image/jpeg, image/webp"
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleImageFile(e.target.files[0]);
                          e.target.value = '';
                        }}
                      />
                      <svg
                        width="36"
                        height="36"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                        className="text-ink-faint"
                      >
                        <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5" />
                        <circle cx="9" cy="9" r="1.8" fill="currentColor" />
                        <path d="M4 17l5-5 4 4 3-3 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                      </svg>
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          파일을 드래그하거나 클릭해서 업로드
                        </p>
                        <p className="mt-1.5 text-xs text-ink-faint">
                          JPG · PNG · WebP, 최대 10MB
                          <br />
                          업로드 시 1024px로 자동 최적화됩니다
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line shadow-lift">
                      <Image src={uploadedImage} alt="업로드한 공간 미리보기" fill className="object-cover" />
                      <button
                        onClick={resetAll}
                        title="사진 삭제"
                        className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-ink/75 text-paper backdrop-blur-sm transition-all duration-200 hover:bg-ink active:scale-95"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

                {/* 평면도(선택) — 있으면 AI가 실제 벽·동선 구조를 참고해 디자인한다 */}
                <div className="flex flex-col gap-3">
                  <p className="flex items-baseline gap-2 text-base font-bold text-ink">
                    평면도
                    <span className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-semibold text-ink-faint">
                      선택
                    </span>
                  </p>
                  <p className="text-xs text-ink-faint">
                    평면도를 함께 올리면 AI가 실제 벽·동선 구조를 참고해 더 정확하게 디자인합니다.
                  </p>

                  {!floorPlanImage ? (
                    <div
                      role="button"
                      tabIndex={0}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsFloorPlanDragOver(true);
                      }}
                      onDragLeave={() => setIsFloorPlanDragOver(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsFloorPlanDragOver(false);
                        if (e.dataTransfer.files?.[0]) handleFloorPlanFile(e.dataTransfer.files[0]);
                      }}
                      onClick={() => floorPlanInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          floorPlanInputRef.current?.click();
                        }
                      }}
                      className={`flex aspect-[16/9] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-6 text-center transition-all duration-300 ${
                        isFloorPlanDragOver
                          ? 'scale-[0.99] border-clay bg-clay-soft'
                          : 'border-line-strong bg-paper hover:border-ink-faint'
                      }`}
                    >
                      <input
                        ref={floorPlanInputRef}
                        type="file"
                        className="hidden"
                        accept="image/png, image/jpeg, image/webp"
                        onChange={(e) => {
                          if (e.target.files?.[0]) handleFloorPlanFile(e.target.files[0]);
                          e.target.value = '';
                        }}
                      />
                      <svg
                        width="28"
                        height="28"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                        className="text-ink-faint"
                      >
                        <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M3 12h18M9 12V4M9 12v8" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                      <p className="text-xs font-semibold text-ink">평면도 이미지 업로드</p>
                    </div>
                  ) : (
                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-line shadow-lift">
                      <Image src={floorPlanImage} alt="업로드한 평면도" fill className="object-cover" />
                      <button
                        onClick={() => setFloorPlanImage(null)}
                        title="평면도 삭제"
                        className="absolute right-3 top-3 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-ink/75 text-paper backdrop-blur-sm transition-all duration-200 hover:bg-ink active:scale-95"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
                </div>

                {/* 02+03. 옵션 */}
                <div className="flex flex-col gap-8">
                  <div className="flex flex-col gap-3">
                    <p className="flex items-baseline gap-2 text-base font-bold text-ink">
                      <span className="font-display text-sm text-clay">02</span>
                      공간 유형
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {ROOM_TYPES.map((room) => (
                        <button
                          key={room.id}
                          onClick={() => {
                            setSelectedRoom(room.id);
                            setErrorMsg(null);
                          }}
                          className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                            selectedRoom === room.id
                              ? 'bg-ink text-paper shadow-lift'
                              : 'border border-line bg-paper text-ink-soft hover:border-line-strong hover:text-ink'
                          }`}
                        >
                          {room.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <p className="flex items-baseline gap-2 text-base font-bold text-ink">
                      <span className="font-display text-sm text-clay">03</span>
                      디자인 스타일
                    </p>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                      {STYLES.map((style) => (
                        <button
                          key={style.id}
                          onClick={() => {
                            setSelectedStyle(style.id);
                            setErrorMsg(null);
                          }}
                          className={`flex cursor-pointer flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-all duration-200 ${
                            selectedStyle === style.id
                              ? 'border-clay bg-clay-soft shadow-lift'
                              : 'border-line bg-paper hover:-translate-y-0.5 hover:border-line-strong'
                          }`}
                        >
                          <span className="flex items-center gap-1">
                            {style.swatch.map((color) => (
                              <span
                                key={color}
                                className="h-3 w-3 rounded-full border border-ink/10"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </span>
                          <span className="text-xs font-bold text-ink sm:text-sm">
                            {style.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* BYOK + 에러 + 생성 버튼 (전체 폭) */}
                <div className="flex flex-col gap-5 lg:col-span-2">
                  <div className="rounded-2xl border border-line bg-paper p-5">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold text-ink">내 Gemini API 키로 계속 이용</p>
                        <p className="mt-0.5 text-xs text-ink-soft">
                          본인 키를 연결하면 본인 Google 계정의 사용량·요금제에 따라 추가로 이용할 수 있습니다. 요금은 Google이 본인에게 청구합니다.
                        </p>
                      </div>
                      <button
                        onClick={handleByokToggle}
                        role="switch"
                        aria-checked={byokMode}
                        aria-label="내 Gemini API 키로 계속 이용"
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-clay ${
                          byokMode ? 'bg-clay' : 'bg-line-strong'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-paper-raised shadow transition duration-200 ${
                            byokMode ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {byokMode && (
                      <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 animate-fade-in">
                        <div className="flex items-center justify-between text-xs">
                          <label htmlFor="byok-key" className="font-semibold text-ink-soft">
                            개인 Gemini API Key
                          </label>
                          <a
                            href="https://aistudio.google.com/apikey"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-bold text-clay underline underline-offset-2"
                          >
                            API 키 발급 (Google AI Studio)
                          </a>
                        </div>
                        <input
                          id="byok-key"
                          type="password"
                          value={byokKey}
                          onChange={(e) => handleKeyChange(e.target.value)}
                          autoComplete="off"
                          placeholder="AI Studio에서 복사한 API Key를 입력해 주세요"
                          className="w-full rounded-xl border border-line bg-paper-raised px-4 py-3 text-sm text-ink placeholder-ink-faint transition-colors focus:border-clay focus:outline-none"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-soft">
                            <input
                              type="checkbox"
                              checked={rememberKey}
                              onChange={handleRememberToggle}
                              className="h-4 w-4 accent-clay"
                            />
                            이 기기에 기억하기 (공용 PC에서는 끄세요)
                          </label>
                          {byokKey && (
                            <button
                              type="button"
                              onClick={handleDeleteKey}
                              className="cursor-pointer rounded-full border border-line-strong px-3 py-1 text-xs font-semibold text-ink-soft transition-colors hover:border-clay hover:text-clay"
                            >
                              키 삭제
                            </button>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-ink-faint">
                          ※ 키는 이 브라우저에만 보관됩니다(기본: 탭을 닫으면 삭제). 디자인 생성 요청 때만
                          서버를 거쳐 Google로 전달되며, 서버에는 저장하지 않습니다. 이번 방문에서 내 키로{' '}
                          {byokSessionUses}회 사용했습니다. 실제 요금·한도는 Google AI Studio에서 확인해
                          주세요.
                        </p>
                      </div>
                    )}
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-xl border border-clay/30 bg-clay-soft p-4 text-xs leading-relaxed text-clay-deep"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <button
                    onClick={handleGenerate}
                    disabled={isLoading || !uploadedImage}
                    className={`w-full rounded-2xl py-4 text-base font-bold transition-all duration-300 ${
                      isLoading || !uploadedImage
                        ? 'cursor-not-allowed bg-sand text-ink-faint'
                        : 'cursor-pointer bg-ink text-paper shadow-lift hover:-translate-y-0.5 hover:bg-clay active:scale-[0.99]'
                    }`}
                  >
                    {isLoading ? '새로운 인테리어 생성 중...' : '인테리어 디자인 생성하기'}
                  </button>

                  {isLoading && (
                    <div className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-paper py-8">
                      <div className="flex items-center gap-2">
                        {[0, 150, 300].map((delay) => (
                          <span
                            key={delay}
                            className="h-2 w-2 animate-bounce rounded-full bg-clay"
                            style={{ animationDelay: `${delay}ms` }}
                          />
                        ))}
                      </div>
                      <p className="text-sm font-semibold text-ink" aria-live="polite">
                        {LOADING_STATUSES[loadingStep]}
                      </p>
                      <p className="text-xs text-ink-faint">
                        첫 생성에는 약 10초가 소요됩니다. 잠시만 기다려 주세요.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
