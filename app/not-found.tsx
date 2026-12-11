import type { Metadata } from "next";

import { Mapache404 } from "./_components/mapache-404/mapache-404";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

export default function NotFound() {
  return <Mapache404 />;
}
