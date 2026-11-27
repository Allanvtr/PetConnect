import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { IconChat } from '../components/Icons';
import { Dialog, Footer, Screen, TopBar } from '../components/Layout';
import { T } from '../components/Text';
import { Button, LinkText, Photo, Pill, RoundButton, card, lh, textStyles } from '../components/ui';
import { ongs } from '../data/animals';
import { petPhoto, usePhotosRevision } from '../data/images';
import { useInterest, useProcesses } from '../data/adoption';
import { colors } from '../theme/colors';

type StepState = 'done' | 'now' | 'todo';
type Step = { title: string; when: string; state: StepState };

const TITLES = [
  'Interesse enviado',
  'Perfil em análise pela ONG',
  'Conversa e agendamento de visita',
  'Visita ao animal',
  'Adoção concluída',
];

/** Linha do tempo de cada processo: `now` é a etapa atual (ou -1 quando o processo foi encerrado). */
const TIMELINES: Record<string, { now: number; whens: string[] }> = {
  skye: {
    now: 1,
    whens: ['23/10/2026', 'Desde 24/10/2026', 'Previsto após a análise', 'A combinar pelo chat', 'Termo assinado na entrega'],
  },
  lua: {
    now: 3,
    whens: ['28/10/2026', 'Aprovado em 29/10/2026', 'Combinado pelo chat', 'Agendada para 05/11/2026', 'Termo assinado na entrega'],
  },
  thor: {
    now: 0,
    whens: ['Ontem · aguardando a ONG', 'Previsto após o envio', 'Previsto após a análise', 'A combinar pelo chat', 'Termo assinado na entrega'],
  },
  nina: {
    now: -1,
    whens: ['15/10/2026', 'Concluída em 17/10/2026', 'Não avançou', 'Não avançou', 'Não avançou'],
  },
};

/** Etapa atual de um interesse enviado durante o uso, pelo status que a ONG deu. */
const NOW_BY_STATUS: Record<string, number> = {
  'Interesse enviado': 0,
  'Em análise': 1,
  'Visita agendada': 3,
  'Adoção concluída': 4,
  'Não avançou': -1,
};

const buildSteps = (id: string, sentAt: string | undefined, status: string): Step[] => {
  const t = sentAt
    ? {
        now: NOW_BY_STATUS[status] ?? 0,
        whens: [sentAt, 'Em análise pela ONG', 'Combinado pelo chat', 'A combinar pelo chat', 'Termo assinado na entrega'],
      }
    : TIMELINES[id] ?? TIMELINES.skye;
  return TITLES.map((title, i) => ({
    title,
    when: t.whens[i],
    state: t.now === -1 ? (i < 2 ? 'done' : 'todo') : i < t.now ? 'done' : i === t.now ? 'now' : 'todo',
  }));
};

/** Tela 08 · Detalhe do processo (o animal vem do parâmetro `id`). */
export default function Processo() {
  usePhotosRevision(); // atualiza quando a ONG troca as fotos
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [giveUp, setGiveUp] = useState(false);
  const processes = useProcesses();
  const process = processes.find((p) => p.id === id) ?? processes[0];
  const mine = useInterest(process.id);
  const steps = buildSteps(process.id, mine?.sentAt, process.status);
  const ong = Object.values(ongs).find((o) => o.name === process.ong);
  const ongLabel = ong ? `${ong.article} ${ong.name}` : process.ong;

  return (
    <Screen>
      <TopBar title="Detalhes do processo" fallback="/processos" />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 20 }}>
        <View style={[card, { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }]}>
          <Photo
            source={petPhoto(process.animalId)}
            alt={`Ilustração de ${process.name}`}
            style={{ width: 64, height: 64, borderRadius: 10, backgroundColor: colors.petTints[process.animalId] ?? colors.photo }}
          />
          <View style={{ flex: 1, gap: 4 }}>
            <T style={{ fontSize: 17, fontWeight: '700', color: colors.ink }}>{process.name}</T>
            <T style={textStyles.muted}>
              {process.meta} · {process.ong}
            </T>
            <Pill tone={process.tone}>{process.status}</Pill>
          </View>
          <RoundButton label="Abrir chat com a ONG" text="Chat" href={process.chatTo}>
            <IconChat size={20} color={colors.navy} />
          </RoundButton>
        </View>

        <View style={{ gap: 12 }}>
          <T style={textStyles.h2}>Linha do tempo</T>
          <View>
            {steps.map((s, i) => {
              const done = s.state === 'done';
              const now = s.state === 'now';
              const last = i === steps.length - 1;
              return (
                <View key={s.title} style={{ flexDirection: 'row', gap: 14 }}>
                  <View style={{ width: 24, alignItems: 'center' }}>
                    <View
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: done ? colors.green : now ? colors.tint : colors.white,
                        borderWidth: 2,
                        borderColor: done ? colors.green : now ? colors.navy : colors.lineStrong,
                      }}
                    >
                      {done && <T style={{ fontSize: 12, fontWeight: '700', color: colors.white }}>✓</T>}
                    </View>
                    <View
                      style={{
                        flex: 1,
                        width: 2,
                        minHeight: 28,
                        backgroundColor: last ? 'transparent' : done ? colors.green : colors.line,
                      }}
                    />
                  </View>
                  <View style={{ flex: 1, paddingBottom: 16, gap: 2 }}>
                    <T
                      style={{
                        fontSize: 15,
                        fontWeight: now ? '700' : '600',
                        color: s.state === 'todo' ? colors.muted : colors.ink,
                      }}
                    >
                      {s.title}
                    </T>
                    <T style={textStyles.muted}>{s.when}</T>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={{ paddingVertical: 12, paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.soft }}>
          <T style={{ fontSize: 13, lineHeight: lh(13), color: colors.body }}>
            <T style={{ fontWeight: '700' }}>Sem papelada.</T> Se a ONG precisar de algo mais, ela pede pelo chat e
            você responde ali mesmo.
          </T>
        </View>
      </ScrollView>

      <Footer style={{ gap: 8 }}>
        <Button label="Falar com a ONG" href={process.chatTo} />
        {!process.closed && (
          <LinkText
            label="Desistir do processo"
            size={14}
            color={colors.muted}
            underline
            onPress={() => setGiveUp(true)}
            style={{ alignItems: 'center', minHeight: 48 }}
          />
        )}
      </Footer>

      {giveUp && (
        <Dialog label="Desistir do processo" onClose={() => setGiveUp(false)}>
          <T style={{ fontSize: 18, fontWeight: '700', color: colors.ink }}>Desistir do processo com {process.meta.includes('Fêmea') ? 'a' : 'o'} {process.name}?</T>
          <T style={{ fontSize: 14, lineHeight: lh(14), color: colors.body }}>
            {ongLabel} será avisada e o seu perfil deixa de ser analisado para este animal. Você pode se candidatar de
            novo mais tarde.
          </T>
          <View style={{ flexDirection: 'row', gap: 8, paddingTop: 4 }}>
            <Button label="Cancelar" variant="outline" height={48} fontSize={15} onPress={() => setGiveUp(false)} style={{ flex: 1 }} />
            <Button
              label="Desistir"
              variant="dark"
              height={48}
              fontSize={15}
              style={{ flex: 1 }}
              onPress={() => {
                setGiveUp(false);
                router.navigate('/processos');
              }}
            />
          </View>
        </Dialog>
      )}
    </Screen>
  );
}
