import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { colors } from '../theme/colors';
import { T } from './Text';
import { Field } from './ui';

/** Campo de senha com "Mostrar" e "Ocultar" (login e cadastros). */
export function PasswordField({
  label = 'Senha',
  placeholder,
  newPassword = false,
}: {
  label?: string;
  placeholder: string;
  /** Senha que está sendo criada (cadastro) em vez de uma já existente (login). */
  newPassword?: boolean;
}) {
  const [show, setShow] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <Field label={label}>
      <View
        style={{
          height: 48,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: 14,
          paddingRight: 4,
          borderWidth: focused ? 2 : 1,
          borderColor: focused ? colors.navy : colors.lineStrong,
          borderRadius: 10,
        }}
      >
        <TextInput
          accessibilityLabel={label}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={!show}
          autoComplete={newPassword ? 'new-password' : 'current-password'}
          textContentType={newPassword ? 'newPassword' : 'password'}
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ flex: 1, minWidth: 0, fontSize: 15, color: colors.ink, fontFamily: 'Inter_400Regular', padding: 0 }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={show ? 'Ocultar senha' : 'Mostrar senha'}
          onPress={() => setShow(!show)}
          style={{ minHeight: 44, paddingHorizontal: 10, justifyContent: 'center' }}
        >
          <T style={{ fontSize: 13, fontWeight: '600', color: colors.navy }}>{show ? 'Ocultar' : 'Mostrar'}</T>
        </Pressable>
      </View>
    </Field>
  );
}
