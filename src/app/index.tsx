import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { IconPin, IconVerified } from '../components/Icons';
import { BottomNav, Screen } from '../components/Layout';
import { useProtoMenu } from '../components/ProtoMenu';
import { T } from '../components/Text';
import { Button, Chip, ChipRow, ChoiceDialog, LinkText, Photo, SearchBox, Tag, Tap, card } from '../components/ui';
import { Dialog } from '../components/Layout';
import { animalMeta, ongs } from '../data/animals';
import type { Animal } from '../data/animals';
import { petPhoto, usePhotosRevision } from '../data/images';
import { useCatalog } from '../data/pets';
import { useProfile, useSignedIn } from '../data/profile';
import { colors } from '../theme/colors';

const CHIPS = [
  { id: 'caes', label: 'Cães' },
  { id: 'gatos', label: 'Gatos' },
  { id: 'macho', label: 'Macho' },
  { id: 'femea', label: 'Fêmea' },
];

const RADIUS = ['Até 5 km', 'Até 10 km', 'Até 25 km', 'Até 50 km'];
const SORTS = ['Mais próximos', 'Mais jovens', 'Ordem alfabética'];

/** Grupos do painel "Mais filtros". */
const FILTER_GROUPS = [
  { title: 'Porte', items: ['Pequeno', 'Médio', 'Grande'] },
  { title: 'Idade', items: ['Filhote', 'Adulto', 'Idoso'] },
  { title: 'Saúde', items: ['Vacinado', 'Castrado', 'Microchip'] },
];

/** Idade em anos a partir do texto do cadastro ("10 anos", "6 meses"). */
const ageYears = (a: Animal) => {
  const n = parseFloat(a.age);
  return a.age.includes('mes') ? n / 12 : n;
};

const matchesFilter = (a: Animal, f: string) => {
  switch (f) {
    case 'Pequeno':
    case 'Médio':
    case 'Grande':
      return a.size.toLowerCase().includes(f.toLowerCase());
    case 'Filhote':
      return ageYears(a) <= 1;
    case 'Adulto':
      return ageYears(a) > 1 && ageYears(a) < 8;
    case 'Idoso':
      return ageYears(a) >= 8;
    case 'Vacinado':
      return a.tags.some((t) => t.startsWith('Vacinad')) || a.health.some(([k, v]) => k === 'Vacinas' && v.startsWith('Em dia'));
    case 'Castrado':
      return a.tags.some((t) => t.startsWith('Castrad')) || a.health.some(([k, v]) => k.startsWith('Castrad') && v === 'Sim');
    case 'Microchip':
      return a.tags.includes('Microchip') || a.health.some(([k, v]) => k === 'Microchip' && v === 'Sim');
    default:
      return true;
  }
};

