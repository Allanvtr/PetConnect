import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { setProfileValue, useProfile, validateProfileValue } from '../data/profile';
import type { ProfileField, ProfileScope } from '../data/profile';
import { colors } from '../theme/colors';
import { IconLock, IconPencil } from './Icons';
import { T } from './Text';
import { Button, Input, card } from './ui';

/**
 * Lista de dados do perfil dentro de um cartão: cada linha tem um lápis que troca o valor por um campo
 * de texto com o botão "Salvar". Só uma linha é editada por vez. A linha travada (CNPJ) mostra um cadeado.
 */
export function EditableList({
  scope,
  fields,
  locked,
}: {
  scope: ProfileScope;
  fields: ProfileField[];
  locked?: { label: string; value: string };
}) {
  const values = useProfile(scope);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  const save = (id: string) => {
    const msg = validateProfileValue(id, draft);
    if (msg) {
      setError(msg);
      return;
    }
    setProfileValue(scope, id, draft);
    setEditing(null);
  };
  const cancel = () => {
    setEditing(null);
    setError('');
  };

  return (
    <View style={[card, { overflow: 'hidden' }]}>
      {fields.map((f, i) => {
        const border = { borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.divider };
        if (editing === f.id) {
          return (
            <View key={f.id} style={[{ paddingTop: 12, paddingBottom: 12, paddingHorizontal: 14, gap: 6 }, border]}>
              <T style={{ fontSize: 12, color: colors.muted }}>{f.label}</T>
              <Input
                label={f.label}
                value={draft}
                onChangeText={(t) => {
                  setDraft(t);
                  setError('');
                }}
                height={44}
                autoFocus
                error={error}
                keyboardType={f.id === 'email' ? 'email-address' : 'default'}
                autoCapitalize={f.id === 'email' ? 'none' : 'sentences'}
                returnKeyType="done"
                onSubmitEditing={() => save(f.id)}
              />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button label="Cancelar" variant="outline" height={44} fontSize={14} onPress={cancel} style={{ flex: 1 }} />
                <Button label="Salvar" height={44} fontSize={14} onPress={() => save(f.id)} style={{ flex: 1 }} />
              </View>
            </View>
          );
        }
        return (
          <View
            key={f.id}
            style={[{ flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingVertical: 8 }, border]}
          >
            <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
              <T style={{ fontSize: 12, color: colors.muted }}>{f.label}</T>
              <T style={{ fontSize: 15, fontWeight: '600', color: colors.ink }}>{values[f.id]}</T>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Editar ${f.label.toLowerCase()}`}
              onPress={() => {
                setDraft(values[f.id]);
                setError('');
                setEditing(f.id);
              }}
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: 4 }}
            >
              <IconPencil />
            </Pressable>
          </View>
        );
      })}
      {locked && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 12,
            paddingLeft: 14,
            paddingRight: 14,
            backgroundColor: colors.soft,
            borderTopWidth: 1,
            borderTopColor: colors.divider,
          }}
        >
          <View style={{ flex: 1, gap: 3 }}>
            <T style={{ fontSize: 12, color: colors.muted }}>{locked.label}</T>
            <T style={{ fontSize: 15, fontWeight: '600', color: colors.ink }}>{locked.value}</T>
          </View>
          <IconLock label="Campo bloqueado" color={colors.muted} />
        </View>
      )}
    </View>
  );
}
