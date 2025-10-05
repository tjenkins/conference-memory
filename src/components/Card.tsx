interface CardProps {
  id: number;
  set: string;
  type: 'text' | 'image';
  src: string;
  isFlipped: boolean;
  isMatched: boolean;
  onClick: () => void;
  className?: string;
  style?: React.CSSProperties;
}

export function Card({ src, isFlipped, isMatched, onClick, className = '', style }: CardProps) {
  return (
    <div
      className={`relative aspect-[3/4] cursor-pointer transition-all duration-300 ease-in-out shadow-lg rounded-xl
        ${isMatched ? 'opacity-0 pointer-events-none' : ''}
        ${className}`}
      onClick={onClick}
      style={{
        perspective: '1000px',
        minHeight: '150px',
        ...style
      }}
    >
      <div
        className="relative w-full h-full transition-transform duration-500 shadow-lg"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : ''
        }}
      >
        <div
          className="absolute w-full h-full flex items-center justify-center bg-blue-500 text-white rounded-xl text-4xl border-2 border-blue-600"
          style={{ backfaceVisibility: 'hidden' }}
        >
          ?
        </div>
        <div
          className="absolute w-full h-full flex items-center justify-center bg-white rounded-xl text-2xl border-2 border-gray-300"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)'
          }}
        >
          <img src={src} alt="Card" className="max-w-[85%] max-h-[85%] object-contain" />
        </div>
      </div>
    </div>
  );
}
