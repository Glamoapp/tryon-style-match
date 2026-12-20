/** Shared appointment-time rules for every booking entry point. */

/** "12:00 PM" -> "12:00:00" (the format the database stores). */
export const toDbTime = (slot: string) => {
  const [time, period] = slot.split(" ");
  const [rawHour, minute] = time.split(":").map(Number);
  let hour = rawHour;
  if (period === "PM" && hour !== 12) hour += 12;
  if (period === "AM" && hour === 12) hour = 0;
  return `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}:00`;
};

/** True when the stylist already has an appointment at this time. */
export const isSlotBooked = (slot: string, bookedTimes: readonly string[]) => {
  const target = toDbTime(slot).slice(0, 5);
  return bookedTimes.some((t) => String(t).slice(0, 5) === target);
};

/**
 * supabase.functions.invoke hides the response body behind `error` on a
 * non-2xx reply. Read the function's own error code (e.g. "slot_taken").
 */
export const readFunctionErrorCode = async (error: unknown): Promise<string | null> => {
  const response = (error as { context?: unknown } | null)?.context;
  if (!response || typeof (response as Response).json !== "function") return null;
  try {
    const body = await (response as Response).clone().json();
    return typeof body?.error === "string" ? body.error : null;
  } catch {
    return null;
  }
};
