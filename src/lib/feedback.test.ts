import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('./api', () => ({
  api: {
    logEvent: vi.fn().mockResolvedValue(undefined),
  },
}));

import { sendFeedback } from './feedback';

describe('sendFeedback validation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects messages shorter than 10 characters', async () => {
    const res = await sendFeedback({
      type: 'bug',
      message: 'curto',
    });
    expect(res.success).toBe(false);
    expect(res.error).toContain('10 caracteres');
  });

  it('rejects invalid email format when provided', async () => {
    const res = await sendFeedback({
      type: 'suggestion',
      message: 'Uma sugestão válida com mais de dez caracteres.',
      email: 'email-invalido',
    });
    expect(res.success).toBe(false);
    expect(res.error).toContain('e-mail válido');
  });

  it('accepts honeypot silently without sending network requests', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const res = await sendFeedback({
      type: 'bug',
      message: 'Mensagem automatizada de bot para testar honeypot.',
      honeypot: 'http://spam.example',
    });
    expect(res.success).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
