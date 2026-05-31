import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Profile {
  name: string;
}

interface ProfileStore {
  profile: Profile | null;
  setProfile: (name: string) => void;
  clearProfile: () => void;
}

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set) => ({
      profile: null,

      setProfile: (name) => {
        set({ profile: { name } });
      },

      clearProfile: () => {
        set({ profile: null });
      },
    }),
    {
      name: 'burger-profile',
    }
  )
);
