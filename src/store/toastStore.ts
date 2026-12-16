import { create } from 'zustand';

interface ToastState {
  message?: string;
  show: (message: string) => void;
  hide: () => void;
}

let timer: ReturnType<typeof setTimeout> | undefined;

export const useToastStore = create<ToastState>()(set => ({
  message: undefined,
  show: message => {
    if (timer) {
      clearTimeout(timer);
    }
    set({ message });
    timer = setTimeout(() => set({ message: undefined }), 2500);
  },
  hide: () => set({ message: undefined }),
}));
