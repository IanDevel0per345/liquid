import {
  type CommonNavigatorParams,
  type NativeStackScreenProps,
} from '#/lib/routes/types'
import {communityGuidelines as doc} from '#/screens/Legal/documents'
import {LegalScreen} from '#/screens/Legal/LegalDocument'

type Props = NativeStackScreenProps<
  CommonNavigatorParams,
  'CommunityGuidelines'
>

export function CommunityGuidelinesScreen(_props: Props) {
  return <LegalScreen doc={doc} />
}
