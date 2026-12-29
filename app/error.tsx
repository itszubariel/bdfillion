"use client";

import { Button } from "@/components/button";
import { Panel } from "@/components/panel";

export default function ErrorPage({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main className="mx-auto grid min-h-dvh w-[min(100%-1.5rem,32rem)] place-content-center">
      <Panel>
        <h1 className="text-5xl text-coral">BDFillion crashed</h1>
        <p className="mt-4 mb-6 text-2xl/7">
          Your daily run is saved. Restart to carry on.
        </p>
        <Button look="main" onClick={reset}>
          Restart
        </Button>
      </Panel>
    </main>
  );
}
