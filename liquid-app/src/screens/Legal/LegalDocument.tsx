import {View} from 'react-native'

import {atoms as a, useTheme} from '#/alf'
import * as Dialog from '#/components/Dialog'
import * as Layout from '#/components/Layout'
import {Text} from '#/components/Typography'
import {type LegalDoc} from './documents'

/**
 * Renders a legal document: the "last updated" line, the intro and each
 * section with its paragraphs and bullet points.
 */
export function LegalDocument({doc}: {doc: LegalDoc}) {
  const t = useTheme()

  return (
    <View style={[a.gap_lg]}>
      <Text style={[a.text_sm, t.atoms.text_contrast_medium]}>
        Last updated: {doc.updated}
      </Text>
      <Text style={[a.text_md, a.leading_relaxed]}>{doc.intro}</Text>

      {doc.sections.map(section => (
        <View key={section.heading} style={[a.gap_sm]}>
          <Text style={[a.text_lg, a.font_bold, a.leading_snug]}>
            {section.heading}
          </Text>
          {section.paragraphs?.map(paragraph => (
            <Text
              key={paragraph}
              style={[
                a.text_md,
                a.leading_relaxed,
                t.atoms.text_contrast_high,
              ]}>
              {paragraph}
            </Text>
          ))}
          {section.bullets?.map(bullet => (
            <View key={bullet} style={[a.flex_row, a.gap_sm, a.pl_sm]}>
              <Text style={[a.text_md, a.leading_relaxed]}>{'•'}</Text>
              <Text
                style={[
                  a.flex_1,
                  a.text_md,
                  a.leading_relaxed,
                  t.atoms.text_contrast_high,
                ]}>
                {bullet}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  )
}

/**
 * A full screen with a back button for a legal document. Used by the in-app
 * Terms, Privacy and Community Guidelines routes.
 */
export function LegalScreen({doc}: {doc: LegalDoc}) {
  return (
    <Layout.Screen testID="legalScreen">
      <Layout.Header.Outer>
        <Layout.Header.BackButton />
        <Layout.Header.Content>
          <Layout.Header.TitleText>{doc.title}</Layout.Header.TitleText>
        </Layout.Header.Content>
        <Layout.Header.Slot />
      </Layout.Header.Outer>
      <Layout.Content>
        <View style={[a.p_xl, a.pb_5xl]}>
          <LegalDocument doc={doc} />
        </View>
      </Layout.Content>
    </Layout.Screen>
  )
}

/**
 * The same document in a sheet (a modal on web). It does not navigate, so it
 * works from the signed-out screens, which sit on top of the navigator.
 */
export function LegalDialog({
  control,
  doc,
}: {
  control: Dialog.DialogControlProps
  doc: LegalDoc
}) {
  return (
    <Dialog.Outer control={control} nativeOptions={{fullHeight: true}}>
      <Dialog.Handle />
      <Dialog.ScrollableInner label={doc.title}>
        <View style={[a.gap_lg, a.pb_3xl]}>
          <Text style={[a.text_2xl, a.font_bold, a.leading_tight]}>
            {doc.title}
          </Text>
          <LegalDocument doc={doc} />
        </View>
        <Dialog.Close />
      </Dialog.ScrollableInner>
    </Dialog.Outer>
  )
}
