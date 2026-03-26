import { Suspense } from "react";
import { CyberPortal } from "@/components/cyber-portal";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <CyberPortal />
    </Suspense>
  );
}
