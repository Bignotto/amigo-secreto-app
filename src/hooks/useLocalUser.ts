import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// undefined while rendering on the server, null when there is no session
export function useLocalUser() {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem("ams_app_user"),
    () => undefined
  );
}
