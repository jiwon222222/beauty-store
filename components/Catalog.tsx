"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useOptimistic, useRef, useTransition } from "react";
import {
  DEFAULT_FILTER,
  PRICE_BUCKETS,
  SORTS,
  activeCount,
  applyFilter,
  facetCounts,
  parseFilter,
  toQuery,
  toggle,
  type FacetCounts,
  type FilterState,
  type SortId,
} from "@/lib/catalog/filter";
import { BRANDS, PRODUCTS } from "@/lib/catalog/products";
import { CATEGORIES, CONCERNS } from "@/lib/catalog/types";
import ProductTile from "./ProductTile";

// 상품 목록 화면.
// 필터 상태를 따로 보관하지 않고 매번 URL 쿼리에서 읽습니다. 바꿀 때는 URL 만 바꿉니다.
// 그래서 상태가 한 군데(URL)에만 있고, 새로고침·공유·뒤로 가기가 그대로 동작합니다.

export default function Catalog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sheetRef = useRef<HTMLDialogElement>(null);

  const urlState = useMemo(() => parseFilter(new URLSearchParams(searchParams.toString()), BRANDS), [searchParams]);
  // URL 이 바뀌는 데는 잠깐의 시간이 걸립니다. 그 사이에도 체크박스와 목록이 바로 반응하도록
  // 누른 즉시 바뀐 상태를 먼저 보여 주고(낙관적 업데이트), URL 이 따라오면 그 값으로 맞춥니다.
  const [state, setOptimisticState] = useOptimistic(urlState);
  const [, startTransition] = useTransition();
  const results = useMemo(() => applyFilter(PRODUCTS, state), [state]);
  const counts = useMemo(() => facetCounts(PRODUCTS, state), [state]);

  const update = (patch: Partial<FilterState>) => {
    const next = { ...state, ...patch };
    const qs = toQuery(next);
    startTransition(() => {
      setOptimisticState(next);
      // replace: 체크박스를 누를 때마다 방문 기록이 쌓이지 않게. scroll: false 로 화면 위치 유지.
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  };
  const reset = () => update({ ...DEFAULT_FILTER, sort: state.sort });

  const active = activeCount(state);
  // 같은 필터 패널을 데스크톱 사이드바와 모바일 시트에 각각 그립니다.
  // 라디오 버튼은 name 이 같으면 한 묶음으로 취급되므로, 두 패널의 name·id 가 겹치지 않게 접두어를 줍니다.
  const panelProps = { state, counts, update };

  return (
    <div>
      <CategoryStrip state={state} counts={counts} update={update} />

      <div className="mt-8 lg:grid lg:grid-cols-[13rem_1fr] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-extrabold">필터</h2>
              {active > 0 && (
                <button type="button" onClick={reset} className="text-sm font-semibold text-cobalt hover:underline">
                  모두 지우기
                </button>
              )}
            </div>
            <FilterPanel {...panelProps} idPrefix="side" />
          </div>
        </aside>

        <section aria-label="상품 목록">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm" role="status">
              <strong className="font-extrabold">{results.length}개</strong> 상품
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => sheetRef.current?.showModal()}
                className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold lg:hidden"
              >
                필터{active > 0 && <span className="ml-1 text-cobalt">{active}</span>}
              </button>
              <label className="sr-only" htmlFor="sort">
                정렬
              </label>
              <select
                id="sort"
                value={state.sort}
                onChange={(e) => update({ sort: e.target.value as SortId })}
                className="rounded-full border border-line bg-white py-1.5 pl-3 pr-2 text-sm font-semibold"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {state.q && (
            <p className="mt-3 text-sm">
              <span className="font-semibold">&ldquo;{state.q}&rdquo;</span> 검색 결과
              <button type="button" onClick={() => update({ q: "" })} className="ml-2 font-semibold text-cobalt hover:underline">
                검색 지우기
              </button>
            </p>
          )}

          {results.length === 0 ? (
            <div className="mt-10 rounded-md bg-mist px-6 py-14 text-center">
              <p className="font-bold">조건에 맞는 상품이 없어요</p>
              <p className="mt-1 text-sm text-sub">필터를 줄이면 더 많은 상품을 볼 수 있어요.</p>
              <button
                type="button"
                onClick={reset}
                className="mt-5 rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-cobalt"
              >
                필터 모두 지우기
              </button>
            </div>
          ) : (
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 xl:grid-cols-4">
              {results.map((p) => (
                <li key={p.id}>
                  <ProductTile product={p} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* 모바일: 필터를 아래에서 올라오는 시트로. <dialog> 가 포커스 가두기와 ESC 닫기를 처리합니다. */}
      <dialog
        ref={sheetRef}
        aria-label="필터"
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-2xl bg-white p-0 backdrop:bg-ink/50 lg:hidden"
        onClick={(e) => {
          // 시트 바깥(어두운 배경)을 누르면 닫기
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="px-5">
          <div className="sticky top-0 z-10 flex items-baseline justify-between bg-white pb-2 pt-5">
            <h2 className="text-lg font-extrabold">필터</h2>
            <button type="button" onClick={reset} disabled={active === 0} className="text-sm font-semibold text-cobalt disabled:text-line">
              모두 지우기
            </button>
          </div>
          <FilterPanel {...panelProps} idPrefix="sheet" />
        </div>
        <div className="sticky bottom-0 border-t border-line bg-white p-3">
          <button
            type="button"
            onClick={() => sheetRef.current?.close()}
            className="w-full rounded-full bg-cobalt py-3 text-sm font-bold text-white"
          >
            {results.length}개 상품 보기
          </button>
        </div>
      </dialog>
    </div>
  );
}

type PanelProps = { state: FilterState; counts: FacetCounts; update: (patch: Partial<FilterState>) => void };

/**
 * 카테고리 = 제형 스와치.
 * 각 칸의 색은 그 카테고리 제품의 내용물 색이라, 글자를 읽기 전에 색으로 먼저 찾을 수 있습니다.
 */
function CategoryStrip({ state, counts, update }: PanelProps) {
  const all = {
    id: null,
    label: "전체",
    count: counts.catAll,
    // 여섯 카테고리 색을 세로 띠로 나란히
    background: `linear-gradient(90deg, ${CATEGORIES.map((c, i) => `${c.tint} ${(i / 6) * 100}% ${((i + 1) / 6) * 100}%`).join(", ")})`,
  };
  const items = [
    all,
    ...CATEGORIES.map((c) => ({ id: c.id, label: c.label, count: counts.cat[c.id] ?? 0, background: c.tint })),
  ];

  return (
    <nav aria-label="카테고리" className="-mx-4 sm:mx-0">
      <ul className="no-scrollbar flex snap-x scroll-px-4 gap-1.5 overflow-x-auto px-4 sm:grid sm:grid-cols-7 sm:gap-2 sm:overflow-visible sm:px-0">
        {items.map((item) => {
          const selected = state.cat === item.id;
          return (
            <li key={item.label} className="shrink-0 snap-start">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => update({ cat: item.id })}
                style={{ background: item.background }}
                className={`flex h-20 w-24 flex-col justify-between rounded-md p-2.5 text-left sm:h-28 sm:w-full sm:p-3 ${
                  selected ? "outline outline-[3px] -outline-offset-[3px] outline-ink" : ""
                }`}
              >
                <span className="self-end rounded-full bg-white/70 px-1.5 text-xs font-bold">{item.count}</span>
                <span className="text-base font-black sm:text-xl">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function FilterPanel({ state, counts, update, idPrefix }: PanelProps & { idPrefix: string }) {
  const row = "flex cursor-pointer items-center gap-2.5 py-1.5 text-sm";
  const box = "size-4 accent-cobalt";
  const count = (n: number | undefined) => <span className="ml-auto text-xs text-sub">{n ?? 0}</span>;
  // 골라도 결과가 0개인 선택지는 흐리게 (이미 고른 것은 풀 수 있어야 하므로 그대로)
  const dim = (n: number | undefined, checked: boolean) => (!n && !checked ? " text-sub" : "");

  return (
    <div className="mt-2 divide-y divide-line">
      <Group title="브랜드" idPrefix={idPrefix}>
          {BRANDS.map((b) => (
            <label key={b} className={row + dim(counts.brands[b], state.brands.includes(b))}>
              <input
                type="checkbox"
                className={box}
                checked={state.brands.includes(b)}
                onChange={() => update({ brands: toggle(state.brands, b) })}
              />
              {b}
              {count(counts.brands[b])}
            </label>
          ))}
      </Group>

      <Group title="가격" idPrefix={idPrefix}>
          <label className={row}>
            <input type="radio" name={`${idPrefix}-price`} className={box} checked={state.price === null} onChange={() => update({ price: null })} />
            전체
          </label>
          {PRICE_BUCKETS.map((b) => (
            <label key={b.id} className={row + dim(counts.price[b.id], state.price === b.id)}>
              <input
                type="radio"
                name={`${idPrefix}-price`}
                className={box}
                checked={state.price === b.id}
                onChange={() => update({ price: b.id })}
              />
              {b.label}
              {count(counts.price[b.id])}
            </label>
          ))}
      </Group>

      <Group title="피부 고민" idPrefix={idPrefix}>
          {CONCERNS.map((c) => (
            <label key={c} className={row + dim(counts.concerns[c], state.concerns.includes(c))}>
              <input
                type="checkbox"
                className={box}
                checked={state.concerns.includes(c)}
                onChange={() => update({ concerns: toggle(state.concerns, c) })}
              />
              {c}
              {count(counts.concerns[c])}
            </label>
          ))}
      </Group>

      <div className="py-4">
        <label className={row}>
          <input type="checkbox" className={box} checked={state.saleOnly} onChange={() => update({ saleOnly: !state.saleOnly })} />
          <span className="font-extrabold">할인 중인 상품만</span>
        </label>
      </div>
    </div>
  );
}

function Group({ title, idPrefix, children }: { title: string; idPrefix: string; children: React.ReactNode }) {
  const id = `${idPrefix}-${title.replace(/\s/g, "-")}`;
  return (
    <div role="group" aria-labelledby={id} className="py-4">
      <h3 id={id} className="mb-1 text-sm font-extrabold">
        {title}
      </h3>
      {children}
    </div>
  );
}
