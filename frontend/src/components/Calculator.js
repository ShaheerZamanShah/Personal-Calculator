import React, { useState, useEffect } from 'react';
import './Calculator.css';

const Calculator = () => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [currentEquation, setCurrentEquation] = useState('');
  const [isResult, setIsResult] = useState(false);
  const [history, setHistory] = useState([]);

  // Load history from localStorage on component mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('calculatorHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('calculatorHistory', JSON.stringify(history));
  }, [history]);

  const inputDigit = (digit) => {
    if (isResult) {
      // Start new calculation after showing result
      setCurrentEquation(String(digit));
      setDisplay(String(digit));
      setExpression('');
      setIsResult(false);
    } else if (display === '0' && currentEquation === '') {
      // Starting fresh
      setDisplay(String(digit));
      setCurrentEquation(String(digit));
      setExpression(String(digit));
    } else if (display === '0') {
      // Replace the last 0 in equation
      const newEquation = currentEquation.slice(0, -1) + digit;
      setCurrentEquation(newEquation);
      setExpression(newEquation);
      setDisplay(String(digit));
    } else {
      // Continue building number
      setDisplay(display + digit);
      setCurrentEquation(currentEquation + digit);
      setExpression(currentEquation + digit);
    }
  };

  const inputDecimal = () => {
    if (isResult) {
      // Start new calculation after showing result
      setCurrentEquation('0.');
      setDisplay('0.');
      setExpression('0.');
      setIsResult(false);
    } else if (display.indexOf('.') === -1) {
      const newDisplay = display + '.';
      setDisplay(newDisplay);
      setCurrentEquation(currentEquation + '.');
      setExpression(currentEquation + '.');
    }
  };

  const clear = () => {
    setDisplay('0');
    setExpression('');
    setCurrentEquation('');
    setIsResult(false);
  };

  const backspace = () => {
    if (isResult) {
      // If showing result, edit the original equation
      const newEquation = currentEquation.slice(0, -1);
      setCurrentEquation(newEquation);
      setExpression(newEquation || '0');
      setDisplay(newEquation.split(/[+\-×÷]/).pop() || '0');
      setIsResult(false);
    } else {
      if (currentEquation.length > 1) {
        const newEquation = currentEquation.slice(0, -1);
        setCurrentEquation(newEquation);
        setExpression(newEquation);
        // Update display to show the current number being entered
        const currentNumber = newEquation.split(/[+\-×÷]/).pop();
        setDisplay(currentNumber || '0');
      } else {
        setCurrentEquation('');
        setExpression('');
        setDisplay('0');
      }
    }
  };

  const performCalculation = (nextOperation) => {
    if (nextOperation === 'equals') {
      if (currentEquation && !isResult) {
        try {
          // Replace symbols with JavaScript operators for evaluation
          let evalExpression = currentEquation
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/−/g, '-');
          
          // Use Function constructor for safe evaluation (more secure than eval)
          const result = Function('"use strict"; return (' + evalExpression + ')')();
          
          const fullExpression = `${currentEquation} = ${result}`;
          setExpression(fullExpression);
          setDisplay(String(result));
          setIsResult(true);
          
          // Save calculation to history
          saveCalculation(currentEquation, String(result), 'equals');
        } catch (error) {
          setDisplay('Error');
          setExpression('Error');
        }
      }
    } else {
      // Adding an operation
      if (isResult) {
        // Continue from result
        const newEquation = display + ' ' + getOperationSymbol(nextOperation) + ' ';
        setCurrentEquation(newEquation);
        setExpression(newEquation);
        setDisplay('0');
        setIsResult(false);
      } else if (currentEquation === '' || currentEquation === '0') {
        // Start with current display value
        const newEquation = display + ' ' + getOperationSymbol(nextOperation) + ' ';
        setCurrentEquation(newEquation);
        setExpression(newEquation);
        setDisplay('0');
      } else {
        // Add operation to current equation
        const newEquation = currentEquation + ' ' + getOperationSymbol(nextOperation) + ' ';
        setCurrentEquation(newEquation);
        setExpression(newEquation);
        setDisplay('0');
      }
    }
  };

  const getOperationSymbol = (op) => {
    switch (op) {
      case 'add': return '+';
      case 'subtract': return '−';
      case 'multiply': return '×';
      case 'divide': return '÷';
      default: return '';
    }
  };

  const handleSpecialOperation = (op) => {
    const inputValue = parseFloat(display);
    let result;
    let expression;

    switch (op) {
      case 'percentage':
        result = inputValue / 100;
        expression = `${inputValue}%`;
        break;
      case 'square-root':
        result = Math.sqrt(inputValue);
        expression = `√${inputValue}`;
        break;
      case 'square':
        result = inputValue * inputValue;
        expression = `${inputValue}²`;
        break;
      default:
        return;
    }

    setDisplay(String(result));
    setExpression(`${expression} = ${result}`);
    setCurrentEquation(String(result));
    setIsResult(true);
    
    // Save calculation to history
    saveCalculation(expression, String(result), op);
  };

  const saveCalculation = (expression, result, operationType) => {
    const newCalculation = {
      id: Date.now(),
      expression,
      result,
      operation: operationType,
      timestamp: new Date().toISOString()
    };
    
    setHistory(prev => [newCalculation, ...prev.slice(0, 49)]); // Keep last 50
  };

  return (
    <div className="calculator-container">
      <div className="calculator">
        <div className="calculator-display">
          <div className="expression-display">{expression || currentEquation || '0'}</div>
          <div className="display-value">{display}</div>
        </div>
        
        <div className="calculator-buttons">
          {/* First Row */}
          <button className="btn-clear" onClick={clear}>
            AC
          </button>
          <button className="btn-backspace" onClick={backspace}>
            ⌫
          </button>
          <button className="btn-operation special" onClick={() => handleSpecialOperation('percentage')}>
            %
          </button>
          <button className="btn-operation" onClick={() => performCalculation('divide')}>
            ÷
          </button>

          {/* Second Row */}
          <button className="btn-number" onClick={() => inputDigit(7)}>
            7
          </button>
          <button className="btn-number" onClick={() => inputDigit(8)}>
            8
          </button>
          <button className="btn-number" onClick={() => inputDigit(9)}>
            9
          </button>
          <button className="btn-operation" onClick={() => performCalculation('multiply')}>
            ×
          </button>

          {/* Third Row */}
          <button className="btn-number" onClick={() => inputDigit(4)}>
            4
          </button>
          <button className="btn-number" onClick={() => inputDigit(5)}>
            5
          </button>
          <button className="btn-number" onClick={() => inputDigit(6)}>
            6
          </button>
          <button className="btn-operation" onClick={() => performCalculation('subtract')}>
            −
          </button>

          {/* Fourth Row */}
          <button className="btn-number" onClick={() => inputDigit(1)}>
            1
          </button>
          <button className="btn-number" onClick={() => inputDigit(2)}>
            2
          </button>
          <button className="btn-number" onClick={() => inputDigit(3)}>
            3
          </button>
          <button className="btn-operation" onClick={() => performCalculation('add')}>
            +
          </button>

          {/* Fifth Row */}
          <button className="btn-number btn-zero" onClick={() => inputDigit(0)}>
            0
          </button>
          <button className="btn-number" onClick={inputDecimal}>
            .
          </button>
          <button className="btn-operation special" onClick={() => handleSpecialOperation('square-root')}>
            √
          </button>
          <button className="btn-equals" onClick={() => performCalculation('equals')}>
            =
          </button>
        </div>
      </div>

      {/* Recent History */}
      {history.length > 0 && (
        <div className="recent-history">
          <h3>Recent Calculations</h3>
          <div className="history-list">
            {history.slice(0, 5).map((calc, index) => (
              <div key={calc.id || index} className="history-item">
                <span className="history-expression">{calc.expression}</span>
                <span className="history-result">= {calc.result}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Calculator;
