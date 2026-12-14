import EventCard from "@/components/EventCard";
import ExploreBtn from "@/components/ExploreBtn";
import { IEvent } from "@/database";
import { cacheLife } from "next/cache";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const page = async () => {
  // caching
  "use cache";
  cacheLife("hours");

  const response = await fetch(`${BASE_URL}/api/events`);

  // Fail with a clear message if the API doesn't answer with JSON
  // (e.g. an HTML page from a wrong BASE_URL) instead of a JSON parse error.
  const isJson = response.headers
    .get("content-type")
    ?.includes("application/json");
  if (!response.ok || !isJson) {
    throw new Error(
      `Events API returned ${response.status} (${response.headers.get("content-type") ?? "no content type"}) from ${response.url}`,
    );
  }

  const { events }: { events: IEvent[] } = await response.json();

  return (
    <section className="pt-44">
      <h1 className="text-center">
        The hub for Every Dev <br /> Event You Can't Miss
      </h1>
      <p className="text-center mt-5">
        Hackatons, Meetups, and Conferences, All in One Place
      </p>

      <ExploreBtn />

      <div className="mt-20 space-y-7">
        <h3>Featured Events</h3>

        <ul className="events">
          {events &&
            events.length > 0 &&
            events.map((event: IEvent) => (
              <li key={event.title}>
                <EventCard {...event} />
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
};

export default page;
