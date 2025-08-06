import React from 'react';

interface NoteDisplayProps {
  note: string;
  index: number;
  isPlaying: boolean;
}

const NoteDisplay: React.FC<NoteDisplayProps> = ({ note, index, isPlaying }) => {
  const colors = [
    'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 
    'bg-blue-500', 'bg-indigo-500', 'bg-purple-500'
  ];
  const colorIndex = ['C', 'D', 'E', 'F', 'G', 'A', 'B'].indexOf(note);
  const colorClass = colors[colorIndex % colors.length];

  const highlightClass = isPlaying ? 'scale-110 ring-4 ring-cyan-400 ring-offset-slate-900 ring-offset-4' : '';
  const transitionClass = 'transition-all duration-200 ease-in-out';

  return (
    <div
      className={`animate-fadeInUp flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full shadow-lg text-2xl sm:text-3xl font-bold text-white ${colorClass} ${transitionClass} ${highlightClass}`}
      style={{ animationDelay: `${index * 100}ms`, opacity: 0 /* Initial state for animation */ }}
    >
      {note}
    </div>
  );
};

export default NoteDisplay;
