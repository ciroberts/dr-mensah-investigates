import CaseIntakeReport from "./CaseIntakeReport";
import InspectionDialog from "../inspection/InspectionDialog";

export default function ReportInspection({ report, onClose, onCloseStart, world = false, closeLabel, approach, approachTarget }) {
  return <InspectionDialog title={`Case Intake Report · Case ${report.caseReference}`}
    closeLabel={closeLabel || "Return to organiser"} motion={world} approach={approach} approachTarget={approachTarget}
    onCloseStart={onCloseStart} onClose={onClose}>
    <CaseIntakeReport report={report} />
  </InspectionDialog>;
}
