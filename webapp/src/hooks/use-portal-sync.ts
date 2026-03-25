"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { 
  type LoginProfile, 
  type PlayerSheet, 
  type HudEvent, 
  type CromosEntry, 
  type Ability, 
  type VttState 
} from "@/lib/mock-data";
import { extractAssets, syncAssetsWithServer } from "@/lib/assets";
import { supabase } from "@/lib/supabase";
import { RealtimeChannel } from "@supabase/supabase-js";

interface SyncState {
  profiles: LoginProfile[];
  sheets: PlayerSheet[];
  hudEvents: HudEvent[];
  cromosItems: CromosEntry[];
  abilitiesItems: Ability[];
  vttState: VttState;
}

interface UsePortalSyncProps extends SyncState {
  isLoaded: boolean;
  sessionId: string;
  setProfiles: React.Dispatch<React.SetStateAction<LoginProfile[]>>;
  setSheets: React.Dispatch<React.SetStateAction<PlayerSheet[]>>;
  setHudEvents: React.Dispatch<React.SetStateAction<HudEvent[]>>;
  setCromosItems: React.Dispatch<React.SetStateAction<CromosEntry[]>>;
  setAbilitiesItems: React.Dispatch<React.SetStateAction<Ability[]>>;
  setVttState: React.Dispatch<React.SetStateAction<VttState>>;
  onMessage?: (msg: any) => void;
  channelRef: React.MutableRefObject<RealtimeChannel | null>;
}

export function usePortalSync({
  isLoaded,
  sessionId,
  profiles,
  sheets,
  hudEvents,
  cromosItems,
  abilitiesItems,
  vttState,
  setProfiles,
  setSheets,
  setHudEvents,
  setCromosItems,
  setAbilitiesItems,
  setVttState,
  onMessage,
  channelRef,
}: UsePortalSyncProps) {
  const [serverSynced, setServerSynced] = useState(false);
  const syncedAssetIds = useRef<Set<string>>(new Set());

  // 1. Initial Sync
  useEffect(() => {
    if (!sessionId) return;
    const fetchSync = fetch(`/api/sync?session=${sessionId}`).then(r => r.json());
    const fetchAssets = fetch('/api/assets').then(r => r.json()).catch(() => ({}));

    Promise.all([fetchSync, fetchAssets])
      .then(([data, assetsData]) => {
        if (!data.empty && !data.error && data.sheets && data.profiles) {
          const updatedVttState = data.vttState ? { ...data.vttState } : null;
          if (updatedVttState) {
            const revive = (val: string | undefined): string | undefined => {
              if (val?.startsWith('http') || val?.startsWith('/uploads')) return val;
              if (val?.startsWith('asset-id:')) {
                const id = val.replace('asset-id:', '');
                return assetsData[id] || val;
              }
              return val;
            };

            const reviveState = (obj: any) => {
              if (!obj || typeof obj !== 'object') return;
              if (Array.isArray(obj)) {
                obj.forEach(item => reviveState(item));
              } else {
                if ('imageSrc' in obj) obj.imageSrc = revive(obj.imageSrc);
                if ('url' in obj) obj.url = revive(obj.url);
                if ('bgUrl' in obj) obj.bgUrl = revive(obj.bgUrl);

                const isInvalid = (v: any) => v === undefined || v === null || isNaN(v) || !isFinite(v);
                if ('size' in obj && isInvalid(obj.size)) obj.size = 60;
                if ('scale' in obj && (isInvalid(obj.scale) || obj.scale <= 0)) obj.scale = 1;
                if ('rotation' in obj && isInvalid(obj.rotation)) obj.rotation = 0;
                if ('x' in obj && isInvalid(obj.x)) obj.x = 100;
                if ('y' in obj && isInvalid(obj.y)) obj.y = 100;

                Object.values(obj).forEach(val => {
                  if (val && typeof val === 'object') reviveState(val);
                });
              }
            };
            reviveState(updatedVttState);

            const collectSyncedIds = (obj: any) => {
              if (!obj || typeof obj !== 'object') return;
              if (Array.isArray(obj)) {
                obj.forEach(item => collectSyncedIds(item));
              } else {
                if (obj.id && obj.imageSrc && obj.imageSrc.startsWith('asset-id:')) {
                  syncedAssetIds.current.add(obj.id);
                }
                Object.values(obj).forEach(val => {
                  if (val && typeof val === 'object') collectSyncedIds(val);
                });
              }
            };
            collectSyncedIds(data.vttState);

            setVttState(updatedVttState);
          }

          setSheets(data.sheets);
          setProfiles(data.profiles);
          setHudEvents(data.hudEvents);
          setCromosItems(data.cromosItems);
          if (data.abilitiesItems) setAbilitiesItems(data.abilitiesItems);
        }
      })
      .catch((err) => console.log("Supabase sync API unavailable.", err))
      .finally(() => setServerSynced(true));
  }, [setSheets, setProfiles, setHudEvents, setCromosItems, setAbilitiesItems, setVttState, sessionId]);

  const lastPayloadStrRef = useRef<string>("");

  // 2. Heartbeat Sync (Backup persistence)
  useEffect(() => {
    if (!isLoaded || !serverSynced || !sessionId) return;
    const timer = setTimeout(async () => {
      const payloadObj = {
        sheets,
        profiles,
        hudEvents,
        cromosItems,
        abilitiesItems,
        vttState
      };

      const payloadStr = JSON.stringify(payloadObj);
      
      if (payloadStr === lastPayloadStrRef.current) {
        return;
      }

      lastPayloadStrRef.current = payloadStr;

      const { stripped: strippedVttState, map: assetsMap } = extractAssets(vttState);
      
      if (Object.keys(assetsMap).length > 0) {
        await syncAssetsWithServer(assetsMap);
      }

      const syncPayload = {
        ...payloadObj,
        vttState: strippedVttState
      };

      fetch(`/api/sync?session=${sessionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(syncPayload)
      }).catch((err) => console.error("Sync error:", err));
    }, 10000); // 10s heartbeat for Supabase is enough as we have Realtime
    return () => clearTimeout(timer);
  }, [sheets, profiles, hudEvents, cromosItems, abilitiesItems, vttState, isLoaded, serverSynced, sessionId]);

  // 3. Supabase Realtime
  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  const broadcast = useCallback((msg: Record<string, unknown>) => {
    if (channelRef.current) {
      channelRef.current.send({
        type: 'broadcast',
        event: 'mesa-update',
        payload: msg
      });
    }
  }, [channelRef]);

  useEffect(() => {
    if (!sessionId) return;
    const channel = supabase.channel(`mesa-${sessionId}`, {
      config: {
        broadcast: { self: false }
      }
    });

    channel
      .on('broadcast', { event: 'mesa-update' }, ({ payload }) => {
        if (onMessageRef.current) onMessageRef.current(payload);
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log(`Conectado ao Supabase Realtime (Session: ${sessionId})`);
        }
      });

    channelRef.current = channel;

    return () => {
      channel.unsubscribe();
      channelRef.current = null;
    };
  }, [channelRef, sessionId]);

  return { broadcast, channelRef, serverSynced };
}
