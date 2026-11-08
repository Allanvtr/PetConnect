import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { setProfileValue, useProfile } from '../data/profile';
import type { ProfileField, ProfileScope } from '../data/profile';
import { colors } from '../theme/colors';
import { IconLock, IconPencil } from './Icons';
import { T } from './Text';
import { Input, LinkText, card } from './ui';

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

  const save = (id: string) => {
    setProfileValue(scope, id, draft);
    setEditing(null);
  };

  return (
    <View style={[card, { overflow: 'hidden' }]}>
      {fields.map((f, i) => {
        const border = { borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.divider };
        if (editing === f.id) {
          return (
            <View key={f.id} style={[{ paddingTop: 12, paddingBottom: 12, paddingHorizontal: 14, gap: 6 }, border]}>
              <T style={{ fontSize: 12, color: colors.muted }}>{f.label}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Input
                    label={f.label}
                    value={draft}
                    onChangeText={setDraft}
                    height={44}
                    autoFocus
                    returnKeyType="done"
                    onSubmitEditing={() => save(f.id)}
                  />
                </View>
                <LinkText label="Salvar" size={14} color={colors.navy} onPress={() => save(f.id)} />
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
