import type { Metadata } from "next";
import { signOut } from "./actions";
import { AdminShell } from "./AdminShell";
import { currentToken } from "@/lib/admin";

// Run the back office in London, next to the Supabase database, to cut round-trip time.
export const preferredRegion = "lhr1";

export const metadata: Metadata = {
  title: "Back office",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const signedIn = Boolean(await currentToken());

  if (!signedIn) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory px-6 text-charcoal">
        <div className="w-full max-w-md">{children}</div>
      </div>
    );
  }

  return <AdminShell signOutAction={signOut}>{children}</AdminShell>;
}
