export default function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full bg-gradient-to-r from-neon-pink via-electric-blue to-bright-yellow transition-all duration-500" style={{ width: `${value}%` }} />
    </div>
  );
}
