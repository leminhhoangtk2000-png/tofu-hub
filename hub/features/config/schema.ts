import { shells } from "../shared";
import { cast } from "../town/cast";
export type Label = [string, string];
export type Field = {
  label: Label;
  type: string;
  initial: any;
  max?: number;
  min?: number;
  choices?: readonly string[];
  source?: string;
  required?: boolean;
};
export type Section = {
  title: Label;
  page: string;
  fields: Record<string, Field>;
  list?: number;
  seed?: any[];
  permission?: "owner" | "ai";
  help?: Label;
};
const str = (
  vi: string,
  en: string,
  initial = "",
  max = 120,
  required = false,
): Field => ({
  label: [vi, en],
  type: max > 300 ? "textarea" : "text",
  initial,
  max,
  required,
});
const url = (vi: string, en: string, initial = ""): Field => ({
  ...str(vi, en, initial, 500),
  type: "url",
});
const num = (
  vi: string,
  en: string,
  initial: number,
  min: number,
  max: number,
): Field => ({ label: [vi, en], type: "number", initial, min, max });
const toggle = (vi: string, en: string, initial = true): Field => ({
  label: [vi, en],
  type: "checkbox",
  initial,
});
const choice = (
  vi: string,
  en: string,
  choices: readonly string[],
  initial = choices[0],
): Field => ({ label: [vi, en], type: "select", choices, initial });
const ref = (vi: string, en: string, source: string, multi = false): Field => ({
  label: [vi, en],
  type: multi ? "multi" : "ref",
  source,
  initial: multi ? [] : "",
});
const date = (vi: string, en: string): Field => ({
  label: [vi, en],
  type: "date",
  initial: 0,
});
const name = str("Tên", "Name", "", 70, true);
const schedule = {
  start: date("Bắt đầu", "Start"),
  end: date("Kết thúc", "End"),
};
const audience = ref("Đối tượng", "Audience", "audiences");
const visible = toggle("Hiển thị", "Visible");
export const rooms = ["profile", "challenges", "gallery", "events", "arena"];
export const roomTitles = [
  "My Tofu",
  "Quest House",
  "Gallery",
  "Event Plaza",
  "Arena",
];
export const roomDetails = [
  "Meet your Tofu and view your collection",
  "Enter a creative challenge",
  "Share your desk or shell design",
  "Save a seat at the next event",
  "Coach a digital Tofu in chess or combat",
];
export const socialHosts = {
  Instagram: ["instagram.com"],
  TikTok: ["tiktok.com"],
  Facebook: ["facebook.com"],
  X: ["x.com", "twitter.com"],
  YouTube: ["youtube.com", "youtu.be"],
  Threads: ["threads.net", "threads.com"],
  Reddit: ["reddit.com"],
  Discord: ["discord.com"],
  Bluesky: ["bsky.app"],
};
const featureLabels: Record<string, string> = {
  galleryRoom: "Phòng Gallery",
  questRoom: "Phòng Quest",
  galleryBrowse: "Xem Gallery",
  questBrowse: "Xem Quest",
  galleryPost: "Đăng bài tự do",
  questPost: "Nộp bài Quest",
  like: "Thích",
  report: "Báo cáo",
  vote: "Bỏ phiếu",
  ranking: "Xếp hạng Quest",
  rsvp: "Đăng ký sự kiện",
  check: "Điểm danh",
  claim: "Nhận dùng thử",
  redeem: "Đổi mã",
  equip: "Mặc Shell",
  registration: "Đăng ký danh sách chờ",
  practice: "Luyện tập",
  quick: "Đấu nhanh",
  friend: "Đấu với bạn",
  cup: "Đăng ký giải",
  chess: "Cờ vua",
  battle: "Shell Battle",
};
export const switches = {
  galleryRoom: "Gallery room",
  questRoom: "Quest House",
  galleryBrowse: "Gallery · Browse",
  questBrowse: "Quest · Browse",
  galleryPost: "Gallery · Post",
  questPost: "Quest · Submit",
  like: "Like",
  report: "Report",
  vote: "Vote",
  ranking: "Quest · Leaderboard",
  rsvp: "RSVP",
  check: "Check-in",
  claim: "Trial",
  redeem: "Redeem",
  equip: "Equip",
  registration: "Join waitlist",
  practice: "Practice",
  quick: "Quick match",
  friend: "Friend matches",
  cup: "Cup registration",
  chess: "Chess",
  battle: "Shell Battle",
};
// Existing awards are stored under these immutable keys. Labels are editable.
export function badgeLabel(key: string, badges: any[] = []) {
  const badge = badges.find((x) => x.id === "award-" + badgeKeys.indexOf(key));
  return {
    label: badge ? [badge.icon, badge.name].filter(Boolean).join(" ") : key,
    description: badge?.description,
  };
}
export const badgeKeys = [
  "First battle",
  "First victory",
  "Chess Cup champion",
  "Shell Battle Cup champion",
];
const definitions = {
  goals: {
    page: "overview",
    title: ["Chỉ tiêu và bộ lọc", "Targets and filters"],
    fields: {
      period: choice("Kỳ báo cáo UTC", "Period UTC", [
        "All",
        "Today",
        "7 days",
        "30 days",
        "Custom",
      ]),
      ...schedule,
      source: str("Nguồn UTM", "UTM source"),
      campaign: str("Chiến dịch UTM", "UTM campaign"),
      quest: ref("Lọc bài theo Quest", "Entries by quest", "quests"),
      event: ref("Lọc điểm danh theo sự kiện", "Check-ins by event", "events"),
      cup: ref("Lọc đăng ký theo giải", "Seats by cup", "cups"),
      excludeStaff: toggle("Bỏ qua nhân sự", "Exclude staff"),
      excludeSamples: toggle("Bỏ qua nội dung mẫu", "Exclude samples"),
      exclude: ref("Tài khoản thử nghiệm", "Test accounts", "people", true),
      profiles: num("Hồ sơ", "Profiles", 200, 0, 10000000),
      confirmed: num("Email xác nhận", "Confirmed leads", 50, 0, 10000000),
      guild: num("Mục tiêu Discord", "Discord target", 1000, 0, 10000000),
      guildActual: num(
        "Thành viên Discord · nhập tay",
        "Guild members · manual",
        0,
        0,
        10000000,
      ),
      entries: num("Bài dự thi", "Submissions", 0, 0, 10000000),
      attendance: num("Tham dự", "Attendance", 0, 0, 10000000),
      seats: num("Lượt tham gia giải", "Cup seats", 0, 0, 10000000),
    },
  },
  cups: {
    page: "arena",
    title: ["Mẫu giải đấu", "Cup templates"],
    list: 20,
    fields: {
      name,
      isDefault: toggle(
        "Dùng mặc định khi tạo mới",
        "Default for new drafts",
        false,
      ),
      game: choice("Game", "Game", ["Chess", "Shell Battle"]),
      limit: choice("Số chỗ", "Seats", ["2", "4", "8"], "4"),
      group: toggle("Vòng bảng", "Group stage", false),
      minutes: choice("Thời gian điều chỉnh", "Training minutes", [
        "0",
        "1",
        "5",
        "10",
      ]),
      requiresDiscord: toggle("Yêu cầu Discord", "Discord required", false),
      prize: str("Giải thưởng", "Prize", "", 96),
      badge: str("Huy hiệu", "Badge", "", 50),
      auto: toggle("Tự chạy các vòng", "Automatic rounds"),
    },
  },
  board: {
    page: "arena",
    title: ["Bảng xếp hạng", "Leaderboard"],
    help: [
      "Tính thắng ngoài luyện tập. Đồng điểm cùng hạng. Weekly League giữ luật riêng.",
      "Wins outside practice. Ties share ranks. Weekly League uses its own rules.",
    ],
    fields: {
      visible,
      period: choice("Kỳ UTC", "Period UTC", [
        "All",
        "Week",
        "Month",
        "Custom",
      ]),
      ...schedule,
      mode: choice("Loại trận", "Match type", [
        "All",
        "Cup",
        "Quick",
        "Friends",
      ]),
      count: num("Số vị trí tối đa", "Places to show", 100, 1, 10000),
      name: str("Tên bảng", "Board name", "Community wins", 40, true),
    },
  },
  coaching: {
    page: "ai",
    title: ["Phong cách và hạn mức", "Style and limits"],
    permission: "ai",
    help: [
      "Giới hạn theo tính năng mỗi tháng. 0 dùng hạn mức chung.",
      "Per-feature monthly limits. Zero inherits the global cap.",
    ],
    fields: {
      tone: choice("Phong cách", "Style", [
        "Friendly",
        "Concise",
        "Encouraging",
        "Playful",
      ]),
      recent: num("Số trận tham chiếu", "Recent matches", 4, 1, 8),
      training: num("Huấn luyện", "Training", 0, 0, 100000),
      analysis: num("Phân tích", "Analysis", 0, 0, 100000),
      banter: num("Đối đáp", "Banter", 0, 0, 100000),
    },
  },
  catalog: {
    page: "shells",
    title: ["Bộ sưu tập Shell", "Shell catalog"],
    list: cast.length,
    seed: cast.map((x) => ({
      id: x.shell,
      name: x.shell,
      character: x.name,
      description: x.trait,
    })),
    fields: {
      name,
      character: str("Tên nhân vật", "Character", "", 32, true),
      description: str("Tính cách", "Personality", "", 100),
      status: choice("Trạng thái", "Status", [
        "Available",
        "Coming soon",
        "Archived",
      ]),
      start: date("Mở bán", "Release"),
      featured: toggle("Nổi bật", "Featured", false),
      url: url("Link mua", "Shop URL"),
      trial: toggle("Dùng thử", "Trial"),
      redeem: toggle("Đổi mã", "Redeem"),
    },
  },
  themes: {
    page: "town",
    title: ["Chủ đề theo mùa", "Seasonal theme"],
    fields: {
      weather: choice("Thời tiết", "Weather", [
        "Petals",
        "Clear",
        "Snow",
        "Autumn",
        "Rain",
      ]),
      light: choice("Ánh sáng", "Light", [
        "Auto",
        "Sunset",
        "Night",
        "Dawn",
        "Day",
      ]),
      character: choice("Nhân vật", "Character", shells.slice(1)),
      greeting: str("Lời chào", "Greeting"),
      ...schedule,
    },
  },
  badges: {
    page: "members",
    title: ["Huy hiệu", "Badges"],
    list: 4,
    seed: badgeKeys.map((name, i) => ({ id: "award-" + i, name })),
    fields: {
      name,
      icon: str("Biểu tượng", "Icon", "", 8),
      description: str("Mô tả", "Description"),
    },
  },
  groups: {
    page: "members",
    title: ["Nhóm thử nghiệm", "Test audiences"],
    permission: "owner",
    list: 20,
    fields: { name, people: ref("Thành viên", "Members", "people", true) },
  },
  gates: {
    page: "settings",
    title: ["Quyền theo tính năng", "Feature audiences"],
    help: [
      "Giới hạn thêm trong module đang mở. Không thay đổi quyền nhân sự. Đóng đăng ký không dừng hoạt động đang chạy.",
      "Restricts open modules without changing staff roles. Closing sign-ups does not stop running activities.",
    ],
    fields: Object.fromEntries(
      Object.entries(switches).map(([k, v]) => [
        k,
        { ...audience, label: [featureLabels[k] || v, v] },
      ]),
    ),
  },
  categories: {
    page: "gallery",
    title: ["Danh mục", "Categories"],
    list: 32,
    seed: [
      { id: "Desk", name: "Desk" },
      { id: "Shell", name: "Shell" },
    ],
    fields: {
      name,
      description: str("Mô tả", "Description"),
      icon: str("Biểu tượng", "Icon", "", 8),
      cover: url("Ảnh bìa", "Cover"),
      active: toggle("Đang dùng", "Active"),
      submit: toggle("Nhận bài", "Accept entries"),
      gallery: toggle("Hiện trong Gallery", "Gallery visibility"),
      town: toggle("Hiện trong Town", "Town visibility"),
    },
  },
  campaigns: {
    page: "gallery",
    title: ["Mẫu chiến dịch", "Campaign templates"],
    list: 24,
    fields: {
      name,
      isDefault: toggle(
        "Dùng mặc định khi tạo mới",
        "Default for new drafts",
        false,
      ),
      kind: choice("Loại", "Type", ["creative", "social"]),
      days: num("Ngày nhận bài", "Submission days", 7, 1, 365),
      votingDays: num("Ngày bỏ phiếu", "Voting days", 7, 1, 365),
      needsImage: toggle("Ảnh", "Image"),
      needsUrl: toggle("Link", "URL", false),
      needsCaption: toggle("Mô tả", "Caption", false),
      discord: toggle("Discord", "Discord", false),
      showGallery: toggle("Đưa vào Gallery", "Show in Gallery"),
      mode: choice("Bỏ phiếu", "Vote", [
        "multiple",
        "daily",
        "unlimited",
        "single",
        "off",
      ]),
      limit: num("Số phiếu", "Vote limit", 3, 1, 500),
      resetHour: num("Giờ đặt lại UTC", "Reset hour UTC", 0, 0, 23),
      maxEntries: num("Bài mỗi người", "Entries per member", 1, 1, 20),
      platforms: ref(
        "Nền tảng · trống là tất cả",
        "Platforms · empty allows all",
        "platforms",
        true,
      ),
      category: ref(
        "Danh mục · trống là tất cả",
        "Category · empty allows all",
        "categories",
      ),
      visibility: choice("Hiện phiếu", "Vote counts", [
        "end",
        "admin",
        "public",
      ]),
      voteSelf: toggle("Tự bỏ phiếu", "Self votes", false),
      voteChange: toggle("Đổi phiếu", "Change votes"),
      leaderboard: toggle("Xếp hạng", "Leaderboard"),
      rules: str("Thể lệ", "Rules", "", 2400),
      award: str("Tên giải", "Award"),
      prize: str("Phần thưởng", "Prize"),
    },
  },
  eventTemplates: {
    page: "events",
    title: ["Mẫu sự kiện", "Event templates"],
    list: 24,
    fields: {
      name,
      isDefault: toggle(
        "Dùng mặc định khi tạo mới",
        "Default for new drafts",
        false,
      ),
      place: str("Địa điểm", "Venue", "Discord", 80),
      description: str("Mô tả", "Description", "", 900),
      url: url("Link tham dự", "Join link"),
      duration: num("Thời lượng (phút)", "Duration (min)", 60, 5, 10080),
      capacity: num(
        "Số chỗ · 0 không giới hạn",
        "Capacity · 0 unlimited",
        0,
        0,
        100000,
      ),
      badge: str("Huy hiệu", "Badge", "", 40),
      discord: toggle("Yêu cầu Discord", "Require Discord", false),
      checkIn: toggle("Điểm danh", "Check-in"),
      codeMinutes: num(
        "Mã có hiệu lực (phút)",
        "Code lifetime (min)",
        10,
        1,
        60,
      ),
      reminders: str("Nhắc trước (phút)", "Remind before (min)", "60"),
    },
  },
  destinations: {
    page: "events",
    permission: "owner",
    title: ["Đích Discord đã duyệt", "Approved Discord targets"],
    list: 20,
    fields: {
      name,
      channel: str("ID kênh", "Channel ID", "", 22, true),
      role: str("ID vai trò", "Role ID", "", 22),
    },
  },
  messages: {
    page: "events",
    title: ["Mẫu tin Discord", "Discord messages"],
    help: [
      "Biến dùng được · {title} {description} {time} {place} {link}",
      "Available tokens · {title} {description} {time} {place} {link}",
    ],
    fields: {
      announcement: str(
        "Thông báo",
        "Announcement",
        "{title} · {time} · {place} {link}",
        700,
        true,
      ),
      reminder: str(
        "Nhắc",
        "Reminder",
        "Reminder · {title} · {time} · {place} {link}",
        700,
        true,
      ),
      cancel: str(
        "Hủy",
        "Cancellation",
        "Cancelled · {title} · {time} · {place} {link}",
        700,
        true,
      ),
    },
  },
  links: {
    title: ["Liên kết công khai", "Public links"],
    page: "settings",
    fields: {
      website: url("Trang chính", "Website", "https://tofuchan.ai/"),
      websiteLabel: str("Tên nút website", "Website button", "tofuchan.ai"),
      showWebsite: visible,
      discord: { ...url("Link mời Discord", "Discord invite"), type: "invite" },
      discordLabel: str("Tên nút Discord", "Discord button", "Discord"),
      showDiscord: toggle("Hiện Discord", "Show Discord"),
      storeLabel: str(
        "Tên nút cửa hàng",
        "Store button",
        "Explore physical shells ↗",
      ),
      showStore: toggle("Hiện cửa hàng", "Show store"),
    },
  },
  extraLinks: {
    title: ["Liên kết bổ sung", "More links"],
    page: "settings",
    list: 12,
    fields: {
      name,
      url: { ...url("Liên kết", "Link"), required: true },
      visible,
    },
  },
  news: {
    title: ["Bản tin Town", "Town announcements"],
    page: "town",
    list: 20,
    help: [
      "Ưu tiên số lớn hơn. Để trống thời gian để luôn hiển thị. Nội dung công khai dùng tiếng Anh.",
      "Higher priority wins. Leave dates empty for continuous display. Public text is English.",
    ],
    fields: {
      name,
      title: str("Tiêu đề", "Title", "", 100, true),
      description: str("Mô tả", "Description", "", 500),
      button: str("Nhãn nút", "Button label", "Learn more", 42),
      destination: ref("Đích đến", "Destination", "destinations"),
      url: url("URL ngoài nếu chọn External", "External URL"),
      priority: num("Ưu tiên", "Priority", 1, 0, 999),
      audience,
      ...schedule,
      visible,
    },
  },
  pins: {
    title: ["Ghim trong Town", "Town highlights"],
    page: "town",
    fields: {
      quest: ref("Quest", "Quest", "quests"),
      event: ref("Sự kiện", "Event", "events"),
      match: ref("Trận đấu", "Match", "matches"),
      ...schedule,
    },
  },
  exhibitions: {
    title: ["Trưng bày", "Exhibitions"],
    page: "gallery",
    list: 40,
    help: [
      "Kéo để xếp thứ tự. Các khung còn trống tự chọn ảnh đủ điều kiện.",
      "Drag to order. Empty frames are filled automatically.",
    ],
    fields: {
      art: { ...ref("Tác phẩm", "Artwork", "art"), required: true },
      placement: choice("Vị trí", "Placement", ["Both", "Room", "News"]),
      ...schedule,
    },
  },
  guide: {
    title: ["Hướng dẫn và phòng", "Guide and rooms"],
    page: "town",
    fields: {
      intro: str(
        "Hướng dẫn",
        "Guide",
        "Choose a building to enter. Tap objects inside to explore. Tap a wandering Tofu to say hello. Drag to explore, pinch or scroll to zoom. In My Tofu, open Shells to spin your looks or browse the collection. Press Esc to step back.",
        900,
      ),
      help: url("Liên kết trợ giúp", "Help link"),
      helpLabel: str("Nút trợ giúp", "Help button", "Get help", 45),
      ...Object.fromEntries(
        rooms.flatMap((r, i) => [
          [r, str(roomTitles[i], roomTitles[i], roomTitles[i], 32)],
          ...Array.from({ length: r === "arena" ? 4 : 3 }, (_, n) => [
            r + "Action" + n,
            str(
              roomTitles[i] + " · Nút " + (n + 1),
              roomTitles[i] + " · Action " + (n + 1),
              "",
              32,
            ),
          ]),
          [
            r + "Detail",
            str(
              "Mô tả " + roomTitles[i],
              roomTitles[i] + " details",
              roomDetails[i],
              140,
            ),
          ],
        ]),
      ),
    },
  },
  wait: {
    title: ["Nội dung đăng ký", "Registration content"],
    page: "waitlist",
    fields: {
      title: str("Tiêu đề", "Title", "Tofu waitlist", 120, true),
      intro: str(
        "Giới thiệu",
        "Introduction",
        "Get launch news about the physical AI pet.",
        400,
      ),
      button: str("Nút đăng ký", "Join button", "Join the waitlist", 50, true),
      pending: str("Chờ xác nhận", "Pending", "Awaiting confirmation."),
      success: str("Đã xác nhận", "Confirmed", "You're on the list."),
      campaign: str("Chiến dịch mặc định", "Default campaign", "", 40),
      town: toggle("Hiện ở Town", "Town placement"),
      profile: toggle("Hiện ở hồ sơ", "Profile placement"),
      after: toggle("Hiện ở trang hoạt động", "Activity pages", false),
    },
  },
} satisfies Record<string, Section>;
export const sections: Record<string, Section> = definitions;
type ListSection = {
  [K in keyof typeof definitions]: (typeof definitions)[K] extends {
    list: number;
  }
    ? K
    : never;
}[keyof typeof definitions];
export function defaults<K extends string>(
  key: K,
): string extends K
  ? any[] | Record<string, any>
  : K extends ListSection
    ? any[]
    : Record<string, any>;
