import React, { useState, useCallback } from 'react';
import { Analytics, track } from '@vercel/analytics/react';
import { C_MAJOR_SCALE, SEQUENCE_LENGTH } from './constants';
import NoteDisplay from './components/NoteDisplay';
import { MusicIcon } from './components/icons/MusicIcon';
import { GitHubIcon } from './components/icons/GitHubIcon';
import { PlayIcon } from './components/icons/PlayIcon';

// Note frequencies for C4 major scale
const NOTE_FREQUENCIES: { [key: string]: number } = {
  'C': 261.63, 'D': 293.66, 'E': 329.63, 'F': 349.23, 'G': 392.00, 'A': 440.00, 'B': 493.88,
};

// Singleton AudioContext
let audioContext: AudioContext | null = null;

const playNote = (frequency: number, duration: number) => {
  if (!audioContext) {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) {
      console.error("Web Audio API is not supported in this browser.");
      return;
    }
    audioContext = new AudioContext();
  }

  // Resume context if it's suspended (required by modern browsers)
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;

  const now = audioContext.currentTime;
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.7, now + 0.02); // Quick fade in
  gainNode.gain.linearRampToValueAtTime(0, now + duration / 1000); // Fade out

  oscillator.start(now);
  oscillator.stop(now + duration / 1000);
};

const App: React.FC = () => {
  const [notes, setNotes] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentlyPlayingIndex, setCurrentlyPlayingIndex] = useState<number | null>(null);

  const generateNotes = useCallback(() => {
    track('generate_notes');
    setIsGenerating(true);
    setNotes([]);

    setTimeout(() => {
      const newNotes: string[] = [];
      for (let i = 0; i < SEQUENCE_LENGTH; i++) {
        const randomIndex = Math.floor(Math.random() * C_MAJOR_SCALE.length);
        newNotes.push(C_MAJOR_SCALE[randomIndex]);
      }
      setNotes(newNotes);
      setIsGenerating(false);
    }, 100);
  }, []);
  
  const handlePlaySequence = useCallback(async () => {
    if (notes.length === 0 || isPlaying) return;

    track('play_sequence', { notes_count: notes.length });
    setIsPlaying(true);
    const noteDuration = 350; // ms
    const delayBetweenNotes = 50; // ms

    for (let i = 0; i < notes.length; i++) {
      setCurrentlyPlayingIndex(i);
      const frequency = NOTE_FREQUENCIES[notes[i]];
      if (frequency) {
        playNote(frequency, noteDuration);
      }
      await new Promise(resolve => setTimeout(resolve, noteDuration + delayBetweenNotes));
    }

    setCurrentlyPlayingIndex(null);
    setIsPlaying(false);
  }, [notes, isPlaying]);

  return (
    <>
      <Analytics />
      <div className="flex flex-col items-center justify-between min-h-screen bg-slate-900 text-white font-sans p-4">
        <header className="w-full max-w-4xl text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mt-8 mb-2">
            Генератор Но sequência
          </h1>
          <p className="text-slate-400 text-lg">
            Создайте и прослушайте случайную мелодию в до-мажоре.
          </p>
        </header>

      <main className="flex flex-col items-center justify-center flex-grow w-full">
        <div className="relative w-full max-w-4xl p-8 bg-slate-800/50 rounded-2xl shadow-2xl border border-slate-700 min-h-[160px] flex items-center justify-center">
          <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
            {notes.length > 0 ? (
              notes.map((note, index) => (
                <NoteDisplay 
                  key={index} 
                  note={note} 
                  index={index} 
                  isPlaying={currentlyPlayingIndex === index}
                />
              ))
            ) : (
              <div className="text-slate-500">Нажмите кнопку, чтобы сгенерировать ноты...</div>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-center gap-4 mt-12">
          <button
            onClick={generateNotes}
            disabled={isGenerating || isPlaying}
            className="flex items-center justify-center px-8 py-4 bg-blue-600 rounded-full text-lg font-semibold shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-all duration-300 ease-in-out transform hover:scale-105 disabled:bg-slate-600 disabled:cursor-not-allowed"
          >
            <MusicIcon className="w-6 h-6 mr-3" />
            {isGenerating ? 'Генерация...' : 'Сгенерировать'}
          </button>
          <button
            onClick={handlePlaySequence}
            disabled={isGenerating || isPlaying || notes.length === 0}
            className="flex items-center justify-center px-8 py-4 bg-green-600 rounded-full text-lg font-semibold shadow-lg hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-500/50 transition-all duration-300 ease-in-out transform hover:scale-105 disabled:bg-slate-600 disabled:cursor-not-allowed"
            aria-label="Воспроизвести ноты"
          >
            <PlayIcon className="w-6 h-6 mr-3" />
            {isPlaying ? 'Воспроизведение...' : 'Воспроизвести'}
          </button>
        </div>
      </main>

      <footer className="w-full max-w-4xl text-center py-6 text-slate-500">
        <a 
          href="https://github.com/your-github" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="inline-flex items-center hover:text-blue-400 transition-colors"
        >
          <GitHubIcon className="w-5 h-5 mr-2" />
          <span>Создано с помощью React и Tailwind CSS</span>
        </a>
      </footer>
    </div>
    </>
  );
};

export default App;
