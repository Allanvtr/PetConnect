import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { IconChat } from '../components/Icons';
import { BottomNav, Screen } from '../components/Layout';
import { T } from '../components/Text';
import { Photo, Pill, RoundButton, Segmented, Tap, card, textStyles } from '../components/ui';
import { petPhoto, usePhotosRevision } from '../data/images';
import { useProcesses } from '../data/adoption';
import { colors } from '../theme/colors';

type TabId = 'andamento' | 'encerrados';

/** Tela 07 · Meus processos. */
export default function Processos() {
  usePhotosRevision(); // atualiza quando a ONG troca as fotos
  const [tab, setTab] = useState<TabId>('andamento');
  const processes = useProcesses();
  const open = processes.filter((p) => !p.closed).length;
  const tabs: { id: TabId; label: string }[] = [
    { id: 'andamento', label: `Em andamento · ${open}` },
    { id: 'encerrados', label: `Encerrados · ${processes.length - open}` },
  ];
  const list = processes.filter((p) => p.closed === (tab === 'encerrados'));

  return (
    <Screen tab>
      <View style={{ paddingTop: 20, paddingHorizontal: 16, paddingBottom: 12, gap: 12 }}>
        <T style={textStyles.h1} accessibilityRole="header">
          Meus processos
        </T>
        <Segmented tabs={tabs} value={tab} onChange={setTab} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, gap: 12 }}>
        {list.length === 0 && (
          <T style={{ paddingVertical: 24, paddingHorizontal: 8, textAlign: 'center', fontSize: 14, color: colors.muted }}>
            {tab === 'andamento' ? 'Nenhum processo em andamento.' : 'Nenhum processo encerrado.'}
          </T>
        )}
        {list.map((p) => (
          <View key={p.id} style={[card, { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }]}>
            <Tap
              href={p.to}
              label={`${p.name}, ${p.status}`}
              style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <Photo
                source={petPhoto(p.animalId)}
                alt={`Ilustração de ${p.name}`}
                style={{ width: 64, height: 64, borderRadius: 10, backgroundColor: colors.petTints[p.animalId] ?? colors.photo }}
              />
              <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                <T style={{ fontSize: 16, fontWeight: '700', color: colors.ink }}>
                  {p.name} <T style={{ fontSize: 13, fontWeight: '500', color: colors.muted }}>· {p.meta}</T>
                </T>
                <T style={textStyles.muted}>{p.ong}</T>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Pill tone={p.tone}>{p.status}</Pill>
                  <T style={textStyles.hint}>{p.when}</T>
                </View>
              </View>
            </Tap>
            <RoundButton label="Abrir chat com a ONG" text="Chat" href={p.chatTo}>
              <IconChat size={20} color={colors.navy} />
            </RoundButton>
          </View>
        ))}
      </ScrollView>

      <BottomNav variant="adotante" active="processos" />
    </Screen>
  );
}
