import MotionLogo from "@/components/MotionLogo";

export default function Home() {
  return (
    <div className="page-shell">
      <main className="content">
        <div className="intro-copy">
          <p className="intro-copy__tag">Industrial Motion Identity</p>
          <h1 className="intro-copy__title">Tehran Soft Motion Logo</h1>
          <p className="intro-copy__body">
            A fifteen second reveal inspired by scaffolding silhouettes and the
            glow of Tehran&apos;s skyline. Tap launch to sync the motion design
            with a restrained electronic beat.
          </p>
        </div>
        <MotionLogo />
      </main>
    </div>
  );
}
