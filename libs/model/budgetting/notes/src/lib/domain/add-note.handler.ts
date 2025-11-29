import { HandlerTools } from '@iote/cqrs';
import { FunctionHandler, FunctionContext } from '@ngfi/functions';

import { AddNoteToBudgetCommand } from './add-note.command';

export interface AddNoteToBudgetResult {
  success: boolean;
  noteId?: string;
  error?: string;
}

export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> {
  public async execute(cmd: AddNoteToBudgetCommand, context: FunctionContext, tools: HandlerTools): Promise<AddNoteToBudgetResult> {
    tools.Logger.log(() => `Adding note to budget ${cmd.budgetId} for org ${cmd.orgId}`);

    // Validation
    if (!cmd.noteContent || cmd.noteContent.trim().length === 0) {
      return { success: false, error: 'Note content cannot be empty' };
    }

    if (!cmd.budgetId) {
      return { success: false, error: 'Budget ID is required' };
    }

    if (!cmd.orgId) {
      return { success: false, error: 'Organization ID is required' };
    }

    try {
      // Get repository
      const notesRepo = tools.getRepository<any>(`orgs/${cmd.orgId}/budget-notes`);
      
      // Create note object
      const note = {
        id: undefined, // Firestore will auto-generate
        budgetId: cmd.budgetId,
        content: cmd.noteContent,
        orgId: cmd.orgId,
        userId: cmd.userId,
        createdAt: cmd.createdAt || new Date(),
      };

      // Add note to repository
      const noteId = await notesRepo.write(note, note.id);
      
      return { success: true, noteId };
    } catch (error) {
      tools.Logger.error(() => `Error adding note to budget: ${error}`);
      return { success: false, error: error.message || 'Unknown error occurred' };
    }
  }
}