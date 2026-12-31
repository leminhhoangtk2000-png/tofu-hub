import { useState, type FormEventHandler, type ReactNode } from "react";
import { roles, rights } from "../shared";
import type { Translate } from "./catalog";
import css from "../admin.module.css";

type Props = {
  member: {
    id: string;
    role: string;
    permissions: string[];
    pioneer: boolean;
    blocked: boolean;
  };
  owner: boolean;
  t: Translate;
  onSubmit: FormEventHandler<HTMLFormElement>;
  save: ReactNode;
};

export function MemberAccess({ member, owner, t, onSubmit, save }: Props) {
  const [role, setRole] = useState(member.role);
  const permissions = {
    export: t("Xuất danh sách chờ", "Export waitlist"),
    grant: t(
      "Cấp vĩnh viễn và thu hồi Shell",
      "Permanent grants and revocation",
    ),
    codes: t("Tạo mã đổi Shell", "Generate redeem codes"),
    ai: t("Cấu hình AI", "Configure AI"),
  };
  return (
    <form className="stack" onSubmit={onSubmit}>
      <h3>{t("Tài khoản và quyền hạn", "Account and permissions")}</h3>
      <input type="hidden" name="target" value={member.id} />
      {owner && (
        <>
          <label>
            {t("Vai trò", "Role")}
            <select
              name="role"
              value={role}
              onChange={(event) => setRole(event.target.value)}
            >
              {roles
                .filter((r) => r !== "owner")
                .map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
            </select>
          </label>
          {role === "member" ? (
            <small>
              {t(
                "Quyền bổ sung chỉ áp dụng cho nhân sự. Khi lưu vai trò member, các quyền này sẽ bị xóa.",
                "Extra permissions are for staff only. Saving the member role clears them.",
              )}
            </small>
          ) : (
            <fieldset className={css.permissions}>
              <legend>{t("Quyền bổ sung", "Additional permissions")}</legend>
              {rights.map((key) => (
                <label key={key}>
                  <input
                    type="checkbox"
                    name="permissions"
                    value={key}
                    defaultChecked={member.permissions.includes(key)}
                  />
                  {permissions[key] ?? key}
                </label>
              ))}
            </fieldset>
          )}
        </>
      )}
      <div className="row">
        <label>
          <input
            name="pioneer"
            type="checkbox"
            defaultChecked={member.pioneer}
          />
          Pioneer
        </label>
        <label>
          <input
            name="blocked"
            type="checkbox"
            defaultChecked={member.blocked}
          />
          {t("Khóa", "Suspend")}
        </label>
      </div>
      {save}
    </form>
  );
}
