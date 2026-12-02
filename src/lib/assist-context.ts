import { AsyncLocalStorage } from "node:async_hooks";

/**
 * Set while a JanAI Café operator acts for an owner who verified with their PIN. audit() reads it, so every audit
 * row written anywhere in the engine during that action names the operator, the owner and the PIN check.
 */
export type AssistContext = { operatorId: string; ownerId: string; businessId: string; verifiedAt: Date };
export const assistContext = new AsyncLocalStorage<AssistContext>();
export const runAssisted = <T>(a: AssistContext, fn: () => Promise<T>) => assistContext.run(a, fn);
