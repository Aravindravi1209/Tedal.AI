export default function ChatBubble({ role, content }: { role: "student" | "mentor"; content: string }) {
  const isMentor = role === "mentor";
  return (
    <div className={`max-w-[85%] rounded-xl px-3 py-2 ${isMentor ? "bg-electric-blue/20 ml-0" : "bg-neon-pink/20 ml-auto"}`}>
      <p className="text-xs uppercase tracking-widest text-white/70">{isMentor ? "Mentor" : "Student"}</p>
      <p className="text-sm text-white">{content}</p>
    </div>
  );
}
