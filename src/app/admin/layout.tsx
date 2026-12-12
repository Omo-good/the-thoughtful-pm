import type { Metadata } from "next";
import { signOut } from "./actions";
import { AdminNav } from "./AdminNav";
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

  return (
    <div className="grid min-h-screen grid-cols-[112px_minmax(0,1fr)] bg-ivory text-charcoal md:grid-cols-[240px_minmax(0,1fr)]">
      <aside aria-label="Back office navigation" className="flex flex-col gap-1 bg-charcoal px-2 py-6 text-[#EFE6D4] md:px-5 md:py-8">
        <p className="mx-1.5 mb-6 font-display text-[20px] leading-tight md:mx-2.5 md:mb-10 md:text-[24px]">
          <span className="md:hidden">TP</span>
          <span className="hidden md:inline">The Thoughtful PM</span>
          <span className="text-[#D2B98E]">.</span>
        </p>
        <AdminNav />
        <form action={signOut} className="mt-auto">
          <button type="submit" className="flex min-h-10 w-full items-center px-2 text-left text-xs text-[#CDBFA6] hover:text-ivory md:px-3.5 md:text-sm">
            Sign out
          </button>
        </form>
      </aside>
      <main className="flex min-w-0 flex-col gap-7 px-4 py-6 md:px-14 md:py-11">{children}</main>
    </div>
  );
}
