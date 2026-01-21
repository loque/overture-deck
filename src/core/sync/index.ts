import type { DeckLocation, DeckMode } from "../../router/types";

export type BroadcastRole = "audience" | "presenter";

export type BroadcastState = {
  location: DeckLocation;
  updatedAt: number;
};

export type BroadcastMessage =
  | {
      protocolVersion: 1;
      senderId: string;
      role: BroadcastRole;
      kind: "presence";
      sentAt: number;
    }
  | {
      protocolVersion: 1;
      senderId: string;
      role: BroadcastRole;
      kind: "request-state";
      sentAt: number;
    }
  | {
      protocolVersion: 1;
      senderId: string;
      role: BroadcastRole;
      kind: "state";
      sentAt: number;
      state: BroadcastState;
    };

export const BROADCAST_PROTOCOL_VERSION = 1;
export const DEFAULT_BROADCAST_CHANNEL = "overture-deck";

function isRecord(value: unknown): value is Record<string, unknown> {
  const isObject = typeof value === "object" && value !== null;

  return isObject;
}

function readString(
  record: Record<string, unknown>,
  key: string,
): string | null {
  const rawValue = record[key];
  const value = typeof rawValue === "string" ? rawValue : null;

  return value;
}

function readNumber(
  record: Record<string, unknown>,
  key: string,
): number | null {
  const rawValue = record[key];
  const value =
    typeof rawValue === "number" && Number.isFinite(rawValue) ? rawValue : null;

  return value;
}

function readDeckMode(value: unknown): DeckMode | null {
  if (value === "presenter") {
    return "presenter";
  }

  if (value === "audience") {
    return "audience";
  }

  return null;
}

function parseLocation(value: unknown): DeckLocation | null {
  if (!isRecord(value)) {
    return null;
  }

  const slideId = readString(value, "slideId");
  const step = readNumber(value, "step");
  const modeValue = readDeckMode(value.mode);

  if (slideId === null || step === null || modeValue === null) {
    return null;
  }

  if (!Number.isInteger(step)) {
    return null;
  }

  const location: DeckLocation = {
    slideId,
    step,
    mode: modeValue,
  };

  return location;
}

function parseState(value: unknown): BroadcastState | null {
  if (!isRecord(value)) {
    return null;
  }

  const location = parseLocation(value.location);
  const updatedAt = readNumber(value, "updatedAt");

  if (!location || updatedAt === null) {
    return null;
  }

  const state: BroadcastState = {
    location,
    updatedAt,
  };

  return state;
}

export function parseBroadcastMessage(data: unknown): BroadcastMessage | null {
  if (!isRecord(data)) {
    return null;
  }

  const protocolVersion = readNumber(data, "protocolVersion");
  const senderId = readString(data, "senderId");
  const role = readString(data, "role");
  const kind = readString(data, "kind");
  const sentAt = readNumber(data, "sentAt");

  if (
    protocolVersion !== BROADCAST_PROTOCOL_VERSION ||
    senderId === null ||
    sentAt === null ||
    role === null ||
    kind === null
  ) {
    return null;
  }

  if (role !== "presenter" && role !== "audience") {
    return null;
  }

  if (kind === "presence") {
    const message: BroadcastMessage = {
      protocolVersion: BROADCAST_PROTOCOL_VERSION,
      senderId,
      role,
      kind,
      sentAt,
    };

    return message;
  }

  if (kind === "request-state") {
    const message: BroadcastMessage = {
      protocolVersion: BROADCAST_PROTOCOL_VERSION,
      senderId,
      role,
      kind,
      sentAt,
    };

    return message;
  }

  if (kind === "state") {
    const parsedState = parseState(data.state);

    if (!parsedState) {
      return null;
    }

    const message: BroadcastMessage = {
      protocolVersion: BROADCAST_PROTOCOL_VERSION,
      senderId,
      role,
      kind,
      sentAt,
      state: parsedState,
    };

    return message;
  }

  return null;
}

export function createBroadcastChannel(
  channelName: string,
): BroadcastChannel | null {
  if (typeof BroadcastChannel === "undefined") {
    return null;
  }

  try {
    const channel = new BroadcastChannel(channelName);

    return channel;
  } catch {
    return null;
  }
}

export function createPresenceMessage(
  senderId: string,
  role: BroadcastRole,
  sentAt: number,
): BroadcastMessage {
  const message: BroadcastMessage = {
    protocolVersion: BROADCAST_PROTOCOL_VERSION,
    senderId,
    role,
    kind: "presence",
    sentAt,
  };

  return message;
}

export function createRequestStateMessage(
  senderId: string,
  role: BroadcastRole,
  sentAt: number,
): BroadcastMessage {
  const message: BroadcastMessage = {
    protocolVersion: BROADCAST_PROTOCOL_VERSION,
    senderId,
    role,
    kind: "request-state",
    sentAt,
  };

  return message;
}

export function createStateMessage(
  senderId: string,
  role: BroadcastRole,
  state: BroadcastState,
  sentAt: number,
): BroadcastMessage {
  const message: BroadcastMessage = {
    protocolVersion: BROADCAST_PROTOCOL_VERSION,
    senderId,
    role,
    kind: "state",
    sentAt,
    state,
  };

  return message;
}
