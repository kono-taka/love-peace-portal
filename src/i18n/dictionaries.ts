import "server-only";
import type { Locale } from "./config";

export type Dict = {
  catch: string;
  entries: string;
  firstSeen: string;
  updated: string;
};

const d: Record<Locale, Dict> = {
  ja: { catch: "人類が「LOVE & PEACE」に寄せてきた関心を集める。", entries: "件", firstSeen: "収録", updated: "最終更新" },
  en: { catch: "Collecting the attention humanity has given to LOVE & PEACE.", entries: "entries", firstSeen: "Collected", updated: "Last updated" },
  zh: { catch: "汇集人类对“LOVE & PEACE”的关注。", entries: "条", firstSeen: "收录", updated: "最后更新" },
  ko: { catch: "인류가 'LOVE & PEACE'에 기울여 온 관심을 모은다.", entries: "건", firstSeen: "수록", updated: "최종 업데이트" },
  es: { catch: "Reunir la atención que la humanidad ha dedicado a LOVE & PEACE.", entries: "entradas", firstSeen: "Recopilado", updated: "Última actualización" },
  fr: { catch: "Rassembler l’attention que l’humanité porte à LOVE & PEACE.", entries: "entrées", firstSeen: "Collecté", updated: "Dernière mise à jour" },
  pt: { catch: "Reunir a atenção que a humanidade dedicou a LOVE & PEACE.", entries: "registros", firstSeen: "Coletado", updated: "Última atualização" },
  ar: { catch: "جمع الاهتمام الذي أولته البشرية لـ LOVE & PEACE.", entries: "مدخلات", firstSeen: "تم الجمع", updated: "آخر تحديث" },
};

export const getDictionary = (l: Locale) => d[l];
