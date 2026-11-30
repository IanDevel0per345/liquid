import {
  communityGuidelines,
  copyrightAndLicense,
  privacyPolicy,
  termsOfService,
} from './documents'

const flatten = (doc: typeof termsOfService) =>
  [
    doc.title,
    doc.intro,
    ...doc.sections.flatMap(s => [
      s.heading,
      ...(s.paragraphs ?? []),
      ...(s.bullets ?? []),
    ]),
  ].join('\n')

describe('legal documents', () => {
  const docs = [termsOfService, privacyPolicy, communityGuidelines]

  it.each(docs)('$title has an intro and sections', doc => {
    expect(doc.intro.length).toBeGreaterThan(20)
    expect(doc.sections.length).toBeGreaterThan(3)
    for (const section of doc.sections) {
      expect(section.heading).toBeTruthy()
      expect(
        (section.paragraphs?.length ?? 0) + (section.bullets?.length ?? 0),
      ).toBeGreaterThan(0)
    }
  })

  it.each(docs)('$title does not mention Bluesky', doc => {
    expect(flatten(doc)).not.toMatch(/bluesky|bsky/i)
  })

  it('keeps the Bluesky MIT notice only in the copyright and license page', () => {
    const text = flatten(copyrightAndLicense)
    expect(text).toContain('Bluesky Social PBC')
    expect(text).toContain('Permission is hereby granted')
  })

  it('names the company in the terms and privacy policy', () => {
    expect(flatten(termsOfService)).toContain('Abstraction')
    expect(flatten(privacyPolicy)).toContain('Abstraction')
  })
})
