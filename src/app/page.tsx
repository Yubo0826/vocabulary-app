import { BookOpenCheck, Bookmark, Cloud, MousePointerClick, Search } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, Suspense } from "react";
import { SearchBox } from "@/components/search-box";
import { TagChip } from "@/components/tag-chip";
import { Button } from "@/components/ui/button";
import { EXTENSION_STORE_URL } from "@/lib/extension";
import { getCurrentUser } from "@/lib/session";
import { BentoSteps } from "./bento-steps";

/** fade-down 進場動畫的延遲（毫秒），讓區塊由上而下依序出現 */
const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export default function Home() {
  return (
    <div className="flex flex-col pt-[clamp(0px,4vh,40px)]">
      {/* 搜尋區：Material 3 的做法，不包卡片，大標題＋膠囊搜尋列（surface container high） */}
      <section className="flex flex-col gap-5 pt-8 pb-8 sm:pt-14">
        <h1 className="fade-down text-[2rem] leading-tight font-normal sm:text-[2.6rem]">查單字</h1>
        {/* fade-down 的 transform 會建立堆疊環境，提示清單的 z-index 出不去；整塊拉到介紹區上面，清單才不會被蓋住 */}
        <div className="fade-down relative z-10" style={delay(80)}>
          <SearchBox autoFocus />
        </div>
      </section>
      {/* 介紹只給未登入的訪客；讀 session，放在 Suspense 內，搜尋區不受影響 */}
      <Suspense fallback={null}>
        <Intro />
      </Suspense>
    </div>
  );
}

/** 查字示意：輸入 went，提示列出原形 go */
function SearchPreview() {
  return (
    <div className="w-full max-w-52 overflow-hidden rounded-3xl bg-background text-sm shadow-sm">
      <div className="flex h-10 items-center gap-2 px-3.5">
        <Search className="size-4 text-muted-foreground" />
        <span>went</span>
        <span className="-ml-1.5 h-4 w-px bg-primary" />
      </div>
      <div className="mx-3.5 border-t" />
      <div className="flex items-baseline gap-2 px-3.5 py-2.5">
        <span className="font-semibold">go</span>
        <span className="truncate text-xs text-muted-foreground">去、走</span>
        <span className="ml-auto shrink-0 rounded-md bg-accent px-1.5 py-px text-[0.7rem] text-accent-foreground">原形</span>
      </div>
    </div>
  );
}

/** 收藏示意：「收藏至…」視窗的單字本清單，一本已放入 */
function SavePreview() {
  return (
    <div className="flex w-full max-w-52 flex-col rounded-2xl bg-background p-1.5 text-sm shadow-sm">
      {[
        { name: "托福單字", on: true },
        { name: "日常會話", on: false },
      ].map((b) => (
        <div key={b.name} className={`flex h-9 items-center justify-between rounded-lg px-2.5 ${b.on ? "bg-foreground/5" : ""}`}>
          {b.name}
          <Bookmark className={b.on ? "size-4 fill-primary text-primary" : "size-4 text-muted-foreground"} />
        </div>
      ))}
    </div>
  );
}

/** 筆記示意：一則單字筆記，帶標籤、有一段底色標示 */
function NotePreview() {
  return (
    <div className="flex w-full max-w-52 flex-col gap-1.5 rounded-2xl bg-background p-3 text-sm shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">affect</span>
        <TagChip name="易混淆" color="orange" className="text-[0.7rem] leading-4" />
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        動詞「影響」；名詞要用{" "}
        <span className="rounded-sm bg-amber-100 px-0.5 text-amber-900 dark:bg-amber-800/50 dark:text-amber-100">effect</span>
      </p>
    </div>
  );
}

/** 複習示意：字卡上的單字與四個評分按鈕，「記得」被按下 */
function ReviewPreview() {
  const ratings = [
    { label: "忘記", className: "bg-again/10 text-again" },
    { label: "困難", className: "bg-hard/10 text-hard" },
    { label: "記得", className: "bg-good text-background" },
    { label: "簡單", className: "bg-easy/10 text-easy" },
  ];
  return (
    <div className="flex w-full max-w-52 flex-col items-center gap-3">
      <span className="text-xl font-bold">resilient</span>
      <div className="grid w-full grid-cols-4 gap-1">
        {ratings.map((r) => (
          <span key={r.label} className={`rounded-full py-1 text-center text-xs font-medium ${r.className}`}>
            {r.label}
          </span>
        ))}
      </div>
    </div>
  );
}

