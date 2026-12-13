export type SpeechState = 'idle' | 'speaking' | 'paused';

export type SpeechController = {
  supported: boolean;
  speak: (text: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
};

export function createSpeechController(
  onStateChange: (state: SpeechState) => void,
): SpeechController {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

  if (!supported) {
    return {
      supported: false,
      speak: () => undefined,
      pause: () => undefined,
      resume: () => undefined,
      stop: () => undefined,
    };
  }

  const synthesis = window.speechSynthesis;

  return {
    supported: true,
    speak: (text) => {
      synthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.92;
      utterance.pitch = 1;
      utterance.onstart = () => onStateChange('speaking');
      utterance.onpause = () => onStateChange('paused');
      utterance.onresume = () => onStateChange('speaking');
      utterance.onend = () => onStateChange('idle');
      utterance.onerror = () => onStateChange('idle');
      synthesis.speak(utterance);
      onStateChange('speaking');
    },
    pause: () => {
      if (synthesis.speaking && !synthesis.paused) {
        synthesis.pause();
        onStateChange('paused');
      }
    },
    resume: () => {
      if (synthesis.paused) {
        synthesis.resume();
        onStateChange('speaking');
      }
    },
    stop: () => {
      synthesis.cancel();
      onStateChange('idle');
    },
  };
}
