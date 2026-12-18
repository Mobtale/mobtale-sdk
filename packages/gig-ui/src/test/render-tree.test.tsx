import { Component } from "preact";
import { expect, it } from "vitest";
import { buttonsOf } from "./buttons-of.js";
import { findAll } from "./find-all.js";
import { renderTree } from "./render-tree.js";
import { textOf } from "./text-of.js";

function Greeting({ name }: { name: string }) {
  return (
    <p>
      Hi {name} <button onClick={() => {}}>Go</button>
    </p>
  );
}

class Leaf extends Component<{ id: string }> {
  override render() {
    return <span>never expanded</span>;
  }
}

it("expands function components, keeps class components as leaves and reads text", () => {
  const nodes = renderTree(
    <div>
      <Greeting name="Asha" />
      {false}
      {null}
      <Leaf id="x" />
    </div>,
  );
  expect(textOf(nodes)).toBe("Hi Asha Go");
  expect(findAll(nodes, (element) => element.type === Leaf)[0]?.props["id"]).toBe("x");
  expect(buttonsOf(nodes).map((button) => button.label)).toEqual(["Go"]);
});
