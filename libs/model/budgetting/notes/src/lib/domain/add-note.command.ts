
export interface AddNoteToBudgetCommand {
  budgetId: string;
  noteContent: string;
  orgId: string;
  userId: string;
  createdAt?: Date;
}