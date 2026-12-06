"use client";

import { useSyncExternalStore } from "react";
import { addItem, removeItem, sanitize, setQty, type CartItem } from "./totals";

// 장바구니 저장소. 브라우저의 localStorage 에 저장해 새로고침해도 유지됩니다.
//
// React 상태 대신 "외부 저장소 + useSyncExternalStore"를 쓴 이유
// - 헤더의 개수 배지, 상세 화면, 장바구니 화면이 같은 값을 봐야 하는데 Context 로 감싸지 않아도 됩니다.
// - 서버에서 그린 화면(빈 장바구니)과 브라우저의 실제 값이 달라도 hydration 오류 없이 넘어갑니다.
// - 다른 탭에서 담은 상품도 storage 이벤트로 바로 반영됩니다.

const STORAGE_KEY = "beauty-store:cart:v1";
const EMPTY: CartItem[] = [];

let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read(): CartItem[] {
  try {
    return sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));
  } catch {
    return EMPTY; // 저장소를 못 쓰는 환경(사생활 보호 모드 등)에서도 동작은 하도록
  }
}

function ensureLoaded() {
  if (loaded) return;
  loaded = true;
  items = read();
}

function commit(next: CartItem[]) {
  items = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 저장에 실패해도 이번 방문 동안은 메모리의 값으로 계속 씁니다.
  }
  listeners.forEach((fn) => fn());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    items = read();
    listeners.forEach((fn) => fn());
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): CartItem[] {
  ensureLoaded();
  return items;
}

const getServerSnapshot = () => EMPTY;

export function useCartItems(): CartItem[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const cart = {
  add(item: CartItem) {
    ensureLoaded();
    commit(addItem(items, item));
  },
  setQty(key: string, qty: number) {
    ensureLoaded();
    commit(setQty(items, key, qty));
  },
  remove(key: string) {
    ensureLoaded();
    commit(removeItem(items, key));
  },
  clear() {
    commit(EMPTY);
  },
};
