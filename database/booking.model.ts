import mongoose, { Schema, model, type HydratedDocument, type Model, type Types } from "mongoose";
import { Event } from "./event.model";

/** Raw shape of a Booking document. */
export interface IBooking {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export type BookingDocument = HydratedDocument<IBooking>;

// Practical email check: one "@", no whitespace, and a dot in the domain.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event ID is required"],
      index: true, // bookings are almost always looked up by event
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true, // so the same address always compares equal
      match: [EMAIL_REGEX, "Please provide a valid email address"],
    },
  },
  { timestamps: true }
);

// Ensure the booking points to a real event. Only checked when eventId is set
// or changed, which avoids an extra query on unrelated updates.
BookingSchema.pre("save", async function () {
  if (!this.isNew && !this.isModified("eventId")) return;

  const eventExists = await Event.exists({ _id: this.eventId });
  if (!eventExists) {
    throw new Error(`Event with ID ${this.eventId.toString()} does not exist`);
  }
});

// Reuse the compiled model across hot reloads in development.
export const Booking: Model<IBooking> =
  (mongoose.models.Booking as Model<IBooking> | undefined) ?? model<IBooking>("Booking", BookingSchema);

export default Booking;
