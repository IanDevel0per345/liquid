import {
  type CommonNavigatorParams,
  type NativeStackScreenProps,
} from '#/lib/routes/types'
import {copyrightAndLicense as doc} from '#/screens/Legal/documents'
import {LegalScreen} from '#/screens/Legal/LegalDocument'

type Props = NativeStackScreenProps<CommonNavigatorParams, 'CopyrightPolicy'>

export function CopyrightPolicyScreen(_props: Props) {
  return <LegalScreen doc={doc} />
}
