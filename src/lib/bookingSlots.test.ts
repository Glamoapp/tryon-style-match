import { describe, expect, it } from "vitest";
import { isSlotBooked, readFunctionErrorCode, toDbTime } from "./bookingSlots";

describe("appointment times", () => {
  it("stores picker times in database format", () => {
    expect(toDbTime("9:00 AM")).toBe("09:00:00");
    expect(toDbTime("12:00 PM")).toBe("12:00:00");
    expect(toDbTime("5:00 PM")).toBe("17:00:00");
  });

  it("blocks a time the stylist already has booked, and only that time", () => {
    expect(isSlotBooked("12:00 PM", ["12:00:00"])).toBe(true);
    expect(isSlotBooked("1:00 PM", ["12:00:00"])).toBe(false);
    expect(isSlotBooked("12:00 PM", [])).toBe(false);
  });

  it("reads the taken-time reason from a rejected booking request", async () => {
    const error = { context: new Response(JSON.stringify({ error: "slot_taken" }), { status: 409 }) };
    expect(await readFunctionErrorCode(error)).toBe("slot_taken");
    expect(await readFunctionErrorCode(new Error("network"))).toBeNull();
  });
});
