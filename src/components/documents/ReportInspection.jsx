import CaseIntakeReport from "./CaseIntakeReport";
import InspectionDialog from "../inspection/InspectionDialog";

export default function ReportInspection({ report, onClose, onCloseStart, world = false, closeLabel }) {
  return <InspectionDialog title={`Case Intake Report · Case ${report.caseReference}`}
    closeLabel={closeLabel || "Return to organiser"} motion={world}
    onCloseStart={onCloseStart} onClose={onClose}>
    <CaseIntakeReport report={report} />
  </InspectionDialog>;
}
