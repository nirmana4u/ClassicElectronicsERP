import ReportViewer from '../components/reports/ReportViewer';

export default function ReportMaster() {
  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h2>Reports</h2>
          <p>Generate, view and export business reports</p>
        </div>
      </div>

      {/* Report Viewer */}
      <ReportViewer />
    </>
  );
}
