"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HomeSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  function nearMe() {
    router.push("/pharmacies?locate=1");
  }

  return (
    <div className="mt-8 space-y-3">
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) router.push(`/medicines?q=${encodeURIComponent(q)}`);
        }}
      >
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search medicine or pharmacy..."
          aria-label="Search medicine or pharmacy"
        />
        <Button type="submit">Search Medicine</Button>
      </form>
      <Button variant="outline" onClick={nearMe}>
        Find Pharmacies Near Me
      </Button>
    </div>
  );
}
