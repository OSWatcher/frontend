import { describe, expect, it } from 'vitest'
import {
  childSelector,
  describeSelector,
  parentSelector,
  parseSelector,
  relativeTo,
  resolveFrom
} from '../selector'

describe('selectors', () => {
  it('escapes names like the API', () => {
    expect(childSelector('/', 'a/b')).toBe('/a%2Fb')
    expect(childSelector('/etc', '100%::x')).toBe('/etc/100%25%3A%3Ax')
    expect(childSelector('/a.ini::REL', '')).toBe('/a.ini::REL/')
  })

  it('reads back what it writes', () => {
    const selector = ['HKLM', 'a/b', '', 'é: 100%'].reduce(childSelector, '/x y::REL')
    expect(parseSelector(selector)).toEqual({
      source: '/x y',
      rel: 'REL',
      base: '/x y::REL',
      names: ['HKLM', 'a/b', '', 'é: 100%']
    })
    expect(parseSelector('/')).toEqual({ source: null, rel: null, base: '/', names: [] })
    expect(parseSelector('/etc/ssh').names).toEqual(['etc', 'ssh'])
    expect(parseSelector('/x::REL')).toMatchObject({ base: '/x::REL', names: [] })
  })

  it('survives a mistyped escape', () => {
    expect(parseSelector('/100%').names).toEqual(['100%'])
  })

  it('goes up, in a path and in a resource', () => {
    expect(parentSelector('/etc/ssh')).toBe('/etc')
    expect(parentSelector('/etc')).toBe('/')
    expect(parentSelector('/x::REL/a')).toBe('/x::REL')
  })

  it.each(['/', '/etc', '/x::REL', '/x::REL/a'])('is relative to %s and back', (at) => {
    const selector = childSelector(childSelector(at, 'b/c'), 'd')
    expect(relativeTo(at, selector)).toBe('b%2Fc/d')
    expect(resolveFrom(at, 'b%2Fc/d')).toBe(selector)
  })

  it('is described for people', () => {
    expect(describeSelector('/etc/a%3Ab::REL/x/y')).toBe('/etc/a:b › x/y')
    expect(describeSelector('/etc')).toBe('/etc')
  })
})
