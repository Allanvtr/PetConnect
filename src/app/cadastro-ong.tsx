import { useRouter } from 'expo-router';
import { useState } from 'react';
import type { TextInputProps } from 'react-native';
import { ScrollView, View } from 'react-native';
import { CheckBox } from '../components/Controls';
import { IconCheck } from '../components/Icons';
import { Footer, Screen, TopBar } from '../components/Layout';
import { PasswordField } from '../components/PasswordField';
import { T } from '../components/Text';
import { Button, Field, Input, LinkText, Photo, ProgressBars, card, lh, textStyles } from '../components/ui';
import { colors } from '../theme/colors';

const FIELDS: { label: string; placeholder: string; hint: string; props: TextInputProps }[] = [
  {
    label: 'Nome da ONG',
    placeholder: 'Como aparece para os adotantes',
    hint: '',
    props: { autoCapitalize: 'words' },
  },
  {
    label: 'CNPJ',
    placeholder: '00.000.000/0000-00',
    hint: 'Usado só para conferir a ONG e liberar o selo “ONG verificada”.',
    props: { keyboardType: 'number-pad' },
  },
  {
    label: 'Nome do responsável',
    placeholder: 'Quem responde pela ONG',
    hint: '',
    props: { autoComplete: 'name', textContentType: 'name', autoCapitalize: 'words' },
  },
  {
    label: 'E-mail da ONG',
    placeholder: 'contato@ong.org',
    hint: 'Você entra com ele e recebe os avisos de novos interessados.',
    props: { autoComplete: 'email', textContentType: 'emailAddress', keyboardType: 'email-address', autoCapitalize: 'none' },
  },
  {
    label: 'Telefone / WhatsApp',
    placeholder: '(00) 00000-0000',
    hint: 'Aparece no perfil da ONG, com a ação de ligar.',
    props: { autoComplete: 'tel', textContentType: 'telephoneNumber', keyboardType: 'phone-pad' },
  },
  {
    label: 'Endereço da sede',
    placeholder: 'Rua, número, cidade e UF',
    hint: 'Aparece no perfil da ONG, com opção de copiar e mapa.',
    props: { autoComplete: 'street-address', textContentType: 'fullStreetAddress' },
  },
];

const STEPS = [
  'Conferimos o CNPJ e os dados da sede.',
  'Você recebe um e-mail quando o selo “ONG verificada” for liberado.',
  'Enquanto isso, já dá para montar o catálogo. Os animais passam a aparecer para os adotantes depois da verificação.',
];

/** Tela 17 · Cadastrar ONG (formulário e confirmação de envio). */
export default function CadastroOng() {
  const router = useRouter();
  const [agree, setAgree] = useState(false);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <Screen>
        <TopBar title="Cadastrar ONG" fallback="/entrar" bordered={false} />
        <View style={{ paddingHorizontal: 16, paddingBottom: 8, gap: 8 }}>
          <ProgressBars filled={2} />
          <T style={{ fontSize: 13, color: colors.muted }}>Passo 2 de 2 · Verificação</T>
        </View>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingTop: 24, paddingHorizontal: 16, paddingBottom: 16, alignItems: 'center', gap: 16 }}
        >
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: colors.tint,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconCheck size={36} stroke={2.2} color={colors.navy} />
          </View>
          <View style={{ gap: 6, alignItems: 'center' }}>
            <T style={[textStyles.h1, { textAlign: 'center' }]} accessibilityRole="header">
              Cadastro enviado!
            </T>
            <T style={{ fontSize: 14, lineHeight: lh(14), textAlign: 'center', color: colors.muted }}>
              A PetConnect vai conferir os dados da sua ONG antes de liberar o selo “ONG verificada”.
            </T>
          </View>
          <View style={[card, { alignSelf: 'stretch', padding: 14, gap: 12 }]}>
            <T style={{ fontSize: 14, fontWeight: '700', color: colors.ink }}>Próximos passos</T>
            {STEPS.map((t, i) => (
              <View key={t} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                <View
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    backgroundColor: colors.navy,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <T style={{ fontSize: 12, fontWeight: '700', color: colors.white }}>{i + 1}</T>
                </View>
                <T style={{ flex: 1, fontSize: 13, lineHeight: lh(13), color: colors.body }}>{t}</T>
              </View>
            ))}
          </View>
        </ScrollView>
        <Footer style={{ gap: 8 }}>
          <Button label="Ir para o painel" onPress={() => router.navigate('/painel')} />
          <Button label="Voltar para entrar" variant="outline" onPress={() => router.navigate('/entrar')} />
        </Footer>
      </Screen>
    );
  }

  return (
    <Screen keyboard>
      <TopBar title="Cadastrar ONG" fallback="/entrar" bordered={false} />

      <View style={{ paddingHorizontal: 16, paddingBottom: 8, gap: 8 }}>
        <ProgressBars filled={1} />
        <T style={{ fontSize: 13, color: colors.muted }}>Passo 1 de 2 · Dados da ONG  →  Passo 2 · Verificação</T>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 8, paddingHorizontal: 16, paddingBottom: 16, gap: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ gap: 6 }}>
          <T style={textStyles.h1}>Cadastre sua ONG</T>
          <T style={{ fontSize: 14, lineHeight: lh(14), color: colors.muted }}>
            Depois que o CNPJ for conferido, sua ONG recebe o selo “ONG verificada”, que os adotantes veem nos cartões, no
            perfil do animal e no chat.
          </T>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Photo alt="Logo da ONG" style={{ width: 56, height: 56, borderRadius: 28, fontSize: 11 }}>
            Logo
          </Photo>
          <View style={{ gap: 2 }}>
            <T style={{ fontSize: 14, fontWeight: '600', color: colors.navy }}>Adicionar logo (opcional)</T>
            <T style={textStyles.hint}>Toque para escolher uma imagem</T>
          </View>
        </View>

        {FIELDS.map((f) => (
          <Field key={f.label} label={f.label} hint={f.hint || undefined}>
            <Input label={f.label} placeholder={f.placeholder} {...f.props} />
          </Field>
        ))}

        <PasswordField placeholder="Mínimo de 8 caracteres" newPassword />

        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
          <CheckBox
            checked={agree}
            onChange={() => setAgree(!agree)}
            label="Represento a ONG e aceito os termos"
            style={{ marginTop: -10, marginLeft: -10 }}
          />
          <T style={{ flex: 1, fontSize: 13, lineHeight: lh(13), color: colors.body }}>
            Declaro que represento esta ONG e aceito os termos de uso.{' '}
            <T style={{ fontWeight: '600', color: colors.navy, textDecorationLine: 'underline' }}>
              Como os dados da ONG são usados
            </T>
            : o CNPJ serve só para a verificação.
          </T>
        </View>
      </ScrollView>

      <Footer style={{ gap: 8 }}>
        <Button label="Enviar para verificação" onPress={() => setSent(true)} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <T style={{ fontSize: 13, color: colors.muted }}>Já tem conta?</T>
          <LinkText label="Entrar" size={13} href="/entrar" />
        </View>
      </Footer>
    </Screen>
  );
}
