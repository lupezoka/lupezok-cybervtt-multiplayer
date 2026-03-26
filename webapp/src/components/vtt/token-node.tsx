"use client";

import React from "react";
import { Circle, Text, Group, Image as KonvaImage } from "react-konva";
import useImage from "use-image";
import type { KonvaEventObject } from "konva/lib/Node";
import { type VttToken } from "@/lib/mock-data";

interface TokenNodeProps {
  token: VttToken;
  isMaster: boolean;
  currentHandle: string;
  isSelected?: boolean;
  onClick: () => void;
  onDragEnd: (id: string, e: KonvaEventObject<DragEvent>) => void;
  onTokenDelete: (id: string) => void;
  assetCache?: Record<string, string>;
}

export function TokenNode({ token, isMaster, currentHandle, isSelected, onClick, onDragEnd, assetCache }: TokenNodeProps) {
  const displayUrl = token.imageSrc?.startsWith("asset-id:") 
    ? (assetCache?.[token.imageSrc.replace("asset-id:", "")] || "")
    : (token.imageSrc || "");
    
  const [img] = useImage(displayUrl, undefined);

  return (
    <Group
      x={token.x || 100}
      y={token.y || 100}
      rotation={token.rotation || 0}
      draggable={isMaster || token.ownerHandle === currentHandle}
      onClick={(e) => {
        e.cancelBubble = true;
        onClick();
      }}
      onTap={(e) => {
        e.cancelBubble = true;
        onClick();
      }}
      onDragEnd={(e) => onDragEnd(token.id, e)}
    >
      {/* Fallback circle if no image exists OR Selection highlight if image exists */}
      {!img ? (
        <Circle
          radius={(token.size || 48) / 2}
          fill={token.color || "#3b82f6"}
          stroke={isSelected ? "#fff" : token.color || "#3b82f6"}
          strokeWidth={isSelected ? 3 : 1}
          shadowColor={token.color || "#3b82f6"}
          shadowBlur={isSelected ? 10 : 2}
          shadowOpacity={0.8}
          shadowOffset={{ x: 2, y: 2 }}
        />
      ) : (
        // When there is an image, we only show a selection ring if selected
        isSelected && (
          <Circle
            radius={(token.size || 48) / 2 + 2}
            stroke="#fff"
            strokeWidth={2}
            dash={[5, 5]}
            shadowColor="#000"
            shadowBlur={5}
          />
        )
      )}

      {/* If it has an image, render it directly (no clipping) */}
      {img && (
        <KonvaImage
          image={img}
          x={-((token.size || 48) / 2)}
          y={-((token.size || 48) / 2)}
          width={token.size || 48}
          height={token.size || 48}
          shadowColor={isSelected ? "#00ff88" : "black"}
          shadowBlur={isSelected ? 10 : 2}
          shadowOpacity={isSelected ? 1 : 0.5}
        />
      )}

      {/* Label Box - Now BELOW the image - EXPANDED WIDTH */}
      {isSelected && (
        <Text
          text={token.label}
          fontSize={Math.max(10, (token.size || 48) / 5)}
          fontFamily="monospace"
          fontStyle="bold"
          fill="#ffffff"
          x={-150} // Centered width/2
          y={(token.size || 48) / 2 + 5}
          width={300} // Much wider than token
          align="center"
          shadowColor="black"
          shadowBlur={4}
        />
      )}
    </Group>
  );
}
