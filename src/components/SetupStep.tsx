import type { ReactNode } from "react";
import { ArrowIcon, CheckIcon } from "./icons/Icons";

type SetupStepProps = {
  number: string;
  icon: ReactNode;
  title: string;
  description: string;
  done: boolean;
  action: string;
  onClick: () => void;
};

export function SetupStep(props: SetupStepProps) {
  return (
    <div className={`setup-step ${props.done ? "step-done" : ""}`}>
      <span className="step-number">
        {props.done ? <CheckIcon /> : props.number}
      </span>
      <span className="step-icon">{props.icon}</span>
      <div className="step-copy">
        <strong>{props.title}</strong>
        <span>{props.description}</span>
      </div>
      <button className="step-action" onClick={props.onClick}>
        {props.action}
        <ArrowIcon />
      </button>
    </div>
  );
}
