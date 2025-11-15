import React, { useState } from 'react';
import type { Calculation, User } from '../types';
import { calculationsAPI } from '../api';

interface CalculationTreeProps {
  calculations: Calculation[];
  onCalculationCreated: () => void;
  currentUser: User | null;
}

const CalculationTree: React.FC<CalculationTreeProps> = ({ 
  calculations, 
  onCalculationCreated, 
  currentUser 
}) => {
  return (
    <div className="calculation-tree">
      {calculations.map(calculation => (
        <CalculationNode
          key={calculation.id}
          calculation={calculation}
          onCalculationCreated={onCalculationCreated}
          currentUser={currentUser}
          level={0}
        />
      ))}
    </div>
  );
};

interface CalculationNodeProps {
  calculation: Calculation;
  onCalculationCreated: () => void;
  currentUser: User | null;
  level: number;
}

const CalculationNode: React.FC<CalculationNodeProps> = ({ 
  calculation, 
  onCalculationCreated, 
  currentUser,
  level 
}) => {
  const [showOperationForm, setShowOperationForm] = useState(false);
  const [operation, setOperation] = useState('+');
  const [operand, setOperand] = useState('');

  const handleOperationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await calculationsAPI.createOperation(calculation.id, operation, parseFloat(operand));
      setOperand('');
      setShowOperationForm(false);
      onCalculationCreated();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to create operation');
    }
  };

  const getExpression = (calc: Calculation): string => {
    if (calc.parent_id === null) {
      return `Start: ${calc.starting_number}`;
    } else {
      return `${calc.result} = ${calc.operation} ${calc.operand}`;
    }
  };

  return (
    <div className={`calculation-node ${calculation.parent_id === null ? 'starting-number' : ''}`}>
      <div className="calculation-content">
        <div className="calculation-info">
          <div className="calculation-expression">
            {getExpression(calculation)}
          </div>
          <div className="calculation-meta">
            by {calculation.username} • {new Date(calculation.created_at).toLocaleString()}
          </div>
        </div>
        
        {currentUser && (
          <div className="calculation-actions">
            <button 
              onClick={() => setShowOperationForm(!showOperationForm)}
              disabled={!currentUser}
            >
              Add Operation
            </button>
          </div>
        )}
      </div>

      {showOperationForm && currentUser && (
        <form onSubmit={handleOperationSubmit} className="operation-form">
          <select value={operation} onChange={(e) => setOperation(e.target.value)}>
            <option value="+">+</option>
            <option value="-">-</option>
            <option value="*">×</option>
            <option value="/">÷</option>
          </select>
          <input
            type="number"
            step="any"
            value={operand}
            onChange={(e) => setOperand(e.target.value)}
            placeholder="Number"
            required
          />
          <button type="submit">Apply</button>
          <button type="button" onClick={() => setShowOperationForm(false)}>Cancel</button>
        </form>
      )}

      {calculation.children && calculation.children.length > 0 && (
        <div className="children">
          {calculation.children.map(child => (
            <CalculationNode
              key={child.id}
              calculation={child}
              onCalculationCreated={onCalculationCreated}
              currentUser={currentUser}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CalculationTree;