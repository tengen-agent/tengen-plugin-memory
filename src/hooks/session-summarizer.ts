import { buildSummaryPrompt, parseSummary, shouldSummarize, SUMMARY_SYSTEM_PROMPT } from "../domain/session-summary";
import type { Exchange } from "../domain/session-tracker";
import type { AiDeps } from "./auto-extractor";

/** SessionEnd already drained the tracker and returned. Timing out here would discard a late summary. */
export async function summarizeSession(deps: AiDeps, cwd: string, exchanges: readonly Exchange[]): Promise<boolean> {
    const { services } = deps;
    try {
        await services.loadAll();
        const settings = services.memories.getSettings();
        if (!settings.enabled || !settings.sessionSummary || !shouldSummarize(exchanges)) return false;
        const result = await deps.complete({
            ...(settings.modelKey ? { modelKey: settings.modelKey } : {}),
            systemPrompt: SUMMARY_SYSTEM_PROMPT,
            prompt: buildSummaryPrompt(exchanges),
            temperature: 0.2,
            maxTokens: 400,
        });
        const text = parseSummary(result.text);
        if (!text) return false;
        await services.daily.append(text, { kind: "summary", cwd });
        return true;
    } catch (error) {
        deps.onError("Session summary was not saved", error);
        return false;
    }
}
