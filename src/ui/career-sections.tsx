import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { requirementsFor } from '@/lib/requirements';

import { ArrowRightUpLine, MapPinLine } from './icons';
import { Button, Tag } from './primitives';
import { c, f, t } from './theme';

const open = (url: string) => WebBrowser.openBrowserAsync(url);

function Region({ label }: { label: string }) {
  return (
    <View style={s.region}>
      <MapPinLine size={14} color={c.grey600} />
      <Text style={s.regionText}>{label}</Text>
    </View>
  );
}

/** Figma "salary or outlook unavailable" card: says what is missing and why. */
function Unavailable({ region, title, body }: { region: string; title: string; body: string }) {
  return (
    <View style={[s.inner, { backgroundColor: '#F9F9F9' }]}>
      <Region label={region} />
      <Text style={s.innerTitle}>{title}</Text>
      <Text style={t.smRegular}>{body}</Text>
    </View>
  );
}

// Figma "Career detail · pay and job outlook" (2880:6268) in its unavailable state (2880:6464).
// We only show pay and growth figures with a named source, and we have none reviewed yet.
export function ProjectionSection({ careerName }: { careerName: string }) {
  return (
    <>
      <View style={s.card}>
        <Text style={s.cardTitle}>Pay & Job outlook</Text>
        <Unavailable
          region="Nigeria"
          title="Pay data is not available yet"
          body={`We only show pay from a named source. We have not found a reliable one for ${careerName} roles yet, so we leave it blank rather than guess.`}
        />
      </View>
      <View style={s.card}>
        <Text style={s.cardTitle}>Career Growth</Text>
        <Unavailable
          region="Nigeria, +2"
          title="Growth outlook not available"
          body="No source we trust publishes a 10-year outlook for this role in your region. We will add it here when one does."
        />
      </View>
    </>
  );
}

// Figma "Career detail · requirements" (2880:6591).
export function RequirementsSection({ careerId }: { careerId: string }) {
  const req = requirementsFor(careerId);
  if (!req) {
    return (
      <View style={s.card}>
        <Text style={s.cardTitle}>Requirements</Text>
        <Text style={t.smRegular}>We have not listed programmes for this career yet.</Text>
      </View>
    );
  }
  return (
    <>
      <View style={s.card}>
        <Text style={s.cardTitle}>Education</Text>
        {req.education.map((p) => (
          <View key={p.title} style={s.inner}>
            <Tag label={p.cost} tone={p.cost === 'Free' ? 'green' : 'accent'} />
            <View style={{ gap: 8 }}>
              <Text style={s.bigTitle}>{p.title}</Text>
              <Text style={t.smRegular}>{p.body}</Text>
            </View>
            <Text style={s.meta}>{p.provider}</Text>
            <Button label="Learn more" size="md" variant="secondary" onPress={() => open(p.url)} />
          </View>
        ))}
      </View>
      <View style={s.card}>
        <Text style={s.cardTitle}>Certifications</Text>
        {req.certifications.map((cert) => (
          <Pressable
            key={cert.title}
            accessibilityRole="link"
            accessibilityLabel={`${cert.title}. Opens the provider's site`}
            onPress={() => open(cert.url)}
            style={({ pressed }) => [s.inner, { gap: 8 }, pressed && { backgroundColor: c.grey50 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Tag label="Details" tone="grey" />
              <View style={{ flex: 1 }} />
              <View style={s.arrow}>
                <ArrowRightUpLine size={14} color={c.grey700} />
              </View>
            </View>
            <Text style={s.certTitle}>{cert.title}</Text>
            <Text style={t.smRegular}>{cert.body}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={[t.xsRegular, { color: c.grey500 }]}>Links open the provider’s site. Pathway is not affiliated with these providers.</Text>
    </>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: c.white, borderWidth: 1, borderColor: c.grey100, borderRadius: 20, padding: 16, gap: 12 },
  cardTitle: { fontFamily: f.medium, fontSize: 18, lineHeight: 25, color: c.grey900 },
  inner: { backgroundColor: c.white, borderWidth: 1, borderColor: c.grey100, borderRadius: 14, padding: 14, gap: 10 },
  innerTitle: { fontFamily: f.medium, fontSize: 16, lineHeight: 22, color: c.grey900 },
  bigTitle: { fontFamily: f.medium, fontSize: 20, lineHeight: 28, color: c.ink },
  certTitle: { fontFamily: f.medium, fontSize: 16, lineHeight: 22, color: c.grey900 },
  meta: { fontFamily: f.regular, fontSize: 13, lineHeight: 18, color: c.grey500 },
  region: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: c.grey50, borderRadius: 6, paddingLeft: 6, paddingRight: 8, paddingVertical: 4 },
  regionText: { fontFamily: f.medium, fontSize: 12, lineHeight: 17, color: c.grey600 },
  arrow: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, borderColor: c.grey200, alignItems: 'center', justifyContent: 'center' },
});
