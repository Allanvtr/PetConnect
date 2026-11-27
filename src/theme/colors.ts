/**
 * Paleta do PetConnect: escala de cinza, azul-petróleo para a ação principal e quatro cores de apoio
 * com função fixa: laranja (novo, atenção), verde (concluído, saúde, verificado), âmbar (pendente)
 * e violeta (personalidade). Os mesmos valores do protótipo de média fidelidade.
 */
export const colors = {
  navy: '#2F4B73',
  ink: '#1F2328',
  muted: '#5B6168',
  line: '#D0D5DA',
  lineStrong: '#AEB4BA',
  soft: '#F4F5F7',
  photo: '#E3E6EA',
  tint: '#E6ECF4',
  divider: '#E3E6EA',
  body: '#3A4046',
  white: '#FFFFFF',
  placeholder: '#8A9199',
  overlay: 'rgba(31, 35, 40, 0.55)',
  orange: '#C2501B',
  orangeSoft: '#FCE8DA',
  orangeText: '#9A3F12',
  green: '#1E7A4F',
  greenSoft: '#E1F3EA',
  greenText: '#1E6B45',
  amberSoft: '#FFF0C9',
  amberText: '#7A4A00',
  violetSoft: '#ECE6F8',
  violetText: '#5B3FA0',
  danger: '#B3261E',
  /** Fundos pastel dos espaços de foto, um por animal. */
  petTints: { skye: '#FBE3D3', lua: '#E8E0F5', thor: '#FFF0C9', nina: '#D9F0E5' } as Record<string, string>,
} as const;
