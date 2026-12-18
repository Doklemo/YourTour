"use client";

import { useSyncExternalStore } from "react";
import { useParams } from "next/navigation";
import { subscribeToLocation } from "./navigation";
import Home from "./Home";
import Destination from "./destinations/[slug]/Destination";

function screen() {
  if (location.pathname === "/") return "/";
  // Opening the assistant must leave the underlying planner draft intact.
  const query = new URLSearchParams(location.search);
  query.delete("assistant");
  return location.pathname + (query.size ? "?" + query : "") + location.hash;
}

export default function AppScreens() {
  const { slug } = useParams<{ slug?: string }>();
  const route = useSyncExternalStore(subscribeToLocation, screen, () => slug ? "/destinations/" + slug : "/");
  if (route === "/") return <Home />;
  const id = route.split(/[?#]/, 1)[0].split("/")[2];
  return <Destination key={route} slug={id} />;
}
