export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed"
  | "no_show";

export interface Profile {
  id: string;
  user_id: string;
  business_name: string;
  professional_name: string | null;
  slug: string;
  whatsapp: string | null;
  avatar_url: string | null;
  slot_interval_minutes: number;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface Service {
  id: string;
  profile_id: string;
  name: string;
  duration_minutes: number;
  price: number | null;
  description: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Availability {
  id: string;
  profile_id: string;
  weekday: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export interface BlockedTime {
  id: string;
  profile_id: string;
  start_at: string;
  end_at: string;
  reason: string | null;
  created_at: string;
}

export interface Customer {
  id: string;
  profile_id: string;
  name: string;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: string;
  profile_id: string;
  service_id: string | null;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string;
  start_at: string;
  end_at: string;
  status: AppointmentStatus;
  notes: string | null;
  reminder_sent_at: string | null;
  confirmation_sent_at: string | null;
  created_at: string;
  updated_at: string;
  service?: Service;
}

export interface TimeSlot {
  start: Date;
  end: Date;
  label: string;
}

export const WEEKDAYS = [
  { value: 0, label: "Domingo", short: "Dom" },
  { value: 1, label: "Segunda", short: "Seg" },
  { value: 2, label: "Terça", short: "Ter" },
  { value: 3, label: "Quarta", short: "Qua" },
  { value: 4, label: "Quinta", short: "Qui" },
  { value: 5, label: "Sexta", short: "Sex" },
  { value: 6, label: "Sábado", short: "Sáb" },
] as const;

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: "Pendente",
  confirmed: "Confirmado",
  cancelled: "Cancelado",
  completed: "Concluído",
  no_show: "Não compareceu",
};
