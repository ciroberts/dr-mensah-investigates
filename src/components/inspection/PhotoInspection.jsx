import InspectionDialog from "./InspectionDialog";

export default function PhotoInspection({ photo, onCloseStart, onClose, closeLabel = "Return to investigation" }) {
  return <InspectionDialog title="Examine Photograph" closeLabel={closeLabel} onCloseStart={onCloseStart} onClose={onClose}>
    <figure className="inspection-photo">
      <img src={photo.src} alt={photo.alt} draggable="false" />
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>
  </InspectionDialog>;
}
