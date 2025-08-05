import { render, screen } from '@testing-library/react';
import App from './App';

test('renders calculator app', () => {
  render(<App />);
  const calculatorElement = screen.getByText(/calculator/i);
  expect(calculatorElement).toBeInTheDocument();
});
