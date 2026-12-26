// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDefaultState } from '../../data/constants';
import { StatusBar } from './StatusBar';

afterEach(() => {
  cleanup();
});

describe('StatusBar', () => {
  it('renders level progress, streak badge, and invokes mode toggles', () => {
    const state = createDefaultState();
    const onToggleEnergy = vi.fn();
    const onToggleRest = vi.fn();

    render(
      <StatusBar
        state={state}
        onToggleEnergy={onToggleEnergy}
        onToggleRest={onToggleRest}
      />
    );

    expect(screen.getByText(/Level 1 Progress/i)).toBeTruthy();
    expect(screen.getByText(`${state.streak}🔥 Streak`)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Full-Power|Low-Energy/i }));
    fireEvent.click(screen.getByRole('button', { name: /Rest Shield/i }));

    expect(onToggleEnergy).toHaveBeenCalledTimes(1);
    expect(onToggleRest).toHaveBeenCalledTimes(1);
  });
});
