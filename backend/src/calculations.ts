import { dbRun, dbGet, dbAll } from './database';
import { Calculation, CreateCalculationRequest } from './types';

export class CalculationService {
  private calculateResult(parentResult: number, operation: string, operand: number): number {
    switch (operation) {
      case '+':
        return parentResult + operand;
      case '-':
        return parentResult - operand;
      case '*':
        return parentResult * operand;
      case '/':
        if (operand === 0) throw new Error('Division by zero');
        return parentResult / operand;
      default:
        throw new Error('Invalid operation');
    }
  }

  async createCalculation(userId: number, data: CreateCalculationRequest): Promise<Calculation> {
    if (data.parentId === null) {
      // Starting number
      if (data.startingNumber === undefined) {
        throw new Error('Starting number is required for root calculation');
      }

      const result = await dbRun(
        `INSERT INTO calculations (user_id, parent_id, starting_number, operation, operand, result)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, null, data.startingNumber, null, null, data.startingNumber]
      );

      const calculation = await this.getCalculation(result.lastID!);
      return calculation;
    } else {
      // Operation on existing calculation
      if (!data.operation || data.operand === undefined) {
        throw new Error('Operation and operand are required for child calculations');
      }

      // Get parent calculation
      const parent = await this.getCalculation(data.parentId);
      const calcResult = this.calculateResult(parent.result, data.operation, data.operand);
      
      const result = await dbRun(
        `INSERT INTO calculations (user_id, parent_id, starting_number, operation, operand, result)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, data.parentId, null, data.operation, data.operand, calcResult]
      );

      const calculation = await this.getCalculation(result.lastID!);
      return calculation;
    }
  }

  async getCalculation(id: number): Promise<Calculation> {
    const calculation = await dbGet<any>(
      `SELECT c.*, u.username 
       FROM calculations c 
       JOIN users u ON c.user_id = u.id 
       WHERE c.id = ?`,
      [id]
    );

    if (!calculation) {
      throw new Error('Calculation not found');
    }

    return {
      id: calculation.id,
      user_id: calculation.user_id,
      parent_id: calculation.parent_id,
      starting_number: calculation.starting_number,
      operation: calculation.operation,
      operand: calculation.operand,
      result: calculation.result,
      created_at: calculation.created_at,
      username: calculation.username
    };
  }

  async getAllCalculations(): Promise<Calculation[]> {
    const rows = await dbAll<any>(
      `SELECT c.*, u.username 
       FROM calculations c 
       JOIN users u ON c.user_id = u.id 
       ORDER BY c.created_at DESC`
    );

    return rows.map(row => ({
      id: row.id,
      user_id: row.user_id,
      parent_id: row.parent_id,
      starting_number: row.starting_number,
      operation: row.operation,
      operand: row.operand,
      result: row.result,
      created_at: row.created_at,
      username: row.username
    }));
  }

  async getCalculationTree(): Promise<Calculation[]> {
    const allCalculations = await this.getAllCalculations();
    return this.buildTree(allCalculations);
  }

  private buildTree(calculations: Calculation[]): Calculation[] {
    const calculationMap = new Map<number, Calculation & { children: Calculation[] }>();
    const roots: (Calculation & { children: Calculation[] })[] = [];

    // Initialize all calculations with children array
    calculations.forEach(calc => {
      calculationMap.set(calc.id, { ...calc, children: [] });
    });

    // Build the tree structure
    calculations.forEach(calc => {
      const node = calculationMap.get(calc.id)!;
      
      if (calc.parent_id === null) {
        roots.push(node);
      } else {
        const parent = calculationMap.get(calc.parent_id);
        if (parent) {
          parent.children.push(node);
        }
      }
    });

    // Sort children by creation date
    roots.forEach(root => this.sortChildren(root));
    
    return roots;
  }

  private sortChildren(node: Calculation & { children: Calculation[] }): void {
    node.children.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    node.children.forEach(child => this.sortChildren(child as any));
  }
}