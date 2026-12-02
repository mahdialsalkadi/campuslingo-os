import type { StudyRoomState } from "@/domain/contracts";

export interface RoomTransport {
  subscribe(onState: (state: StudyRoomState) => void): () => void;
  publish(state: StudyRoomState): void;
}

export function createLocalBroadcastTransport(roomCode: string): RoomTransport {
  const channelName = `campuslingo-room-${roomCode}`;
  const channel =
    typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(channelName) : null;

  return {
    subscribe(onState) {
      if (!channel) return () => {};
      const handler = (event: MessageEvent<StudyRoomState>) => onState(event.data);
      channel.addEventListener("message", handler);
      return () => channel.removeEventListener("message", handler);
    },
    publish(state) {
      channel?.postMessage(state);
    },
  };
}
