import { Redirect, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { Footer, Screen, TopBar } from '../../../../components/Layout';
import { T } from '../../../../components/Text';
import { Button, card, lh, textStyles } from '../../../../components/ui';
import { useCandidate } from '../../../../data/adoption';
import { colors } from '../../../../theme/colors';

const SECTIONS: { title: string; keys: string[] }[] = [
  { title: 'Moradia', keys: ['Moradia', 'Quintal ou área externa'] },
  { title: 'Rotina', keys: ['Trabalha em casa', 'Tempo sozinho por dia'] },
  { title: 'Convivência', keys: ['Tem outro pet', 'Todos concordam com a adoção'] },
];

/** Formulário Universal de um candidato, só para consulta da ONG (o adotante é quem edita). */
export default function FormularioCandidato() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const candidate = useCandidate(id);
  if (!candidate) return <Redirect href="/painel/candidatos" />;

  const known = SECTIONS.flatMap((s) => s.keys);
  const other = candidate.answers.filter(([k]) => !known.includes(k));
  const sections = [
    ...SECTIONS.map((s) => ({ title: s.title, rows: candidate.answers.filter(([k]) => s.keys.includes(k)) })),
    { title: 'Outras respostas', rows: other },
  ].filter((s) => s.rows.length > 0);

  return (
    <Screen>
      <TopBar title={`Formulário de ${candidate.short}`} fallback={`/painel/candidatos/${candidate.id}`}>
        <View
          accessible
          accessibilityLabel="Somente leitura"
          style={{ paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12, backgroundColor: colors.tint }}
        >
          <T style={{ fontSize: 12, fontWeight: '700', color: colors.navy }}>Somente leitura</T>
        </View>
      </TopBar>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 16 }}>
        <View style={{ padding: 12, borderRadius: 12, backgroundColor: colors.tint }}>
          <T style={{ fontSize: 13, lineHeight: lh(13), color: colors.ink }}>
            <T style={{ fontWeight: '700', color: colors.navy }}>Respostas do adotante.</T> A ONG consulta, mas não edita.
            Se algo estiver incompleto, peça a atualização pelo chat.
          </T>
        </View>

        {sections.map((s) => (
          <View key={s.title} style={{ gap: 8 }}>
            <T style={textStyles.h2}>{s.title}</T>
            <View style={[card, { overflow: 'hidden' }]}>
              {s.rows.map(([k, v], i) => (
                <View
                  key={k}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    borderTopWidth: i === 0 ? 0 : 1,
                    borderTopColor: colors.divider,
                  }}
                >
                  <T style={{ flex: 1, fontSize: 14, color: colors.muted }}>{k}</T>
                  <T style={{ flexShrink: 1, fontSize: 14, fontWeight: '600', textAlign: 'right', color: colors.ink }}>{v}</T>
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>

      <Footer>
        <Button label="Conversar com o candidato" href={`/painel/chat/${candidate.id}`} />
      </Footer>
    </Screen>
  );
}
