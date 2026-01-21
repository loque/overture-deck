import { useEffect, useMemo, useRef, useState } from "react";

import type { DeckTimerState } from "../core/timer";
import type { DeckLocation } from "../router/types";
import {
  DEFAULT_BROADCAST_CHANNEL,
  type BroadcastMessage,
  createBroadcastChannel,
  createPresenceMessage,
  createRequestStateMessage,
  createStateMessage,
  parseBroadcastMessage,
} from "../core/sync";
import { useDeck } from "./useDeck";

type BroadcastApi = {
  readonly kind: "BroadcastApi";
  readonly isAvailable: boolean;
  readonly channelName: string;
};

type UseBroadcastOptions = {
  channelName?: string;
};

function createSenderId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    const id = crypto.randomUUID();

    return id;
  }

  const randomPart = Math.random().toString(36).slice(2);
  const timePart = Date.now().toString(36);
  const fallbackId = `overture-${timePart}-${randomPart}`;

  return fallbackId;
}

function buildDeckLocation(deck: {
  activeSlideId: string;
  step: number;
  mode: DeckLocation["mode"];
}): DeckLocation {
  const location: DeckLocation = {
    slideId: deck.activeSlideId,
    step: deck.step,
    mode: deck.mode,
  };

  return location;
}

function locationsMatch(a: DeckLocation, b: DeckLocation): boolean {
  const isMatch =
    a.slideId === b.slideId && a.step === b.step && a.mode === b.mode;

  return isMatch;
}

function resolveSyncedLocation(
  incoming: DeckLocation,
  localMode: DeckLocation["mode"],
): DeckLocation {
  if (localMode === "presenter") {
    return incoming;
  }

  const syncedLocation: DeckLocation = {
    slideId: incoming.slideId,
    step: incoming.step,
    mode: "audience",
  };

  return syncedLocation;
}

export function useBroadcast(options?: UseBroadcastOptions): BroadcastApi {
  const deck = useDeck();
  const [senderId] = useState(createSenderId);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const locationRef = useRef<DeckLocation>(buildDeckLocation(deck));
  const timerStateRef = useRef<DeckTimerState>(deck.timerState);
  const modeRef = useRef<DeckLocation["mode"]>(deck.mode);
  const navigateRef = useRef(deck.navigateTo);
  const syncTimerStateRef = useRef(deck.syncTimerState);
  const isAvailable = typeof BroadcastChannel !== "undefined";
  const channelName = options?.channelName ?? DEFAULT_BROADCAST_CHANNEL;
  const isPresenter = deck.mode === "presenter";
  const activeSlideId = deck.activeSlideId;
  const step = deck.step;
  const mode = deck.mode;
  const timerState = deck.timerState;
  const currentLocation = useMemo(() => {
    const location = buildDeckLocation({
      activeSlideId,
      step,
      mode,
    });

    return location;
  }, [activeSlideId, step, mode]);

  // Keep refs aligned with the latest deck state for async handlers.
  useEffect(() => {
    locationRef.current = currentLocation;
    timerStateRef.current = timerState;
    modeRef.current = mode;
    navigateRef.current = deck.navigateTo;
    syncTimerStateRef.current = deck.syncTimerState;
  }, [currentLocation, mode, deck.navigateTo, deck.syncTimerState, timerState]);

  // Keep a BroadcastChannel connection alive while the deck is mounted.
  useEffect(() => {
    const channel = createBroadcastChannel(channelName);

    if (!channel) {
      return;
    }

    channelRef.current = channel;

    function postMessage(message: BroadcastMessage): void {
      const activeChannel = channelRef.current;

      if (!activeChannel) {
        return;
      }

      activeChannel.postMessage(message);
    }

    function handleMessage(event: MessageEvent): void {
      const parsedMessage = parseBroadcastMessage(event.data);

      if (!parsedMessage) {
        return;
      }

      if (parsedMessage.senderId === senderId) {
        return;
      }

      if (parsedMessage.kind === "presence") {
        if (
          modeRef.current === "audience" &&
          parsedMessage.role === "presenter"
        ) {
          const requestMessage = createRequestStateMessage(
            senderId,
            modeRef.current,
            Date.now(),
          );

          postMessage(requestMessage);
        }

        return;
      }

      if (parsedMessage.kind === "request-state") {
        if (modeRef.current !== "presenter") {
          return;
        }

        const state = {
          location: locationRef.current,
          timer: timerStateRef.current,
          updatedAt: Date.now(),
        };
        const stateMessage = createStateMessage(
          senderId,
          modeRef.current,
          state,
          Date.now(),
        );

        postMessage(stateMessage);

        return;
      }

      if (parsedMessage.kind === "state") {
        if (parsedMessage.role !== "presenter") {
          return;
        }

        syncTimerStateRef.current(parsedMessage.state.timer);
        const nextLocation = resolveSyncedLocation(
          parsedMessage.state.location,
          modeRef.current,
        );
        const shouldNavigate = !locationsMatch(
          locationRef.current,
          nextLocation,
        );

        if (!shouldNavigate) {
          return;
        }

        navigateRef.current(nextLocation, { replace: true });
      }
    }

    channel.addEventListener("message", handleMessage);

    const presenceMessage = createPresenceMessage(
      senderId,
      modeRef.current,
      Date.now(),
    );

    postMessage(presenceMessage);

    const requestMessage = createRequestStateMessage(
      senderId,
      modeRef.current,
      Date.now(),
    );

    postMessage(requestMessage);

    return () => {
      channel.removeEventListener("message", handleMessage);
      channel.close();
      channelRef.current = null;
    };
  }, [channelName, senderId]);

  // Broadcast presenter state updates to connected peers.
  useEffect(() => {
    const channel = channelRef.current;

    if (!channel || !isPresenter) {
      return;
    }

    const state = {
      location: currentLocation,
      timer: timerState,
      updatedAt: Date.now(),
    };
    const stateMessage = createStateMessage(senderId, mode, state, Date.now());

    channel.postMessage(stateMessage);
  }, [currentLocation, senderId, isPresenter, mode, timerState]);

  const api: BroadcastApi = {
    kind: "BroadcastApi",
    isAvailable,
    channelName,
  };

  return api;
}
