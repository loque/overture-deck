import { useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import type { DeckLocation, DeckMode, DeckRouterAdapter } from "../types";

type ReactRouterParams = {
  slideId?: string;
};

function parseStepParam(stepParam: string | null): number {
  if (stepParam === null) {
    return 0;
  }

  const stepValue = Number(stepParam);

  if (!Number.isInteger(stepValue)) {
    return 0;
  }

  if (stepValue < 0) {
    return 0;
  }

  return stepValue;
}

function parseModeParam(modeParam: string | null): DeckMode {
  if (modeParam === "presenter") {
    return "presenter";
  }

  return "audience";
}

function getSlideId(params: ReactRouterParams): string {
  if (params.slideId === undefined) {
    return "";
  }

  return params.slideId;
}

function buildPathname(slideId: string): string {
  if (slideId.length === 0) {
    return "/";
  }

  return `/${slideId}`;
}

function buildSearchParams(step: number, mode: DeckMode): URLSearchParams {
  const searchParams = new URLSearchParams();

  if (step > 0) {
    searchParams.set("step", String(step));
  }

  if (mode === "presenter") {
    searchParams.set("mode", mode);
  }

  return searchParams;
}

function buildTargetUrl(next: DeckLocation): string {
  const pathname = buildPathname(next.slideId);
  const searchParams = buildSearchParams(next.step, next.mode);
  const searchString = searchParams.toString();

  if (searchString.length === 0) {
    return pathname;
  }

  return `${pathname}?${searchString}`;
}

export function useReactRouterAdapter(): DeckRouterAdapter {
  const params = useParams<ReactRouterParams>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const slideId = getSlideId(params);
  const stepParam = searchParams.get("step");
  const modeParam = searchParams.get("mode");

  const adapter = useMemo<DeckRouterAdapter>(() => {
    const step = parseStepParam(stepParam);
    const mode = parseModeParam(modeParam);
    const location: DeckLocation = { slideId, step, mode };

    function getLocation(): DeckLocation {
      return location;
    }

    function navigateTo(
      next: DeckLocation,
      opts?: { replace?: boolean },
    ): void {
      const targetUrl = buildTargetUrl(next);
      const navigateOptions = { replace: opts?.replace };

      navigate(targetUrl, navigateOptions);
    }

    const routerAdapter: DeckRouterAdapter = {
      getLocation,
      navigate: navigateTo,
    };

    return routerAdapter;
  }, [slideId, stepParam, modeParam, navigate]);

  return adapter;
}
