// One icon in the five styles of the isometric icons, for the guide about them.
import { isoFile } from "@/lib/isometric";
import { isoHome } from "@/lib/isometric-list";

export function IsoSample() {
  return (
    <div className="grid place-items-center rounded-card bg-muted/60 px-6 py-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={isoFile(isoHome().sample)} alt="" width={480} height={96} className="h-auto w-full max-w-[480px]" />
    </div>
  );
}
