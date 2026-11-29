import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../app/App.jsx';

describe('TIMELEAK App integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders TIMELEAK identity, RHLIVERSE footer, and default 4h 00m estimate', () => {
    render(<App />);
    expect(screen.getAllByText(/TIMELEAK/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Crafted by RHLIVERSE');
    expect(screen.getByText('RHLIVERSE', { selector: 'strong' })).toBeInTheDocument();
    expect(screen.getByTestId('daily-screen-display')).toHaveTextContent('4h 00m');
    expect(screen.getByTestId('reallocated-annual-hours')).toHaveTextContent('365 h');
  });

  it('syncs hours numeric input with display and what-if lab', () => {
    render(<App />);
    const hoursInput = screen.getByLabelText(/Hours \(0–16\)/i);
    fireEvent.change(hoursInput, { target: { value: '2' } });
    expect(screen.getByTestId('daily-screen-display')).toHaveTextContent('2h 00m');

    // Preset -15m / day updates reallocated hours
    fireEvent.click(screen.getByRole('button', { name: '-15m / day' }));
    // 15m * 7 * 365/7 = 5475m = 91.25h -> rounded 91 h
    expect(screen.getByTestId('reallocated-annual-hours')).toHaveTextContent('91 h');
  });

  it('switches to category breakdown mode and updates spectrum', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'By category' }));
    expect(screen.getByText('Activity Spectrum')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ Add activity category' })).toBeInTheDocument();
  });

  it('adds a custom goal and updates goal count', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /\+ Add custom goal/i }));
    const nameInput = screen.getByLabelText(/Goal name/i);
    fireEvent.change(nameInput, { target: { value: 'Sketching' } });
    fireEvent.submit(nameInput.closest('form'));
    expect(screen.getByText('Sketching')).toBeInTheDocument();
  });

  it('opens Appearance panel, changes theme, and toggles Do not save', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Appearance' }));
    const themeSelect = screen.getByLabelText('Theme palette');
    fireEvent.change(themeSelect, { target: { value: 'paper' } });
    expect(document.documentElement.getAttribute('data-theme')).toBe('paper');

    const optOut = screen.getByLabelText(/Do not save on this device/i);
    fireEvent.click(optOut);
    expect(optOut).toBeChecked();
  });

  it('saves and removes a local what-if scenario', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Save scenario/i }));
    expect(screen.getByText('Saved local comparisons')).toBeInTheDocument();
    const removeBtn = screen.getByRole('button', { name: /Remove saved scenario/i });
    fireEvent.click(removeBtn);
    expect(screen.queryByText('Saved local comparisons')).not.toBeInTheDocument();
  });
});
