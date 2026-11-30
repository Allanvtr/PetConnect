import { useRouter } from 'expo-router';
import { useState } from 'react';
import type { TextInputProps } from 'react-native';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { CheckBox } from '../components/Controls';
import { Footer, Screen, TopBar } from '../components/Layout';
import { T } from '../components/Text';
import { Button, Field, Input, ImagePickRow, LinkText, lh, textStyles } from '../components/ui';
import { registerAdopter } from '../data/profile';
import { colors } from '../theme/colors';

type FieldId = 'nome' | 'email' | 'tel' | 'cep';

const FIELDS: { id: FieldId; label: string; placeholder: string; hint: string; props: TextInputProps }[] = [
  {
    id: 'nome',
    label: 'Nome completo',
    placeholder: 'Como está no seu documento',
    hint: '',
    props: { autoComplete: 'name', textContentType: 'name', autoCapitalize: 'words' },
  },
  {
    id: 'email',
    label: 'E-mail',
    placeholder: 'nome@email.com',
    hint: '',
    props: { autoComplete: 'email', textContentType: 'emailAddress', keyboardType: 'email-address', autoCapitalize: 'none' },
  },
  {
    id: 'tel',
    label: 'Telefone / WhatsApp',
    placeholder: '(00) 00000-0000',
    hint: 'Só visível para a ONG depois da confirmação mútua.',
    props: { autoComplete: 'tel', textContentType: 'telephoneNumber', keyboardType: 'phone-pad' },
  },
  {
    id: 'cep',
    label: 'CEP',
    placeholder: '00000-000',
    hint: 'Usado para mostrar os animais mais próximos de você.',
    props: { autoComplete: 'postal-code', textContentType: 'postalCode', keyboardType: 'number-pad' },
  },
];

/** Tela 04 · Criar conta. */
export default function Cadastro() {
  const router = useRouter();
  const [form, setForm] = useState<Record<FieldId, string>>({ nome: '', email: '', tel: '', cep: '' });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [passFocus, setPassFocus] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<FieldId | 'senha' | 'termos', string>>>({});

  const submit = () => {
    const next: Partial<Record<FieldId | 'senha' | 'termos', string>> = {};
    if (!form.nome.trim()) next.nome = 'Digite seu nome completo.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Digite um e-mail válido, como nome@email.com.';
    if (form.tel.replace(/\D/g, '').length < 10) next.tel = 'Informe um telefone com DDD (mínimo de 10 dígitos).';
    if (form.cep.replace(/\D/g, '').length < 8) next.cep = 'Informe um CEP válido com 8 dígitos (ex.: 13560-000).';
    if (password.length < 8) next.senha = 'A senha deve ter no mínimo 8 caracteres.';
    if (!agree) next.termos = 'Aceite os termos de uso para criar sua conta.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    registerAdopter(form);
    router.navigate('/');
  };

  return (
    <Screen keyboard>
      <TopBar title="Criar conta" fallback="/" bordered={false} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: 8, paddingHorizontal: 16, paddingBottom: 16, gap: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ gap: 6 }}>
          <T style={textStyles.h1}>Crie sua conta</T>
          <T style={{ fontSize: 14, lineHeight: lh(14), color: colors.muted }}>
            Leva cerca de 1 minuto. O perfil de adoção você preenche só quando demonstrar interesse em um animal, uma
            única vez para todas as ONGs.
          </T>
        </View>

        <ImagePickRow noun="foto" initial="Foto" />

        {FIELDS.map((f) => (
          <Field key={f.id} label={f.label} hint={f.hint || undefined}>
            <Input
              label={f.label}
              placeholder={f.placeholder}
              value={form[f.id]}
              onChangeText={(t) => {
                setForm({ ...form, [f.id]: t });
                setErrors({ ...errors, [f.id]: undefined });
              }}
              error={errors[f.id]}
              {...f.props}
            />
          </Field>
        ))}

        <Field label="Senha">
          <View style={{ gap: 6 }}>
            <View
              style={{
                height: 48,
                flexDirection: 'row',
                alignItems: 'center',
                paddingLeft: 14,
                paddingRight: 4,
                borderWidth: passFocus ? 2 : 1,
                borderColor: errors.senha ? colors.danger : passFocus ? colors.navy : colors.lineStrong,
                borderRadius: 10,
              }}
            >
              <TextInput
                accessibilityLabel="Senha"
                placeholder="Mínimo de 8 caracteres"
                placeholderTextColor={colors.muted}
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  setErrors({ ...errors, senha: undefined });
                }}
                secureTextEntry={!showPassword}
                autoComplete="new-password"
                textContentType="newPassword"
                autoCapitalize="none"
                autoCorrect={false}
                onFocus={() => setPassFocus(true)}
                onBlur={() => setPassFocus(false)}
                style={{ flex: 1, minWidth: 0, fontSize: 15, color: colors.ink, fontFamily: 'Inter_400Regular', padding: 0 }}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                onPress={() => setShowPassword(!showPassword)}
                style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' }}
              >
                <T style={{ fontSize: 13, fontWeight: '600', color: colors.navy }}>{showPassword ? 'Ocultar' : 'Mostrar'}</T>
              </Pressable>
            </View>
            {errors.senha ? (
              <T accessibilityRole="alert" style={{ fontSize: 13, fontWeight: '600', color: colors.danger }}>
                {errors.senha}
              </T>
            ) : null}
          </View>
        </Field>

        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
            <CheckBox
              checked={agree}
              onChange={() => {
                setAgree(!agree);
                setErrors({ ...errors, termos: undefined });
              }}
              label="Aceito os termos e a política de privacidade"
              style={{ marginTop: -10, marginLeft: -10 }}
            />
            <T style={{ flex: 1, fontSize: 13, lineHeight: lh(13), color: colors.body }}>
              Li e aceito os termos de uso.{' '}
              <T style={{ fontWeight: '600', color: colors.navy, textDecorationLine: 'underline' }}>
                Como a PetConnect protege seus dados
              </T>
              : seu perfil só é compartilhado com a ONG depois que você confirmar.
            </T>
          </View>
          {errors.termos ? (
            <T accessibilityRole="alert" style={{ fontSize: 13, fontWeight: '600', color: colors.danger }}>
              {errors.termos}
            </T>
          ) : null}
        </View>
      </ScrollView>

      <Footer style={{ gap: 8 }}>
        <Button label="Criar conta" onPress={submit} />
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <T style={{ fontSize: 13, color: colors.muted }}>Já tem conta?</T>
          <LinkText label="Entrar" size={13} href="/entrar" />
        </View>
      </Footer>
    </Screen>
  );
}
