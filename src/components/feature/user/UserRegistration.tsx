import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Dialog } from "primereact/dialog";
// @ts-ignore
import UserService from "../../../services/user.service.ts";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppToast } from "../../../hooks/useToast.js";
import { Toast } from "primereact/toast";
import { useToast } from "../../../hooks/ToastContext";
import ZoneService from "../../../services/zone.service.ts";
import RoleService from "../../../services/role.service.ts";
import { useTranslation } from "react-i18next";

type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber: string;
  role: string;
  zoneId: number;
  active: boolean;
};

type UserRegistrationLocationState = {
  from?: string;
  returnTo?: string;
  committeeId?: number | null;
  commiteeType?: string | null;
};

export type UserRegistrationProps = { onClose?: () => void; onSaved?: () => void };

export const UserRegistration = ({ onClose, onSaved }: UserRegistrationProps = {}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const { toast, showToast } = useAppToast();
  const { showSuccess } = useToast();
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profilePreviewUrl, setProfilePreviewUrl] = useState<string | null>(null);
  const [zones, setZones] = useState<{ label: string; value: any }[]>([]);
  const [roles, setRoles] = useState<{ label: string; value: any }[]>([]);
  const navigationState = (location.state as UserRegistrationLocationState) || {};
  const isFromCommitteeMemberCreate =
    navigationState.from === "committee-member-create";
  const redirectPath = isFromCommitteeMemberCreate
    ? navigationState.returnTo || "/commitee-list"
    : "/users";

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>();

  const passwordValue = watch("password");

  const getAllRoles = async () => {
    try {
      const response = await RoleService.getAllRoles();
      const roleOptions = response.data.map((role: any) => ({
        label: t(`user.roles.${role.name?.replace(/^ROLE_/, "")}`) || role.name,
        value: role.name,
      }));
      setRoles(roleOptions);
    } catch (error) {
      showToast("error", t("common.error"), t("user.messages.roleLoadFailed"));
    }
  };

  useEffect(() => {
    getAllRoles();
  }, [i18n.language]);

  useEffect(() => {
    const fetchZones = async () => {
      try {
        const response = await ZoneService.getAllZones();
        const zoneOptions = response.data.map((zone: any) => ({
          label: zone.name,
          value: zone.id,
        }));
        setZones(zoneOptions);
      } catch (error) {
        showToast("error", t("common.error"), t("user.messages.zoneLoadFailed"));
      }
    };

    fetchZones();
  }, []);

  const onSubmit = async (data: FormValues) => {
    try {
      const formData = new FormData();

      formData.append(
        "user",
        new Blob(
          [
            JSON.stringify({
              firstName: data.firstName,
              lastName: data.lastName,
              email: data.email,
              password: data.password,
              active: data.active ?? true,
              phoneNumber: data.phoneNumber,
              roles: [data.role],
              zone: { id: data.zoneId },
            }),
          ],
          { type: "application/json" }
        )
      );

      if (profileImage) {
        formData.append("profileImage", profileImage);
      }

      await UserService.registerUser(formData);

      reset();
      setProfileImage(null);
      setProfilePreviewUrl(null);

      onSaved?.();
      if (onClose) {
        showSuccess(t("user.messages.createSuccess"));
        onClose();
        return;
      }

      showToast("success", t("common.success"), t("user.messages.createSuccess"));
      setTimeout(() => {
        navigate(redirectPath, {
          state: isFromCommitteeMemberCreate
            ? {
                fromUserRegistration: true,
                committeeId: navigationState.committeeId ?? null,
                commiteeType: navigationState.commiteeType ?? null,
              }
            : undefined,
        });
      }, 1500);
    } catch (error) {
      showToast("error", t("common.error"), t("user.messages.createFailed"));
    }
  };

  const getPasswordStrength = (password: string) => {
    if (!password)
      return {
        score: 0,
        label: "",
        color: "bg-gray-200",
        textColor: "text-gray-500",
      };

    let score = 0;
    if (password.length >= 6) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2)
      return {
        score,
        label: t("user.passwordStrength.weak"),
        color: "bg-red-500",
        textColor: "text-red-500",
      };
    if (score === 3)
      return {
        score,
        label: t("user.passwordStrength.fair"),
        color: "bg-orange-500",
        textColor: "text-orange-500",
      };
    if (score === 4)
      return {
        score,
        label: t("user.passwordStrength.good"),
        color: "bg-yellow-500",
        textColor: "text-yellow-500",
      };
    return {
      score,
      label: t("user.passwordStrength.strong"),
      color: "bg-green-500",
      textColor: "text-green-500",
    };
  };

  const strength = getPasswordStrength(passwordValue);

  return (
    <>
      <Toast ref={toast} />
      <Dialog
        visible
        modal
        dismissableMask={false}
        closeOnEscape={false}
        onHide={() => (onClose ? onClose() : navigate("/users"))}
        header={t("user.form.title.create")}
        className="user-form-dialog"
        draggable={false}
        resizable={false}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="user-form-grid grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
            <div className="flex items-center gap-4 sm:col-span-2">
              <div className="relative size-16 shrink-0 rounded-full bg-blue-100 ring-2 ring-blue-50">
                {profilePreviewUrl ? <img src={profilePreviewUrl} alt={t("user.labels.profileImage")} className="h-full w-full rounded-full object-cover" /> : <div className="flex h-full w-full items-center justify-center rounded-full text-2xl font-semibold text-blue-500"><i className="pi pi-user" /></div>}
              </div>
              <div className="min-w-0">
                <label htmlFor="user-profile-image" className="mb-1 block text-sm font-semibold">
                  {t("user.labels.profileImage")}
                </label>
                <input
                  id="user-profile-image"
                  type="file"
                  accept="image/*"
                  className="user-form-photo"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    setProfileImage(file);
                    setProfilePreviewUrl(file ? URL.createObjectURL(file) : null);
                  }}
                />
              </div>
            </div>
            {/* First Name */}
            <Controller
              name="firstName"
              control={control}
              rules={{ required: t("user.validation.firstNameRequired") }}
              render={({ field }) => (
                <div>
                  <label htmlFor="user-create-firstName" className="mb-2 block text-sm font-semibold text-slate-700">
                    {t("user.fields.firstName")}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <InputText
                    {...field}
                    id="user-create-firstName"
                    placeholder={t("user.placeholders.firstName")}
                    className={`user-registration-control w-full ${errors.firstName ? "p-invalid" : ""}`}
                  />
                  {errors.firstName && (
                    <small className="text-red-500 block mt-1">
                      {errors.firstName.message}
                    </small>
                  )}
                </div>
              )}
            />

            {/* Last Name */}
            <Controller
              name="lastName"
              control={control}
              rules={{ required: t("user.validation.lastNameRequired") }}
              render={({ field }) => (
                <div>
                  <label htmlFor="user-create-lastName" className="mb-2 block text-sm font-semibold text-slate-700">
                    {t("user.fields.lastName")}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <InputText
                    {...field}
                    id="user-create-lastName"
                    placeholder={t("user.placeholders.lastName")}
                    className={`user-registration-control w-full ${errors.lastName ? "p-invalid" : ""}`}
                  />
                  {errors.lastName && (
                    <small className="text-red-500 block mt-1">
                      {errors.lastName.message}
                    </small>
                  )}
                </div>
              )}
            />

            {/* Phone Number */}
            <Controller
              name="phoneNumber"
              control={control}
              rules={{
                required: t("user.validation.phoneRequired"),
                pattern: {
                  value: /^07\d{8}$/,
                  message: t("user.validation.phoneInvalid"),
                },
              }}
              render={({ field }) => (
                <div>
                  <label htmlFor="user-create-phoneNumber" className="mb-2 block text-sm font-semibold text-slate-700">
                    {t("user.fields.phoneNumber")}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <InputText
                    {...field}
                    id="user-create-phoneNumber"
                    placeholder={t("user.placeholders.phoneNumber")}
                    maxLength={10}
                    className={`user-registration-control w-full ${errors.phoneNumber ? "p-invalid" : ""}`}
                  />
                  {errors.phoneNumber && (
                    <small className="text-red-500 block mt-1">
                      {errors.phoneNumber.message}
                    </small>
                  )}
                </div>
              )}
            />

            {/* Email */}
            <Controller
              name="email"
              control={control}
              rules={{
                required: t("user.validation.emailRequired"),
                pattern: {
                  value: /^\S+@\S+\.\S+$/,
                  message: t("user.validation.emailInvalid"),
                },
              }}
              render={({ field }) => (
                <div>
                  <label htmlFor="user-create-email" className="mb-2 block text-sm font-semibold text-slate-700">
                    {t("user.fields.email")}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <InputText
                    {...field}
                    id="user-create-email"
                    type="email"
                    placeholder={t("user.placeholders.email")}
                    className={`user-registration-control w-full ${errors.email ? "p-invalid" : ""}`}
                  />
                  {errors.email && (
                    <small className="text-red-500 block mt-1">
                      {errors.email.message}
                    </small>
                  )}
                </div>
              )}
            />

            {/* Password */}
            <Controller
              name="password"
              control={control}
              rules={{
                required: t("user.validation.passwordRequired"),
                minLength: {
                  value: 6,
                  message: t("user.validation.passwordMinLength"),
                },
              }}
              render={({ field }) => (
                <div>
                  <label htmlFor="user-create-password" className="mb-2 flex items-baseline gap-1 text-sm font-semibold">
                    <span>{t("user.fields.password")}</span>
                    <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <Password
                    {...field}
                    inputId="user-create-password"
                    aria-required="true"
                    toggleMask
                    feedback={false}
                    placeholder={t("user.placeholders.password")}
                    className={`user-registration-password ${errors.password ? "p-invalid" : ""}`}
                    inputClassName="user-registration-control"
                  />
                  {passwordValue && (
                    <div className="mt-2">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="flex-1 h-1 bg-gray-200 rounded-full">
                          <div
                            className={`h-1 rounded-full ${strength.color}`}
                            style={{
                              width: `${(strength.score / 5) * 100}%`,
                            }}
                          />
                        </div>
                        <small className={strength.textColor}>
                          {strength.label}
                        </small>
                      </div>
                    </div>
                  )}
                  {errors.password && (
                    <small className="text-red-500 block mt-1">
                      {errors.password.message}
                    </small>
                  )}
                </div>
              )}
            />

            {/* Confirm Password */}
            <Controller
              name="confirmPassword"
              control={control}
              rules={{
                required: t("user.validation.confirmPasswordRequired"),
                validate: (value) =>
                  value === passwordValue || t("user.validation.passwordsNotMatch"),
              }}
              render={({ field }) => (
                <div>
                  <label htmlFor="user-create-confirmPassword" className="mb-2 flex items-baseline gap-1 text-sm font-semibold">
                    <span>{t("user.fields.confirmPassword")}</span>
                    <span className="text-red-500" aria-hidden="true">*</span>
                  </label>
                  <Password
                    {...field}
                    inputId="user-create-confirmPassword"
                    aria-required="true"
                    toggleMask
                    feedback={false}
                    placeholder={t("user.placeholders.confirmPassword")}
                    className={`user-registration-password ${errors.confirmPassword ? "p-invalid" : ""}`}
                    inputClassName="user-registration-control"
                  />
                  {field.value && passwordValue && field.value !== passwordValue && (
                    <small className="text-orange-500 block mt-1">
                      {t("user.validation.passwordsDoNotMatch")}
                    </small>
                  )}
                  {field.value && passwordValue && field.value === passwordValue && (
                    <small className="text-green-500 block mt-1">
                      {t("user.validation.passwordsMatch")}
                    </small>
                  )}
                  {errors.confirmPassword && (
                    <small className="text-red-500 block mt-1">
                      {errors.confirmPassword.message}
                    </small>
                  )}
                </div>
              )}
            />

            {/* Role */}
            <Controller
              name="role"
              control={control}
              rules={{ required: t("user.validation.roleRequired") }}
              render={({ field }) => (
                <div>
                  <label htmlFor="user-create-role" className="mb-2 block text-sm font-semibold text-slate-700">
                    {t("user.fields.role")}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <Dropdown
                    {...field}
                    inputId="user-create-role"
                    options={roles}
                    placeholder={t("user.placeholders.selectRole")}
                    className={`user-registration-control w-full ${errors.role ? "p-invalid" : ""}`}
                  />
                  {errors.role && (
                    <small className="text-red-500 block mt-1">
                      {errors.role.message}
                    </small>
                  )}
                </div>
              )}
            />


            {/* Zone */}
            <Controller
              name="zoneId"
              control={control}
              rules={{ required: t("user.validation.zoneRequired") }}
              render={({ field }) => (
                <div>
                  <label htmlFor="user-create-zoneId" className="mb-2 block text-sm font-semibold text-slate-700">
                    {t("user.fields.zone")}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <Dropdown
                    {...field}
                    inputId="user-create-zoneId"
                    options={zones}
                    placeholder={t("user.placeholders.selectZone")}
                    className={`user-registration-control w-full ${errors.zoneId ? "p-invalid" : ""}`}
                  />
                  {errors.zoneId && (
                    <small className="text-red-500 block mt-1">
                      {errors.zoneId.message}
                    </small>
                  )}
                </div>
              )}
            />
            <Controller
              name="active"
              control={control}
              defaultValue={true}
              render={({ field }) => (
                <div className="flex items-center gap-2 sm:col-span-2">
                  <Checkbox inputId="user-active" checked={field.value ?? true} onChange={(e) => field.onChange(e.checked)} />
                  <label htmlFor="user-active" className="text-sm font-medium text-gray-700">{t("user.status.active")}</label>
                </div>
              )}
            />
          </div>


          {/* Action Buttons */}
          <div className="user-form-actions">
            <Button
              label={t("user.buttons.cancel")}
              type="button"
              severity="secondary"
              icon="pi pi-times"
              onClick={() => onClose ? onClose() : navigate(redirectPath, {
                  state: isFromCommitteeMemberCreate
                    ? {
                        fromUserRegistration: true,
                        committeeId: navigationState.committeeId ?? null,
                        commiteeType: navigationState.commiteeType ?? null,
                      }
                    : undefined,
      })}
              outlined
            />
            <Button
              label={t("user.buttons.save")}
              type="submit"
              severity="info"
              icon="pi pi-save"
              loading={isSubmitting}
            />
          </div>
        </form>
      </Dialog>
    </>
  );
};
