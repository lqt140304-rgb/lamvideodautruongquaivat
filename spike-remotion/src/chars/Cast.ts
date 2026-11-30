import {HumanLook} from './Human';

export const SIGURD: HumanLook = {
  tunic: '#2f4b6e', tunicDark: '#1d3048', trousers: '#3a3026', cape: '#5a1e1a', skin: '#d9a07a', hair: '#c9a050', itemF: 'sword',
};
export const BEOWULF: HumanLook = {
  tunic: '#6e1f22', tunicDark: '#45121a', trousers: '#2e2a26', cape: '#2a3a5a', skin: '#d29a78', hair: '#c8c4bc',
  beard: '#d8d4cc', beardLong: true, crown: true, itemF: 'shield', itemB: 'sword',
};
export const WIGLAF: HumanLook = {
  tunic: '#4a5a2a', tunicDark: '#2e3a1a', trousers: '#3a2e22', cape: '#5a4a2a', skin: '#e0aa86', hair: '#6a3a1e',
  beard: '#6a3a1e', helmet: true, itemF: 'sword',
};
export const THIEF: HumanLook = {
  tunic: '#3a3632', tunicDark: '#24201c', trousers: '#2a2622', skin: '#c99272', hair: '#2a1e16', hood: true,
};
export const FAFNIR_MAN: HumanLook = {
  tunic: '#5a3a5e', tunicDark: '#3a2440', trousers: '#2a2226', cape: '#1e1a22', skin: '#c99272', hair: '#1e1612',
  beard: '#1e1612', itemF: 'cup',
};
export const VILLAGER = (i: number): HumanLook => ({
  tunic: ['#6a5a3a', '#4a3a2a', '#5a4a3a', '#3a3a2e'][i % 4], tunicDark: '#2a2218', trousers: '#2e261e',
  skin: '#d6a27c', hair: '#1a1410', hat: true,
});

// ---- #002
export const NEZHA: HumanLook = {
  tunic: '#c8202a', tunicDark: '#8a1218', trousers: '#e0a83a', skin: '#f0c098', hair: '#1a1210', topknots: true, child: true, itemF: 'ring',
};
export const FARMER = (i: number): HumanLook => ({
  tunic: ['#6a4a2a', '#5a3e22', '#7a5634', '#4e3a24'][i % 4], tunicDark: '#3a2614', trousers: '#2e2418',
  skin: '#c98e64', hair: '#1a1410', hat: true,
});
