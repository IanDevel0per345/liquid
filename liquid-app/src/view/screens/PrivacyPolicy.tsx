import {
  type CommonNavigatorParams,
  type NativeStackScreenProps,
} from '#/lib/routes/types'
import {privacyPolicy as doc} from '#/screens/Legal/documents'
import {LegalScreen} from '#/screens/Legal/LegalDocument'

type Props = NativeStackScreenProps<CommonNavigatorParams, 'PrivacyPolicy'>

export function PrivacyPolicyScreen(_props: Props) {
  return <LegalScreen doc={doc} />
}
