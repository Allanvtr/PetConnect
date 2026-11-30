import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconChevronRight, IconVerified } from '../../components/Icons';
import { BackButton, Footer, Screen } from '../../components/Layout';
import { T } from '../../components/Text';
import { Button, Photo, Tag, Tap, card, lh, textStyles } from '../../components/ui';
import { animalMeta, ongs } from '../../data/animals';
import { useAnimal } from '../../data/pets';
import { ongLogos, usePetPhotos } from '../../data/images';
import { colors } from '../../theme/colors';

/** Tela 02 · Perfil do animal. */
export default function Animal() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [photo, setPhoto] = useState(0);
  const animal = useAnimal(id);
  const photos = usePetPhotos(animal?.id);
  if (!animal) return <Redirect href="/" />;
  const ong = ongs[animal.ongId];
  const count = Math.max(photos.length, 1);
  const current = Math.min(photo, count - 1); // a ONG pode ter removido fotos

  return (
    <Screen topInset={false}>
      <ScrollView style={{ flex: 1 }}>
        <View>
          <Photo
            source={photos[current]}
            alt={`Foto ${current + 1} de ${count} de ${animal.name}`}
            style={{ height: 240 + insets.top, paddingTop: insets.top, fontSize: 14, backgroundColor: colors.petTints[animal.id] ?? colors.photo }}
          >
            Foto do animal
          </Photo>
          <View style={{ position: 'absolute', top: 12 + insets.top, left: 12 }}>
            <BackButton fallback="/" floating />
          </View>
          <View
            style={{
              position: 'absolute',
              bottom: 12,
              right: 12,
              backgroundColor: colors.ink,
              paddingVertical: 4,
              paddingHorizontal: 10,
              borderRadius: 12,
            }}
          >
            <T style={{ fontSize: 12, fontWeight: '600', color: colors.white }}>
              {current + 1} / {count}
            </T>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, paddingTop: 10, paddingHorizontal: 16 }}>
          {Array.from({ length: count }, (_, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`Ver foto ${i + 1}`}
              aria-selected={current === i}
              onPress={() => setPhoto(i)}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 8,
                borderWidth: 2,
                overflow: 'hidden',
                backgroundColor: colors.photo,
                borderColor: current === i ? colors.navy : 'transparent',
              }}
            >
              {photos[i] ? (
                <Image
                  source={photos[i]}
                  alt={`Miniatura ${i + 1} de ${animal.name}`}
                  accessibilityLabel={`Miniatura ${i + 1} de ${animal.name}`}
                  resizeMode="cover"
                  accessibilityIgnoresInvertColors
                  style={{ width: '100%', height: '100%' }}
                />
              ) : null}
            </Pressable>
          ))}
        </View>

        <View style={{ padding: 16, gap: 18 }}>
          <View style={{ gap: 4 }}>
            <T accessibilityRole="header" aria-level={1} style={{ fontSize: 26, fontWeight: '700', letterSpacing: -0.26, color: colors.ink }}>{animal.name}</T>
            <T style={{ fontSize: 14, color: colors.muted }}>
              {animalMeta(animal)} · {animal.size} · {animal.weight}
            </T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
              {animal.personality.map((p) => (
                <Tag key={p} large tone="violet">
                  {p}
                </Tag>
              ))}
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <T accessibilityRole="header" aria-level={2} style={textStyles.h2}>Saúde</T>
            <View style={[card, { overflow: 'hidden' }]}>
              {animal.health.map(([k, v], i) => (
                <View
                  key={k}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    gap: 12,
                    paddingVertical: 10,
                    paddingHorizontal: 14,
                    borderTopWidth: i === 0 ? 0 : 1,
                    borderTopColor: colors.divider,
                  }}
                >
                  <T style={{ fontSize: 14, color: colors.muted }}>{k}</T>
                  <T style={{ flex: 1, fontSize: 14, fontWeight: '600', textAlign: 'right', color: colors.ink }}>{v}</T>
                </View>
              ))}
            </View>
            <T style={textStyles.hint}>Ficha preenchida pela ONG responsável.</T>
          </View>

          <View style={{ gap: 6 }}>
            <T accessibilityRole="header" aria-level={2} style={textStyles.h2}>História</T>
            <T style={{ fontSize: 14, lineHeight: lh(14, 1.5), color: colors.body }}>{animal.story}</T>
          </View>

          <Tap
            href={`/ongs/${ong.id}`}
            label={`Ver perfil da ${ong.name}`}
            style={[card, { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }]}
          >
            <Photo
              source={ongLogos[ong.id]}
              alt={`Logo da ${ong.name}`}
              style={{ width: 48, height: 48, borderRadius: 24, fontSize: 11 }}
            >
              Logo
            </Photo>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <T style={{ fontSize: 15, fontWeight: '700', color: colors.ink }}>{ong.name}</T>
                <IconVerified size={16} />
              </View>
              <T style={{ fontSize: 13, color: colors.muted }}>
                ★ {ong.rating} · a {ong.distanceKm} km de você · responde em {ong.responseTime}
              </T>
            </View>
            <IconChevronRight />
          </Tap>
        </View>
      </ScrollView>

      <Footer style={{ gap: 6 }}>
        <Button label="Tenho interesse" href={`/confirmar/${animal.id}`} />
        <T style={{ textAlign: 'center', fontSize: 12, color: colors.muted }}>
          Seu perfil só é enviado depois da sua confirmação.
        </T>
      </Footer>
    </Screen>
  );
}
