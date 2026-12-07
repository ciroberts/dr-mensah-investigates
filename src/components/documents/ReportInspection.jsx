import { visibleIntake } from "../../cases/001-Scandbury/caseIdentity.js";
import CaseIntakeReport from "./CaseIntakeReport";
import InspectionDialog from "../inspection/InspectionDialog";

export default function ReportInspection({ report, onClose, onCloseStart, world = false, closeLabel, approach, approachTarget }) {
  const document = visibleIntake(report);
  return <InspectionDialog title={`Case Intake Report · Case ${document.caseReference}`}
    closeLabel={closeLabel || "Return to organiser"} motion={world} approach={approach} approachTarget={approachTarget}
    onCloseStart={onCloseStart} onClose={onClose}>
    <CaseIntakeReport report={document} />
  </InspectionDialog>;
}
