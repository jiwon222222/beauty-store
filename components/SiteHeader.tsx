import Link from "next/link";
import CartLink from "./CartLink";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        <Link href="/" className="shrink-0 text-xl font-black tracking-tight sm:text-2xl">
          오늘결
        </Link>

        {/* JS 없이도 동작하는 일반 GET 폼: /?q=검색어 로 이동 */}
        <form action="/" role="search" className="min-w-0 flex-1">
          <label htmlFor="site-search" className="sr-only">
            상품 검색
          </label>
          <input
            id="site-search"
            type="search"
            name="q"
            placeholder="브랜드나 상품명으로 찾기"
            className="w-full rounded-full bg-mist px-4 py-2 text-sm placeholder:text-sub sm:max-w-md"
          />
        </form>

        <CartLink />
      </div>
    </header>
  );
}
