"use client";

import Image, { type StaticImageData } from "next/image";
import { useState, type CSSProperties } from "react";
import {
  ReactCompareSlider,
  ReactCompareSliderHandle,
} from "react-compare-slider";

import { cn } from "@/lib/utils";

interface ComparisonProps {
  imageOne: StaticImageData;
  imageTwo: StaticImageData;
  sizes: string;
  imageOneStyle?: string;
  imageTwoStyle?: string;
}

export default function Comparison({
  imageOne,
  imageTwo,
  sizes,
  imageOneStyle,
  imageTwoStyle,
}: ComparisonProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="relative h-full overflow-hidden rounded-xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <ReactCompareSlider
        changePositionOnHover
        defaultPosition={50}
        transition="0.2s ease-out"
        className="h-full"
        handle={
          <ReactCompareSliderHandle
            style={{ "--rcs-handle-color": "var(--marca)" } as CSSProperties}
            linesStyle={{
              boxShadow:
                "0 0 12px color-mix(in oklab, var(--marca) 70%, transparent)",
            }}
            buttonStyle={{
              width: "3rem",
              height: "3rem",
              color: "var(--marca)",
              backgroundColor: "rgba(5, 5, 5, 0.6)",
              boxShadow:
                "0 0 24px color-mix(in oklab, var(--marca) 50%, transparent)",
            }}
          />
        }
        itemOne={
          <Image
            src={imageOne}
            alt="Antes"
            sizes={sizes}
            className={cn(
              "block size-full max-w-full object-cover",
              imageOneStyle,
            )}
          />
        }
        itemTwo={
          <Image
            src={imageTwo}
            alt="Depois"
            sizes={sizes}
            className={cn(
              "block size-full max-w-full object-cover",
              imageTwoStyle,
            )}
          />
        }
      />

      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-4 transition-opacity duration-200 ${isHovered ? "opacity-0" : "opacity-100"} `}
      >
        <span className="bg-fundo/70 font-ui text-text1 rounded-sm px-3 py-1 text-xs font-bold tracking-widest uppercase ring-1 ring-white/15 backdrop-blur-sm">
          Antes
        </span>

        <span className="bg-marca font-ui text-fundo rounded-sm px-3 py-1 text-xs font-bold tracking-widest uppercase shadow-[0_0_20px_color-mix(in_oklab,var(--marca)_50%,transparent)]">
          Depois
        </span>
      </div>
    </div>
  );
}
