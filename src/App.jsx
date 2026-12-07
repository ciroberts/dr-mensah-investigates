import { useEffect, useRef, useState } from "react";
import ConversationDialog from "./components/dialogue/ConversationDialog";
import { intercomDialogue } from "./cases/001-Scandbury/intercomDialogue.js";
import { beginConversation, advanceConversation, completeConversation, validConversation } from "./dialogue/conversationProgress.js";
import PhotoInspection from "./components/inspection/PhotoInspection";
import ReportInspection from "./components/documents/ReportInspection";
import { emptyProgress, readProgress, registerIntake, saveProgress } from "./state/caseProgress";
import EpisodeOpening from "./screens/EpisodeOpening";
import OrganizerScreen from "./screens/OrganizerScreen";
import InvestigationScene from "./scenes/InvestigationScene";
import FieldHud from "./components/FieldHud";
import LocationTitle from "./components/LocationTitle";
import ExteriorAmbience from "./components/audio/ExteriorAmbience";
import { INITIAL_LOCATION_ID, INITIAL_SCENE_ID, getLocation, getScene } from "./cases/001-Scandbury/sceneData";
import "./styles/organizer-transition.css";
import "./styles/scenes.css";

// Decode before animating so the handover never reveals an unloaded image.
async function prepareSceneImage(src) {
  if (!src) return;
  const image = new Image();
  image.src = src;
  let timeout;
  try {
    await Promise.race([image.decode(), new Promise((_, reject) => {
      timeout = setTimeout(() => reject(new Error("Image load timed out")), 10000);
    })]);
  } finally { clearTimeout(timeout); }
}
const CLOSED_IMAGE = "/assets/organizer/organizer-closed.webp";
const ANIMATION_MS = 650;
const TRAVEL_FADE_OUT_MS = 650;
const TRAVEL_FADE_IN_MS = 900;
const TITLE_DELAY_MS = 420;
const TITLE_LIFETIME_MS = 5000;
// One cinematic black curtain for movement and viewpoint turns.
// Fade out 350ms -> remain black 300ms -> fade in 450ms.
const CINEMATIC_FADE_OUT_MS = 350;
const CINEMATIC_BLACK_HOLD_MS = 300;
const CINEMATIC_FADE_IN_MS = 450;
const REDUCED_FADE_OUT_MS = 90;
const REDUCED_BLACK_HOLD_MS = 120;
const REDUCED_FADE_IN_MS = 90;
const FOCUS_AUDIO_LEAD_MS = 95;
const FOCUS_SOUND_IN = "/assets/audio/focus/focus-zoom-in.mp3";
const FOCUS_SOUND_OUT = "/assets/audio/focus/focus-zoom-out.mp3";
// The approved grounds-entry cue is shared by world travel and view changes.
const WORLD_CHANGE_SOUND = "/assets/audio/footsteps/pavement/step-01.mp3";
// Keep decoded/loaded focus cues ready. Creating an Audio object at click time
// can make the sound arrive after a CSS animation has already begun.
const focusSounds = new Map();
function getFocusSound(src) {
  if (!focusSounds.has(src)) {
    const sound = new Audio(src);
    sound.preload = "auto";
    sound.load();
    focusSounds.set(src, sound);
  }
  return focusSounds.get(src);
}
function playEffect(src, volume = 0.5) {
  const sound = src === FOCUS_SOUND_IN || src === FOCUS_SOUND_OUT
    ? getFocusSound(src) : new Audio(src);
  sound.pause();
  sound.currentTime = 0;
  sound.volume = volume;
  sound.play().catch(() => {}); // Audio failures must not interrupt navigation.
}
const HUD_SAFE_PX = 12;
const HUD_WIDTH = 60;
const HUD_HEIGHT = 146;

function clampHud(position) {
  const vw = Math.max(window.innerWidth, 1);
  const vh = Math.max(window.innerHeight, 1);
  const halfW = HUD_WIDTH / 2;
  const halfH = HUD_HEIGHT / 2;
  return {
    x: Math.min((vw - halfW - HUD_SAFE_PX) / vw, Math.max((halfW + HUD_SAFE_PX) / vw, position.x)),
    y: Math.min((vh - halfH - HUD_SAFE_PX) / vh, Math.max((halfH + HUD_SAFE_PX) / vh, position.y)),
  };
}

