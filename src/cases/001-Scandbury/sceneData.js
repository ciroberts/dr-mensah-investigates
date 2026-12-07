import { scandburyIntakeReport } from "./intakeReport.js";

export const INITIAL_LOCATION_ID = "investigator-desk";
export const INITIAL_SCENE_ID = "desk-main";

// Keep the desk and both optical inspections on the same artwork.
const WORKSTATION_ATMOSPHERE = { steam: { x: 16.2, y: 37.2, width: 6.5, height: 18 } };
const PERSPECTIVE_IMAGES = "/assets/scenes/001-scandbury-mansion/perspective";
const PANORAMA_IMAGES = "/assets/scenes/001-scandbury-mansion/panorama";
const FOUNDING_PHOTOGRAPH = {
  low: "/assets/photos/mensah-beatrice-opening-1993-desk.webp",
  high: "/assets/photos/mensah-beatrice-opening-1993.webp",
  corners: [[28.05,17.32],[42.1,13.5],[43.48,30.18],[29.49,32.73]],
};
const WORKSTATION_IMAGE = "/assets/scenes/001-investigator-desk/desk-case-neutral.png";

export const caseScenes = {
  "investigator-desk": {
    id: "investigator-desk",
    name: "Investigator Workstation",
    initialSceneId: "desk-main",
    scenes: {
      "desk-main": {
        id: "desk-main",
        allowsWorldTravel: true,
        image: WORKSTATION_IMAGE,
        atmosphere: WORKSTATION_ATMOSPHERE,
        fullImagePlane: true,
        photographSurface: FOUNDING_PHOTOGRAPH,
        alt: "Mensah Investigations investigator workstation",
        markers: [
          {
            id: "case-package",
            x: 54,
            y: 40,
            label: "Inspect Case Brief",
            type: "proximity",
            radius: 100,
            targetSceneId: "case-package",
          },
          {
            id: "office-photo",
            x: 35,
            y: 22,
            label: "Examine Photograph",
            type: "discovery",
            radius: 100,
            targetSceneId: "office-photo",
          },
        ],
      },
      "case-package": {
        id: "case-package",
        inspection: "document",
        document: scandburyIntakeReport,
        documentApproach: { x: 54, y: 40, scale: 1.055 },
        unlockLocationId: "scandbury-mansion",
        allowsWorldTravel: false,
        image: WORKSTATION_IMAGE,
        atmosphere: WORKSTATION_ATMOSPHERE,
        fullImagePlane: true,
        photographSurface: FOUNDING_PHOTOGRAPH,
        alt: "The original Case Intake Report emerging from its Mensah Investigations envelope",
        focus: { x: 54, y: 40, scale: 1.85, centerOnImage: true },
        markers: [
        ],
      },
      "office-photo": {
        id: "office-photo",
        inspection: "scene-closeup",
        detailImage: "/assets/photos/mensah-beatrice-opening-1993.webp",
        detailAlt: "Kofi Mensah and Beatrice opening Mensah Investigations in 1993",
        detailCaption: "Mensah Investigations — opening the office, 1993",
        allowsWorldTravel: false,
        image: WORKSTATION_IMAGE,
        atmosphere: WORKSTATION_ATMOSPHERE,
        fullImagePlane: true,
        photographSurface: FOUNDING_PHOTOGRAPH,
        alt: "Kofi Mensah and Beatrice at the opening of Mensah Investigations in 1993",
        focus: { x: 35, y: 24, scale: 2.25, centerOnImage: true },
        markers: [
        ],
      },
    },
  },
  "scandbury-mansion": {
    id: "scandbury-mansion",
    name: "Scandbury Mansion",
    initialSceneId: "exterior",
    scenes: {
      exterior: {
        id: "exterior",
        imageCoordinates: true,
        allowsWorldTravel: true,
        image: `${PANORAMA_IMAGES}/front.webp`,
        alt: "Scandbury Mansion viewed from the street beyond its front gates",
        locationTitle: {
          title: "SCANDBURY MANSION",
          subtitle: "Old Town, Aldercombe",
        },
        views: {
          front: {
            id: "front",
            image: `${PANORAMA_IMAGES}/front.webp`,
            alt: "Scandbury Mansion viewed from the street beyond its front gates",
            look: { left: "left", right: "right" },
            // The retained legacy video belongs to different artwork. A matching
            // motion plate is needed before re-enabling it on this panorama.
            markers: [
              { id: "scandbury-intercom-front", x: 39.4, y: 64.6, label: "Inspect Intercom", type: "proximity", radius: 160, targetSceneId: "gate-close", transition: { type: "inspect", originX: 39.4, originY: 64.6 } },
            ],
          },
          left: {
            id: "left",
            image: `${PERSPECTIVE_IMAGES}/left-driveway.webp`,
            alt: "Looking left from the roadside towards Scandbury’s western boundary, neighbouring villa and private driveway",
            look: { right: "front" },
            markers: [],
          },
          right: {
            id: "right",
            image: `${PERSPECTIVE_IMAGES}/right-foliage.webp`,
            alt: "Looking right from the roadside towards Scandbury’s eastern boundary, neighbouring property and coast",
            look: { left: "front" },
          },
          "front-open": {
            id: "front-open",
            image: "/assets/scenes/001-scandbury-mansion/exterior-front-open.webp",
            alt: "Scandbury Mansion viewed from the roadside with the front gates open",
            look: { left: "left", right: "right" },
            markers: [
              { id: "scandbury-enter-grounds", x: 52, y: 73, label: "Enter the grounds", type: "persistent", targetSceneId: "inside-gate", transition: { type: "warp", surface: "pavement" } },
              { id: "scandbury-intercom-open", x: 38.9, y: 61.7, label: "Inspect Intercom", type: "proximity", radius: 160, targetSceneId: "gate-close", transition: { type: "inspect", originX: 38.9, originY: 61.7 } },
            ],
          },
        },
        initialViewId: "front",
        markers: [],
      },

      "inside-gate": {
        id: "inside-gate",
        allowsWorldTravel: true,
        image: "/assets/scenes/001-scandbury-mansion/inside-gate.png",
        alt: "Scandbury Mansion courtyard viewed from just inside the open front gate",
        markers: [
          {
            id: "central-palm-approach",
            x: 50,
            y: 51,
            label: "Central Palm",
            type: "persistent",
            targetSceneId: "central-palm",
            transition: { type: "warp", surface: "pavement" },
          },
          {
            id: "return-gate-close-test",
            x: 50,
            y: 91,
            label: "Gate",
            type: "persistent",
            targetSceneId: "gate-close",
            transition: { type: "warp", direction: "backward", surface: "pavement" },
          },
        ],
      },
      "central-palm": {
        id: "central-palm",
        allowsWorldTravel: true,
        image: "/assets/scenes/001-scandbury-mansion/central-palm.png",
        alt: "Scandbury Mansion viewed from the central palm roundabout",
        markers: [
          {
            id: "return-inside-gate",
            x: 50,
            y: 91,
            label: "Gate",
            type: "persistent",
            targetSceneId: "inside-gate",
            transition: { type: "warp", direction: "backward", surface: "pavement" },
          },
        ],
      },
      "gate-close": {
        id: "gate-close",
        imageCoordinates: true,
        allowsWorldTravel: false,
        image: "/assets/scenes/001-scandbury-mansion/intercom-close.webp",
        alt: "Bronze intercom beneath the lantern on the left entrance post",
        markers: [
          {
            id: "scandbury-intercom",
            x: 49.4,
            y: 63.2,
            label: "Press Call Button",
            type: "proximity",
            radius: 160,
          },

        ],
      },
    },
  },
};

export function getLocation(locationId) {
  return caseScenes[locationId] ?? null;
}

export function getScene(locationId, sceneId) {
  return caseScenes[locationId]?.scenes?.[sceneId] ?? null;
}
