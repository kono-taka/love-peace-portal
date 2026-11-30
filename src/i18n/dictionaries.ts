import "server-only";
import type { Locale } from "./config";

export type Dict = {
  catch: string;
  entries: string;
  firstSeen: string;
  updated: string;
};

const d: Record<Locale, Dict> = {
  ja: { catch: "世界中から集めた、人類と LOVE & PEACE の痕跡", entries: "件", firstSeen: "収録", updated: "最終更新" },
  en: { catch: "Artifacts of humanity and LOVE & PEACE, gathered from around the world", entries: "entries", firstSeen: "Collected", updated: "Last updated" },
  zh: { catch: "从世界各地收集的，人类与 LOVE & PEACE 的痕迹", entries: "条", firstSeen: "收录", updated: "最后更新" },
  ko: { catch: "세계 곳곳에서 모은, 인류와 LOVE & PEACE의 흔적", entries: "건", firstSeen: "수록", updated: "최종 업데이트" },
  es: { catch: "Huellas de la humanidad y LOVE & PEACE, reunidas de todo el mundo", entries: "entradas", firstSeen: "Recopilado", updated: "Última actualización" },
  fr: { catch: "Traces de l’humanité et de LOVE & PEACE, rassemblées dans le monde entier", entries: "entrées", firstSeen: "Collecté", updated: "Dernière mise à jour" },
  pt: { catch: "Vestígios da humanidade e LOVE & PEACE, reunidos do mundo todo", entries: "registros", firstSeen: "Coletado", updated: "Última atualização" },
  ar: { catch: "آثار البشرية و LOVE & PEACE، جُمعت من أنحاء العالم", entries: "مدخلات", firstSeen: "تم الجمع", updated: "آخر تحديث" },
};

export const getDictionary = (l: Locale) => d[l];
