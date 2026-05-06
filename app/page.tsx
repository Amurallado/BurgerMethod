export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
        <h1 className="text-4xl font-bold text-future-purple">
          Productivity Flow MVP
        </h1>
        <p className="mt-4 text-near-black">
          Augen Pro Refined Theme Active
        </p>
        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="h-20 w-20 rounded-sm bg-future-purple shadow-lg"></div>
          <div className="h-20 w-20 rounded-pill bg-near-black shadow-lg"></div>
          <div className="h-20 w-20 rounded-card bg-ghost-white border border-near-black shadow-lg"></div>
        </div>
      </div>
    </main>
  );
}
