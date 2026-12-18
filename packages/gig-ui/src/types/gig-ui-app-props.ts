import type { GigUiController } from "../app/gig-ui-controller.js";
import type { GigUiScreenProps } from "./gig-ui-screen-props.js";

export type GigUiAppProps = Omit<GigUiScreenProps, "state" | "controller"> & {
  controller: GigUiScreenProps["controller"] & Pick<GigUiController, "getState" | "subscribe">;
};
