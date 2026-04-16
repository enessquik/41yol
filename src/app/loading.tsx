export default function Loading() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl bg-zinc-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-4">
        <div className="h-6 w-56 rounded bg-zinc-200" />
        <div className="h-4 w-80 rounded bg-zinc-200" />
        <div className="h-[520px] rounded-2xl bg-zinc-200" />
      </div>
    </main>
  );
}
