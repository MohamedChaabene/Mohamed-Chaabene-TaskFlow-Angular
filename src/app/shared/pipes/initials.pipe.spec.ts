import { InitialsPipe } from './initials.pipe';

describe('InitialsPipe', () => {
  const pipe = new InitialsPipe();

  it('returns the first two initials', () => {
    expect(pipe.transform('Amira Ben Salah')).toBe('AB');
  });

  it('works with one word', () => {
    expect(pipe.transform('karim')).toBe('K');
  });

  it('returns ? for absent values', () => {
    expect(pipe.transform(undefined)).toBe('?');
    expect(pipe.transform(null)).toBe('?');
    expect(pipe.transform('')).toBe('?');
    expect(pipe.transform('   ')).toBe('?');
  });

  it('ignores extra spaces', () => {
    expect(pipe.transform('  amira   ben ')).toBe('AB');
  });
});