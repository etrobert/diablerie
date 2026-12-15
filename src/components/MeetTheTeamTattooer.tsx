import Link from "next/link";
import {
  Maximize2,
  // TODO: Replace with an icon from somewhere else
  // See https://github.com/lucide-icons/lucide/issues/670
  Instagram,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

import TattoosCarousel from "./TattoosCarousel";

import type { Tattooer } from "@/data/getTeam";

declare module "csstype" {
  interface Properties {
    "--strip"?: string;
    "--column"?: string;
  }
}

const faceCrop = (url: string, width: number, height: number) =>
  `url(https:${url}?fit=fill&f=face&w=${width}&h=${height})`;

type Props = {
  tattooer: Tattooer;
};

const MeetTheTeamTattooer = ({ tattooer }: Props) => {
  const { name } = tattooer.fields;
  const coverPicture = tattooer.fields.coverPicture.fields.file;
  const tattoos = tattooer.fields.tattoos;
  const instagramLink = tattooer.fields.instagramLink;

  const column = (
    <div className={cn("relative h-full", tattoos && "group cursor-pointer")}>
      <div
        className={cn(
          "h-full w-full bg-(image:--strip) bg-cover bg-center brightness-75 landscape:bg-(image:--column)",
          tattoos && "transition-[filter] group-hover:brightness-50",
        )}
        style={{
          "--strip": faceCrop(coverPicture.url, 1200, 400),
          "--column": faceCrop(coverPicture.url, 600, 1600),
        }}
      />
      {tattoos && (
        <Maximize2
          size={64}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2 lg:p-4">
        <h2 className="text-2xl leading-tight font-semibold tracking-tight lg:text-4xl landscape:max-lg:text-lg">
          {name}
        </h2>
        {instagramLink && (
          <Link href={instagramLink} className="shrink-0">
            <Instagram className="lg:h-8 lg:w-8" />
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <li key={name}>
      {tattoos ? (
        <Dialog>
          <DialogTrigger asChild>{column}</DialogTrigger>
          <DialogContent>
            <TattoosCarousel tattoos={tattoos} />
          </DialogContent>
        </Dialog>
      ) : (
        column
      )}
    </li>
  );
};

export default MeetTheTeamTattooer;
