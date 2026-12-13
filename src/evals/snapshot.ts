import { readFile } from "node:fs/promises";
import path from "node:path";
import type { SuiteResult } from "./suites";

export type EvalSnapshot = {
  runId: string;
  results: SuiteResult[];
};

/**
 * Reads the committed eval benchmark snapshot from `evals/results/latest.json`,
 * falling back to the bundled JSON module so serverless deployments always resolve it.
 * Never fabricates numbers if the file is missing or incomplete.
 */
export async function loadEvalSnapshot(): Promise<EvalSnapshot | null> {
  try {
    const raw = await readFile(path.join(process.cwd(), "evals/results/latest.json"), "utf8");
    return JSON.parse(raw) as EvalSnapshot;
  } catch {
    try {
      const bundled = await import("../../evals/results/latest.json");
      return (bundled.default ?? bundled) as unknown as EvalSnapshot;
    } catch {
      return null;
    }
  }
}