/** Tela 01 · Catálogo de animais. */
export default function Catalogo() {
  usePhotosRevision(); // atualiza quando a ONG troca as fotos
  const animals = useCatalog(); // reflete o que a ONG cadastra, edita ou exclui
  const [sel, setSel] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState('');
  const [radius, setRadius] = useState('Até 10 km');
  const [sort, setSort] = useState('Mais próximos');
  const [more, setMore] = useState<Record<string, boolean>>({});
  const [sheet, setSheet] = useState<null | 'radius' | 'sort' | 'more'>(null);
  const { ong: ongFilter, from } = useLocalSearchParams<{ ong?: string; from?: string }>();
  const isOngPreview = from === 'ong';
  const signedIn = useSignedIn();
  const adopter = useProfile('adotante');
  const firstName = adopter.nome.split(' ')[0] || 'Perfil';
  const router = useRouter();
  const openMenu = useProtoMenu();
  const { width } = useWindowDimensions();
  const cardWidth = (width - 32 - 12) / 2;

  const moreCount = Object.values(more).filter(Boolean).length;
  const maxKm = parseInt(radius.replace(/\D/g, ''), 10);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = animals.filter((a) => {
      if (ongFilter && a.ongId !== ongFilter) return false;
      if (ongs[a.ongId].distanceKm > maxKm) return false;
      for (const [k, on] of Object.entries(more)) if (on && !matchesFilter(a, k)) return false;
      if (sel.caes && !sel.gatos && a.species !== 'Cão') return false;
      if (sel.gatos && !sel.caes && a.species !== 'Gato') return false;
      if (sel.macho && !sel.femea && a.sex !== 'Macho') return false;
      if (sel.femea && !sel.macho && a.sex !== 'Fêmea') return false;
      if (q && !`${a.name} ${a.species} ${ongs[a.ongId].name}`.toLowerCase().includes(q)) return false;
      return true;
    });
    if (sort === 'Mais jovens') return [...list].sort((x, y) => ageYears(x) - ageYears(y));
    if (sort === 'Ordem alfabética') return [...list].sort((x, y) => x.name.localeCompare(y.name));
    return [...list].sort((x, y) => ongs[x.ongId].distanceKm - ongs[y.ongId].distanceKm);
  }, [animals, sel, query, maxKm, more, sort, ongFilter]);

  // O contador mostra os animais da amostra que passam pelos filtros.
  const count = visible.length;

  return (
    <Screen tab keyboard>
      {isOngPreview && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingVertical: 8,
            paddingHorizontal: 16,
            backgroundColor: colors.tint,
            borderBottomWidth: 1,
            borderBottomColor: colors.line,
          }}
        >
          <T style={{ fontSize: 13, fontWeight: '600', color: colors.navy }}>Modo visualização pública</T>
          <Button label="Voltar ao painel" variant="outline" height={36} fontSize={13} href="/painel" style={{ paddingHorizontal: 12 }} />
        </View>
      )}
      <View style={{ paddingTop: 16, paddingHorizontal: 16, paddingBottom: 8, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onLongPress={openMenu} delayLongPress={600} accessibilityRole="header" accessibilityHint="Toque longo abre o menu do protótipo">
            <T style={{ fontSize: 20, fontWeight: '700', letterSpacing: -0.2, color: colors.navy }}>PetConnect</T>
          </Pressable>
          {signedIn ? (
            <LinkText label={`Olá, ${firstName}`} href="/perfil" style={{ paddingHorizontal: 4 }} />
          ) : (
            <LinkText label="Entrar" href="/entrar" style={{ paddingHorizontal: 4 }} />
          )}
        </View>

        <SearchBox
          label="Buscar animais"
          placeholder="Nome do animal ou da ONG"
          value={query}
          onChangeText={setQuery}
        />

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <IconPin />
            <T style={{ fontSize: 14, fontWeight: '500', color: colors.ink }}>
              São Carlos, SP · {radius.charAt(0).toLowerCase() + radius.slice(1)}
            </T>
          </View>
          <LinkText label="Alterar" onPress={() => setSheet('radius')} />
        </View>

        <ChipRow>
          {CHIPS.map((c) => (
            <Chip
              key={c.id}
              label={c.label}
              selected={!!sel[c.id]}
              onPress={() => setSel({ ...sel, [c.id]: !sel[c.id] })}
            />
          ))}
          <Chip
            label={moreCount > 0 ? `Mais filtros (${moreCount})` : 'Mais filtros'}
            selected={moreCount > 0}
            onPress={() => setSheet('more')}
          />
        </ChipRow>
        {ongFilter && ongs[ongFilter] ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <T style={{ fontSize: 13, color: colors.muted }}>Filtro ativo</T>
            <Chip label={`${ongs[ongFilter].name} ×`} selected onPress={() => router.setParams({ ong: undefined })} />
          </View>
        ) : null}
      </View>

      <View
        style={{
          paddingTop: 4,
          paddingHorizontal: 16,
          paddingBottom: 10,
          flexDirection: 'row',
          alignItems: 'baseline',
          justifyContent: 'space-between',
        }}
      >
        <T style={{ fontSize: 14, color: colors.muted }}>
          <T style={{ fontWeight: '700', color: colors.ink }}>
            {count} {count === 1 ? 'animal' : 'animais'}
          </T>{' '}
          perto de você
        </T>
        <LinkText label={`${sort} ▾`} size={13} onPress={() => setSheet('sort')} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {visible.map((a) => {
          const ong = ongs[a.ongId];
          return (
            <Tap
              key={a.id}
              href={`/animal/${a.id}`}
              label={`${a.name}, ${animalMeta(a)}, ${ong.name}`}
              style={[card, { width: cardWidth, overflow: 'hidden', backgroundColor: colors.white }]}
            >
              <Photo
                source={petPhoto(a.id)}
                alt={`Ilustração de ${a.name}`}
                style={{ height: 120, fontSize: 13, backgroundColor: colors.petTints[a.id] ?? colors.photo }}
              />
              <View style={{ padding: 10, gap: 6 }}>
                <T style={{ fontSize: 16, fontWeight: '700', color: colors.ink }}>{a.name}</T>
                <T style={{ fontSize: 13, color: colors.muted }}>{animalMeta(a)}</T>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
                  <Tag tone="green">{a.tags[0]}</Tag>
                  <Tag tone="green">{a.tags[1]}</Tag>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <IconVerified />
                  <T style={{ flex: 1, fontSize: 12, color: colors.muted }} numberOfLines={1}>
                    {ong.name} · {ong.distanceKm} km
                  </T>
                </View>
              </View>
            </Tap>
          );
        })}
        {visible.length === 0 && (
          <T style={{ width: '100%', paddingVertical: 24, paddingHorizontal: 8, textAlign: 'center', fontSize: 14, color: colors.muted }}>
            Nenhum animal encontrado com esses filtros.
          </T>
        )}
      </ScrollView>

      <BottomNav variant="adotante" active="inicio" />

      {sheet === 'radius' && (
        <ChoiceDialog
          label="Distância da busca"
          hint="Mostrando animais perto de São Carlos, SP."
          options={RADIUS}
          value={radius}
          onChange={setRadius}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'sort' && (
        <ChoiceDialog label="Ordenar por" options={SORTS} value={sort} onChange={setSort} onClose={() => setSheet(null)} />
      )}
      {sheet === 'more' && (
        <Dialog label="Mais filtros" placement="sheet" onClose={() => setSheet(null)}>
          <T style={{ fontSize: 18, fontWeight: '700', color: colors.ink }}>Mais filtros</T>
          <View style={{ gap: 14 }}>
            {FILTER_GROUPS.map((g) => (
              <View key={g.title} style={{ gap: 6 }}>
                <T style={{ fontSize: 14, fontWeight: '600', color: colors.ink }}>{g.title}</T>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {g.items.map((i) => (
                    <Chip key={i} label={i} selected={!!more[i]} onPress={() => setMore({ ...more, [i]: !more[i] })} />
                  ))}
                </View>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 8, paddingTop: 4 }}>
            <Button label="Limpar" variant="outline" height={48} fontSize={15} onPress={() => setMore({})} style={{ flex: 1 }} />
            <Button
              label={moreCount > 0 ? `Aplicar (${moreCount})` : 'Aplicar'}
              height={48}
              fontSize={15}
              onPress={() => setSheet(null)}
              style={{ flex: 1 }}
            />
          </View>
        </Dialog>
      )}
    </Screen>
  );
}
