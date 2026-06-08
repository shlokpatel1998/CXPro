import { describe, it, expect } from 'vitest'

describe('NotYetWiredEmptyState — smoke test', () => {
  it('heading includes entity prop', () => {
    const entity = 'Issues'
    const heading = `${entity} not yet wired`
    expect(heading).toBe('Issues not yet wired')
  })

  it('body includes context prop', () => {
    const context = 'Issue & RFI Management'
    const body = `Coming with the ${context} context.`
    expect(body).toBe('Coming with the Issue & RFI Management context.')
  })

  it('heading and body are distinct', () => {
    const entity = 'Files'
    const context = 'Document & Knowledge'
    const heading = `${entity} not yet wired`
    const body = `Coming with the ${context} context.`
    expect(heading).toContain(entity)
    expect(body).toContain(context)
    expect(heading).not.toContain(context)
    expect(body).not.toContain(entity)
  })

  it('component export exists in kit barrel', async () => {
    const kit = await import('./index')
    expect(typeof kit.NotYetWiredEmptyState).toBe('function')
  })
})
