export interface EventItem {
  image: string;
  title: string;
  slug: string;
  location: string;
  date: string;
  time: string;
}

export const events: EventItem[] = [
  {
    image: "/images/event1.png",
    title: "Google I/O 2027",
    slug: "google-io-2027",
    location: "Shoreline Amphitheatre, Mountain View, CA",
    date: "May 18-19, 2027",
    time: "10:00 AM PT",
  },
  {
    image: "/images/event2.png",
    title: "React Summit 2027",
    slug: "react-summit-2027",
    location: "Amsterdam, Netherlands",
    date: "June 11-15, 2027",
    time: "09:00 AM CEST",
  },
  {
    image: "/images/event3.png",
    title: "HackMIT 2027",
    slug: "hackmit-2027",
    location: "MIT, Cambridge, MA",
    date: "September 18-19, 2027",
    time: "09:00 AM ET",
  },
  {
    image: "/images/event4.png",
    title: "GitHub Universe 2027",
    slug: "github-universe-2027",
    location: "Fort Mason Center, San Francisco, CA",
    date: "October 27-28, 2027",
    time: "09:30 AM PT",
  },
  {
    image: "/images/event5.png",
    title: "Next.js Conf 2027",
    slug: "nextjs-conf-2027",
    location: "San Francisco, CA & Online",
    date: "October 21, 2027",
    time: "10:00 AM PT",
  },
  {
    image: "/images/event6.png",
    title: "AWS re:Invent 2027",
    slug: "aws-reinvent-2027",
    location: "Las Vegas, NV",
    date: "November 29 - December 3, 2027",
    time: "08:00 AM PT",
  },
];
