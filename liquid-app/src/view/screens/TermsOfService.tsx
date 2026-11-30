import {
  type CommonNavigatorParams,
  type NativeStackScreenProps,
} from '#/lib/routes/types'
import {termsOfService as doc} from '#/screens/Legal/documents'
import {LegalScreen} from '#/screens/Legal/LegalDocument'

type Props = NativeStackScreenProps<CommonNavigatorParams, 'TermsOfService'>

export function TermsOfServiceScreen(_props: Props) {
  return <LegalScreen doc={doc} />
}
