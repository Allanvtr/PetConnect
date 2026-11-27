// Fluxo de adoção em memória: o Formulário Universal do adotante, os interesses que ele envia e o que a
// ONG faz com eles. Um interesse enviado vira um processo (aba Processos), uma conversa (Chat) e um
// candidato no painel da ONG; quando a ONG avança a triagem ou recusa, o processo do adotante acompanha.
// Nada vai para servidor: ao fechar o app, tudo volta ao estado inicial dos arquivos de dados.
import { useSyncExternalStore } from 'react';
import { animalMeta } from './animals';
import type { Animal } from './animals';
import { ongThreads as baseOngThreads, threads as baseThreads } from './chat';
import type { OngThread, Thread } from './chat';
import { candidates as baseCandidates, processes as baseProcesses } from './ong';
import type { Candidate, Process } from './ong';

/* ------------------------------------------------------------ Armazenamento */

export type FormAnswers = Record<string, string>;

export interface Interest {
  animalId: string;
  animalName: string;
  animalMeta: string;
  ongId: string;
  ongName: string;
  sex: Animal['sex'];
  message: string;
  shareCity: boolean;
  sentAt: string;
  time: string;
  adopterName: string;
  city: string;
  answers: FormAnswers;
}

let formAnswers: FormAnswers = {};
let interests: Interest[] = [];
/** Etapa da triagem definida pela ONG (0 Interesse, 1 Análise, 2 Visita, 3 Adoção), por candidato. */
let stages: Record<string, number> = {};
let refused: Record<string, true> = {};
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

/* ---------------------------------------------------- Formulário Universal */

/** Perguntas obrigatórias, na ordem das etapas (índice da seção a abrir quando faltar resposta). */
export const REQUIRED: { id: string; label: string; section: number }[] = [
  { id: 'tipo', label: 'Tipo de moradia', section: 0 },
  { id: 'quintal', label: 'Quintal ou área externa', section: 0 },
  { id: 'imovel', label: 'O imóvel é', section: 0 },
  { id: 'ocupacao', label: 'Ocupação', section: 1 },
  { id: 'sozinho', label: 'Tempo sozinho por dia', section: 1 },
  { id: 'outros', label: 'Outros animais', section: 2 },
  { id: 'criancas', label: 'Crianças em casa', section: 2 },
  { id: 'acordo', label: 'Todos concordam com a adoção', section: 2 },
];

export const missingAnswers = (a: FormAnswers) => REQUIRED.filter((r) => !a[r.id]?.trim());

export function setAnswer(id: string, value: string) {
  formAnswers = { ...formAnswers, [id]: value };
  changed();
}

export function useFormAnswers(): FormAnswers {
  return useSyncExternalStore(subscribe, () => formAnswers, () => formAnswers);
}

/* ------------------------------------------------------------------- Interesse */

const pad = (n: number) => String(n).padStart(2, '0');

/** O adotante já tem um processo em andamento com este animal? */
export function hasOpenProcess(animalId: string): boolean {
  return buildSnapshot().processes.some((p) => p.id === animalId && !p.closed);
}

/** Envia o interesse: cria o processo, a conversa e o candidato. */
export function sendInterest(
  animal: Animal,
  ongName: string,
  extra: { message: string; shareCity: boolean; adopterName: string; city: string },
) {
  const d = new Date();
  const item: Interest = {
    animalId: animal.id,
    animalName: animal.name,
    animalMeta: animalMeta(animal),
    ongId: animal.ongId,
    ongName,
    sex: animal.sex,
    message: extra.message.trim(),
    shareCity: extra.shareCity,
    sentAt: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    adopterName: extra.adopterName,
    city: extra.city,
    answers: formAnswers,
  };
  interests = [item, ...interests.filter((i) => i.animalId !== animal.id)];
  const cid = candidateId(animal.id);
  delete stages[cid];
  delete refused[cid];
  stages = { ...stages };
  refused = { ...refused };
  changed();
}

