export const SPEECH_BACKENDS = Object.freeze({
  dictionaryAudio: 'dictionary-audio',
  browserTTS: 'browser-tts',
  remoteTTS: 'remote-tts',
});

export function isEdgeBrowser(userAgent = navigator.userAgent || '') {
  return /Edg\//i.test(userAgent);
}
