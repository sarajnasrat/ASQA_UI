import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../../../context/AuthContext";
import { STAFF_REGISTRATION_PATH, staffDraftPrefix } from "../../../../routes/staffRegistration";

const draftStorage = (storage: Storage, prefix = "", previousStorage?: Storage) => ({
  getItem: (key: string) => {
    const scopedKey = prefix + key;
    const persisted = storage.getItem(scopedKey);
    if (persisted !== null || !previousStorage) return persisted;

    const previous = previousStorage.getItem(scopedKey);
    if (previous !== null) {
      storage.setItem(scopedKey, previous);
      previousStorage.removeItem(scopedKey);
    }
    return previous;
  },
  setItem: (key: string, value: string) => {
    storage.setItem(prefix + key, value);
    previousStorage?.removeItem(prefix + key);
  },
  removeItem: (key: string) => {
    storage.removeItem(prefix + key);
    previousStorage?.removeItem(prefix + key);
  },
  keys: () => [...new Set([...Object.keys(storage), ...Object.keys(previousStorage ?? {})])]
    .filter((key) => key.startsWith(prefix))
    .map((key) => key.slice(prefix.length)),
});

export const useRegistrationStorage = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const staff = pathname.replace(/\/$/, "").toLowerCase() === STAFF_REGISTRATION_PATH;
  const userId = user?.id;

  return useMemo(() => ({
    staff,
    localDraft: staff
      ? draftStorage(localStorage, `${staffDraftPrefix(userId)}local:`, sessionStorage)
      : draftStorage(localStorage),
    sessionDraft: staff
      ? draftStorage(localStorage, `${staffDraftPrefix(userId)}session:`, sessionStorage)
      : draftStorage(sessionStorage),
  }), [staff, userId]);
};
