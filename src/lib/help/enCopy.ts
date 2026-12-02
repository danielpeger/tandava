/**
 * English help copy for Node (prerender, scripts) without loading i18n.
 */
import enHelp from "../../../public/locales/en/help.json";
import {
  helpForMeta,
  helpMetaById,
  type HelpAudience,
  type HelpEntry,
  type HelpMeta,
} from "@/content/help";

type HelpLocaleEntry = { question: string; answer: string };

function mergeEntry(meta: HelpMeta): HelpEntry | undefined {
  const copy = (enHelp.entries as Record<string, HelpLocaleEntry>)[meta.id];
  if (!copy) return undefined;
  return { ...meta, question: copy.question, answer: copy.answer };
}

export function helpEntryEn(id: string): HelpEntry | undefined {
  const meta = helpMetaById(id);
  if (!meta) return undefined;
  return mergeEntry(meta);
}

/** @deprecated Use helpEntryEn in new code. */
export function helpById(id: string): HelpEntry | undefined {
  return helpEntryEn(id);
}

export function helpFor(audience: HelpAudience, ids?: string[]): HelpEntry[] {
  return helpForMeta(audience, ids)
    .map(mergeEntry)
    .filter((h): h is HelpEntry => Boolean(h));
}