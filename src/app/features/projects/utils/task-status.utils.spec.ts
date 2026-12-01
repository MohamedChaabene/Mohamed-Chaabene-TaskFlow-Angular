import { describe, expect, it } from 'vitest';
import { nextStatus } from './task-status.utils';

describe('nextStatus', () => {
  it('passe de En attente à En cours', () => {
    expect(nextStatus('En attente')).toBe('En cours');
  });

  it('passe de En cours à Terminé', () => {
    expect(nextStatus('En cours')).toBe('Terminé');
  });

  it('revient de Terminé à En attente', () => {
    expect(nextStatus('Terminé')).toBe('En attente');
  });

  it('revient au statut de départ après trois appels', () => {
    expect(nextStatus(nextStatus(nextStatus('En attente')))).toBe('En attente');
  });
});