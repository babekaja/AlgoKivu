import names from '@algokivu/media/artwork.json';
const prefix = '../../../../packages/media/assets/';
const files = import.meta.glob('../../../../packages/media/assets/*.webp', {
  eager: true,
  query: '?inline',
  import: 'default',
});
export const art = Object.fromEntries(
  Object.entries(names).map(([key, file]) => [key, files[prefix + file + '.webp']]),
);
