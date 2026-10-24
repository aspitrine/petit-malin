import { describe, expect, it } from 'vitest';

import { gradesOf, parseGrade } from './grades';

describe('grades', () => {
  it('reads a grade from a route parameter', () => {
    expect(parseGrade('CE2')).toBe('CE2');
    expect(parseGrade('6e')).toBeUndefined();
    expect(parseGrade(undefined)).toBeUndefined();
  });

  it('derives the grades from the entry age, two years per game', () => {
    expect(gradesOf({ minAge: 3, category: 'numbers' })).toEqual(['PS', 'MS']);
    expect(gradesOf({ minAge: 5, category: 'numbers' })).toEqual(['GS', 'CP']);
    expect(gradesOf({ minAge: 7, category: 'grammar' })).toEqual(['CE1', 'CE2']);
    expect(gradesOf({ minAge: 9, category: 'world' })).toEqual(['CM1', 'CM2']);
  });

  it('keeps logic puzzles open to older children, and honours an explicit list', () => {
    expect(gradesOf({ minAge: 8, category: 'logic' })).toEqual(['CE2', 'CM1', 'CM2']);
    expect(gradesOf({ minAge: 7, category: 'world', grades: ['CE1', 'CM2'] })).toEqual(['CE1', 'CM2']);
  });
});
