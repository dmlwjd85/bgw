/** 기존 초상화에 붙인 눈에 보이는 소품. 새 그림은 없다. */
export type TraitId =
  | 'glasses'
  | 'goggles'
  | 'hat'
  | 'headwrap'
  | 'necktie'
  | 'coat_white'
  | 'beard'
  | 'instrument'
  | 'earrings'
  | 'braid'
  | 'scarf'
  | 'cane';

/** 8번 제빵사는 폐기라 태그가 없다. */
export const PORTRAIT_TRAITS: Readonly<Record<number, readonly TraitId[]>> = {
  1: ['necktie'],
  2: ['headwrap'],
  3: ['hat'],
  4: ['headwrap'],
  5: ['necktie'],
  6: ['necktie'],
  7: ['hat'],
  9: ['coat_white', 'necktie'],
  10: ['headwrap'],
  11: ['hat'],
  12: ['headwrap', 'earrings'],
  13: ['hat', 'beard'],
  14: ['glasses'],
  15: ['beard'],
  16: ['glasses', 'braid'],
  17: ['glasses', 'necktie'],
  18: ['headwrap'],
  19: ['glasses', 'necktie'],
  20: ['coat_white'],
  21: ['hat', 'scarf'],
  22: ['instrument'],
  23: [],
  24: [],
  25: ['beard', 'cane'],
  26: ['hat', 'goggles', 'braid'],
  27: ['instrument'],
  28: ['scarf'],
  29: ['hat'],
  30: ['headwrap', 'earrings'],
};

export const TRAIT_LABEL: Record<TraitId, string> = {
  glasses: '안경을 쓴',
  goggles: '고글을 쓴',
  hat: '모자를 쓴',
  headwrap: '머리에 수건·보닛·꽃관을 쓴',
  necktie: '넥타이 또는 리본을 한',
  coat_white: '흰 가운 또는 청진기를 한',
  beard: '수염이 있는',
  instrument: '악기를 든',
  earrings: '귀걸이를 한',
  braid: '머리를 땋은',
  scarf: '목도리 또는 숄을 한',
  cane: '지팡이를 든',
};

export function traitsOf(icon: number): readonly TraitId[] {
  return PORTRAIT_TRAITS[icon] ?? [];
}

export function hasTrait(icon: number, trait: TraitId | 'headgear'): boolean {
  const tags = traitsOf(icon);
  if (trait === 'headgear') return tags.includes('hat') || tags.includes('headwrap');
  return tags.includes(trait);
}
