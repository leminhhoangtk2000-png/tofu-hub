import * as core from "./core";
import * as gallery from "./gallery/server";
import * as events from "./events/server";
import * as arena from "./arena/server";
export const parts = { gallery, events, arena };
export const demo = process.env.HUB_DEMO === "1";
export const seed = () => ({
  core: core.initial(demo),
  gallery: gallery.seed(demo),
  events: events.seed(demo),
  arena: arena.seed(demo),
});
