export type Lang = 'hi' | 'en';

export type PersonType = 'newborn' | 'child' | 'pregnant_woman' | 'other';
export type VisitType = 'HBNC' | 'HBYC' | 'ANC' | 'immunisation' | 'other';
export type DeliveryType = 'institutional' | 'home';

export type ActiveTab = 'speak' | 'today' | 'about';
export type SpeakStage =
  'idle' | 'listening' | 'processing' | 'asking-missing' | 'review' | 'outputs';

export interface VisitRecord {
  id: string;
  visitDate: string; // ISO yyyy-mm-dd
  householdName: string;
  personType: PersonType;
  personName: string;
  dob?: string; // ISO yyyy-mm-dd. Derived from age if only age is spoken.
  deliveryType?: DeliveryType; // default 'institutional' for HBNC
  weightKg?: number;
  visitType?: VisitType;
  notes?: string; // verbatim words of the worker
  flags: string[]; // e.g. ['weight']
  confirmedAt?: number; // ms timestamp
  startedAt?: number; // ms timestamp, for time-to-confirm
}

export interface FollowUp {
  id: string;
  recordId: string;
  personName: string;
  kind: 'HBNC' | 'HBYC' | 'VACCINE';
  label: string;
  dueDate: string; // ISO yyyy-mm-dd
  done: boolean;
}

export type FollowUpGroup = 'overdue' | 'this_week' | 'later';

export type MissingFieldKey =
  'visit_date' | 'household_name' | 'person_name' | 'person_type' | 'age' | 'weight';
