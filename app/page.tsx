import EventCard from "@/components/EventCard";
import ExploreBtn from "@/components/ExploreBtn";
import { Event, IEvent } from "@/database";
import connectToDatabase from "@/lib/mongodb";
import { cacheLife } from "next/cache";

const page = async () => {
  // caching
  "use cache";
  cacheLife("hours");

  // Query the database directly: during the build there is no running API to fetch from.
  await connectToDatabase();
  const results = await Event.find().sort({ createdAt: -1 }).lean();
  // Turn ObjectId and Date into plain strings so the cached result can be serialized.
  const events: IEvent[] = JSON.parse(JSON.stringify(results));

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
