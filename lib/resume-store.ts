import { create } from "zustand";

export type AnalysisPayload = {
  jdText: string;
  filename: string;
  chars: number;
  text: string;
  preview: string;
};

type ResumeState = {
  data: AnalysisPayload | null;
  setData: (data: AnalysisPayload) => void;
  clear: () => void;
};

export const useResumeStore = create<ResumeState>((set) => ({
  data: null,
  setData: (data) => set({ data }),
  clear: () => set({ data: null }),
}));