import type { VNode } from "preact";
import { expect, it, vi } from "vitest";
import { defaultGigUiCopy } from "../copy/default-gig-ui-copy.js";
import { fakeController } from "../test/fake-controller.js";
import type { GigUiViewState } from "../types/gig-ui-view-state.js";
import { GigUiApp } from "./gig-ui-app.js";

function mount() {
  let listener: (state: GigUiViewState) => void = () => {};
  const unsubscribe = vi.fn();
  let current: GigUiViewState = { zone: { kind: "loading" } };
  const controller = {
    ...fakeController(),
    getState: () => current,
    subscribe: (next: (state: GigUiViewState) => void) => {
      listener = next;
      return unsubscribe;
    },
  };
  const app = new GigUiApp({
    controller,
    copy: defaultGigUiCopy,
    creditName: "Coins",
    theme: { mode: "system" },
    prefersDark: true,
    preferredVideoHeightPx: 480,
    loadHls: () => Promise.reject(new Error("not used")),
  });
  app.setState = (update) => {
    app.state = { ...app.state, ...(update as object) };
  };
  return {
    app,
    unsubscribe,
    emit: (state: GigUiViewState) => listener(state),
    setCurrent: (state: GigUiViewState) => (current = state),
  };
}

function renderedState(app: GigUiApp): GigUiViewState {
  return (app.render() as VNode<{ state: GigUiViewState }>).props.state;
}

it("starts from the controller's state", () => {
  const { app } = mount();
  expect(renderedState(app)).toEqual({ zone: { kind: "loading" } });
});

it("follows the controller, including a change made before it mounted", () => {
  const t = mount();
  t.setCurrent({ zone: { kind: "empty" } });
  t.app.componentDidMount();
  expect(renderedState(t.app)).toEqual({ zone: { kind: "empty" } });
  t.emit({ zone: { kind: "offline" } });
  expect(renderedState(t.app)).toEqual({ zone: { kind: "offline" } });
});

it("stops listening when it unmounts", () => {
  const t = mount();
  t.app.componentDidMount();
  t.app.componentWillUnmount();
  expect(t.unsubscribe).toHaveBeenCalledOnce();
});