export default function App() {
  const navigationPending = useRef(false);
  const inspectionHistory = useRef([]);
  const [canInspectBack, setCanInspectBack] = useState(false);
  const [navigationMessage, setNavigationMessage] = useState("");
  const [finishingConversation, setFinishingConversation] = useState(false);
  const [dialogueNotice, setDialogueNotice] = useState("");
  const [progress, setProgress] = useState(() => {
    try { return readProgress(window.localStorage); } catch { return emptyProgress(); }
  });
  const conversation = validConversation(progress.activeConversation, intercomDialogue) ? progress.activeConversation : null;
  const [currentScreen, setCurrentScreen] = useState(progress.openingRead ? "investigation" : "brief");
  const [itemInspection, setItemInspection] = useState(null);
  const sceneImagePlane = useRef(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [currentLocationId, setCurrentLocationId] = useState(!progress.openingRead ? INITIAL_LOCATION_ID : conversation ? "scandbury-mansion" : getScene(progress.locationId, progress.sceneId) ? progress.locationId : INITIAL_LOCATION_ID);
  const [currentSceneId, setCurrentSceneId] = useState(() => {
    if (!progress.openingRead) return INITIAL_SCENE_ID;
    if (conversation) return "gate-close";
    const savedScene = getScene(progress.locationId, progress.sceneId);
    if (!savedScene) return INITIAL_SCENE_ID;
    // Inspection Back history is transient. Resume at the location's main view
    // rather than strand a saved inspection without its return destination.
    return savedScene.allowsWorldTravel ? savedScene.id : getLocation(progress.locationId).initialSceneId;
  });
  const [currentViewId, setCurrentViewId] = useState(progress.locationId === "scandbury-mansion" && progress.flags?.scandburyEntryGranted && (!progress.viewId || progress.viewId === "front") ? "front-open" : progress.viewId || null);
  const [lookTransition, setLookTransition] = useState(null);
  const [movementTransition, setMovementTransition] = useState(null);
  const [discoveredMarkers, setDiscoveredMarkers] = useState(() => new Set(Array.isArray(progress.discoveredMarkers) ? progress.discoveredMarkers : []));
  const [organizerOpen, setOrganizerOpen] = useState(false);
  const [transition, setTransition] = useState("idle");
  const [hudPosition, setHudPosition] = useState(() => progress.hudPosition && Number.isFinite(progress.hudPosition.x) && Number.isFinite(progress.hudPosition.y) ? clampHud(progress.hudPosition) : clampHud({ x: 0.955, y: 0.84 }));
  const [travelCurtainVisible, setTravelCurtainVisible] = useState(false);
  const [travelActive, setTravelActive] = useState(false);
  const [locationTitle, setLocationTitle] = useState(null);
  const [organizerUnread, setOrganizerUnread] = useState(0);
  const [voicePlaying, setVoicePlaying] = useState(false);
  const timer = useRef(null);
  const travelTimers = useRef([]);
  const lookTimers = useRef([]);
  const movementTimers = useRef([]);
  const focusTimers = useRef([]);

  useEffect(() => () => {
    clearTimeout(timer.current);
    travelTimers.current.forEach(clearTimeout);
    lookTimers.current.forEach(clearTimeout);
    movementTimers.current.forEach(clearTimeout);
    focusTimers.current.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    getFocusSound(FOCUS_SOUND_IN);
    getFocusSound(FOCUS_SOUND_OUT);
  }, []);

  useEffect(() => {
    const keepHudVisible = () => setHudPosition((current) => clampHud(current));
    keepHudVisible();
    window.addEventListener("resize", keepHudVisible);
    return () => window.removeEventListener("resize", keepHudVisible);
  }, []);

  useEffect(() => {
    try {
      setSaveFailed(!saveProgress(window.localStorage, {
        ...progress, locationId: currentLocationId, sceneId: currentSceneId,
        viewId: currentViewId, hudPosition, discoveredMarkers: [...discoveredMarkers],
      }));
    } catch { setSaveFailed(true); }
  }, [progress, currentLocationId, currentSceneId, currentViewId, discoveredMarkers, hudPosition]);

  const beginAssignment = () => {
    setProgress((current) => ({ ...current, openingRead: true }));
    setCurrentScreen("investigation");
  };

  const closeOrganizer = () => {
    if (transition !== "idle" || !organizerOpen || travelActive) return;
    setTransition("closing");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setOrganizerOpen(false);
      setTransition("idle");
    }, ANIMATION_MS);
  };

  const openOrganizer = () => {
    if (conversation || itemInspection || transition !== "idle" || organizerOpen || travelActive || navigationPending.current || movementTransition || lookTransition) return;
    setTransition("opening");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setOrganizerOpen(true);
      setTransition("idle");
    }, ANIMATION_MS);
  };

  const handleTravel = (locationId, arrivalPoint) => {
    const destination = getLocation(locationId);
    if (conversation || itemInspection || !destination || travelActive || navigationPending.current || movementTransition || lookTransition || !progress.discoveredLocationIds.includes(locationId)) return;

    const destinationSceneId = arrivalPoint?.sceneId || destination.initialSceneId;
    const destinationScene = getScene(destination.id, destinationSceneId);

    // Pear may still display the current property for reference, but selecting
    // the arrival point for the scene we are already standing in is not travel.
    // Do not replay the fade/title sequence or fake a journey.
    if (destination.id === currentLocationId && destinationSceneId === currentSceneId) return;

    inspectionHistory.current = [];
    setCanInspectBack(false);
    travelTimers.current.forEach(clearTimeout);
    travelTimers.current = [];
    setLocationTitle(null);
    setTravelActive(true);
    setTravelCurtainVisible(true);
    travelTimers.current.push(setTimeout(() => playEffect(WORLD_CHANGE_SOUND, .37), 120));

    // Travel begins from the map. Put the organizer away beneath the fade rather
    // than showing the normal organizer-to-HUD stow animation during the cut.
    setOrganizerOpen(false);
    setTransition("idle");

    travelTimers.current.push(setTimeout(() => {
      setCurrentLocationId(destination.id);
      setCurrentSceneId(destinationSceneId);
      setCurrentViewId(destination.id === "scandbury-mansion" && destinationSceneId === "exterior" && progress.flags?.scandburyEntryGranted ? "front-open" : destinationScene?.initialViewId || null);
      setLookTransition(null);
      setTravelCurtainVisible(false);

      travelTimers.current.push(setTimeout(() => {
        setTravelActive(false);
      }, TRAVEL_FADE_IN_MS));

      if (destinationScene?.locationTitle) {
        travelTimers.current.push(setTimeout(() => {
          setLocationTitle(destinationScene.locationTitle);
          travelTimers.current.push(setTimeout(() => setLocationTitle(null), TITLE_LIFETIME_MS));
        }, TITLE_DELAY_MS));
      }
    }, TRAVEL_FADE_OUT_MS));
  };

  const discoverMarker = (markerId) => {
    setDiscoveredMarkers((current) => {
      if (current.has(markerId)) return current;
      const next = new Set(current);
      next.add(markerId);
      return next;
    });
  };

  const activateSceneMarker = async (marker) => {
    if (conversation || itemInspection || navigationPending.current || movementTransition || lookTransition || travelActive) return;
    if (marker.id === "scandbury-intercom") {
      playEffect("/assets/audio/intercom/call-buzzer.wav", 0.65);
      setNavigationMessage("");
      setDialogueNotice("");
      setProgress((current) => beginConversation(current, intercomDialogue));
      return;
    }
    if (marker.action === "inspection-back") {
      const previous = inspectionHistory.current.at(-1);
      if (!previous || previous.locationId !== currentLocationId) return;
      marker = { ...marker, targetSceneId: previous.sceneId, targetViewId: previous.viewId,
        transition: { type: "inspect", direction: "backward" }, returning: true };
    }
    const commitInspectionHistory = () => {
      if (marker.returning) inspectionHistory.current.pop();
      else inspectionHistory.current.push({ locationId: currentLocationId, sceneId: currentSceneId, viewId: currentViewId });
      setCanInspectBack(inspectionHistory.current.length > 0);
    };
    setNavigationMessage("");
    if (!marker.targetSceneId || movementTransition || lookTransition || travelActive || focusTimers.current.length) return;
    const nextScene = getScene(currentLocationId, marker.targetSceneId);
    const currentScene = getScene(currentLocationId, currentSceneId);
    if (!nextScene) return;

    // Readable items use a shared detail surface. Keep the approach scene intact
    // underneath; closing reverses the surface itself, without a second zoom.
    if (["document", "photograph"].includes(nextScene.inspection) && !marker.returning) {
      if (nextScene.inspection === "document" && !nextScene.document) {
        setNavigationMessage("This document is not yet available.");
        return;
      }
      if (nextScene.inspection === "photograph" && !nextScene.detailImage) {
        setNavigationMessage("This photograph is not yet available.");
        return;
      }
      navigationPending.current = true;
      if (nextScene.inspection === "photograph") {
        setNavigationMessage("Loading photograph…");
        try { await prepareSceneImage(nextScene.detailImage); }
        catch { navigationPending.current = false; setNavigationMessage("Could not load this photograph. Please try again."); return; }
        setNavigationMessage("");
      }
      playEffect(FOCUS_SOUND_IN, 0.52);
      focusTimers.current.push(setTimeout(() => {
        setItemInspection(nextScene.inspection === "photograph" ? {
          kind: "photograph", source: "scene",
          closeLabel: currentLocationId === "investigator-desk" ? "Return to desk" : "Return to investigation",
          photo: { src: nextScene.detailImage, alt: nextScene.detailAlt, caption: nextScene.detailCaption },
        } : {
          kind: "document", source: "scene",
          closeLabel: currentLocationId === "investigator-desk" ? "Return to desk" : "Return to investigation",
          report: progress.documents[nextScene.document.id] || nextScene.document,
          unlockLocationId: nextScene.unlockLocationId,
          approach: nextScene.documentApproach,
        });
        navigationPending.current = false;
        focusTimers.current = [];
      }, FOCUS_AUDIO_LEAD_MS));
      return;
    }

    // Close inspection stays immediate, with one precise mechanical cue in each direction.
    if ((nextScene.fullImagePlane || currentScene?.fullImagePlane) && Boolean(nextScene.focus || currentScene?.focus)) {
      navigationPending.current = true;
      if (nextScene.focus && nextScene.photographSurface?.high) {
        try { await prepareSceneImage(nextScene.photographSurface.high); } catch { /* the desk print remains available */ }
      }
      if (nextScene.detailPatch?.src) {
        // A missing detail plate still permits the original optical inspection.
        try { await prepareSceneImage(nextScene.detailPatch.src); } catch { /* base artwork remains available */ }
      }
      // Sound starts on activation; visuals follow just behind it so the
      // mechanical cue leads the lens movement rather than chasing it.
      playEffect(nextScene.focus ? FOCUS_SOUND_IN : FOCUS_SOUND_OUT, nextScene.focus ? 0.52 : 0.46);
      navigationPending.current = true;
      focusTimers.current.push(setTimeout(() => {
        commitInspectionHistory();
        navigationPending.current = false;
        setCurrentSceneId(marker.targetSceneId);
        setCurrentViewId(marker.targetViewId ?? (marker.targetSceneId === "exterior" && progress.flags?.scandburyEntryGranted ? "front-open" : nextScene.initialViewId) ?? null);
        focusTimers.current = [];
      }, FOCUS_AUDIO_LEAD_MS));
      return;
    }

    // Inspect a separate high-detail plate; retain the view we approached from.
    if (marker.transition?.type === "inspect") {
      const returning = Boolean(marker.returning);
      const targetViewId = marker.targetViewId === "front" && progress.flags?.scandburyEntryGranted ? "front-open" : marker.targetViewId ?? nextScene.initialViewId ?? null;
      const targetImage = nextScene.views?.[targetViewId]?.image || nextScene.image;
      navigationPending.current = true;
      setNavigationMessage("Loading view…");
      try { await prepareSceneImage(targetImage); }
      catch { navigationPending.current = false; setNavigationMessage("Could not load this view. Please try again."); return; }
      setNavigationMessage("");
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      const duration = reduced ? 180 : 340;
      playEffect(returning ? FOCUS_SOUND_OUT : FOCUS_SOUND_IN, 0.46);
      setMovementTransition({ type: reduced ? "inspect-fade" : returning ? "inspect-out" : "inspect-in", targetImage, duration,
        originX: marker.transition.originX ?? 50, originY: marker.transition.originY ?? 54 });
      movementTimers.current.push(setTimeout(() => {
        commitInspectionHistory();
        setCurrentSceneId(marker.targetSceneId);
        setCurrentViewId(targetViewId);
        setMovementTransition(null);
        navigationPending.current = false;
        movementTimers.current = [];
      }, duration));
      return;
    }

    const motion = marker.transition?.type;
    // Non-travel object interactions retain immediate scene swaps.
    if (motion !== "warp" && motion !== "walk") {
      playEffect(WORLD_CHANGE_SOUND, .37);
      setCurrentSceneId(marker.targetSceneId);
      setCurrentViewId(nextScene.initialViewId || null);
      return;
    }

    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      navigationPending.current = true;
      setNavigationMessage("Loading view…");
      const targetImage = nextScene.views?.[nextScene.initialViewId]?.image || nextScene.image;
      try { await prepareSceneImage(targetImage); }
      catch { navigationPending.current = false; setNavigationMessage("Could not load this view. Please try again."); return; }
      setNavigationMessage("");
      const duration = 620;
      setMovementTransition({ type: marker.transition?.direction === "backward" ? "pull" : "push", targetImage, duration,
        originX: marker.transition?.originX ?? 50, originY: marker.transition?.originY ?? 54 });
      const footstep = WORLD_CHANGE_SOUND;
      movementTimers.current.push(setTimeout(() => playEffect(footstep, 0.37), 120));
      movementTimers.current.push(setTimeout(() => {
        setCurrentSceneId(marker.targetSceneId);
        setCurrentViewId(nextScene.initialViewId || null);
        setMovementTransition(null);
        navigationPending.current = false;
        movementTimers.current = [];
      }, duration));
      return;
    }

    movementTimers.current.forEach(clearTimeout);
    movementTimers.current = [];
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const fadeOut = reducedMotion ? REDUCED_FADE_OUT_MS : CINEMATIC_FADE_OUT_MS;
    const hold = reducedMotion ? REDUCED_BLACK_HOLD_MS : CINEMATIC_BLACK_HOLD_MS;
    const fadeIn = reducedMotion ? REDUCED_FADE_IN_MS : CINEMATIC_FADE_IN_MS;
    setMovementTransition({ type: "fade", fadeOut, hold, fadeIn });

    const footstep = WORLD_CHANGE_SOUND;
    // Step sounds belong to physical movement only, not left/right looking.
    movementTimers.current.push(setTimeout(() => playEffect(footstep, 0.37), Math.round(fadeOut * 0.55)));
    // Swap the underlying photograph when the black curtain is fully opaque.
    movementTimers.current.push(setTimeout(() => {
      setCurrentSceneId(marker.targetSceneId);
      setCurrentViewId(nextScene.initialViewId || null);
    }, fadeOut + Math.round(hold / 2)));
    movementTimers.current.push(setTimeout(() => {
      setMovementTransition(null);
      movementTimers.current = [];
    }, fadeOut + hold + fadeIn));
  };

  const preloadView = (targetViewId) => {
    const currentScene = getScene(currentLocationId, currentSceneId);
    const targetImage = currentScene?.views?.[targetViewId]?.image;
    if (!targetImage) return;
    const image = new Image();
    image.decoding = "async";
    image.src = targetImage;
  };

  const handleLook = async (direction, targetViewId) => {
    if (targetViewId === "front" && progress.flags?.scandburyEntryGranted) targetViewId = "front-open";
    if (conversation || navigationPending.current || itemInspection || !targetViewId || movementTransition || lookTransition || travelActive || organizerVisible) return;
    const currentScene = getScene(currentLocationId, currentSceneId);
    if (!currentScene?.views?.[targetViewId]) return;

    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      navigationPending.current = true;
      setNavigationMessage("Loading view…");
      try { await prepareSceneImage(currentScene.views[targetViewId].image); }
      catch { navigationPending.current = false; setNavigationMessage("Could not load this view. Please try again."); return; }
      setNavigationMessage("");
      setLookTransition({ direction, targetViewId });
      lookTimers.current.push(setTimeout(() => playEffect(WORLD_CHANGE_SOUND, .37), 120));
      lookTimers.current.push(setTimeout(() => {
        setCurrentViewId(targetViewId);
        setLookTransition(null);
        navigationPending.current = false;
        lookTimers.current = [];
      }, 340));
      return;
    }

    movementTimers.current.forEach(clearTimeout);
    movementTimers.current = [];
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const fadeOut = reducedMotion ? REDUCED_FADE_OUT_MS : CINEMATIC_FADE_OUT_MS;
    const hold = reducedMotion ? REDUCED_BLACK_HOLD_MS : CINEMATIC_BLACK_HOLD_MS;
    const fadeIn = reducedMotion ? REDUCED_FADE_IN_MS : CINEMATIC_FADE_IN_MS;
    setMovementTransition({ type: "fade", fadeOut, hold, fadeIn });
    movementTimers.current.push(setTimeout(() => playEffect(WORLD_CHANGE_SOUND, .37), Math.round(fadeOut * .55)));
    movementTimers.current.push(setTimeout(() => {
      setCurrentViewId(targetViewId);
    }, fadeOut + Math.round(hold / 2)));
    movementTimers.current.push(setTimeout(() => {
      setMovementTransition(null);
      movementTimers.current = [];
    }, fadeOut + hold + fadeIn));
  };

  const finishConversation = async (expectedNodeId) => {
    const node = conversation && intercomDialogue.nodes[conversation.nodeId];
    if (!node?.outcome || expectedNodeId !== conversation.nodeId || navigationPending.current) return;
    const next = completeConversation(progress, intercomDialogue, expectedNodeId);
    if (next === progress) return;
    navigationPending.current = true;
    setFinishingConversation(true);
    setDialogueNotice("");
    const targetView = next.flags?.scandburyEntryGranted ? "front-open" : "front";
    try { await prepareSceneImage(getScene("scandbury-mansion", "exterior").views[targetView].image); }
    catch {
      navigationPending.current = false;
      setFinishingConversation(false);
      setDialogueNotice("The view could not be loaded. Please try again.");
      return;
    }
    setFinishingConversation(false);
    setProgress(next);
    setNavigationMessage("Investigator’s note added to collab ✦ notes.");
    inspectionHistory.current = [];
    setCanInspectBack(false);
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const fadeOut = reduced ? 90 : 220, hold = reduced ? 0 : 300, fadeIn = reduced ? 90 : 320;
    navigationPending.current = true;
    setMovementTransition({ type: "fade", fadeOut, hold, fadeIn });
    movementTimers.current.push(setTimeout(() => playEffect(WORLD_CHANGE_SOUND, .37), Math.round(fadeOut * .55)));
    movementTimers.current.push(setTimeout(() => {
      setCurrentSceneId("exterior");
      setCurrentViewId(next.flags?.scandburyEntryGranted ? "front-open" : "front");
    }, fadeOut + hold / 2));
    movementTimers.current.push(setTimeout(() => {
      setMovementTransition(null);
      navigationPending.current = false;
      movementTimers.current = [];
    }, fadeOut + hold + fadeIn));
  };

  // Prototype-only hidden return. Set VITE_ENABLE_TEST_SHORTCUTS=false to disable.
  useEffect(() => {
    if (import.meta.env.VITE_ENABLE_TEST_SHORTCUTS === "false") return;
    const returnToDesk = (event) => {
      if (event.code !== "KeyD" || !event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (event.target.closest?.('input, textarea, [contenteditable="true"]')) return;
      if (currentScreen !== "investigation" || conversation || itemInspection || travelActive || movementTransition || lookTransition || navigationPending.current || transition !== "idle") return;
      event.preventDefault();
      setOrganizerOpen(false);
      inspectionHistory.current = [];
      setCanInspectBack(false);
      const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      const fadeOut = reduced ? 90 : 220, hold = reduced ? 0 : 300, fadeIn = reduced ? 90 : 320;
      navigationPending.current = true;
      setMovementTransition({ type: "fade", fadeOut, hold, fadeIn });
      movementTimers.current.push(setTimeout(() => playEffect(WORLD_CHANGE_SOUND, .37), 120));
      movementTimers.current.push(setTimeout(() => {
        setCurrentLocationId(INITIAL_LOCATION_ID);
        setCurrentSceneId(INITIAL_SCENE_ID);
        setCurrentViewId(null);
      }, fadeOut + hold / 2));
      movementTimers.current.push(setTimeout(() => { setMovementTransition(null); navigationPending.current = false; movementTimers.current = []; }, fadeOut + hold + fadeIn));
    };
    window.addEventListener("keydown", returnToDesk);
    return () => window.removeEventListener("keydown", returnToDesk);
  }, [currentScreen, conversation, itemInspection, travelActive, movementTransition, lookTransition, transition]);

  const scene = getScene(currentLocationId, currentSceneId);
  const organizerVisible = organizerOpen && transition !== "closing";
  const canWorldTravel = Boolean(scene?.allowsWorldTravel);

  return (
    <>
    {currentScreen === "brief" && <EpisodeOpening onBegin={beginAssignment} />}
    <div className={`investigation-shell${currentScreen === "brief" ? " investigation-shell--opening" : ""}`} inert={currentScreen === "brief"} aria-hidden={currentScreen === "brief"}>
      <div className={`investigation-world${organizerVisible ? " investigation-world--organizer-open" : ""}`}>
        <InvestigationScene
          scene={scene}
          imagePlaneRef={sceneImagePlane}
          viewId={currentViewId || scene?.initialViewId || null}
          lookTransition={lookTransition}
          movementTransition={movementTransition}
          onLook={handleLook}
          onLookIntent={preloadView}
          discoveredMarkers={discoveredMarkers}
          onDiscoverMarker={discoverMarker}
          onMarkerActivate={activateSceneMarker}
          canGoBack={canInspectBack}
          onBack={() => activateSceneMarker({ action: "inspection-back" })}
        />
      </div>

      <div className={`organizer-layer ${organizerVisible ? "organizer-layer--visible" : ""}`}>
        <OrganizerScreen
          isVisible={organizerVisible}
          onClose={closeOrganizer}
          onTravel={handleTravel}
          canWorldTravel={canWorldTravel}
          currentLocationId={currentLocationId}
          currentSceneId={currentSceneId}
          onUnreadChange={setOrganizerUnread}
          documents={Object.values(progress.documents)}
          conversationNotes={progress.conversationNotes ?? []}
          discoveredLocationIds={progress.discoveredLocationIds}
        />
      </div>

      {transition !== "idle" && !travelActive && (
        <img
          className={`organizer-flying organizer-flying--${transition}`}
          src={CLOSED_IMAGE}
          alt=""
          aria-hidden="true"
          style={{ "--dock-x": `${hudPosition.x * 100}vw`, "--dock-y": `${hudPosition.y * 100}vh` }}
        />
      )}

      {!organizerOpen && transition === "idle" && !travelActive && (
        <FieldHud
          position={hudPosition}
          onPositionChange={(position) => { if (!conversation && !itemInspection && transition === "idle" && !travelActive) setHudPosition(clampHud(position)); }}
          onOpenOrganizer={openOrganizer}
          unreadCount={organizerUnread}
        />
      )}

      {locationTitle && !organizerVisible && (
        <LocationTitle key={`${locationTitle.title}-${currentSceneId}`} {...locationTitle} />
      )}




      {itemInspection?.kind === "document" && <ReportInspection
        report={itemInspection.report}
        approach={itemInspection.approach}
        approachTarget={sceneImagePlane}
        world={itemInspection.source === "scene"}
        closeLabel={itemInspection.closeLabel}
        onCloseStart={() => { if (itemInspection.source === "scene") playEffect(FOCUS_SOUND_OUT, 0.46); }}
        onClose={() => {
          if (itemInspection.unlockLocationId) {
            setProgress((current) => registerIntake(current, itemInspection.report, itemInspection.unlockLocationId));
          }
          setItemInspection(null);
        }}
      />}
      {itemInspection?.kind === "photograph" && <PhotoInspection
        photo={itemInspection.photo}
        closeLabel={itemInspection.closeLabel}
        onCloseStart={() => playEffect(FOCUS_SOUND_OUT, 0.46)}
        onClose={() => setItemInspection(null)}
      />}
      {conversation && <ConversationDialog definition={intercomDialogue} active={conversation} onPlaybackChange={setVoicePlaying} busy={finishingConversation} notice={dialogueNotice}
        onAdvance={(nodeId, choiceId) => setProgress((current) => advanceConversation(current, intercomDialogue, nodeId, choiceId))}
        onComplete={finishConversation} />}
      {saveFailed && <p className="progress-save-notice" role="status">Local saving is unavailable. Case records remain available for this session, but may not survive a reload.</p>}
      {navigationMessage && <div className="transition-status" role="status">{navigationMessage}</div>}

    </div>
    <ExteriorAmbience active={currentScreen === "investigation" && currentLocationId === "scandbury-mansion" && ["exterior", "gate-close", "inside-gate", "central-palm"].includes(currentSceneId)} voicePlaying={voicePlaying} />
    {/* Keep the shared travel curtain mounted across scene changes. */}
    <div className={`travel-curtain${travelCurtainVisible ? " travel-curtain--visible" : ""}`} aria-hidden="true" />
    </>
  );
}
