import { MapPinOff } from "lucide-react";

/** Message affiché par-dessus une carte qui n'a pas pu se charger. */
export function MapUnavailable({ message }: { message: string }) {
  return (
    <div
      role="status"
      className="bg-surface/95 text-muted absolute inset-0 z-10 grid place-items-center p-6 text-center text-sm"
    >
      <div className="flex max-w-xs flex-col items-center gap-2">
        <MapPinOff className="size-6" aria-hidden />
        <p>{message}</p>
      </div>
    </div>
  );
}
