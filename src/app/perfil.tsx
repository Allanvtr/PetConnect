import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { EditableList } from '../components/EditableList';
import { IconChevronRight, IconCheckCircle, IconVerified } from '../components/Icons';
import { BottomNav, Screen } from '../components/Layout';
import { T } from '../components/Text';
import { LinkText, Photo, Tap, card, lh, textStyles } from '../components/ui';
import { adopterFields, useProfile } from '../data/profile';
import { colors } from '../theme/colors';

/** Tela 18 · Meu perfil (conta do adotante). */
export default function Perfil() {
  const router = useRouter();
  const profile = useProfile('adotante');

  return (
    <Screen tab>
      <View style={{ paddingTop: 20, paddingHorizontal: 16, paddingBottom: 12 }}>
        <T style={textStyles.h1} accessibilityRole="header">
          Perfil
        </T>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Photo style={{ width: 72, height: 72, borderRadius: 36 }}>Foto</Photo>
          <View style={{ flex: 1, gap: 2 }}>
            <T style={{ fontSize: 20, fontWeight: '700', letterSpacing: -0.2, color: colors.ink }}>{profile.nome}</T>
            <T style={{ fontSize: 14, color: colors.muted }}>São Carlos, SP</T>
            <LinkText label="Alterar foto" size={14} onPress={() => {}} style={{ alignSelf: 'flex-start' }} />
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <T style={textStyles.h2}>Dados pessoais</T>
          <EditableList scope="adotante" fields={adopterFields} />
        </View>

        <View style={{ gap: 8 }}>
          <T style={textStyles.h2}>Perfil de adoção</T>
          <View style={[card, { padding: 14, gap: 8 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <IconCheckCircle />
              <T style={{ flex: 1, fontSize: 15, fontWeight: '600', color: colors.ink }}>Formulário Universal</T>
              <T style={{ fontSize: 14, color: colors.muted }}>Preenchido em 27/10</T>
            </View>
            <T style={{ fontSize: 13, lineHeight: lh(13), color: colors.muted }}>
              Você revisa ou preenche o formulário na hora de confirmar o interesse em um animal. Ele vale para todas as
              ONGs.
            </T>
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 10,
            padding: 12,
            borderRadius: 10,
            backgroundColor: colors.soft,
          }}
        >
          <IconVerified size={18} label="" />
          <T style={{ flex: 1, fontSize: 13, lineHeight: lh(13), color: colors.body }}>
            Telefone e endereço completo só são liberados para a ONG depois da confirmação mútua.
          </T>
        </View>

        <View style={[card, { overflow: 'hidden' }]}>
          <Tap
            href="/processos"
            label="Meus processos"
            style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14 }}
          >
            <T style={{ flex: 1, fontSize: 15, fontWeight: '600', color: colors.ink }}>Meus processos</T>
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

      <BottomNav variant="adotante" active="perfil" />
    </Screen>
  );
}
