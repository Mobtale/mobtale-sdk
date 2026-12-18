import { expect, it, vi } from "vitest";
import { buttonsOf } from "../test/buttons-of.js";
import { testGig } from "../test/fixtures.js";
import { renderTree } from "../test/render-tree.js";
import { textOf } from "../test/text-of.js";
import { PollQuestion } from "./poll-question.js";

it("asks the question and answers with the picked option", () => {
  const onAnswer = vi.fn();
  const nodes = renderTree(<PollQuestion poll={testGig.poll} onAnswer={onAnswer} />);
  expect(textOf(nodes)).toBe("Would you try it? Yes No");
  buttonsOf(nodes)[1]?.press();
  expect(onAnswer).toHaveBeenCalledWith("opt_no");
});
