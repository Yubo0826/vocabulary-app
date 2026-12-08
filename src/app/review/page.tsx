import { Settings } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/review";
import { getReviewState } from "@/lib/review-session";
import { requireUser } from "@/lib/session";
import { RatingHelp } from "./rating-help";
import { ReviewSession } from "./review-session";
import { ReviewSkeleton } from "./review-skeleton";

export const metadata = { title: "複習" };

export default function ReviewPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <h1 className="text-2xl font-semibold">複習</h1>
          <RatingHelp />
        </div>
        <Button asChild variant="ghost" size="icon-lg" className="text-muted-foreground">
          <Link href="/settings" aria-label="複習設定" title="複習設定">
            <Settings />
          </Link>
        </Button>
      </div>
      <Suspense fallback={<ReviewSkeleton />}>
        <Review />
      </Suspense>
    </div>
  );
}

async function Review() {
  const user = await requireUser("/review");
  const [initial, settings] = await Promise.all([getReviewState(user.id), getSettings(user.id)]);
  // ReviewSession 把 initial 存進 useState，之後的新 props 不會蓋過去；而 cacheComponents 會把離開的頁面
  // 藏起來保留狀態（React Activity），從設定頁回來時元件還是同一個，就會顯示舊設定算出的卡片與數量。
  // 用設定當 key：設定一改就重新掛載，從新的狀態開始；設定沒變時保留複習到一半的狀態
  const key = [settings.newCardsPerDay, settings.desiredRetention, settings.dayStartsAtHour, settings.timezone, settings.frontExample].join("|");
  return <ReviewSession key={key} initial={initial} />;
}
