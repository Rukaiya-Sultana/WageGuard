"use client";

import { useSyncExternalStore } from "react";
import { bangla } from "@/content/bangla";
import { money as formatMoney, payMonth as formatMonth } from "@/lib/format";

export type Language = "en" | "bn";
const key = "wageguard.language";
const change = "wageguard:language";
let fallback: Language | undefined;

function read(): Language {
  if (fallback) return fallback;
  try {
    return localStorage.getItem(key) === "bn" ? "bn" : "en";
  } catch {
    return "en";
  }
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(change, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(change, listener);
  };
}

export function setLanguage(language: Language) {
  try {
    localStorage.setItem(key, language);
    fallback = undefined;
  } catch {
    fallback = language;
  }
  window.dispatchEvent(new Event(change));
}

export function clearLanguage() {
  localStorage.removeItem(key);
  fallback = undefined;
  window.dispatchEvent(new Event(change));
}

export function useLanguage() {
  const language = useSyncExternalStore(subscribe, read, () => "en" as const);
  const number = (value: number) => new Intl.NumberFormat(language === "bn" ? "bn-BD" : "en-BD", { maximumFractionDigits: 2 }).format(value);
  return {
    language, number,
    money: (value: number) => formatMoney(value, language),
    payMonth: (value: string) => formatMonth(value, language),
    t: (message: string, vars?: Record<string, string | number>) => {
      const translated = language === "bn" ? bangla[message] ?? message : message;
      return vars ? translated.replace(/\{(\w+)\}/g, (token, name: string) => {
        const value = vars[name];
        return typeof value === "number" ? number(value) : value ?? token;
      }) : translated;
    },
  };
}
