import type { ServiceMode } from '@/config/services';
import type { LifeEventId } from '@/features/lifeEvents/catalog';

/** One answer from the intake chat: which question, which option was tapped. */
export type RequestAnswer = { question: string; option: string };

/** A "please handle this for me" request the customer sent to Place. */
export type PlaceRequest = {
  id: string;
  eventId: LifeEventId;
  answers: RequestAnswer[];
  priceUsd: number;
  stepCount: number;
  /** ISO timestamp */
  createdAt: string;
};

export type NewRequest = Omit<PlaceRequest, 'id' | 'createdAt'>;

export interface RequestsService {
  readonly mode: ServiceMode;
  /** Newest first. */
  list(): Promise<PlaceRequest[]>;
  get(id: string): Promise<PlaceRequest | null>;
  create(input: NewRequest): Promise<PlaceRequest>;
}
