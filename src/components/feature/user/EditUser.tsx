import { useForm, Controller } from "react-hook-form";
import { toApiUrl } from "../../../config/api";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { Dialog } from "primereact/dialog";
import UserService from "../../../services/user.service";
import ZoneService from "../../../services/zone.service";
import RoleService from "../../../services/role.service";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Toast } from "primereact/toast";
import { useAppToast } from "../../../hooks/useToast";
import SkeletonForm from "../../common/SkeletonForm";
import { useTranslation } from "react-i18next";
import { useToast } from "../../../hooks/ToastContext";
import { handleApi } from "../../../hooks/handleApi";

type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  role: string;
  zoneId: number | null;
  active: boolean;
};

type ZoneOption = {
  label: string;
  value: number;
};

export type EditUserProps = { userId?: number; onClose?: () => void; onSaved?: () => void };

export const EditUser = ({ userId, onClose, onSaved }: EditUserProps = {}) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id: routeId } = useParams<{ id: string }>();
  const id = userId?.toString() || routeId;
  const { toast, showToast } = useAppToast();
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profilePreviewUrl, setProfilePreviewUrl] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [zones, setZones] = useState<ZoneOption[]>([]);
  const [roles, setRoles] = useState<{ label: string; value: string }[]>([]);
  const { showError, showSuccess } = useToast();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      role: "ROLE_USER",
      zoneId: null,
      active: true,
    },
  });

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await RoleService.getAllRoles();
        const roleOptions = response.data.map((role: any) => ({
          label: t(`user.roles.${role.name?.replace(/^ROLE_/, "")}`) || role.name,
          value: role.name,
        }));
        setRoles(roleOptions);
      } catch {
        showToast(
          "error",
          t("common.error"),
          t("user.messages.roleLoadFailed"),
        );
      }
    };

    const fetchZones = async () => {
      try {
        const response = await ZoneService.getAllZones();

        const zoneOptions: ZoneOption[] = response.data.map((zone: any) => ({
          label: zone.name,
          value: zone.id,
        }));

        setZones(zoneOptions);
      } catch {
        showToast(
          "error",
          t("common.error"),
          t("user.messages.zoneLoadFailed"),
        );
      }
    };

    fetchRoles();
    fetchZones();
  }, [t, i18n.language]);

  useEffect(() => {
    const loadUser = async () => {
      if (!id) return;

      try {
        setLoading(true);

        const res = await UserService.getUser(Number(id));
        const user = res.data.data;

        reset({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          email: user.email || "",
          phoneNumber: user.phoneNumber || "",
          role: user.roles?.[0]?.name || "ROLE_USER",
          zoneId: user.zone?.id || null,
          active: user.active ?? true,
        });

        setExistingImageUrl(user?.profileImage ? toApiUrl(user.profileImage) : null);

      } catch {
        showToast("error", t("common.error"), t("user.messages.loadFailed"));
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [id, reset]);

  const onSubmit = async (data: FormValues) => {
    if (!id) return;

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
              active: data.active,
              phoneNumber: data.phoneNumber,
              roles: [data.role],
              zone: { id: data.zoneId },
            }),
          ],
          { type: "application/json" },
        ),
      );

      if (profileImage) {
        formData.append("profileImage", profileImage);
      }
      // ✅ UPDATE MODE
      const response = await handleApi(
        () => UserService.updateUser(Number(id), formData),
        showSuccess,
        showError,
        t,
      );
      if (response?.status === 200) {
        onSaved?.();
        if (!onClose) {
          setTimeout(() => {
            navigate("/users");
          }, 1000);
        }
      }
    } catch {
      showToast("error", t("common.error"), t("user.messages.updateFailed"));
    }
  };

  const fields = [
    { name: "firstName", label: t("user.fields.firstName") },
    { name: "lastName", label: t("user.fields.lastName") },
    { name: "email", label: t("user.fields.email") },
    { name: "phoneNumber", label: t("user.fields.phoneNumber") },
    { name: "role", label: t("user.fields.role") },
    { name: "zoneId", label: t("user.fields.zone") },
  ];

  return (
    <>
      <Toast ref={toast} />
      <Dialog
        visible
        modal
        dismissableMask={false}
        closeOnEscape={false}
        onHide={() => (onClose ? onClose() : navigate("/users"))}
        header={t("user.breadcrumb.editUser")}
        className="user-form-dialog"
        draggable={false}
        resizable={false}
      >
        {loading ? (
          <SkeletonForm skeletonType="row" fields={fields} />
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="user-form-grid grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
              <div className="flex items-center gap-4 sm:col-span-2">
                <div className="relative size-16 shrink-0 rounded-full bg-blue-100 ring-2 ring-blue-50">
                  {profilePreviewUrl || existingImageUrl ? <img src={profilePreviewUrl || existingImageUrl || ""} alt={t("user.labels.profileImage")} className="h-full w-full rounded-full object-cover" /> : <div className="flex h-full w-full items-center justify-center rounded-full text-2xl font-semibold text-blue-500"><i className="pi pi-user" /></div>}
                </div>
                <div className="min-w-0">
                  <label htmlFor="user-edit-profile-image" className="mb-1 block text-sm font-semibold">
                    {t("user.labels.profileImage")}
                  </label>
                  <input
                    id="user-edit-profile-image"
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
              <Controller
                name="firstName"
                control={control}
                rules={{ required: t("user.validation.firstNameRequired") }}
                render={({ field }) => (
                  <div>
                    <label htmlFor="user-edit-firstName" className="mb-2 block text-sm font-semibold text-slate-700">
                      {t("user.fields.firstName")}
                    </label>
                    <InputText {...field} id="user-edit-firstName" className="user-registration-control w-full" />
                    {errors.firstName && (
                      <small className="text-red-500">
                        {errors.firstName.message}
                      </small>
                    )}
                  </div>
                )}
              />

              <Controller
                name="lastName"
                control={control}
                rules={{ required: t("user.validation.lastNameRequired") }}
                render={({ field }) => (
                  <div>
                    <label htmlFor="user-edit-lastName" className="mb-2 block text-sm font-semibold text-slate-700">
                      {t("user.fields.lastName")}
                    </label>
                    <InputText {...field} id="user-edit-lastName" className="user-registration-control w-full" />
                    {errors.lastName && (
                      <small className="text-red-500">
                        {errors.lastName.message}
                      </small>
                    )}
                  </div>
                )}
              />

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
                    <label htmlFor="user-edit-phoneNumber" className="mb-2 block text-sm font-semibold text-slate-700">
                      {t("user.fields.phoneNumber")}
                    </label>
                    <InputText
                      {...field}
                      id="user-edit-phoneNumber"
                      placeholder={t("user.placeholders.phoneNumber")}
                      maxLength={10}
                      className="user-registration-control w-full"
                    />
                    {errors.phoneNumber && (
                      <small className="text-red-500">
                        {errors.phoneNumber.message}
                      </small>
                    )}
                  </div>
                )}
              />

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
                    <label htmlFor="user-edit-email" className="mb-2 block text-sm font-semibold text-slate-700">
                      {t("user.fields.email")}
                    </label>
                    <InputText {...field} id="user-edit-email" type="email" className="user-registration-control w-full" />
                    {errors.email && (
                      <small className="text-red-500">
                        {errors.email.message}
                      </small>
                    )}
                  </div>
                )}
              />

              <Controller
                name="role"
                control={control}
                rules={{ required: t("user.validation.roleRequired") }}
                render={({ field }) => (
                  <div>
                    <label htmlFor="user-edit-role" className="mb-2 block text-sm font-semibold text-slate-700">
                      {t("user.fields.role")}
                    </label>
                    <Dropdown
                      {...field}
                      inputId="user-edit-role"
                      options={roles}
                      placeholder={t("user.placeholders.selectRole")}
                      className="user-registration-control w-full"
                    />
                    {errors.role && (
                      <small className="text-red-500">
                        {errors.role.message}
                      </small>
                    )}
                  </div>
                )}
              />


              <Controller
                name="zoneId"
                control={control}
                rules={{ required: t("user.validation.zoneRequired") }}
                render={({ field }) => (
                  <div>
                    <label htmlFor="user-edit-zoneId" className="mb-2 block text-sm font-semibold text-slate-700">
                      {t("user.fields.zone")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <Dropdown
                      {...field}
                      inputId="user-edit-zoneId"
                      options={zones}
                      placeholder={t("user.placeholders.selectZone")}
                      className={`user-registration-control w-full ${errors.zoneId ? "p-invalid" : ""}`}
                    />
                    {errors.zoneId && (
                      <small className="text-red-500">
                        {errors.zoneId.message}
                      </small>
                    )}
                  </div>
                )}
              />
              <Controller
                name="active"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <Checkbox inputId="user-edit-active" checked={field.value ?? true} onChange={(e) => field.onChange(e.checked)} />
                    <label htmlFor="user-edit-active" className="text-sm font-medium text-gray-700">{t("user.status.active")}</label>
                  </div>
                )}
              />
            </div>


            <div className="user-form-actions">
              <Button
                label={t("user.buttons.cancel")}
                type="button"
                severity="secondary"
                outlined
                icon="pi pi-times"
                onClick={() => (onClose ? onClose() : navigate("/users"))}
              />
              <Button
                label={t("user.buttons.update")}
                icon="pi pi-save"
                severity="info"
                type="submit"
                loading={isSubmitting}
              />
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
};
