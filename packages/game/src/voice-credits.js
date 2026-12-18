// Genuine recordings. Keep the credits and the license with each distributed clip.
const licenseSA = 'https://creativecommons.org/licenses/by-sa/4.0/';
const licenseCC0 = 'https://creativecommons.org/publicdomain/zero/1.0/';
const commons = 'https://commons.wikimedia.org/wiki/';
const sarah = (word, text) => ({
  text,
  clip: 'human-' + word,
  speaker: 'Marie-Sarah',
  recorder: 'Opsylac',
  source: commons + 'File:LL-Q150_(fra)-Marie-Sarah_(Opsylac)-' + word + '.wav',
  license: 'CC BY-SA 4.0',
  licenseUrl: licenseSA,
});
export const humanVoices = Object.freeze({
  correct: sarah('bravo', 'Bravo'),
  retry: {
    text: 'Encore',
    clip: 'human-encore',
    speaker: 'Mylou',
    recorder: 'Mathsou',
    source: commons + 'File:LL-Q150_(fra)-Mylou_(Mathsou)-encore.wav',
    license: 'CC0 1.0',
    licenseUrl: licenseCC0,
  },
});
