import { Alert, Snackbar } from "@mui/material";

export default function FeedbackSnackbar({ feedback, onClose }) {
  return (
    <Snackbar
      open={Boolean(feedback?.message)}
      autoHideDuration={3000}
      onClose={onClose}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
    >
      <Alert onClose={onClose} severity={feedback?.severity || "info"} variant="filled">
        {feedback?.message || ""}
      </Alert>
    </Snackbar>
  );
}
