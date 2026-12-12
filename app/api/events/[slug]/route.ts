import { NextResponse, type NextRequest } from "next/server";
import { Event, type IEvent } from "@/database";
import connectToDatabase from "@/lib/mongodb";

type RouteParams = {
  params: Promise<{ slug: string }>;
};

type SuccessResponse = { message: string; event: IEvent };
type ErrorResponse = { message: string };

// Same format the Event model generates: lowercase words joined by single hyphens.
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG_LENGTH = 200;

/** GET /api/events/[slug]: returns a single event by its slug. */
export async function GET(
  _req: NextRequest,
  { params }: RouteParams,
): Promise<NextResponse<SuccessResponse | ErrorResponse>> {
  try {
    const { slug: rawSlug } = await params;
    const slug = rawSlug?.trim().toLowerCase();

    // Reject bad input before touching the database.
    if (!slug) {
      return NextResponse.json(
        { message: "Slug is required" },
        { status: 400 },
      );
    }
    if (slug.length > MAX_SLUG_LENGTH || !SLUG_PATTERN.test(slug)) {
      return NextResponse.json(
        {
          message:
            "Invalid slug: use lowercase letters, numbers and hyphens only",
        },
        { status: 400 },
      );
    }

    await connectToDatabase();

    // lean() returns a plain object, which is faster and serializes directly to JSON.
    const event = await Event.findOne({ slug }).lean<IEvent>();

    if (!event) {
      return NextResponse.json(
        { message: `Event with slug "${slug}" not found` },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Event fetched successfully", event },
      { status: 200 },
    );
  } catch (error) {
    // Log the details on the server, but don't expose internals to the client.
    console.error("GET /api/events/[slug] failed:", error);
    return NextResponse.json(
      { message: "Failed to fetch event, please try again later" },
      { status: 500 },
    );
  }
}
