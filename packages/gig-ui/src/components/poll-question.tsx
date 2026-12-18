import type { Gig } from "@mobtale/api-client";

export function PollQuestion({ poll, onAnswer }: { poll: Gig["poll"]; onAnswer: (answerOptionId: string) => void }) {
  return (
    <fieldset class="mt-poll">
      <legend class="mt-title">{poll.question}</legend>
      {poll.options.map((option) => (
        <button key={option.optionId} type="button" class="mt-option" onClick={() => onAnswer(option.optionId)}>
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}
