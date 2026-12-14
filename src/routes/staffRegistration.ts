const STAFF_DRAFT_PREFIX = "staff-registration:";

export const staffDraftPrefix = (userId: number | undefined) => `${STAFF_DRAFT_PREFIX}${userId}:`;

export const clearSessionLocalStorage = () => {
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(STAFF_DRAFT_PREFIX)) localStorage.removeItem(key);
  }
};

export const STAFF_REGISTRATION_PATH = "/manage-certification-request/register";
export const REQUEST_MANAGEMENT_PATH = "/manage-certification-request";
export const NATIONAL_REQUEST_MANAGEMENT_VIEW = "/certification-request/manage/view";
export const INTERNATIONAL_REQUEST_MANAGEMENT_VIEW = "/international-certification-request/manage/view";

export const requestManagementViewPath = (id: number, scope?: string | null) =>
  `${scope === "INTERNATIONAL" ? INTERNATIONAL_REQUEST_MANAGEMENT_VIEW : NATIONAL_REQUEST_MANAGEMENT_VIEW}/${id}`;
