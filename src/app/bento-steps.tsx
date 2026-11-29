"use client";

import { type CSSProperties, type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";

export type BentoStep = { title: string; text: string; preview: ReactNode };

const COLS = 2;
const ACTIVE_COL_FR = 2.4;
const ACTIVE_ROW_FR = 1.8;

/** 目前放大的那一欄（列）是 n fr，其他是 1fr；沒有放大時全部 1fr */
function track(count: number, active: number | null, fr: number) {
  return Array.from({ length: count }, (_, i) => (i === active ? `${fr}fr` : "1fr")).join(" ");
}

/**
 * 首頁的步驟卡，Bento 展開效果：滑鼠移到某一格，那格所在的欄與列放大（欄 2.4 倍、列 1.8 倍），
 * 其他格同步縮小讓位，放大那格的標題變大、說明文字展開；離開後恢復平均。
 * 只在有滑鼠的寬螢幕啟用（globals.css 的 bento variant）；手機與觸控裝置是一般的單欄排版、說明一律顯示。
 */
export function BentoSteps({ steps, baseDelay }: { steps: BentoStep[]; baseDelay: number }) {
  const [active, setActive] = useState<number | null>(null);
  const rows = Math.ceil(steps.length / COLS);
  const activeCol = active === null ? null : active % COLS;
  const activeRow = active === null ? null : Math.floor(active / COLS);

  return (
    <ol
      onPointerLeave={() => setActive(null)}
      style={
        {
          "--cols": track(COLS, activeCol, ACTIVE_COL_FR),
          "--rows": track(rows, activeRow, ACTIVE_ROW_FR),
        } as CSSProperties
      }
      className="grid gap-3 transition-[grid-template-columns,grid-template-rows] duration-[550ms] ease-in-out motion-reduce:transition-none sm:grid-cols-(--cols) sm:grid-rows-(--rows) bento:h-[34rem]"
    >
      {steps.map(({ title, text, preview }, i) => {
        const on = active === i;
        return (
          <li
            key={title}
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
            data-active={on || undefined}
            className="group fade-down flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl bg-card"
            style={{ "--delay": `${baseDelay + i * 90}ms` } as CSSProperties}
          >
            <div className="flex flex-col p-5">
              <h3 className="flex items-baseline gap-2 text-[1.05rem] font-semibold transition-[font-size] duration-[550ms] ease-in-out motion-reduce:transition-none bento:group-data-active:text-2xl">
                <span className="text-sm text-primary-ink tabular-nums">{i + 1}</span>
                <span className="truncate">{title}</span>
              </h3>
              {/* 說明：寬螢幕平常收起（0fr），放大時展開（1fr）並淡入；仍留在無障礙樹裡 */}
              <div
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-[550ms] ease-in-out motion-reduce:transition-none",
                  "bento:grid-rows-[0fr] bento:opacity-0 bento:group-data-active:grid-rows-[1fr] bento:group-data-active:opacity-100",
                )}
              >
                <p className="min-h-0 overflow-hidden pt-1.5 text-sm text-pretty text-muted-foreground">{text}</p>
              </div>
            </div>
            <div
              aria-hidden
              className="flex h-30 min-h-0 items-center justify-center overflow-hidden bg-muted px-4 select-none sm:h-36 bento:h-auto bento:flex-1"
            >
              {preview}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
