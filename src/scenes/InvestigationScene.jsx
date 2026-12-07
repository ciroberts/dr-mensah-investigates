import { useEffect, useId, useRef, useState } from "react";
import PhotographSurface from "./PhotographSurface";
import SceneMarker from "../components/SceneMarker";
import LookInteractionPoint from "../components/LookInteractionPoint";

function MotionPlate({ plate, paused }) {
  const videoRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches || false);
  useEffect(() => {
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(Boolean(preference?.matches));
    preference?.addEventListener("change", update);
    return () => preference?.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (paused || reduced || failed) video.pause();
    else video.play().catch(() => setFailed(true));
  }, [paused, reduced, failed]);
  if (failed || reduced) return null;
  return <video ref={videoRef} className="scene-motion-plate" src={plate.src}
    muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1}
    onCanPlay={() => setReady(true)} onError={() => setFailed(true)}
    style={{ opacity: ready && !paused ? (plate.opacity ?? 0.34) : 0,
      ...(plate.maskImage ? { maskImage: `url("${plate.maskImage}")`, WebkitMaskImage: `url("${plate.maskImage}")`, maskSize: "cover", WebkitMaskSize: "cover", maskPosition: "center", WebkitMaskPosition: "center" } : {}) }} />;
}

function CoffeeSteam({ steam, paused }) {
  const id = useId().replaceAll(":", "");
  return <svg className={`coffee-steam${paused ? " coffee-steam--paused" : ""}`} viewBox="0 0 100 180"
    style={{ left: `${steam.x - steam.width / 2}%`, top: `${steam.y - steam.height}%`, width: `${steam.width}%`, height: `${steam.height}%` }}
    aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`${id}-fade`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#f5e9d7" stopOpacity="0" />
        <stop offset=".18" stopColor="#f5e9d7" stopOpacity=".35" />
        <stop offset=".55" stopColor="#f5e9d7" stopOpacity=".18" />
        <stop offset="1" stopColor="#f5e9d7" stopOpacity="0" />
      </linearGradient>
      <filter id={`${id}-soft`} x="-100%" y="-30%" width="300%" height="160%"><feGaussianBlur stdDeviation="4" /></filter>
    </defs>
    <g fill="none" stroke={`url(#${id}-fade)`} strokeLinecap="round" filter={`url(#${id}-soft)`}>
      <path className="coffee-steam__wisp" strokeWidth="13" d="M42 180 C26 151 65 132 47 105 S27 66 48 32" />
      <path className="coffee-steam__wisp coffee-steam__wisp--two" strokeWidth="18" d="M57 180 C77 147 43 126 61 95 S75 53 56 18" />
      <path className="coffee-steam__wisp coffee-steam__wisp--three" strokeWidth="10" d="M48 180 C62 156 32 126 42 102 S64 68 44 42" />
    </g>
  </svg>;
}

function SceneAtmosphere({ atmosphere, paused }) {
  if (!atmosphere) return null;
  return (
    <div className="scene-atmosphere" aria-hidden="true">
      {atmosphere.steam && <CoffeeSteam steam={atmosphere.steam} paused={paused} />}
      {atmosphere.motionPlate && <MotionPlate key={atmosphere.motionPlate.src} plate={atmosphere.motionPlate} paused={paused} />}
      {atmosphere.foliage?.map((layer) => (
        <img key={layer.id} className={`scene-atmosphere__foliage ${layer.className || ""}`} src={layer.image} alt="" draggable="false" />
      ))}
      {atmosphere.driftingLeaves && (
        <div className="scene-atmosphere__leaves">
          <i className="wind-leaf wind-leaf--one" /><i className="wind-leaf wind-leaf--two" /><i className="wind-leaf wind-leaf--three" />
        </div>
      )}
    </div>
  );
}

// Detail plates use percentages of the original image, never viewport coordinates.
// Keep the plate mounted during the reverse camera movement to avoid a texture pop.
function SceneDetail({ detail, image }) {
  const [held, setHeld] = useState(null);
  const [settled, setSettled] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setSettled(false);
    let timer;
    if (detail) {
      setHeld({ ...detail, image });
      setLoaded(false);
      timer = setTimeout(() => setSettled(true), window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? 0 : 520);
    } else timer = setTimeout(() => setHeld(null), 520);
    return () => clearTimeout(timer);
  }, [detail, image]);
  if (!held || held.image !== image) return null;
  return <img className="world-scene__detail" src={held.src} alt="" aria-hidden="true" draggable="false"
    onLoad={() => setLoaded(true)} onError={() => setLoaded(false)}
    style={{ left: `${held.x}%`, top: `${held.y}%`, width: `${held.width}%`, height: `${held.height}%`, opacity: detail && settled && loaded ? 1 : 0 }} />;
}

