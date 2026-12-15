import { useState } from "react";
import { Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Skeleton, Stack, Typography } from "@mui/material";
import { useQuery } from "@apollo/client";
import { Eye, FileText, ExternalLink, RefreshCw, ShieldCheck, X } from "lucide-react";
import { Link } from "react-router-dom";
import { MY_STUDENT_DOCUMENTS, MY_STUDENT_DOCUMENT_ACCESS } from "../../../graphql/queries/studentDocuments";

type StudentDocument = { id: string; documentType: string; status: string; uploadedAt: string | null };
type Access = { id: string; url: string; isImage: boolean };

const statusInfo = (status: string): { label: string; color: "success" | "warning" | "error" | "default" } => {
  if (status === "accepted") return { label: "Accepted", color: "success" };
  if (status === "pending") return { label: "Pending review", color: "warning" };
  if (status === "rejected") return { label: "Rejected", color: "error" };
  return { label: "Status unavailable", color: "default" };
};

function DocumentPreview({ document, onClose }: { document: StudentDocument; onClose: () => void }) {
  const { data, loading, error, refetch } = useQuery<{ myStudentDocumentAccess: Access }>(MY_STUDENT_DOCUMENT_ACCESS, { variables: { documentId: document.id }, fetchPolicy: "no-cache" });
  const [imageFailed, setImageFailed] = useState(false);
  const access = data?.myStudentDocumentAccess;
  return <Dialog open onClose={onClose} fullWidth maxWidth="md" aria-labelledby="document-preview-title">
    <DialogTitle id="document-preview-title"><Stack direction="row" alignItems="center" justifyContent="space-between"><span>{document.documentType}</span><Button onClick={onClose} aria-label="Close preview" sx={{ minWidth: 40 }}><X size={20} /></Button></Stack></DialogTitle>
    <DialogContent dividers>
      {loading ? <Stack alignItems="center" spacing={2} py={5} role="status"><CircularProgress size={28} /><Typography>Preparing your private document…</Typography></Stack>
        : error || !access ? <Alert severity="error">Unable to open this document. Try again or contact support.</Alert>
        : access.isImage && !imageFailed ? <Box component="img" src={access.url} alt={document.documentType} referrerPolicy="no-referrer" onError={() => setImageFailed(true)} sx={{ display: "block", maxWidth: "100%", maxHeight: "65vh", objectFit: "contain", mx: "auto" }} />
        : <Stack alignItems="center" spacing={2} py={4}><FileText size={44} /><Typography>{imageFailed ? "Preview unavailable. Refresh the link or open the file in a new tab." : "Open the document in a new tab to view or save it using your browser."}</Typography></Stack>}
    </DialogContent>
    <DialogActions sx={{ flexWrap: "wrap", gap: 1 }}>
      <Button onClick={() => { setImageFailed(false); void refetch().catch(() => undefined); }} disabled={loading} startIcon={<RefreshCw size={16} />}>Refresh link</Button>
      {access && !loading && !error && <Button component="a" href={access.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" variant="contained" startIcon={<ExternalLink size={16} />}>Open file</Button>}
      <Button onClick={onClose}>Close</Button>
    </DialogActions>
  </Dialog>;
}

export default function StudentDocumentsPage() {
  const { data, loading, error, refetch } = useQuery<{ myStudentDocuments: StudentDocument[] }>(MY_STUDENT_DOCUMENTS, { fetchPolicy: "no-cache", notifyOnNetworkStatusChange: true });
  const [selected, setSelected] = useState<StudentDocument | null>(null);
  const documents = data?.myStudentDocuments || [];
  return <main className="dsp-student-page dsp-student-profile-page">
    <header className="dsp-profile-page-header"><div><span className="dsp-profile-eyebrow">Student workspace · Account</span><h1>My documents</h1><p>View your submitted documents and their review status.</p></div><Button variant="outlined" onClick={() => void refetch().catch(() => undefined)} disabled={loading} startIcon={<RefreshCw size={16} />}>Refresh</Button></header>
    <section className="dsp-profile-card">
      <Stack direction="row" spacing={2} alignItems="flex-start" mb={3}><ShieldCheck size={25} /><Box><Typography fontWeight={700}>Private document access</Typography><Typography variant="body2" color="text.secondary">Your files remain in private storage. Opening a document generates a temporary secure link.</Typography></Box></Stack>
      {loading ? <Stack spacing={2} role="status" aria-label="Loading documents">{[0, 1].map(i => <Skeleton key={i} variant="rounded" height={76} />)}</Stack>
      : error ? <Alert severity="error" action={<Button onClick={() => void refetch().catch(() => undefined)}>Retry</Button>}>We couldn't load your documents. Please try again.</Alert>
      : !documents.length ? <Stack spacing={2} alignItems="center" py={5}><FileText size={42} /><Typography fontWeight={700}>No documents submitted yet</Typography><Typography color="text.secondary" textAlign="center">Documents submitted during profile setup will appear here. Contact support if you need to add or replace a document.</Typography><Button component={Link} to="/student-dashboard/help-support" variant="outlined">Contact support</Button></Stack>
      : <Stack spacing={1.5}>
        {documents.map(doc => {
          const status = statusInfo(doc.status);
          return <Box key={doc.id} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 3, p: 2, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2 }}>
            <Box sx={{ bgcolor: "var(--ws-surface-muted, #eef3f4)", color: "var(--ws-ink, #173542)", borderRadius: 2, p: 1.5, display: "flex" }}><FileText size={24} aria-hidden="true" /></Box>
            <Box sx={{ flex: "1 1 160px", minWidth: 0 }}><Typography fontWeight={700}>{doc.documentType}</Typography><Typography variant="body2" color="text.secondary">{doc.uploadedAt ? `Submitted ${new Date(doc.uploadedAt).toLocaleDateString()}` : "Submission date unavailable"}</Typography></Box>
            <Chip size="small" label={status.label} color={status.color} variant="outlined" />
            <Button variant="outlined" onClick={() => setSelected(doc)} startIcon={<Eye size={17} />} aria-label={`View ${doc.documentType}`}>View document</Button>
          </Box>;
        })}
      </Stack>}
    </section>
    {selected && <DocumentPreview key={selected.id} document={selected} onClose={() => setSelected(null)} />}
  </main>;
}
