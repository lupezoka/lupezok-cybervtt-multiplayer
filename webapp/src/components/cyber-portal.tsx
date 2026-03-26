"use client";

import React from "react";
import { useScreenGlitch } from "@/lib/hooks/use-screen-glitch";
import { useCyberPortal } from "@/hooks/use-cyber-portal";

import { CromosView } from "@/components/cromos-view";
import { DashboardView } from "@/components/dashboard-view";
import { HudView } from "@/components/hud-view";
import { LoginView } from "@/components/login-view";
import { SheetView } from "@/components/sheet-view";
import { AbilitiesView } from "@/components/abilities-view";
import { HackOverlay } from "@/components/hack-overlay";
import { HackTerminal } from "@/components/hack-terminal";
import { VttMap } from "@/components/vtt-map";
import { VttAssetsView } from "@/components/vtt-assets-view";

import type { ResourceKey, PlayerSheet } from "@/lib/mock-data";

export function CyberPortal() {
  const {
    view, setView,
    selectedHandle, setSelectedHandle,
    loginHandle, setLoginHandle,
    loginSecret, setLoginSecret,
    activeHandle, setActiveHandle,
    loginError,
    activeHackMsg, setActiveHackMsg,
    profiles, sheets, hudEvents, cromosItems, abilitiesItems, vttState, setVttState,
    isLoaded,
    loginProfile, activeProfile, isAuthenticated, isMaster, selectedSheet,
    connect, logout,
    handleExportBackup, handleImportBackup,
    broadcast,
    assetCache,
    ...mutations
  } = useCyberPortal();

  const screenGlitchRef = useScreenGlitch();

  const shellClass = isAuthenticated
    ? `mx-auto flex min-h-dvh ${view === "map" ? "max-w-[95vw]" : "max-w-7xl"} flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8`
    : "mx-auto flex min-h-dvh max-w-4xl items-center px-4 py-5 sm:px-6 lg:px-8";

  if (!isLoaded) return null;

  return (
    <div ref={screenGlitchRef} className="screen-grid flicker relative min-h-dvh overflow-hidden">
      {/* Scanline horizontal overlay */}
      <div className="scanline-overlay" />

      {/* GM Hack Overlay — covers entire screen when triggered */}
      {activeHackMsg && (
        <HackOverlay
          message={activeHackMsg}
          onClose={() => setActiveHackMsg(null)}
        />
      )}

      {/* Ambient glow blobs */}
      <div className="absolute inset-0 opacity-90 pointer-events-none">
        <div className="absolute left-[-8%] top-12 h-72 w-72 rounded-full bg-[rgba(0,255,0,0.1)] blur-3xl" />
        <div className="absolute right-[-10%] top-24 h-80 w-80 rounded-full bg-[rgba(0,255,0,0.08)] blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[rgba(0,255,0,0.1)] blur-3xl" />
        <div className="scanline absolute inset-y-0 left-[12%] w-[1px] bg-gradient-to-b from-transparent via-[rgba(0,255,0,0.6)] to-transparent" />
        <div className="scanline absolute inset-y-0 right-[16%] w-[1px] bg-gradient-to-b from-transparent via-[rgba(0,255,0,0.4)] to-transparent [animation-delay:1.5s]" />
      </div>

      <div className={`relative ${shellClass}`}>
        {!isAuthenticated ? (
          <LoginView
            loginError={loginError}
            loginHandle={loginHandle}
            loginProfile={loginProfile}
            loginSecret={loginSecret}
            onConnect={connect}
            setLoginHandle={setLoginHandle}
            setLoginSecret={setLoginSecret}
          />
        ) : (
          <>
            <header className="panel crt-frame flex flex-wrap items-center justify-between gap-3 rounded-[24px] px-4 py-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.35em] text-green-300/60"> session </p>
                <p className="glow-text mt-1 text-sm uppercase tracking-[0.2em] text-green-50">
                  {activeProfile?.handle} / {isMaster ? "MASTER" : "PLAYER"}
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-green-300/20 bg-black/60 px-4 py-2 text-[10px] uppercase tracking-[0.35em] text-green-100 transition hover:border-green-300/45 hover:bg-green-950/50"
              > disconnect </button>
            </header>

            <nav className="flex flex-wrap gap-2">
              {isMaster ? (
                <>
                  <NavButton active={view === "dashboard"} label="PAINEL" hint="controle" onClick={() => setView("dashboard")} />
                  <NavButton active={view === "sheet"} label="SHEET" hint="player panel" onClick={() => setView("sheet")} />
                  <NavButton active={view === "hud"} label="HUD" hint="event stream" onClick={() => setView("hud")} />
                  <NavButton active={view === "cromos"} label="CROMOS" hint="catalogo" onClick={() => setView("cromos")} />
                  <NavButton active={view === "abilities"} label="SKILLS" hint="habilidades" onClick={() => setView("abilities")} />
                  <NavButton active={view === "acervo"} label="ACERVO" hint="vtt media" onClick={() => setView("acervo")} />
                  <NavButton active={view === "map"} label="MAPA" hint="vtt" onClick={() => setView("map")} />
                </>
              ) : (
                <>
                  <NavButton active={view === "sheet"} label="SHEET" hint={selectedSheet?.character ?? ""} onClick={() => setView("sheet")} />
                  <NavButton active={view === "cromos"} label="CROMOS" hint="catalogo" onClick={() => setView("cromos")} />
                  <NavButton active={view === "hack"} label="HACK" hint="terminal" onClick={() => setView("hack")} />
                  <NavButton active={view === "map"} label="MAPA" hint="vtt" onClick={() => setView("map")} />
                </>
              )}
            </nav>

            <main className={view === "map" ? "flex-1 min-h-0 flex flex-col" : "grid gap-4"}>
              <PortalViewContent
                view={view}
                isMaster={isMaster}
                sheets={sheets}
                selectedSheet={selectedSheet}
                selectedHandle={selectedHandle}
                activeHandle={activeHandle}
                hudEvents={hudEvents}
                cromosItems={cromosItems}
                abilitiesItems={abilitiesItems}
                vttState={vttState}
                mutations={mutations}
                setVttState={setVttState}
                setView={setView}
                setSelectedHandle={setSelectedHandle}
                logout={logout}
                handleExportBackup={handleExportBackup}
                handleImportBackup={handleImportBackup}
                broadcast={broadcast}
                assetCache={assetCache}
              />
            </main>
          </>
        )}
      </div>
    </div>
  );
}

