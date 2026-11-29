import type { Metadata } from "next";

import { MascotStudio } from "@/features/landing";

export const metadata: Metadata = {
  title: "Mascota 3D · CIE-U",
  robots: { index: false },
};

export default function MascotPage() {
  return <MascotStudio />;
}
