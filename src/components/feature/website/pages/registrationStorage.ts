import { createContext, useContext, useMemo } from "react";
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

// Edit sessions live only for the mounted wizard and never touch offline drafts.
export const createEditStorage = (id: number, status: string) => {
  const memory = () => {
    const values = new Map<string, string>();
    return {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value); },
      removeItem: (key: string) => { values.delete(key); },
      keys: () => Array.from(values.keys()),
    };
  };
  return { staff: true, edit: { id, status }, localDraft: memory(), sessionDraft: memory() };
};

export const EditStorageContext = createContext<ReturnType<typeof createEditStorage> | null>(null);
export const StaffCertificationTypeContext = createContext("");

export const useRegistrationStorage = () => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const staff = pathname.replace(/\/$/, "").toLowerCase() === STAFF_REGISTRATION_PATH;
  const userId = user?.id;

  const editing = useContext(EditStorageContext);
  const certificationType = useContext(StaffCertificationTypeContext);
  const storage = useMemo(() => {
    if (!staff) {
      return {
        edit: null,
        staff,
        localDraft: draftStorage(localStorage),
        sessionDraft: draftStorage(sessionStorage),
      };
    }
    const prefix = staffDraftPrefix(userId);
    const offlineDraft = (area: string, scope = prefix) =>
      draftStorage(localStorage, `${scope}${area}:`, sessionStorage);
    const legacyLocal = offlineDraft("local");
    const legacySession = offlineDraft("session");
    const legacyType = legacyLocal.getItem("selectedCertificationType")
      || legacySession.getItem("selectedCertificationType");
    const scope = certificationType && certificationType !== legacyType
      ? `${prefix}${certificationType}:`
      : prefix;
    return {
      edit: null,
      staff,
      localDraft: offlineDraft("local", scope),
      sessionDraft: offlineDraft("session", scope),
    };
  }, [staff, userId, certificationType]);
  return editing ?? storage;
};
