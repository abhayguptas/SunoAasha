import type { ActiveTab, FollowUp, Lang, VisitRecord } from '../types';
import { DEFAULT_LANG } from '../lib/constants';

export interface AppState {
  lang: Lang;
  activeTab: ActiveTab;
  speechLang: 'hi-IN' | 'en-IN';
  aiAvailable: boolean;
  sttAvailable: boolean;
  modelName: string;
  healthChecked: boolean;
  isOffline: boolean;
  records: VisitRecord[];
  followUps: FollowUp[];
  toast: string | null;
}

export type AppAction =
  | { type: 'SET_LANG'; lang: Lang }
  | { type: 'SET_TAB'; tab: ActiveTab }
  | { type: 'SET_SPEECH_LANG'; speechLang: 'hi-IN' | 'en-IN' }
  | { type: 'SET_HEALTH'; aiAvailable: boolean; sttAvailable: boolean; modelName: string }
  | { type: 'SET_OFFLINE'; isOffline: boolean }
  | { type: 'ADD_VISIT'; record: VisitRecord; followUps: FollowUp[] }
  | { type: 'MARK_FOLLOWUP_DONE'; id: string }
  | { type: 'SEED_DEMO'; records: VisitRecord[]; followUps: FollowUp[] }
  | { type: 'SHOW_TOAST'; message: string | null };

export function createInitialState(): AppState {
  return {
    lang: DEFAULT_LANG,
    activeTab: 'speak',
    speechLang: 'hi-IN',
    aiAvailable: false,
    sttAvailable: false,
    modelName: 'Sakhi Rules Engine',
    healthChecked: false,
    isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
    records: [],
    followUps: [],
    toast: null,
  };
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LANG':
      return { ...state, lang: action.lang };
    case 'SET_TAB':
      return { ...state, activeTab: action.tab };
    case 'SET_SPEECH_LANG':
      return { ...state, speechLang: action.speechLang };
    case 'SET_HEALTH':
      return {
        ...state,
        aiAvailable: action.aiAvailable,
        sttAvailable: action.sttAvailable,
        modelName: action.modelName,
        healthChecked: true,
      };
    case 'SET_OFFLINE':
      return { ...state, isOffline: action.isOffline };
    case 'ADD_VISIT':
      return {
        ...state,
        records: [action.record, ...state.records],
        followUps: [...action.followUps, ...state.followUps],
      };
    case 'MARK_FOLLOWUP_DONE':
      return {
        ...state,
        followUps: state.followUps.map((item) =>
          item.id === action.id ? { ...item, done: true } : item,
        ),
      };
    case 'SEED_DEMO': {
      const existingIds = new Set(state.records.map((r) => r.id));
      const newRecords = action.records.filter((r) => !existingIds.has(r.id));
      const existingFollowUpIds = new Set(state.followUps.map((f) => f.id));
      const newFollowUps = action.followUps.filter((f) => !existingFollowUpIds.has(f.id));
      return {
        ...state,
        records: [...state.records, ...newRecords],
        followUps: [...state.followUps, ...newFollowUps],
      };
    }
    case 'SHOW_TOAST':
      return { ...state, toast: action.message };
  }
}