/* ------------------------------------------------ Ações da ONG sobre candidatos */

export function setCandidateStage(candidateId: string, stage: number) {
  stages = { ...stages, [candidateId]: stage };
  changed();
}

export function refuseCandidate(candidateId: string) {
  refused = { ...refused, [candidateId]: true };
  changed();
}

/* --------------------------------------------------------------- Derivações */

const candidateId = (animalId: string) => `i-${animalId}`;
const art = (sex: Animal['sex']) => (sex === 'Fêmea' ? 'a' : 'o');

const shortName = (full: string) => {
  const parts = full.trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
};

function toCandidate(i: Interest): Candidate {
  const a = i.answers;
  const yn = (v: string | undefined, yes: string, no: string) => (v === 'Sim' ? yes : v === 'Não' ? no : '—');
  const answers: Candidate['answers'] = [
    ['Moradia', a.tipo ?? '—', true],
    ['Tem outro pet', yn(a.outros, 'Sim', 'Não'), true],
    ['Trabalha em casa', a.ocupacao ?? '—', true],
    ['Tempo sozinho por dia', a.sozinho ?? '—', a.sozinho !== 'Mais de 8 horas'],
    ['Quintal ou área externa', yn(a.quintal, 'Tem', 'Não tem'), a.quintal === 'Sim'],
    ['Todos concordam com a adoção', a.acordo ?? '—', a.acordo === 'Sim'],
    ['O imóvel é', a.imovel ?? '—', true],
    ['Mora com crianças', yn(a.criancas, 'Sim', 'Não'), true],
  ];
  if (a.quem?.trim()) answers.push(['Quem cuidará do animal', a.quem.trim(), true]);
  if (a.obs?.trim()) answers.push(['Observações', a.obs.trim(), true]);

  const id = candidateId(i.animalId);
  const stage = stages[id] ?? 0;
  const group: Candidate['group'] = refused[id] ? 'recusado' : stage > 0 ? 'andamento' : 'novo';
  const chip = refused[id] ? 'Recusado' : stage > 0 ? `Etapa ${stage + 1}` : 'Novo';
  return {
    id,
    short: shortName(i.adopterName),
    fullName: i.adopterName,
    age: 0,
    city: i.shareCity ? i.city : 'Cidade não compartilhada',
    sentAt: i.sentAt,
    pet: i.animalName,
    group,
    chip,
    resumo: `${a.tipo ?? 'Moradia'} · ${a.outros === 'Sim' ? 'tem outros pets' : 'sem outros pets'} · ${a.ocupacao ?? 'rotina'}`,
    stage,
    answers,
  };
}

const STATUS: { status: string; tone: Process['tone'] }[] = [
  { status: 'Interesse enviado', tone: 'pending' },
  { status: 'Em análise', tone: 'soft' },
  { status: 'Visita agendada', tone: 'success' },
  { status: 'Adoção concluída', tone: 'success' },
];

function toProcess(i: Interest): Process {
  const id = candidateId(i.animalId);
  const stage = stages[id] ?? 0;
  const isRefused = !!refused[id];
  const s = STATUS[Math.min(stage, 3)];
  return {
    id: i.animalId,
    animalId: i.animalId,
    name: i.animalName,
    meta: i.animalMeta.split(' · ').slice(0, 2).join(' · '),
    ong: i.ongName,
    status: isRefused ? 'Não avançou' : s.status,
    when: isRefused || stage > 0 ? 'agora' : i.time === '' ? 'agora' : `hoje, ${i.time}`,
    tone: isRefused ? 'muted' : s.tone,
    closed: isRefused || stage >= 3,
    to: `/processo?id=${i.animalId}`,
    chatTo: `/chat/${candidateId(i.animalId)}`,
  };
}

