import { useTranslation } from "react-i18next";
import { helpForMeta, helpMetaById, type HelpAudience, type HelpMeta } from "@/content/help";

export type ResolvedHelpEntry = HelpMeta & { question: string; answer: string };

export function useHelpEntry(id: string): ResolvedHelpEntry | null {
  const { t } = useTranslation("help");
  const meta = helpMetaById(id);
  if (!meta) return null;
  return {
    ...meta,
    question: t(`entries.${id}.question`),
    answer: t(`entries.${id}.answer`),
  };
}

export function useHelpEntries(audience: HelpAudience, ids?: string[]): ResolvedHelpEntry[] {
  const { t } = useTranslation("help");
  return helpForMeta(audience, ids).map((meta) => ({
    ...meta,
    question: t(`entries.${meta.id}.question`),
    answer: t(`entries.${meta.id}.answer`),
  }));
}