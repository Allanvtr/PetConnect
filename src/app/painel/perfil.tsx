import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { EditableList } from '../../components/EditableList';
import { IconChevronRight, IconVerified } from '../../components/Icons';
import { BottomNav, Screen } from '../../components/Layout';
import { T } from '../../components/Text';
import { LinkText, Photo, Tap, card, lh, textStyles } from '../../components/ui';
import { ongLogos } from '../../data/images';
import { ongFields, useProfile } from '../../data/profile';
import { colors } from '../../theme/colors';

/** Tela 19 · Perfil da ONG (conta da ONG). */
export default function OngPerfil() {
  const router = useRouter();
  const profile = useProfile('ong');

  return (
    <Screen tab>
      <View style={{ paddingTop: 20, paddingHorizontal: 16, paddingBottom: 12 }}>
        <T style={textStyles.h1} accessibilityRole="header">
          Perfil da ONG
        </T>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Photo source={ongLogos.abc} alt="Logo da ONG ABC" style={{ width: 72, height: 72, borderRadius: 36 }}>
            Logo
          </Photo>
          <View style={{ flex: 1, gap: 4 }}>
            <T style={{ fontSize: 20, fontWeight: '700', letterSpacing: -0.2, color: colors.ink }}>{profile.nome}</T>
            <View
              style={{
                alignSelf: 'flex-start',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingVertical: 4,
                paddingHorizontal: 8,
                borderRadius: 12,
                backgroundColor: colors.tint,
              }}
            >
              <IconVerified size={16} label="" />
              <T style={{ fontSize: 12, fontWeight: '700', color: colors.navy }}>ONG verificada</T>
            </View>
            <LinkText label="Alterar logo" size={14} onPress={() => {}} style={{ alignSelf: 'flex-start' }} />
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <T style={textStyles.h2}>Dados da ONG</T>
          <EditableList scope="ong" fields={ongFields} locked={{ label: 'CNPJ', value: '00.000.000/0001-00' }} />
          <T style={{ fontSize: 12, lineHeight: lh(12), color: colors.muted }}>
            O CNPJ foi conferido pela equipe PetConnect em 12/08/2026. Para alterá-lo, é preciso nova verificação e o selo
            fica em análise até lá.
          </T>
        </View>

        <View style={[card, { overflow: 'hidden' }]}>
          <Tap
            href="/ongs/abc"
            label="Ver como os adotantes veem a ONG"
            style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 }}
          >
            <T style={{ flex: 1, fontSize: 15, fontWeight: '600', color: colors.ink }}>Ver como os adotantes veem a ONG</T>
            <IconChevronRight size={20} color={colors.muted} />
          </Tap>
          <Tap
            onPress={() => router.navigate('/entrar')}
            label="Sair"
            style={{
              minHeight: 52,
              justifyContent: 'center',
              paddingHorizontal: 14,
              borderTopWidth: 1,
              borderTopColor: colors.divider,
            }}
          >
            <T style={{ fontSize: 15, fontWeight: '600', color: colors.navy }}>Sair</T>
          </Tap>
        </View>
      </ScrollView>

      <BottomNav variant="ong" active="perfil" />
    </Screen>
  );
}
