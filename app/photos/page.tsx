import type { Metadata } from "next";
import Nav from "@/components/Nav";
import ScrollToTop from "@/components/ScrollToTop";
import PhotoJournal from "@/components/photos/PhotoJournal";

export const metadata: Metadata = {
  title: "Photos — Mohammad Sheakh",
  description: "A visual journal of places, details, and everyday moments photographed by Mohammad Sheakh.",
};

export default function PhotosPage() {
  return (
    <>
      <Nav />
      <PhotoJournal />
      <ScrollToTop />
    </>
  );
}
