import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { IconVerified } from '../components/Icons';
import { BackButton, Footer, Screen } from '../components/Layout';
import { PasswordField } from '../components/PasswordField';
import { T } from '../components/Text';
import { Button, Field, Input, LinkText, Segmented, card, lh, textStyles } from '../components/ui';
import { setSignedIn } from '../data/profile';
import { colors } from '../theme/colors';

type Kind = 'adotante' | 'ong';

const COPY: Record<Kind, { intro: string; notice: string; action: string; ask: string; link: string; to: string }> = {
  adotante: {
    intro: 'Entre para acompanhar seus processos e conversar com as ONGs.',
    notice: 'Seu perfil só é compartilhado com uma ONG depois que você confirmar o interesse.',
    action: 'Entrar',
    ask: 'Ainda não tem conta?',
    link: 'Criar conta',
    to: '/cadastro',
  },
  ong: {
    intro: 'Entre para cuidar dos animais, dos candidatos e das conversas da sua ONG.',
    notice: 'O selo “ONG verificada” só aparece depois que o CNPJ da instituição é conferido.',
    action: 'Entrar no painel',
    ask: 'Sua ONG ainda não está aqui?',
    link: 'Cadastrar ONG',
    to: '/cadastro-ong',
  },
};

/** Tela 16 · Entrar (adotante e ONG). */
export default function Entrar() {
  const router = useRouter();
  const [kind, setKind] = useState<Kind>('adotante');
  const c = COPY[kind];
  const [forgot, setForgot] = useState<'closed' | 'ask' | 'sent'>('closed');
  const [mail, setMail] = useState('');
  const [mailError, setMailError] = useState('');
  const sendLink = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) {
      setMailError('Digite um e-mail válido, como nome@email.com.');
      return;
    }
    setMailError('');
    setForgot('sent');
  };

  return (
    <Screen keyboard>
      <View style={{ padding: 8 }}>
        <BackButton fallback="/" />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 8, paddingHorizontal: 16, paddingBottom: 16, gap: 20 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ gap: 8 }}>
          <T style={{ fontSize: 20, fontWeight: '700', letterSpacing: -0.2, color: colors.navy }}>PetConnect</T>
          <T style={textStyles.h1} accessibilityRole="header">
            Entrar
          </T>
          <T style={{ fontSize: 14, lineHeight: lh(14), color: colors.muted }}>{c.intro}</T>
        </View>

        <Segmented
          tabs={[
            { id: 'adotante', label: 'Quero adotar' },
            { id: 'ong', label: 'Sou uma ONG' },
          ]}
          value={kind}
          onChange={setKind}
        />

        <Field label="E-mail">
          <Input
            label="E-mail"
            placeholder="nome@email.com"
            autoComplete="email"
            textContentType="emailAddress"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </Field>

        <PasswordField placeholder="Sua senha" />

        {forgot === 'closed' && (
          <LinkText label="Esqueci minha senha" underline onPress={() => setForgot('ask')} style={{ alignSelf: 'flex-start' }} />
        )}
        {forgot === 'ask' && (
          <View style={[card, { padding: 14, gap: 10 }]}>
            <T style={textStyles.h2}>Recuperar senha</T>
            <T style={{ fontSize: 13, lineHeight: lh(13), color: colors.body }}>
              Digite o e-mail da sua conta. Enviaremos um link para criar uma nova senha.
            </T>
            <Field label="E-mail">
              <Input
                label="E-mail para recuperar a senha"
                placeholder="nome@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={mail}
                onChangeText={(t) => {
                  setMail(t);
                  setMailError('');
                }}
                error={mailError}
              />
            </Field>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button label="Cancelar" variant="outline" height={48} fontSize={15} onPress={() => setForgot('closed')} style={{ flex: 1 }} />
              <Button label="Enviar link" height={48} fontSize={15} onPress={sendLink} style={{ flex: 1 }} />
            </View>
          </View>
        )}
        {forgot === 'sent' && (
          <View
            accessibilityRole="alert"
            style={{ gap: 6, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.green, backgroundColor: colors.greenSoft }}
          >
            <T style={textStyles.h2}>Link enviado</T>
            <T style={{ fontSize: 13, lineHeight: lh(13), color: colors.ink }}>
              Se existir uma conta com {mail.trim()}, você receberá o link em instantes. Confira também a caixa de spam.
            </T>
            <LinkText label="Voltar ao login" underline onPress={() => setForgot('closed')} style={{ alignSelf: 'flex-start' }} />
          </View>
        )}

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 8,
            padding: 12,
            borderRadius: 10,
            backgroundColor: colors.soft,
          }}
        >
          <View style={{ marginTop: 1 }}>
            <IconVerified size={18} label="" />
          </View>
          <T style={{ flex: 1, fontSize: 13, lineHeight: lh(13), color: colors.body }}>{c.notice}</T>
        </View>
      </ScrollView>

      <Footer style={{ gap: 8 }}>
        <Button
          label={c.action}
          onPress={() => {
            if (kind === 'adotante') setSignedIn(true);
            router.navigate(kind === 'ong' ? '/painel' : '/');
          }}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <T style={{ fontSize: 13, color: colors.muted }}>{c.ask}</T>
          <LinkText label={c.link} size={13} href={c.to} />
        </View>
      </Footer>
    </Screen>
  );
}
