"use client";

import { useEffect, useState } from "react";
import { shuffle } from "lodash";

import { Team } from "@/data/getTeam";

import MeetTheTeamTattooer from "./MeetTheTeamTattooer";

declare module "csstype" {
  interface Properties {
    "--team-size"?: number;
  }
}

const MeetTheTeam = ({ team }: { team: Team }) => {
  const teamSize = team.items.length;
  const [shuffledTeam, setShuffledTeam] = useState(team.items);

  useEffect(() => setShuffledTeam(() => shuffle(team.items)), [team]);

  return (
    <section className="text-primary grid h-full grid-rows-[auto_1fr]">
      <h1
        id="meet-the-team"
        className="relative top-3 z-10 pl-4 text-4xl font-extrabold tracking-tight lg:top-8 lg:pl-8 lg:text-8xl"
      >
        NOTRE EQUIPE
      </h1>
      <ul
        className="grid h-full landscape:grid-cols-[repeat(var(--team-size),minmax(0,1fr))] landscape:grid-rows-1"
        style={{ "--team-size": teamSize }}
      >
        {shuffledTeam.map((tattooer) => (
          <MeetTheTeamTattooer key={tattooer.fields.name} tattooer={tattooer} />
        ))}
      </ul>
    </section>
  );
};

export default MeetTheTeam;
