// Animais da ONG ABC em memória: o painel edita, cadastra e exclui, e o catálogo mostra o resultado.
// Fica fora dos componentes (como o chat e o perfil) para que a mudança continue ao navegar entre telas.
// Nada é salvo em servidor: ao fechar o app, a lista volta ao que está em `animals.ts` e `ong.ts`.
import { useSyncExternalStore } from 'react';
import { animals as baseAnimals } from './animals';
import type { Animal } from './animals';
import { ongPets as basePets } from './ong';
import type { OngPet } from './ong';

let edits: Record<string, OngPet> = {};
let created: OngPet[] = [];
let removed: Record<string, true> = {};
let counter = 0;
let version = 0;

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function changed() {
  version += 1;
  listeners.forEach((l) => l());
}

/** Converte o cadastro da ONG no formato mostrado ao adotante. */
export function toAnimal(p: OngPet, base?: Animal): Animal {
  const fem = p.sex === 'Fêmea';
  const marks: string[] = [];
  if (p.vacinas) marks.push(fem ? 'Vacinada' : 'Vacinado');
  if (p.microchip) marks.push('Microchip');
  if (p.castrada) marks.push(fem ? 'Castrada' : 'Castrado');
  if (p.verm) marks.push(fem ? 'Vermifugada' : 'Vermifugado');
  const yes = (v: boolean) => (v ? 'Sim' : 'Não');
  return {
    id: p.id,
    name: p.name,
    species: p.species,
    sex: p.sex,
    age: p.age,
    size: `Porte ${p.size.toLowerCase()}`,
    weight: p.weight ? `${p.weight} kg` : '—',
    personality: p.personality.length > 0 ? p.personality : ['Carinhosa'],
    tags: [marks[0] ?? 'Saudável', marks[1] ?? 'Acolhido pela ONG'],
    ongId: 'abc',
    health: [
      [fem ? 'Castrada' : 'Castrado', yes(p.castrada)],
      ['Vacinas', p.vacinas ? 'Em dia' : 'Pendentes'],
      ['Microchip', yes(p.microchip)],
      ['Último check-up', p.checkup || '—'],
      ['Condições conhecidas', base?.health.find(([k]) => k === 'Condições conhecidas')?.[1] ?? 'Nenhuma'],
    ],
    story: p.story,
  };
}

interface Snapshot {
  v: number;
  pets: OngPet[];
  catalog: Animal[];
}

let cache: Snapshot | null = null;

function snapshot(): Snapshot {
  if (cache && cache.v === version) return cache;
  const pets = [...basePets, ...created].filter((p) => !removed[p.id]).map((p) => edits[p.id] ?? p);

  const inBase = (id: string) => baseAnimals.some((a) => a.id === id);
  const catalog: Animal[] = baseAnimals.flatMap((a) => {
    if (a.ongId !== 'abc') return [a];
    const p = pets.find((x) => x.id === a.id);
    if (!p || p.draft) return [];
    return [edits[a.id] ? toAnimal(p, a) : a];
  });
  // Os demais animais da ONG entram no catálogo quando estão publicados e disponíveis.
  pets
    .filter((p) => !inBase(p.id))
    .filter((p) => !p.draft && p.status === 'disponivel')
    .forEach((p) => catalog.push(toAnimal(p)));

  cache = { v: version, pets, catalog };
  return cache;
}

const server: Snapshot = { v: -1, pets: basePets, catalog: baseAnimals };

/** Grava as alterações de um animal da ONG. */
export function savePet(pet: OngPet) {
  if (created.some((c) => c.id === pet.id)) created = created.map((c) => (c.id === pet.id ? pet : c));
  else edits = { ...edits, [pet.id]: pet };
  changed();
}

/** Cadastra um animal novo e devolve o id. */
export function addPet(data: Omit<OngPet, 'id' | 'interested' | 'status'>): string {
  counter += 1;
  const id = `novo-${counter}`;
  created = [...created, { ...data, id, interested: 0, status: 'disponivel' }];
  changed();
  return id;
}

/** Exclui o animal do painel e do catálogo. */
export function removePet(id: string) {
  removed = { ...removed, [id]: true };
  changed();
}

/** Animais da ONG (painel), já com edições, cadastros e exclusões. */
export function useOngPets(): OngPet[] {
  return useSyncExternalStore(subscribe, () => snapshot().pets, () => server.pets);
}

/** Animal da ONG pelo id (para abrir o formulário de edição). */
export function useOngPet(id: string | undefined): OngPet | undefined {
  return useOngPets().find((p) => p.id === id);
}

/** Animais do catálogo que o adotante vê. */
export function useCatalog(): Animal[] {
  return useSyncExternalStore(subscribe, () => snapshot().catalog, () => server.catalog);
}

/** Animal do catálogo pelo id. */
export function useAnimal(id: string | undefined): Animal | undefined {
  return useCatalog().find((a) => a.id === id);
}
