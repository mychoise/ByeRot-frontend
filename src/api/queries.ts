import { useMutation } from '@tanstack/react-query';
import { apiFetch } from './client';

// --- User ---
export interface CreateUserResponse {
  userId: number;
  name: string;
}

export function useCreateUserMutation() {
  return useMutation({
    mutationFn: (name: string) =>
      apiFetch<CreateUserResponse>('/user', {
        method: 'POST',
        body: JSON.stringify({ name }),
      }),
  });
}

// --- Wordle ---
export interface WordleStartResponse {
  word: string;
}

export type WordleCompareResponse =
  | { correct: string[]; present: string[]; wrong: string[] }
  | { completed: boolean; word: string }
  | { error: string };

export function useStartWordleMutation() {
  return useMutation({
    mutationFn: (userId: string) =>
      apiFetch<WordleStartResponse>('/wordle/random', {
        method: 'POST',
        body: JSON.stringify({ userId }),
      }),
  });
}

export function useCompareWordleMutation() {
  return useMutation({
    mutationFn: (payload: { userId: string; guessedWord: string }) =>
      apiFetch<WordleCompareResponse>('/wordle/compare', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  });
}

// --- Hangman ---
export interface HangmanStartResponse {
  word: string;
}

export type HangmanGuessResponse =
  | { correct: true; completed: boolean; position: number[] }
  | { correct: false; completed: false; wrongLetter: string }
  | { correct: false; completed: false; message: string }
  | { completed: false; word: string };

export function useStartHangmanMutation() {
  return useMutation({
    mutationFn: (userId: string) =>
      apiFetch<HangmanStartResponse>('/hangman/random', {
        method: 'POST',
        body: JSON.stringify({ userId }),
      }),
  });
}

export function useGuessHangmanMutation() {
  return useMutation({
    mutationFn: (payload: { userId: string; letter: string }) =>
      apiFetch<HangmanGuessResponse>('/hangman/guess', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  });
}

// --- Memory ---
export interface MemoryCardItem {
  id: number;
  image: string;
  position: number;
}

export type MemoryCompareResponse =
  | { isMatch: boolean; firstItem: MemoryCardItem; secondItem: MemoryCardItem }
  | { sucess: false; message: string }
  | { error: string };

export function useStartMemoryMutation() {
  return useMutation({
    mutationFn: (userId: string) =>
      apiFetch<MemoryCardItem[]>('/memory/random', {
        method: 'POST',
        body: JSON.stringify({ userId }),
      }),
  });
}

export function useCompareMemoryMutation() {
  return useMutation({
    mutationFn: (payload: { userId: string; firstValue: number; secondValue: number }) =>
      apiFetch<MemoryCompareResponse>('/memory/compare', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  });
}
