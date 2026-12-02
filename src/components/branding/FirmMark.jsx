import "../../styles/firm-mark.css";

export default function FirmMark({ className = "" }) {
  return <img className={`firm-mark ${className}`} src="/assets/branding/mensah-tree.png" alt="Mensah Investigations tree emblem" width="100" height="68" />;
}
