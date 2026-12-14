import mongoose, {
  Schema,
  model,
  type HydratedDocument,
  type Model,
} from "mongoose";

export const EVENT_MODES = ["online", "offline", "hybrid"] as const;
export type EventMode = (typeof EVENT_MODES)[number];

/** Raw shape of an Event document. */
export interface IEvent {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string; // ISO date, YYYY-MM-DD
  time: string; // 24-hour, HH:mm
  mode: EventMode;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export type EventDocument = HydratedDocument<IEvent>;

// Reusable validator: rejects arrays that are empty or contain blank strings.
const nonEmptyStringArray = {
  validator: (values: string[]): boolean =>
    values.length > 0 && values.every((value) => value.trim().length > 0),
  message: "{PATH} must contain at least one non-empty item",
};

const requiredString = (field: string) => ({
  type: String,
  required: [true, `${field} is required`] as [boolean, string],
  trim: true, // trimming makes whitespace-only values fail `required`
});

const EventSchema = new Schema<IEvent>(
  {
    title: requiredString("Title"),
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: requiredString("Description"),
    overview: requiredString("Overview"),
    image: requiredString("Image"),
    venue: requiredString("Venue"),
    location: requiredString("Location"),
    date: requiredString("Date"),
    time: requiredString("Time"),
    mode: {
      ...requiredString("Mode"),
      lowercase: true,
      enum: {
        values: EVENT_MODES,
        message: `Mode must be one of: ${EVENT_MODES.join(", ")}`,
      },
    },
    audience: requiredString("Audience"),
    agenda: { type: [String], required: true, validate: nonEmptyStringArray },
    organizer: requiredString("Organizer"),
    tags: { type: [String], required: true, validate: nonEmptyStringArray },
  },
  { timestamps: true },
);

/** Converts a title into a URL-friendly slug, e.g. "React Conf 2026!" -> "react-conf-2026". */
function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Parses any date string `Date` understands and returns it as YYYY-MM-DD. */
function normalizeDate(value: string): string {
  const trimmed = value.trim();
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid date: "${value}"`);
  }

  // Date-only ISO strings parse as UTC; everything else parses as local time.
  // Read the matching fields so the calendar day never shifts by timezone.
  const isUtc = /^\d{4}-\d{2}-\d{2}$/.test(trimmed);
  const year = isUtc ? parsed.getUTCFullYear() : parsed.getFullYear();
  const month = (isUtc ? parsed.getUTCMonth() : parsed.getMonth()) + 1;
  const day = isUtc ? parsed.getUTCDate() : parsed.getDate();

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Accepts "14:30", "2:30 PM", "2pm", etc. and returns 24-hour "HH:mm". */
function normalizeTime(value: string): string {
  const match = value.trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
  if (!match) {
    throw new Error(`Invalid time: "${value}"`);
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? "0");
  const period = match[3]?.toLowerCase();

  // 12-hour clocks only allow hours 1-12; 24-hour clocks allow 0-23.
  const hoursValid = period ? hours >= 1 && hours <= 12 : hours <= 23;
  if (!hoursValid || minutes > 59) {
    throw new Error(`Invalid time: "${value}"`);
  }

  if (period === "pm" && hours !== 12) hours += 12;
  if (period === "am" && hours === 12) hours = 0;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

EventSchema.pre("save", function () {
  // Regenerate the slug only for new events or when the title changes,
  // so existing URLs stay stable across unrelated edits.
  if (this.isNew || this.isModified("title")) {
    const slug = slugify(this.title);
    if (!slug) {
      throw new Error("Title must contain at least one letter or number");
    }
    this.slug = slug;
  }

  // Store date and time in one canonical format so they sort and compare reliably.
  if (this.isModified("date")) {
    this.date = normalizeDate(this.date);
  }
  if (this.isModified("time")) {
    this.time = normalizeTime(this.time);
  }
});

// Reuse the compiled model across hot reloads in development.
export const Event: Model<IEvent> =
  (mongoose.models.Event as Model<IEvent> | undefined) ??
  model<IEvent>("Event", EventSchema);

export default Event;