export default function InvestigationScene({
  scene,
  imagePlaneRef,
  viewId,
  lookTransition,
  movementTransition,
  onLook,
  onLookIntent,
  discoveredMarkers,
  onDiscoverMarker,
  onMarkerActivate,
  canGoBack,
  onBack,
}) {
  const [imageSize, setImageSize] = useState({ width: 1536, height: 1024 });
  const [viewport, setViewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  useEffect(() => {
    const resize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  if (!scene) return null;
  const coverScale = Math.max(viewport.width / imageSize.width, viewport.height / imageSize.height);
  const markerStyle = scene.imageCoordinates ? {
    width: imageSize.width * coverScale,
    height: imageSize.height * coverScale,
    left: (viewport.width - imageSize.width * coverScale) / 2,
    top: (viewport.height - imageSize.height * coverScale) / 2,
    right: "auto", bottom: "auto",
  } : undefined;

  const view = scene.views?.[viewId] || scene.views?.[scene.initialViewId] || null;
  const image = view?.image || scene.image;
  const alt = view?.alt || scene.alt;
  const markers = view?.markers || scene.markers;

  // Atmosphere authored on the base scene currently belongs to the canonical front view.
  const atmosphere = view?.atmosphere ?? ((scene.views && view?.id !== scene.initialViewId) ? null : scene.atmosphere);

  // A fixed origin makes the outward lens movement exactly reverse the approach.
  const renderedWidth = imageSize.width * coverScale;
  const renderedHeight = imageSize.height * coverScale;
  const left = (viewport.width - renderedWidth) / 2;
  const top = (viewport.height - renderedHeight) / 2;
  const scale = scene.focus?.scale ?? 1;
  const focusStyle = scene.fullImagePlane ? {
    width: renderedWidth, height: renderedHeight, left, top, right: "auto", bottom: "auto",
    transformOrigin: "0 0",
    transform: scene.focus?.centerOnImage
      ? `translate(${viewport.width / 2 - left - scale * scene.focus.x / 100 * renderedWidth}px, ${viewport.height / 2 - top - scale * scene.focus.y / 100 * renderedHeight}px) scale(${scale})`
      : "translate(0px, 0px) scale(1)",
  } : undefined;

  const turnDirection = lookTransition?.direction || lookTransition;
  const turnTargetViewId = lookTransition?.targetViewId || null;
  const incomingView = turnTargetViewId ? scene.views?.[turnTargetViewId] : null;
  const turnClass = turnDirection ? ` world-scene--turning world-scene--turning-${turnDirection}` : "";
  const walkClass = movementTransition && movementTransition.type !== "fade" ? ` world-scene--warping world-scene--movement-${movementTransition.type}` : "";

  return (
    <section className={`world-scene${scene.focus ? " world-scene--focus" : ""}${turnClass}${walkClass}`} aria-label={alt} style={{
      "--motion-duration": `${movementTransition?.duration || 620}ms`,
      "--motion-origin-x": `${movementTransition?.originX ?? 50}%`,
      "--motion-origin-y": `${movementTransition?.originY ?? 54}%`,
    }}>
      {image ? (
        <div ref={imagePlaneRef} className="world-scene__image-wrap" style={focusStyle}>
          <img className="world-scene__image world-scene__image--current" src={image} alt={alt} draggable="false" onLoad={(event) => setImageSize({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })} />
          <SceneDetail detail={scene.detailPatch} image={image} />
          {scene.photographSurface && <PhotographSurface key={scene.photographSurface.high} photograph={scene.photographSurface} width={renderedWidth} height={renderedHeight} focused={Boolean(scene.focus)} />}
          {incomingView?.image && (
            <img
              className="world-scene__image world-scene__image--incoming"
              src={incomingView.image}
              alt=""
              aria-hidden="true"
              draggable="false"
            />
          )}
          {movementTransition?.type === "radial" && (
            <svg className="movement-radial-filter-defs" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
              <defs><filter id="mensah-radial-stretch" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
                <feImage href="/assets/effects/radial-displacement.png" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="displacement"/>
                <feDisplacementMap in="SourceGraphic" in2="displacement" scale="0" xChannelSelector="R" yChannelSelector="G">
                  <animate attributeName="scale" dur="0.62s" values="0;25;90;135;20;0" keyTimes="0;.16;.38;.60;.8;1" fill="freeze" calcMode="linear" />
                </feDisplacementMap>
              </filter></defs>
            </svg>
          )}
          {movementTransition?.targetImage && (
            <img className="world-scene__image world-scene__image--walk-target"
              src={movementTransition.targetImage} alt="" aria-hidden="true" draggable="false" />
          )}
          <SceneAtmosphere atmosphere={atmosphere} paused={Boolean(movementTransition || lookTransition)} />
        </div>
      ) : (
        <div className="world-scene__placeholder"><span>MENSAH INVESTIGATIONS · CASE 576</span><h1>Scandbury Mansion</h1><p>{scene.placeholder}</p></div>
      )}

      {movementTransition?.type === "fade" && (
        <div
          className="world-scene__cinematic-curtain"
          aria-hidden="true"
          style={{
            "--cinematic-fade-out": `${movementTransition.fadeOut}ms`,
            "--cinematic-hold": `${movementTransition.hold}ms`,
            "--cinematic-fade-in": `${movementTransition.fadeIn}ms`,
            "--cinematic-total": `${movementTransition.fadeOut + movementTransition.hold + movementTransition.fadeIn}ms`,
          }}
        />
      )}

      <div className="world-scene__markers" style={markerStyle}>
        {!(movementTransition || lookTransition) && markers?.map((marker) => (
          <SceneMarker key={marker.id} marker={marker} discovered={discoveredMarkers.has(marker.id)} onDiscover={onDiscoverMarker} onActivate={onMarkerActivate} />
        ))}
      </div>

      {canGoBack && !(movementTransition || lookTransition) && (
        <button type="button" className="scene-back-button" onClick={onBack}>
          <span aria-hidden="true">← </span>Back
        </button>
      )}

      {view?.look?.left && <LookInteractionPoint side="left" label="Turn Left" onIntent={() => onLookIntent?.(view.look.left)} onActivate={() => onLook?.("left", view.look.left)} disabled={Boolean(lookTransition || movementTransition)} />}
      {view?.look?.right && <LookInteractionPoint side="right" label="Turn Right" onIntent={() => onLookIntent?.(view.look.right)} onActivate={() => onLook?.("right", view.look.right)} disabled={Boolean(lookTransition || movementTransition)} />}
    </section>
  );
}
