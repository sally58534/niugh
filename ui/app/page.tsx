import Link from "next/link";

const links = [
  {
    href: "/signup",
    title: "Create account",
    description: "Set up a new user and start tracking tasks."
  },
  {
    href: "/login",
    title: "Log in",
    description: "Open an existing workspace and keep going."
  },
  {
    href: "/todos",
    title: "View todos",
    description: "Jump straight into the task dashboard."
  }
];

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-100 px-4 py-8 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <section className="rounded-3xl bg-linear-to-r from-zinc-900 to-zinc-700 p-6 text-white shadow-xl">
          <p className="text-sm uppercase tracking-[0.2em] text-zinc-300">
            Next.js routes
          </p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Todo Hub</h1>
          <p className="mt-3 max-w-2xl text-sm text-zinc-200 sm:text-base">
            The frontend is now split into reusable components with dedicated
            routes for sign up, login, and the todo dashboard.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-3xl bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:bg-zinc-900"
            >
              <h2 className="text-lg font-semibold">{link.title}</h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
                {link.description}
              </p>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
