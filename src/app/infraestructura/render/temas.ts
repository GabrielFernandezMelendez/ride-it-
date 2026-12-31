import { NombreTema } from '../../dominio/nivel';

export interface Tema {
  hierba: string; hierba2: string; canto: string; camino: string; camino2: string; izquierda: string; derecha: string; agua: string;
  copa: [string, string, string]; flores: [string, string, string]; cielo: string; halo: string; oscuro?: boolean;
}
export const TEMAS: Record<NombreTema, Tema> = {
  pradera: { hierba: '#86c95f', hierba2: '#7cc056', canto: '#5da345', camino: '#f3d59a', camino2: '#ecca89', izquierda: '#c9804f', derecha: '#a8623f', agua: '#4fb9d6', copa: ['#3f9a55', '#57b061', '#7cc973'], flores: ['#ffffff', '#ff8fa8', '#ffd447'], cielo: '#ffcb5c', halo: '#ffd97f' },
  otono: { hierba: '#eeb04a', hierba2: '#e7a63f', canto: '#cf8630', camino: '#fff2d6', camino2: '#fbe8c4', izquierda: '#a65b48', derecha: '#87443c', agua: '#4aa3c4', copa: ['#c8452f', '#e0633a', '#f28b4b'], flores: ['#ffffff', '#d9422f', '#ffe08a'], cielo: '#8fd0d6', halo: '#a9dde1' },
  nieve: { hierba: '#eef4ff', hierba2: '#e2ebfb', canto: '#bccbec', camino: '#f7c9a9', camino2: '#f0bd9a', izquierda: '#7f86c4', derecha: '#626aa9', agua: '#5a8fe0', copa: ['#3d6f86', '#4f8a9c', '#e8f1ff'], flores: ['#ffb3c7', '#ffffff', '#ffd98a'], cielo: '#34305e', halo: '#3f3a70', oscuro: true },
  costa: { hierba: '#f6dfa4', hierba2: '#efd594', canto: '#dcb870', camino: '#ffffff', camino2: '#f6f1ea', izquierda: '#e0987a', derecha: '#c27a66', agua: '#38b6c9', copa: ['#2f9c84', '#46b592', '#7fd0a4'], flores: ['#ff8f7a', '#ffffff', '#ffd447'], cielo: '#5cc4d8', halo: '#7ad2e2' },
  cerezos: { hierba: '#a9d58a', hierba2: '#9fcd80', canto: '#7db565', camino: '#fdeee6', camino2: '#f8e2d8', izquierda: '#b9788c', derecha: '#985a75', agua: '#6cc5dd', copa: ['#e8799f', '#f49dba', '#fcc6d7'], flores: ['#ffffff', '#f49dba', '#ffe08a'], cielo: '#f9b9b0', halo: '#fccbc2' },
  noche: { hierba: '#3f8f83', hierba2: '#388579', canto: '#286a63', camino: '#c9c4ee', camino2: '#bcb6e4', izquierda: '#5b4a8c', derecha: '#46386f', agua: '#4c7fe0', copa: ['#24606a', '#2f7a7c', '#56a594'], flores: ['#fff3a8', '#c9f2ff', '#ffb3d6'], cielo: '#241f47', halo: '#302a5a', oscuro: true },
  selva: { hierba: '#4fae72', hierba2: '#46a368', canto: '#2f8152', camino: '#e6ddb8', camino2: '#dbd0a6', izquierda: '#8c8a78', derecha: '#6f6d60', agua: '#3fa9b5', copa: ['#1f7a50', '#34965f', '#6cc07c'], flores: ['#ff8a5c', '#ffd447', '#ffffff'], cielo: '#f3d27a', halo: '#f9e09a' },
  nubes: { hierba: '#ffffff', hierba2: '#f3f6ff', canto: '#d6def6', camino: '#ffe9c4', camino2: '#ffdfae', izquierda: '#b9c6ee', derecha: '#9aaade', agua: '#7ab8f0', copa: ['#8fd3b6', '#a9e2c6', '#d4f4e2'], flores: ['#ff9fc0', '#ffd447', '#a7c4ff'], cielo: '#86bdf2', halo: '#a4cff7' },
  farolillos: { hierba: '#7a5aa8', hierba2: '#7050a0', canto: '#553a82', camino: '#ffdf9e', camino2: '#ffd384', izquierda: '#a63d5f', derecha: '#83304f', agua: '#4c7fe0', copa: ['#d9487a', '#ee6a8f', '#ffa3b8'], flores: ['#ffd447', '#ff9d5c', '#ffffff'], cielo: '#3b2560', halo: '#4a3072', oscuro: true },
  volcan: { hierba: '#8d8495', hierba2: '#847b8c', canto: '#625a6c', camino: '#f6cfa8', camino2: '#eec296', izquierda: '#5d4656', derecha: '#463443', agua: '#f0743a', copa: ['#4d6a5a', '#5f7f6b', '#8aa88f'], flores: ['#ff8a4c', '#ffd447', '#ffffff'], cielo: '#f08c66', halo: '#f6a582' },
  relojes: { hierba: '#6fb0a0', hierba2: '#66a696', canto: '#4c8476', camino: '#f4dfc0', camino2: '#ead1aa', izquierda: '#b8793f', derecha: '#945c2e', agua: '#5aa8c8', copa: ['#3c7f78', '#53988c', '#8cc4b2'], flores: ['#ffd447', '#ffffff', '#ff9d5c'], cielo: '#e9c39a', halo: '#f1d3b0' },
  aurora: { hierba: '#dff3f4', hierba2: '#d0eaed', canto: '#9fcad3', camino: '#f3d3ee', camino2: '#eac3e4', izquierda: '#5c78b4', derecha: '#465d95', agua: '#4fd0c0', copa: ['#2f7f8c', '#46a09f', '#a5ead0'], flores: ['#ffffff', '#ffb3d6', '#b9ffd9'], cielo: '#1f3a5c', halo: '#29557a', oscuro: true },
};
