"use client";

import React from "react";
import { Image as KonvaImage, Circle, Group } from "react-konva";
import useImage from "use-image";
import type { KonvaEventObject } from "konva/lib/Node";
import { type VttMapLayer } from "@/lib/mock-data";
import { VideoBackground } from "./video-background";

interface MapNodeProps {
  map: VttMapLayer;
  isMaster: boolean;
  isSelected: boolean;
  onClick: (e: KonvaEventObject<MouseEvent | TouchEvent>) => void;
  onDragEnd: (id: string, e: KonvaEventObject<DragEvent>) => void;
  assetCache?: Record<string, string>;
}

export function MapNode({
  map,
  isMaster,
  isSelected,
  onClick,
  onDragEnd,
  assetCache
}: MapNodeProps) {
  const displayUrl = map.url?.startsWith("asset-id:")
    ? (assetCache?.[map.url.replace("asset-id:", "")] || "")
    : (map.url || "");

  const [img, status] = useImage(map.isVideo ? "" : displayUrl, undefined);

  if (map.isVideo) {
    return (
      <Group onClick={onClick} onTap={onClick}>
        <VideoBackground
          src={map.url}
          x={map.x}
          y={map.y}
          scale={map.scale}
          rotation={map.rotation}
          isDraggable={isMaster && isSelected}
          onDragEnd={(e) => onDragEnd(map.id, e)}
        />
        {isMaster && isSelected && (
          <Circle
            x={map.x}
            y={map.y}
            radius={10}
            fill="#fbbf24"
            draggable
            onDragMove={(e) => {
              onDragEnd(map.id, e);
            }}
          />
        )}
      </Group>
    );
  }

  if (status !== "loaded") return null;

  return (
    <KonvaImage
      image={img}
      name="background"
      x={map.x || 0}
      y={map.y || 0}
      scaleX={map.scale || 1}
      scaleY={map.scale || 1}
      rotation={map.rotation || 0}
      draggable={isMaster && isSelected}
      onDragEnd={(e) => onDragEnd(map.id, e)}
      onClick={onClick}
      onTap={onClick}
      stroke={isSelected ? "#fbbf24" : undefined}
      strokeWidth={isSelected ? 2 / (map.scale || 1) : 0}
    />
  );
}