function toThread(i: Interest): Thread {
  const a = art(i.sex);
  const messages: Thread['messages'] = [];
  if (i.message) messages.push({ from: 'me', text: i.message, time: i.time });
  messages.push({
    from: 'other',
    text: `Olá! Recebemos o seu perfil para ${a} ${i.animalName} e vamos analisar em até 2 dias úteis. Qualquer dúvida, é só escrever por aqui.`,
    time: i.time,
  });
  return {
    id: candidateId(i.animalId),
    ongId: i.ongId,
    pet: i.animalName,
    last: messages[messages.length - 1].text,
    time: i.time,
    dateNote: `${i.sentAt} · Você enviou interesse n${a} ${i.animalName}`,
    messages,
    quick: [{ label: 'Quando recebo a resposta?', message: 'Quando devo receber a resposta da análise?' }],
  };
}

function toOngThread(i: Interest): OngThread {
  const c = toCandidate(i);
  const a = art(i.sex);
  return {
    id: c.id,
    who: c.short,
    pet: i.animalName,
    chip: c.chip,
    last: i.message || `Enviou interesse n${a} ${i.animalName}`,
    time: i.time,
    unread: 1,
    dateNote: `${i.sentAt} · ${c.short} enviou interesse n${a} ${i.animalName}`,
    messages: i.message ? [{ from: 'other', text: i.message, time: i.time }] : [],
    quick: [
      { label: 'Aprovar perfil', message: 'Seu perfil foi aprovado! Vamos combinar uma visita?' },
      { label: 'Pedir comprovante', message: 'Pode nos enviar um comprovante de moradia? Uma foto aqui no chat já serve.' },
      { label: 'Enviar endereço', message: 'Nosso endereço é Rua das Acácias, 747, São Carlos, SP.' },
    ],
  };
}

interface Snapshot {
  v: number;
  processes: Process[];
  threads: Thread[];
  candidates: Candidate[];
  ongThreads: OngThread[];
}

let cache: Snapshot | null = null;

function buildSnapshot(): Snapshot {
  if (cache && cache.v === version) return cache;
  const mine = new Set(interests.map((i) => i.animalId));
  const baseCands = baseCandidates.map((c) => {
    const st = stages[c.id];
    if (refused[c.id]) return { ...c, group: 'recusado' as const, chip: 'Recusado' };
    if (st === undefined) return c;
    return { ...c, stage: st, group: st > 0 ? ('andamento' as const) : ('novo' as const), chip: st > 0 ? `Etapa ${st + 1}` : 'Novo' };
  });
  cache = {
    v: version,
    processes: [...interests.map(toProcess), ...baseProcesses.filter((p) => !mine.has(p.id))],
    threads: [...interests.map(toThread), ...baseThreads],
    candidates: [...interests.map(toCandidate), ...baseCands],
    ongThreads: [...interests.map(toOngThread), ...baseOngThreads],
  };
  return cache;
}

const server: Snapshot = {
  v: -1,
  processes: baseProcesses,
  threads: baseThreads,
  candidates: baseCandidates,
  ongThreads: baseOngThreads,
};

const useSnap = <K extends keyof Snapshot>(key: K): Snapshot[K] =>
  useSyncExternalStore(subscribe, () => buildSnapshot()[key], () => server[key]);

export const useProcesses = () => useSnap('processes');
export const useThreads = () => useSnap('threads');
export const useCandidates = () => useSnap('candidates');
export const useOngThreads = () => useSnap('ongThreads');

export const useCandidate = (id: string | undefined) => useCandidates().find((c) => c.id === id);
export const useThread = (id: string | undefined) => useThreads().find((t) => t.id === id);
export const useOngThread = (id: string | undefined) => useOngThreads().find((t) => t.id === id);

/** Interesse enviado pelo adotante para um animal (ou `undefined`). */
export function useInterest(animalId: string | undefined): Interest | undefined {
  return useSyncExternalStore(
    subscribe,
    () => interests.find((i) => i.animalId === animalId),
    () => undefined,
  );
}

/** Para código fora de componentes (selo de não lidas da ONG). */
export const getOngThreads = () => buildSnapshot().ongThreads;