function PortalViewContent({
  view,
  isMaster,
  sheets,
  selectedSheet,
  selectedHandle,
  activeHandle,
  hudEvents,
  cromosItems,
  abilitiesItems,
  vttState,
  mutations,
  setVttState,
  setView,
  setSelectedHandle,
  logout,
  handleExportBackup,
  handleImportBackup,
  broadcast,
  assetCache,
}: any) {
  switch (view) {
    case "dashboard":
      return isMaster ? (
        <DashboardView
          sheets={sheets}
          onLogout={logout}
          onPickSheet={(sheet: PlayerSheet) => {
            setSelectedHandle(sheet.handle);
            setView("sheet");
          }}
          onPlayerCreate={mutations.onPlayerCreate}
          onPlayerDelete={mutations.onPlayerDelete}
          onExportBackup={handleExportBackup}
          onImportBackup={handleImportBackup}
          onSendHack={mutations.onSendHack}
        />
      ) : null;

    case "sheet":
      return selectedSheet ? (
        <SheetView
          canOpenHud={isMaster}
          cromosItems={cromosItems}
          hudEvents={hudEvents}
          isMaster={isMaster}
          onBack={() => setView(isMaster ? "dashboard" : "sheet")}
          onLogout={logout}
          onOpenHud={() => setView("hud")}
          onOpenCromos={() => setView("cromos")}
          onResourceChange={(resource: ResourceKey, delta: number, allowOverflow?: boolean) =>
            mutations.onResourceChange(selectedHandle, resource, delta, allowOverflow)
          }
          onResetStats={() => mutations.onResetStats(selectedHandle)}
          onStatChange={(key: any, delta: number) => mutations.onStatChange(selectedHandle, key, delta)}
          onSkillChange={(skillName: string, delta: number) =>
            mutations.onSkillChange(selectedHandle, skillName, delta)
          }
          onKnowledgeChange={(knowledgeName: string, acquired: boolean) =>
            mutations.onKnowledgeChange(selectedHandle, knowledgeName, acquired)
          }
          onReputationChange={(key: any, delta: number) =>
            mutations.onReputationChange(selectedHandle, key, delta)
          }
          onCyberwareInstall={(trackingCode: string) =>
            mutations.onCyberwareInstall(selectedHandle, trackingCode)
          }
          onCyberwareRemove={(trackingCode: string) =>
            mutations.onCyberwareRemove(selectedHandle, trackingCode)
          }
          onSheetUpdate={(fields: any) => mutations.onSheetUpdate(selectedHandle, fields)}
          onCreditsChange={(delta: number) => mutations.onCreditsChange(selectedHandle, delta)}
          onInventoryAddItem={(item: any, q: number) => mutations.onInventoryAddItem(selectedHandle, item, q)}
          onInventoryRemoveItem={(code: string, q: number) => mutations.onInventoryRemoveItem(selectedHandle, code, q)}
          onProfileUpdate={(fields: any) => mutations.onProfileUpdate(selectedHandle, fields)}
          activeHandle={activeHandle}
          sheet={selectedSheet}
        />
      ) : null;

    case "hud":
      return isMaster ? (
        <HudView
          hudEvents={hudEvents}
          sheets={sheets}
          onBroadcastEvent={mutations.onBroadcastEvent}
          onSendHack={mutations.onSendHack}
          onLogout={logout}
          onOpenDashboard={() => setView("dashboard")}
          onOpenSheet={() => setView("sheet")}
          sheet={selectedSheet}
        />
      ) : null;

    case "cromos":
      return (
        <CromosView
          items={cromosItems}
          onBack={() => setView(isMaster ? "dashboard" : "sheet")}
          onCreate={mutations.onCromosCreate}
          onUpdate={mutations.onCromosUpdate}
          onDelete={mutations.onCromosDelete}
          readOnly={!isMaster}
        />
      );

    case "abilities":
      return isMaster ? (
        <AbilitiesView
          items={abilitiesItems}
          sheets={sheets}
          onBack={() => setView("dashboard")}
          onCreate={mutations.onAbilityCreate}
          onUpdate={mutations.onAbilityUpdate}
          onDelete={mutations.onAbilityDelete}
          onAssign={mutations.onAbilityAssign}
          onRemove={mutations.onAbilityRemove}
        />
      ) : null;

    case "hack":
      return !isMaster && selectedSheet ? (
        <HackTerminal sheet={selectedSheet} onBroadcastEvent={mutations.onBroadcastEvent} />
      ) : null;

    case "acervo":
      return isMaster ? (
        <VttAssetsView vttState={vttState} onVttUpdate={setVttState} sheets={sheets} />
      ) : null;

    case "map":
      return (
        <VttMap
          isMaster={isMaster}
          handle={selectedSheet?.handle ?? activeHandle ?? "Mestre"}
          vttState={vttState}
          onVttUpdate={setVttState}
          broadcast={broadcast}
          assetCache={assetCache}
        />
      );

    default:
      return null;
  }
}

const NavButton = React.memo(function NavButton({
  active,
  label,
  hint,
  onClick,
}: Readonly<{
  active: boolean;
  label: string;
  hint: string;
  onClick: () => void;
}>) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-full px-4 py-2 text-left transition",
        active
          ? "border border-green-300/40 bg-gradient-to-b from-green-950/95 to-green-900/80 text-green-100 shadow-[0_0_18px_rgba(0,255,0,0.18)]"
          : "border border-green-500/15 bg-black/55 text-green-100/75 hover:border-green-300/45 hover:bg-green-950/50",
      ].join(" ")}
    >
      <span className="block text-[10px] uppercase tracking-[0.4em] opacity-70">{label}</span>
      <span className="mt-1 block text-sm font-medium text-green-50">{hint}</span>
    </button>
  );
});
