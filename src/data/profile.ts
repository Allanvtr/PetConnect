// Dados editáveis das telas de perfil (adotante e ONG). Ficam em memória, fora dos componentes,
// para que a edição continue ao sair e voltar à tela. A validação é só de formato; nada vai para servidor.
import { useSyncExternalStore } from 'react';

export type ProfileScope = 'adotante' | 'ong';

export interface ProfileField {
  id: string;
  label: string;
}

export const adopterFields: ProfileField[] = [
  { id: 'nome', label: 'Nome completo' },
  { id: 'email', label: 'E-mail' },
  { id: 'tel', label: 'Telefone / WhatsApp' },
  { id: 'cep', label: 'Endereço e CEP' },
];

export const ongFields: ProfileField[] = [
  { id: 'nome', label: 'Nome da ONG' },
  { id: 'resp', label: 'Responsável' },
  { id: 'email', label: 'E-mail da ONG' },
  { id: 'tel', label: 'Telefone / WhatsApp' },
  { id: 'end', label: 'Endereço da sede' },
];

type Values = Record<string, string>;

let values: Record<ProfileScope, Values> = {
  adotante: {
    nome: 'Allan Silva',
    email: 'allan@email.com',
    tel: '(16) 99999-0000',
    cep: 'São Carlos, SP · 13560-000',
  },
  ong: {
    nome: 'ONG ABC',
    resp: 'Maria Souza',
    email: 'contato@ongabc.org',
    tel: '(99) 99999-9999',
    end: 'Rua das Acácias, 747 · São Carlos, SP',
  },
};

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let signedIn = false;

/** Mensagem de erro do campo, ou texto vazio quando o valor é válido. */
export function validateProfileValue(id: string, text: string): string {
  const clean = text.trim();
  if (!clean) return 'Este campo não pode ficar vazio.';
  if (id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return 'Digite um e-mail válido, como nome@email.com.';
  return '';
}

/** Grava o novo valor de um campo (ignora texto vazio). */
export function setProfileValue(scope: ProfileScope, id: string, text: string) {
  const clean = text.trim();
  if (!clean) return;
  values = { ...values, [scope]: { ...values[scope], [id]: clean } };
  listeners.forEach((l) => l());
}

/** Atualiza os dados do adotante ao criar conta e marca a sessão como autenticada. */
export function registerAdopter(data: { nome: string; email: string; tel: string; cep: string }) {
  values = {
    ...values,
    adotante: {
      nome: data.nome.trim(),
      email: data.email.trim(),
      tel: data.tel.trim(),
      cep: data.cep.trim(),
    },
  };
  signedIn = true;
  listeners.forEach((l) => l());
}

export function setSignedIn(next: boolean) {
  signedIn = next;
  listeners.forEach((l) => l());
}

export function useSignedIn(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => signedIn,
    () => signedIn,
  );
}

export function useProfile(scope: ProfileScope): Values {
  return useSyncExternalStore(
    subscribe,
    () => values[scope],
    () => values[scope],
  );
}
