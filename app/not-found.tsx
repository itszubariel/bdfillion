import Link from "next/link";
import { Panel } from "@/components/panel";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-dvh w-[min(100%-1.5rem,32rem)] place-content-center">
      <Panel>
        <h1 className="text-big text-coral">nil</h1>
        <p className="mt-4 text-2xl/7">There’s no page at this address.</p>
        <Link
          href="/"
          className="mt-5 inline-block text-2xl text-accent underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-foam"
        >
          Back to BDFillion
        </Link>
      </Panel>
    </main>
  );
}
