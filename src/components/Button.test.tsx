import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button component', () => {
  it('renders children and applies variant/size classes', () => {
    render(
      <Button variant="danger" size="lg">
        Excluir
      </Button>
    );
    const btn = screen.getByRole('button', { name: 'Excluir' });
    expect(btn).toHaveClass('button', 'button--danger', 'button--lg');
  });

  it('fires onClick handler and respects disabled state', () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Salvar</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} disabled>
        Salvar
      </Button>
    );
    const disabledBtn = screen.getByRole('button', { name: 'Salvar' });
    expect(disabledBtn).toBeDisabled();
    fireEvent.click(disabledBtn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
