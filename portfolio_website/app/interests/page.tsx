import type { Metadata } from "next";
import Interests from "./interests-view";

export const metadata: Metadata = {
  title: "Beyond the Code",
  description: "A glimpse into what I enjoy outside academics and technology.",
  alternates: { canonical: "/interests" },
};

export default function InterestsPage() {
  return <Interests />;
}
