export interface PhotoItem {
  id: string;
  title: string;
  location: string;
  date: string;
  camera: string;
  orientation: "landscape" | "portrait";
  src: string;
  alt: string;
}

// Replace these sample URLs with personal photographs without changing the UI.
export const PHOTOS: PhotoItem[] = [
  {
    id: "open-road",
    title: "The road ahead",
    location: "Travel notes",
    date: "May 2026",
    camera: "Mobile",
    orientation: "landscape",
    src: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1800&q=88",
    alt: "A quiet road running through an open landscape",
  },
  {
    id: "forest-light",
    title: "Between the trees",
    location: "Nature study",
    date: "April 2026",
    camera: "Mobile",
    orientation: "portrait",
    src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1400&q=88",
    alt: "Sunlight passing through a dense green forest",
  },
  {
    id: "still-water",
    title: "Still water",
    location: "Mountain journal",
    date: "March 2026",
    camera: "Mobile",
    orientation: "landscape",
    src: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=88",
    alt: "A calm mountain lake surrounded by trees",
  },
  {
    id: "high-ground",
    title: "High ground",
    location: "Trail notes",
    date: "February 2026",
    camera: "Mobile",
    orientation: "landscape",
    src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1800&q=88",
    alt: "A hiker overlooking a dramatic mountain landscape",
  },
  {
    id: "city-lines",
    title: "City lines",
    location: "Urban study",
    date: "January 2026",
    camera: "Mobile",
    orientation: "portrait",
    src: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1400&q=88",
    alt: "A geometric aerial view through a city",
  },
  {
    id: "after-dark",
    title: "After dark",
    location: "City journal",
    date: "December 2025",
    camera: "Mobile",
    orientation: "landscape",
    src: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1800&q=88",
    alt: "A city skyline glowing after sunset",
  },
  {
    id: "quiet-peak",
    title: "Quiet peak",
    location: "Nature study",
    date: "November 2025",
    camera: "Mobile",
    orientation: "landscape",
    src: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1800&q=88",
    alt: "Clouds resting between mountain peaks",
  },
  {
    id: "concrete-rhythm",
    title: "Concrete rhythm",
    location: "Architecture notes",
    date: "October 2025",
    camera: "Mobile",
    orientation: "portrait",
    src: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1400&q=88",
    alt: "Repeating concrete forms on a modern building",
  },
];