const STEPS = [
  {
    title: "查字",
    text: "輸入時即時提示，拼錯也找得到，went 會帶你到 go。釋義、音標、發音、例句一次看完。",
    Preview: SearchPreview,
  },
  {
    title: "收藏",
    text: "點星號就收進最近用的單字本，想分類再換到別本，標上熟悉度。",
    Preview: SavePreview,
  },
  {
    title: "筆記",
    text: "每個字都能記下聯想和用法；文法、片語也能寫成自由筆記。用標籤分類，在「筆記」頁搜尋翻找。",
    Preview: NotePreview,
  },
  {
    title: "記憶卡片",
    text: "收藏的字自動變成字卡，FSRS 依你的記憶狀況排出下一次複習的時間。",
    Preview: ReviewPreview,
  },
];

const DETAILS: { icon: typeof Cloud; title: string; text: string; link?: { href: string; label: string } }[] = [
  { icon: Cloud, title: "雲端同步", text: "手機、電腦接著用，手機可以加入主畫面。" },
  {
    icon: MousePointerClick,
    title: "閱讀時查字",
    text: "Chrome 擴充元件：讀英文網頁時反白＋Alt 就能查。",
    link: { href: EXTENSION_STORE_URL, label: "加到 Chrome" },
  },
  {
    icon: BookOpenCheck,
    title: "出處清楚",
    text: "釋義與例句來自開放授權的字典與例句庫，逐筆標示來源。",
    link: { href: "/about", label: "看來源" },
  },
];

/**
 * 首頁搜尋列下方的介紹：給誰用、查字 → 收藏 → 筆記 → 複習的流程、其他特色。登入後不顯示。
 * 各區塊依序 fade-down 進場（介紹晚一步串流進來，延遲從自己出現時算）
 */
async function Intro() {
  if (await getCurrentUser()) return null;

  return (
    <section aria-labelledby="intro-heading" className="flex flex-col gap-10 pt-6 sm:pt-10">
      <div className="fade-down flex flex-col gap-3" style={delay(160)}>
        <h2 id="intro-heading" className="text-2xl leading-snug font-semibold text-balance">
          查到的字，留下來，記起來。
        </h2>
        <p className="text-pretty text-muted-foreground">
          給中文圈學英文的人使用。查字、收藏、筆記、複習在同一個地方，不用在字典和單字 App 之間搬字。
        </p>
      </div>

      {/* 四張步驟卡（2×2 Bento，滑鼠移上去展開）：上半文字，下半深一階的底色放該步驟介面的縮小示意（純裝飾） */}
      <BentoSteps baseDelay={260} steps={STEPS.map(({ title, text, Preview }) => ({ title, text, preview: <Preview /> }))} />

      <ul className="grid gap-5 border-t pt-8 sm:grid-cols-3 sm:gap-x-8">
        {DETAILS.map(({ icon: Icon, title, text, link }, i) => (
          <li key={title} className="fade-down flex flex-col gap-1" style={delay(650 + i * 70)}>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Icon className="size-4 text-primary-ink" aria-hidden />
              {title}
            </h3>
            <p className="text-sm text-pretty text-muted-foreground">
              {text}
              {link && (
                <>
                  {" "}
                  {link.href.startsWith("http") ? (
                    <a href={link.href} target="_blank" rel="noopener noreferrer">
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href}>{link.label}</Link>
                  )}
                </>
              )}
            </p>
          </li>
        ))}
      </ul>

      <div className="fade-down flex flex-wrap items-center gap-2" style={delay(900)}>
        <Button asChild size="lg">
          <Link href="/signup" className="hover:no-underline">
            建立帳號，開始收藏
          </Link>
        </Button>
        <Button asChild variant="ghost" size="lg" className="text-primary">
          <Link href="/login" className="hover:no-underline">
            登入
          </Link>
        </Button>
      </div>
    </section>
  );
}