export function defaults(key: string) {
  const def = sections[key];
  const base = Object.fromEntries(
    Object.entries(def.fields).map(([k, f]) => [k, structuredClone(f.initial)]),
  );
  return def.list ? (def.seed || []).map((row) => ({ ...base, ...row })) : base;
}
export function settings(core: any) {
  return Object.fromEntries(
    Object.keys(sections).map((key) => {
      const initial = defaults(key),
        saved = core.configuration?.[key]?.live;
      if (!saved) return [key, initial];
      if (sections[key].list) {
        const base = Object.fromEntries(
          Object.entries(sections[key].fields).map(([k, f]) => [k, f.initial]),
        );
        return [key, saved.map((row) => ({ ...base, ...row }))];
      }
      return [key, { ...initial, ...saved }];
    }),
  );
}
export const inWindow = (row: any, now = Date.now()) =>
  (!row.start || row.start <= now) && (!row.end || now < row.end);
export function matchesAudience(key: string, user: any, groups: any[] = []) {
  if (!key || key === "public") return true;
  if (key === "off") return false;
  if (key === "members") return !!user;
  if (key === "guest") return !user;
  if (key === "pioneer") return !!user?.pioneer;
  if (key === "staff") return !!user && user.role !== "member";
  return (
    !!user && groups.some((g) => g.id === key && g.people.includes(user.id))
  );
}

// Preview also receives the module visibility for the selected person.
// On requests the router already checks the parent module.
export function gates(
  config: any,
  user: any,
  modules: Record<string, boolean> = {},
) {
  const permit = Object.fromEntries(
    Object.keys(switches).map((k) => [
      k,
      matchesAudience(config?.gates?.[k], user, config?.groups),
    ]),
  );
  const restrict = (open: boolean, ...keys: (keyof typeof switches)[]) => {
    if (!open) for (const k of keys) permit[k] = false;
  };
  restrict(modules.gallery !== false, "galleryBrowse", "questBrowse");
  restrict(permit.galleryBrowse, "galleryRoom", "galleryPost");
  restrict(permit.questBrowse, "questRoom", "questPost", "vote", "ranking");
  restrict(permit.galleryBrowse || permit.questBrowse, "like", "report");
  restrict(modules.events !== false, "rsvp", "check");
  restrict(modules.waitlist !== false, "registration");
  restrict(modules.collection !== false, "equip", "claim", "redeem");
  restrict(modules.arena !== false, "chess", "battle");
  restrict(permit.chess || permit.battle, "practice", "quick", "friend", "cup");
  return permit;
}
