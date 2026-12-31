import {
  LayoutDashboard,
  Images,
  CalendarDays,
  Trophy,
  Users,
  Settings2,
  Boxes,
  Cpu,
  House,
  MailPlus,
  MessageCircle,
  Mail,
  CircleCheck,
  type LucideIcon,
} from "lucide-react";

export type Translate = (vi: string, en: string) => string;
type Metric = { key: string; label: string; attention?: boolean };
type Entry = {
  id: string;
  label: string;
  icon: LucideIcon;
  hint: string;
  requiresAny?: string[];
  metrics?: Metric[];
  view:
    "overview" | "members" | "settings" | "shells" | "ai" | "module" | "custom";
};

export function navigation(
  t: Translate,
  can: (permission: string) => boolean,
  id: string,
) {
  const groups: { label: string; items: Entry[] }[] = [
    {
      label: t("Cộng đồng", "Community"),
      items: [
        {
          id: "overview",
          view: "overview",
          label: t("Tổng quan", "Overview"),
          icon: LayoutDashboard,
          hint: t(
            "Theo dõi thành viên, danh sách chờ và hoạt động cộng đồng.",
            "Track membership, waitlist sign-ups and community activity.",
          ),
        },
        {
          id: "town",
          view: "custom",
          label: "Tofu Town",
          icon: House,
          requiresAny: ["manage"],
          hint: t(
            "Lên lịch bản tin, ghim nội dung và sửa hướng dẫn.",
            "Schedule news, pin content and edit the guide.",
          ),
        },
        {
          id: "waitlist",
          view: "custom",
          label: t("Danh sách chờ", "Waitlist"),
          icon: MailPlus,
          requiresAny: ["manage"],
          hint: t(
            "Chỉnh nội dung đăng ký và tạo liên kết theo dõi.",
            "Edit registration content and create tracking links.",
          ),
        },
        {
          id: "gallery",
          view: "module",
          label: t("Chiến dịch & thư viện", "Campaigns & gallery"),
          icon: Images,
          hint: t(
            "Theo dõi chiến dịch, bài dự thi và báo cáo vi phạm.",
            "Track campaigns, submissions and reports.",
          ),
          metrics: [
            {
              key: "pending",
              label: t("Bài chờ duyệt", "Pending review"),
              attention: true,
            },
            { key: "flags", label: t("Báo cáo", "Reports") },
            { key: "published", label: t("Bài đã đăng", "Published posts") },
            { key: "totalVotes", label: t("Phiếu hợp lệ", "Valid votes") },
          ],
        },
        {
          id: "events",
          view: "module",
          label: t("Sự kiện", "Events"),
          icon: CalendarDays,
          hint: t(
            "Xem lịch, lượt đăng ký và điểm danh.",
            "Review schedules, RSVPs and attendance.",
          ),
          metrics: [
            {
              key: "events",
              label: t("Sự kiện đã công bố", "Published events"),
            },
            { key: "reservations", label: t("Đăng ký tham dự", "RSVPs") },
            { key: "checked", label: t("Đã điểm danh", "Check-ins") },
          ],
        },
        {
          id: "arena",
          view: "module",
          label: "Arena",
          icon: Trophy,
          hint: t(
            "Theo dõi giải đấu và kết quả thi đấu.",
            "Follow tournaments and match results.",
          ),
        },
        {
          id: "members",
          view: "members",
          label: t("Thành viên", "Members"),
          icon: Users,
          requiresAny: ["manage", "grant"],
          hint: t(
            "Tìm và mở hồ sơ để xem các thao tác bạn được phép thực hiện.",
            "Find a member and expand their profile to see available actions.",
          ),
        },
      ],
    },
    {
      label: t("Hệ thống", "System"),
      items: [
        {
          id: "shells",
          view: "shells",
          label: "Shells",
          icon: Boxes,
          requiresAny: ["manage", "codes"],
          hint: t(
            "Quản lý các đợt dùng thử và mã đổi Shell.",
            "Manage trials and redeem codes.",
          ),
        },
        {
          id: "ai",
          view: "ai",
          label: "AI",
          icon: Cpu,
          requiresAny: ["ai"],
          hint: t(
            "Chọn tính năng dùng AI và giới hạn số lượt gọi.",
            "Choose AI features and set usage limits.",
          ),
        },
        {
          id: "settings",
          view: "settings",
          label: t("Cấu hình", "Settings"),
          icon: Settings2,
          requiresAny: ["manage"],
          hint: t(
            "Chọn ai có thể truy cập từng khu vực và cập nhật thông tin Tofu Town.",
            "Control access to each area and update Tofu Town information.",
          ),
        },
      ],
    },
  ];
  const visible = groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => !item.requiresAny || item.requiresAny.some(can),
      ),
    }))
    .filter((group) => group.items.length);
  const items = visible.flatMap((group) => group.items);
  return {
    groups: visible,
    items,
    current: items.find((item) => item.id === id) ?? items[0],
  };
}

export function highlights(t: Translate) {
  return [
    { key: "profiles", icon: Users, label: t("Hồ sơ", "Profiles") },
    {
      key: "discord",
      icon: MessageCircle,
      label: t("Đã xác minh Discord", "Discord verified"),
    },
    {
      key: "submitted",
      icon: Mail,
      label: t("Chờ xác nhận email", "Awaiting email confirmation"),
    },
    {
      key: "confirmed",
      icon: CircleCheck,
      label: t("Waitlist đã xác nhận", "Confirmed leads"),
    },
  ];
}
export function overviewStats(data: any) {
  const events = data.events?.items.filter((e) => e.published && !e.cancelled);
  return {
    ...data.admin.stats,
    ...data.gallery?.stats,
    events: data.events?.total,
    reservations: events?.reduce((n, e) => n + e.going, 0),
    checked: data.events?.staff
      ? events.flatMap((e) => e.participants || []).filter((p) => p.checked)
          .length
      : undefined,
  };
}
