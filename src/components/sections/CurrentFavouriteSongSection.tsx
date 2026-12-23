"use client";

import Image from "next/image";

const favouriteSongs = [
  {
    src: "/images/favourite-so-good.png",
    alt: "So Good (feat. Kendrick Lamar) by Jhené Aiko on Spotify",
  },
  {
    src: "/images/favourite-maahiya.png",
    alt: "Maahiya by Akashdeep Sengupta on Spotify",
  },
] as const;

export function CurrentFavouriteSongSection() {
  return (
    <div className="space-y-3">
      <p className="text-[17px]">
        on repeat lately 🎧
      </p>

      <div className="flex max-w-2xl gap-3">
        {favouriteSongs.map((song) => (
          <div
            key={song.src}
            className="relative aspect-[690/140] min-w-0 flex-1 overflow-hidden rounded-md bg-black shadow-paper-sm"
          >
            <Image
              src={song.src}
              alt={song.alt}
              fill
              className="object-contain object-center"
              sizes="(max-width: 640px) 45vw, 220px"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
