import React, { useState } from 'react';
import { calculationsAPI } from '../api';

interface CreateCalculationProps {
  onCalculationCreated: () => void;
}

const CreateCalculation: React.FC<CreateCalculationProps> = ({ onCalculationCreated }) => {
  const [startingNumber, setStartingNumber] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await calculationsAPI.createStartingNumber(parseFloat(startingNumber));
      setStartingNumber('');
      onCalculationCreated();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to create calculation');
    }
  };

  return (
    <div className="create-calculation">
      <h3>Start New Calculation Chain</h3>
      <form onSubmit={handleSubmit} className="create-form">
        <div className="form-group">
          <label>Starting Number:</label>
          <input
            type="number"
            step="any"
            value={startingNumber}
            onChange={(e) => setStartingNumber(e.target.value)}
            required
          />
        </div>
        <button type="submit">Start Chain</button>
      </form>
    </div>
  );
};

export default CreateCalculation;