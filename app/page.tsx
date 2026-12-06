import { Suspense } from "react";
import Catalog from "@/components/Catalog";

export default function HomePage() {
  return (
    <>
      <h1 className="sr-only">오늘결 상품 목록</h1>
      {/* Catalog 는 URL 쿼리를 읽으므로 Suspense 로 감쌉니다. 그동안 보일 자리 표시를 fallback 으로 둡니다. */}
      <Suspense fallback={<CatalogSkeleton />}>
        <Catalog />
      </Suspense>
    </>
  );
}

function CatalogSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7 sm:gap-2">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="h-20 rounded-md bg-mist sm:h-28" />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[4/5] rounded-md bg-mist" />
        ))}
      </div>
    </div>
  );
}
