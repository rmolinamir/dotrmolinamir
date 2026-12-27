import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@acme/ui/components/tooltip";
import { TaskbarLink } from "@acme/ui/os/taskbar";
import { GITHUB_URL } from "@/lib/socials/constants";
import { GitHubIcon } from "../../../components/icons/github";

type TaskbarLogoProps = React.ComponentPropsWithoutRef<"svg">;

export function TaskbarGitHub({ className, ...props }: TaskbarLogoProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <TaskbarLink
            aria-label="GitHub"
            buttonSize="icon"
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            variant="icon"
          />
        }
      >
        <GitHubIcon className={className} {...props} />
      </TooltipTrigger>
      <TooltipContent>GitHub</TooltipContent>
    </Tooltip>
  );
}
