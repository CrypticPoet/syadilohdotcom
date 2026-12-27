import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import styles from "./studio.module.css";
import { hostedAccess, identity } from "@/lib/social/access";
import { withStudio } from "@/lib/social/hosted";
import { queueView } from "@/lib/social/queue-view";
import Studio from "./Studio";

export const metadata = {
  title: "Social studio · syadiloh",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ invalid?: string }> };
async function Queue({ searchParams }: Props) {
  const h = await headers();
  const admin = identity(h);
  if (!admin) {
    if (!hostedAccess(h)) notFound();
    return (
      <div className={styles.studio}>
        <main className={styles.login}>
          <form
            className={styles.composer}
            action="/api/admin/social/session"
            method="post"
          >
            <small>syadiloh · sthgilf</small>
            <h1>Social studio</h1>
            <label>
              Admin access key
              <input
                type="password"
                name="key"
                autoComplete="current-password"
                required
              />
            </label>
            {(await searchParams).invalid && (
              <p role="alert">Access key not recognised.</p>
            )}
            <button className={styles.primary}>Sign in</button>
          </form>
        </main>
      </div>
    );
  }
  return (
    <Studio
      initial={await withStudio(admin, (s) =>
        s.list(queueView.parse({ status: "review" })),
      )}
    />
  );
}
export default function Page(props: Props) {
  return (
    <Suspense fallback={<p>Opening the studio…</p>}>
      <Queue {...props} />
    </Suspense>
  );
}
