import type { Metadata } from "next";
import { POSITIONING } from "@/lib/seo";
import StartClient from "./StartClient";

export const metadata: Metadata = {
  title: "Start Checking Your Title & Thumbnail",
  description: `${POSITIONING} Check how it cuts off on phones in seconds.`,
  robots: { index: false, follow: false },
};

export default function StartPage() {
  return <StartClient />;
}
