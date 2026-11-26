export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Top left indigo/violet glow */}
      <div className="absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full bg-indigo-400/15 blur-[110px] animate-aurora dark:bg-indigo-600/12" />

      {/* Top right soft fuchsia/pink glow */}
      <div
        className="absolute top-12 -right-24 h-[420px] w-[420px] rounded-full bg-fuchsia-400/12 blur-[120px] animate-aurora dark:bg-fuchsia-600/10"
        style={{ animationDelay: '-6s', animationDuration: '22s' }}
      />

      {/* Bottom subtle violet ambient glow */}
      <div
        className="absolute -bottom-32 left-1/3 h-[380px] w-[480px] rounded-full bg-violet-400/10 blur-[120px] animate-aurora dark:bg-violet-600/10"
        style={{ animationDelay: '-12s', animationDuration: '25s' }}
      />
    </div>
  );
}
