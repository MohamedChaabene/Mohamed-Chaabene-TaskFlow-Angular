import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('returns an empty string for absent values', () => {
    expect(pipe.transform(undefined)).toBe('');
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform('')).toBe('');
  });

  it('keeps a short text unchanged', () => {
    expect(pipe.transform('Bonjour', 50)).toBe('Bonjour');
  });

  it('keeps a text exactly at the limit', () => {
    expect(pipe.transform('abcde', 5)).toBe('abcde');
  });

  it('cuts a text one character over the limit', () => {
    expect(pipe.transform('abcdef', 5)).toBe('abcde…');
  });

  it('removes trailing spaces before the suffix', () => {
    expect(pipe.transform('abcd efgh', 5)).toBe('abcd…');
  });

  it('uses a custom suffix', () => {
    expect(pipe.transform('abcdefgh', 5, '...')).toBe('abcde...');
  });

  it('uses 50 characters by default', () => {
    expect(pipe.transform('x'.repeat(51))).toBe('x'.repeat(50) + '…');
  });

  it('task 5 description (42 characters): cut at 40, kept at 45', () => {
    const text = 'Tester l’affichage sur mobile et tablette.';
    expect(text.length).toBe(42);
    expect(pipe.transform(text, 40)).not.toBe(text);
    expect(pipe.transform(text, 45)).toBe(text);
  });
});