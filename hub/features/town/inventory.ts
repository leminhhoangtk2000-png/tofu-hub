import { cast } from "./cast";
type Grant = { shell: string; source: string; expires: number };
export function collection(
  grants: Grant[],
  trials: {
    shell: string;
    id: string;
    until: number;
    activation?: boolean;
    days?: number;
  }[],
  now: number,
  catalog: any[] = [],
) {
  return cast
    .map((look) => {
      const meta = catalog.find((x) => x.id === look.shell);
      const grant = grants
        .filter((g) => g.shell === look.shell)
        .sort((a, b) => (b.expires || Infinity) - (a.expires || Infinity))[0];
      const owned =
        look.shell === "Original" ||
        (!!grant && (!grant.expires || grant.expires > now));
      const trial = trials.find(
        (t) =>
          t.until > now &&
          t.shell === look.shell &&
          !grants.some((g) => g.source === t.id),
      );
      return {
        ...look,
        owned,
        trial,
        expires: grant?.expires,
        display: meta?.name || look.shell,
        character: meta?.character || look.name,
        description: meta?.description || look.trait,
        url: meta?.url,
        featured: !!meta?.featured,
        coming: meta?.status === "Coming soon" || meta?.start > now,
        archived: meta?.status === "Archived",
        redeem: meta?.redeem !== false,
      };
    })
    .filter((x) => x.owned || !x.archived)
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        catalog.findIndex((x) => x.id === a.shell) -
          catalog.findIndex((x) => x.id === b.shell),
    );
}
