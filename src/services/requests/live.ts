/**
 * Requests stored in Supabase (table `requests`, see supabase/migrations/0002_requests.sql).
 * Needs the auth service live too, because rows belong to the signed-in user (RLS).
 */
import { getSupabase } from '@/lib/supabase';
import type { PlaceRequest, RequestsService } from './types';

type Row = {
  id: string;
  event_id: PlaceRequest['eventId'];
  answers: PlaceRequest['answers'];
  price_usd: number;
  step_count: number;
  created_at: string;
};

const COLUMNS = 'id, event_id, answers, price_usd, step_count, created_at';

function toRequest(row: Row): PlaceRequest {
  return {
    id: row.id,
    eventId: row.event_id,
    answers: row.answers,
    priceUsd: row.price_usd,
    stepCount: row.step_count,
    createdAt: row.created_at,
  };
}

export function createLiveRequests(): RequestsService {
  const supabase = getSupabase();
  return {
    mode: 'live',
    async list() {
      const { data, error } = await supabase
        .from('requests')
        .select(COLUMNS)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data as Row[]).map(toRequest);
    },
    async get(id) {
      const { data, error } = await supabase
        .from('requests')
        .select(COLUMNS)
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return data ? toRequest(data as Row) : null;
    },
    async create(input) {
      if (input.stepCount <= 0) throw new Error('A request needs at least one step');
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error('Not signed in');
      const { data, error } = await supabase
        .from('requests')
        .insert({
          user_id: userData.user.id,
          event_id: input.eventId,
          answers: input.answers,
          price_usd: input.priceUsd,
          step_count: input.stepCount,
        })
        .select(COLUMNS)
        .single();
      if (error) throw error;
      return toRequest(data as Row);
    },
  };
}
