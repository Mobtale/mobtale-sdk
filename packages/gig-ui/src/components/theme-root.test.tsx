import { expect, it } from "vitest";
import { renderTree } from "../test/render-tree.js";
import { ThemeRoot } from "./theme-root.js";

it("puts the partner theme on the root as CSS variables", () => {
  const [root] = renderTree(
    <ThemeRoot theme={{ mode: "light", primaryColor: "#FF6600" }} prefersDark={false}>
      <p>inside</p>
    </ThemeRoot>,
  );
  if (typeof root !== "object") throw new Error("expected an element");
  expect(root.props["class"]).toBe("mt-root");
  expect(root.props["style"]).toMatchObject({ "--mt-primary": "#FF6600" });
  expect(root.children).toHaveLength(1);
});
