"use client";

import React, { useState, useRef, useEffect } from "react";
import { Image as KonvaImage } from "react-konva";
import Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";

interface VideoBackgroundProps {
  src: string;
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  isDraggable?: boolean;
  onDragEnd?: (e: KonvaEventObject<DragEvent>) => void;
}

export function VideoBackground({ 
  src, 
  x = 0, 
  y = 0, 
  scale = 1, 
  rotation = 0, 
  isDraggable = false, 
  onDragEnd 
}: VideoBackgroundProps) {
  const imageRef = useRef<Konva.Image>(null);
  const [videoObj, setVideoObj] = useState<HTMLVideoElement | null>(null);

  useEffect(() => {
    let unmounted = false;
    const vid = document.createElement("video");
    vid.src = src;
    vid.loop = true;
    vid.muted = true;
    vid.autoplay = true;
    vid.playsInline = true;
    vid.style.position = "absolute";
    vid.style.opacity = "0";
    vid.style.pointerEvents = "none";
    vid.style.width = "1px";
    vid.style.height = "1px";

    if (!src.startsWith("blob:") && !src.startsWith("data:")) {
      vid.crossOrigin = "anonymous";
    }

    document.body.appendChild(vid);

    const handleCanPlay = () => {
      if (unmounted) return;
      setVideoObj(vid);

      const playPromise = vid.play();
      if (playPromise !== undefined) {
        playPromise.catch((e) => console.error("VTT Video Play Error:", e));
      }
    };

    vid.addEventListener("canplay", handleCanPlay);

    return () => {
      unmounted = true;
      vid.removeEventListener("canplay", handleCanPlay);
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
      if (vid.parentNode) document.body.removeChild(vid);
    };
  }, [src]);

  useEffect(() => {
    if (!videoObj) return;

    let animFrame: number;
    const drawFrame = () => {
      if (imageRef.current) {
        imageRef.current.getLayer()?.batchDraw();
      }
      animFrame = requestAnimationFrame(drawFrame);
    };

    drawFrame();

    return () => cancelAnimationFrame(animFrame);
  }, [videoObj]);

  if (!videoObj) {
    return null;
  }

  return (
    <KonvaImage
      ref={imageRef}
      image={videoObj}
      name="background"
      x={x}
      y={y}
      scaleX={scale}
      scaleY={scale}
      rotation={rotation}
      draggable={isDraggable}
      onDragEnd={onDragEnd}
    />
  );
}
