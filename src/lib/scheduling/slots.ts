import {
  addMinutes,
  format,
  isAfter,
  isBefore,
  isEqual,
  parse,
  set,
  startOfDay,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Appointment, Availability, BlockedTime } from "@/types/database";

interface SlotParams {
  date: Date;
  serviceDurationMinutes: number;
  slotIntervalMinutes: number;
  availability: Availability[];
  appointments: Pick<Appointment, "start_at" | "end_at" | "status">[];
  blockedTimes: Pick<BlockedTime, "start_at" | "end_at">[];
}

function parseTimeOnDate(date: Date, time: string): Date {
  const [hours, minutes] = time.split(":").map(Number);
  return set(date, { hours, minutes, seconds: 0, milliseconds: 0 });
}

function overlaps(
  startA: Date,
  endA: Date,
  startB: Date,
  endB: Date
): boolean {
  return isBefore(startA, endB) && isAfter(endA, startB);
}

export function getAvailableSlots(params: SlotParams): Date[] {
  const {
    date,
    serviceDurationMinutes,
    slotIntervalMinutes,
    availability,
    appointments,
    blockedTimes,
  } = params;

  const weekday = date.getDay();
  const dayAvailability = availability.find(
    (a) => a.weekday === weekday && a.is_active
  );

  if (!dayAvailability) return [];

  const dayStart = parseTimeOnDate(date, dayAvailability.start_time);
  const dayEnd = parseTimeOnDate(date, dayAvailability.end_time);
  const now = new Date();
  const slots: Date[] = [];

  let cursor = dayStart;

  while (true) {
    const slotEnd = addMinutes(cursor, serviceDurationMinutes);
    if (isAfter(slotEnd, dayEnd) || isEqual(slotEnd, dayEnd)) break;

    const isPast = isBefore(slotEnd, now);
    const hasConflict = appointments.some((apt) => {
      if (apt.status === "cancelled") return false;
      const aptStart = new Date(apt.start_at);
      const aptEnd = new Date(apt.end_at);
      return overlaps(cursor, slotEnd, aptStart, aptEnd);
    });

    const isBlocked = blockedTimes.some((bt) => {
      const btStart = new Date(bt.start_at);
      const btEnd = new Date(bt.end_at);
      return overlaps(cursor, slotEnd, btStart, btEnd);
    });

    if (!isPast && !hasConflict && !isBlocked) {
      slots.push(new Date(cursor));
    }

    cursor = addMinutes(cursor, slotIntervalMinutes);
    if (isAfter(cursor, dayEnd) || isEqual(cursor, dayEnd)) break;
  }

  return slots;
}

export function formatSlotLabel(date: Date): string {
  return format(date, "HH:mm", { locale: ptBR });
}

export function formatDateLabel(date: Date): string {
  return format(date, "EEEE, d 'de' MMMM", { locale: ptBR });
}

export function formatShortDate(date: Date): string {
  return format(date, "dd/MM/yyyy", { locale: ptBR });
}

export function getDefaultAvailability(): Omit<
  Availability,
  "id" | "profile_id"
>[] {
  return [1, 2, 3, 4, 5].map((weekday) => ({
    weekday,
    start_time: "09:00",
    end_time: "18:00",
    is_active: true,
  }));
}

export function timeToInputValue(time: string): string {
  return time.slice(0, 5);
}

export function startOfDayUTC(date: Date): Date {
  return startOfDay(date);
}
