import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@acme/ui/components/tooltip";
import { TaskbarItem } from "@acme/ui/os/taskbar";
import { LINKEDIN_URL } from "@/lib/socials/constants";
import { LinkedInIcon } from "../../../components/icons/linkedin";

type TaskbarLogoProps = React.ComponentPropsWithoutRef<"svg">;

export function TaskbarLinkedIn({ className, ...props }: TaskbarLogoProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <TaskbarItem
            aria-label="LinkedIn"
            buttonSize="icon"
            nativeButton={false}
            render={
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" />
            }
            variant="icon"
          />
        }
      >
        <LinkedInIcon className={className} {...props} />
      </TooltipTrigger>
      <TooltipContent className="text-center">
        <div>LinkedIn</div>
        <div>
          <sup>(Microsoft please don't sue me)</sup>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
