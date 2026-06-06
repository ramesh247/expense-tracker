import { InMemoryExpenseRepository } from "@/infrastructure/repositories/InMemoryExpenseRepository";
import type { IExpenseRepository } from "@/domain/repositories/IExpenseRepository";

declare global {
  // eslint-disable-next-line no-var
  var __expenseRepo: InMemoryExpenseRepository | undefined;
}

export const repository: IExpenseRepository =
  global.__expenseRepo ??
  (global.__expenseRepo = new InMemoryExpenseRepository());
