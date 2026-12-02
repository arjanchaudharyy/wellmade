import React from "react";
import { Composition } from "remotion";
import { Film } from "./Film";
import P from "./plan.json";

// One composition. Its length comes from src/plan.json, which tools/plan.py writes from brand.json + film.json + the track.
export const Root: React.FC = () => (
  <Composition id="Film" component={Film} durationInFrames={Math.ceil(P.out * 30)} fps={30} width={1920} height={1080} />
);
