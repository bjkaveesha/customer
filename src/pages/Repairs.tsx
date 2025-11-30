import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Paper,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  Chip,
  Stack,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import { repairsAPI, appointmentsAPI } from '../services/api';
import { ApiResponse } from '../types';
import { useAuth } from '../contexts/AuthContext';

const Repairs: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    Device_Name: '',
    Device_Serial_No: '',
    Warranty_Period: '',
    Warranty_Start_Date: '',
    Warranty_Expiry_Date: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [repairs, setRepairs] = useState<any[]>([]);
  const [loadingRepairs, setLoadingRepairs] = useState(false);

  // Appointment form state
  const { customer, user } = useAuth() as any;
  const [apptForm, setApptForm] = useState({
    Customer_Name: '',
    Contact_Number: '',
    NIC: '',
    Address: '',
    Email_Address: '',
    Reason_Description: '',
    Appointment_Date: '',
    Appointment_Time: '',
  });
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loadingAppointments, setLoadingAppointments] = useState(false);

  const fetchRepairs = async () => {
    setLoadingRepairs(true);
    setError(null);
    try {
      const res = await repairsAPI.getRepairs();
      const data = res.data as ApiResponse<any>;
      const raw = data.data;
      const list = Array.isArray(raw) ? raw : raw?.repairOrders;
      setRepairs(Array.isArray(list) ? list : []);
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'Failed to load repairs');
    } finally {
      setLoadingRepairs(false);
    }
  };

  useEffect(() => {
    fetchRepairs();
    // Prefill appointment form once with known profile values
    try {
      setApptForm((f) => ({
        ...f,
        Customer_Name:
          f.Customer_Name ||
          [customer?.first_name, customer?.last_name].filter(Boolean).join(' ') ||
          customer?.Name ||
          '',
        Contact_Number: f.Contact_Number || customer?.phone || customer?.Contact_number || '',
        NIC: f.NIC || customer?.nic || customer?.NIC || '',
        Address: f.Address || customer?.address || customer?.Address || '',
        Email_Address: f.Email_Address || user?.email || '',
      }));
    } catch {
      // ignore
    }
    fetchAppointments();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.Device_Name.trim()) {
      setError('Device name is required.');
      return;
    }
    if (!apptForm.Appointment_Date || !(apptForm.Reason_Description || '').trim()) {
      setError('Appointment date and reason are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload: any = {
        Device_Name: form.Device_Name.trim(),
        Repair_Description: apptForm.Reason_Description.trim(),
      };
      if (form.Device_Serial_No.trim()) payload.Device_Serial_No = form.Device_Serial_No.trim();
      if (String(form.Warranty_Period || '').trim()) {
        const w = Number(form.Warranty_Period);
        if (!Number.isNaN(w) && w >= 0) payload.Warranty_Period = w;
      }
      // Send dates as hints; backend uses them to compute period if period missing
      if (form.Warranty_Start_Date) payload.Warranty_Start_Date = form.Warranty_Start_Date;
      if (form.Warranty_Expiry_Date) payload.Warranty_Expiry_Date = form.Warranty_Expiry_Date;

      // 1) Create repair order
      const res = await repairsAPI.createRepair(payload);
      const data = res.data as ApiResponse<any>;
      if (!data.success) {
        setError(data.message || 'Failed to submit repair request');
        setSubmitting(false);
        return;
      }

      // 2) Create appointment (single form flow)
      // Normalize date to YYYY-MM-DD and time to HH:MM:SS (24h) if needed
      const rawDate = apptForm.Appointment_Date;
      let normalizedDate = rawDate;
      if (rawDate && rawDate.includes('/')) {
        const d = new Date(rawDate);
        if (!isNaN(d.getTime())) normalizedDate = d.toISOString().slice(0, 10);
      }
      const rawTime = apptForm.Appointment_Time || '';
      let normalizedTime = rawTime;
      if (rawTime && /[ap]m/i.test(rawTime)) {
        // Convert "hh:mm AM/PM" to "HH:MM:SS"
        const m = rawTime.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
        if (m) {
          let hh = parseInt(m[1], 10);
          const mm = m[2];
          const ampm = m[3].toUpperCase();
          if (ampm === 'PM' && hh < 12) hh += 12;
          if (ampm === 'AM' && hh === 12) hh = 0;
          normalizedTime = `${String(hh).padStart(2, '0')}:${mm}:00`;
        }
      } else if (rawTime && /^\d{2}:\d{2}$/.test(rawTime)) {
        normalizedTime = `${rawTime}:00`;
      }

      const apptPayload: any = {
        Customer_Name: apptForm.Customer_Name || undefined,
        Contact_Number: apptForm.Contact_Number || undefined,
        NIC: apptForm.NIC || undefined,
        Address: apptForm.Address || undefined,
        Email_Address: apptForm.Email_Address || undefined,
        Reason_Description: (apptForm.Reason_Description || '').trim(),
        Appointment_Date: normalizedDate,
        Appointment_Time: normalizedTime || undefined,
      };
      // remove empty fields
      Object.keys(apptPayload).forEach((k) => {
        if (apptPayload[k] === undefined || apptPayload[k] === null || String(apptPayload[k]).trim() === '') {
          delete apptPayload[k];
        }
      });
      const apptRes = await appointmentsAPI.createAppointment(apptPayload);
      const apptData = apptRes.data as ApiResponse<any>;
      if (!apptData.success) {
        setError(apptData.message || 'Repair was created but appointment scheduling failed.');
        // still refresh repairs list since first succeeded
        await fetchRepairs();
        setSubmitting(false);
        return;
      }

      // Both succeeded
      setSuccess('Repair and appointment submitted successfully.');
      setForm({
        Device_Name: '',
        Device_Serial_No: '',
        Warranty_Period: '',
        Warranty_Start_Date: '',
        Warranty_Expiry_Date: '',
      });
      setApptForm((f) => ({
        ...f,
        Reason_Description: '',
        Appointment_Date: '',
        Appointment_Time: '',
      }));
      await Promise.all([fetchRepairs(), fetchAppointments()]);
    } catch (e: any) {
      const serverMsg = e?.response?.data?.message;
      const serverErrors = e?.response?.data?.errors;
      if (Array.isArray(serverErrors) && serverErrors.length) {
        const details = serverErrors
          .map((er: any) => (er?.path ? `${er.path}: ${er.msg}` : er?.msg))
          .filter(Boolean)
          .join(', ');
        setError(`${serverMsg || 'Validation failed'}${details ? ` - ${details}` : ''}`);
      } else {
        setError(serverMsg || e.message || 'Failed to submit request');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fetchAppointments = async () => {
    setLoadingAppointments(true);
    setError(null);
    try {
      const res = await appointmentsAPI.getAppointments();
      const data = res.data as ApiResponse<any>;
      const list = Array.isArray(data.data) ? data.data : [];
      setAppointments(list);
    } catch (e: any) {
      setError(e?.response?.data?.message || e.message || 'Failed to load appointments');
    } finally {
      setLoadingAppointments(false);
    }
  };

  // submitAppointment removed; unified into handleSubmit

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Repair Services
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        Book a repair for your device. Our technicians will review and contact you.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Book a Repair and Schedule an Appointment
        </Typography>
        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Device Name"
                required
                fullWidth
                value={form.Device_Name}
                onChange={(e) => setForm((f) => ({ ...f, Device_Name: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Device Serial No. (optional)"
                fullWidth
                value={form.Device_Serial_No}
                onChange={(e) => setForm((f) => ({ ...f, Device_Serial_No: e.target.value }))}
              />
            </Grid>
            {/* Issue Description removed; we will use Appointment Reason below */}
            {/* Estimated cost removed by request */}
            <Grid item xs={12} md={4}>
              <TextField
                label="Warranty Period (days) (optional)"
                type="number"
                fullWidth
                value={form.Warranty_Period}
                onChange={(e) => setForm((f) => ({ ...f, Warranty_Period: e.target.value }))}
                inputProps={{ min: 0, step: '1' }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                label="Warranty Start Date (optional)"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={form.Warranty_Start_Date}
                onChange={(e) => {
                  const start = e.target.value;
                  let period = '';
                  // If expiry set, calculate period
                  if (start && form.Warranty_Expiry_Date) {
                    const s = new Date(start);
                    const ex = new Date(form.Warranty_Expiry_Date);
                    if (!isNaN(s.getTime()) && !isNaN(ex.getTime())) {
                      const ms = Math.max(0, ex.getTime() - s.getTime());
                      period = String(Math.ceil(ms / (24 * 60 * 60 * 1000)));
                    }
                  }
                  setForm((f) => ({ ...f, Warranty_Start_Date: start, Warranty_Period: period }));
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                label="Warranty Expiry Date (optional)"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={form.Warranty_Expiry_Date}
                onChange={(e) => {
                  const end = e.target.value;
                  let period = '';
                  if (end && form.Warranty_Start_Date) {
                    const s = new Date(form.Warranty_Start_Date);
                    const ex = new Date(end);
                    if (!isNaN(s.getTime()) && !isNaN(ex.getTime())) {
                      const ms = Math.max(0, ex.getTime() - s.getTime());
                      period = String(Math.ceil(ms / (24 * 60 * 60 * 1000)));
                    }
                  }
                  setForm((f) => ({ ...f, Warranty_Expiry_Date: end, Warranty_Period: period }));
                }}
              />
            </Grid>
            {/* Appointment fields */}
            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
              <Typography variant="subtitle1" sx={{ mb: 1 }}>
                Appointment Details
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Full Name"
                fullWidth
                value={apptForm.Customer_Name}
                onChange={(e) => setApptForm((f) => ({ ...f, Customer_Name: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                value={apptForm.Email_Address}
                onChange={(e) => setApptForm((f) => ({ ...f, Email_Address: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Contact Number"
                fullWidth
                value={apptForm.Contact_Number}
                onChange={(e) => setApptForm((f) => ({ ...f, Contact_Number: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="NIC"
                fullWidth
                value={apptForm.NIC}
                onChange={(e) => setApptForm((f) => ({ ...f, NIC: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Address"
                fullWidth
                value={apptForm.Address}
                onChange={(e) => setApptForm((f) => ({ ...f, Address: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Appointment Date"
                type="date"
                required
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={apptForm.Appointment_Date}
                onChange={(e) => setApptForm((f) => ({ ...f, Appointment_Date: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Appointment Time"
                type="time"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={apptForm.Appointment_Time}
                onChange={(e) => setApptForm((f) => ({ ...f, Appointment_Time: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label="Reason / Description"
                required
                fullWidth
                multiline
                rows={3}
                value={apptForm.Reason_Description}
                onChange={(e) =>
                  setApptForm((f) => ({ ...f, Reason_Description: e.target.value }))
                }
              />
            </Grid>
          </Grid>
          <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
            <Button
              type="submit"
              variant="contained"
              disabled={submitting}
            >
              {submitting ? <CircularProgress size={20} /> : 'Submit'}
            </Button>
            <Button
              type="button"
              variant="outlined"
              onClick={() =>
              (setForm({
                Device_Name: '',
                Device_Serial_No: '',
                Warranty_Period: '',
                Warranty_Start_Date: '',
                Warranty_Expiry_Date: '',
              }), setApptForm({
                Customer_Name: '',
                Contact_Number: '',
                NIC: '',
                Address: '',
                Email_Address: '',
                Reason_Description: '',
                Appointment_Date: '',
                Appointment_Time: '',
              }))
              }
            >
              Clear
            </Button>
          </Stack>
        </Box>
      </Paper>

      {/* Single form above handles both actions */}

      <Typography variant="h6" gutterBottom>
        Your Repair Requests
      </Typography>
      <Paper sx={{ p: 2 }}>
        {loadingRepairs ? (
          <Box display="flex" justifyContent="center" alignItems="center" p={3}>
            <CircularProgress />
          </Box>
        ) : repairs.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            You have no repair requests yet.
          </Typography>
        ) : (
          <>
            <List>
              {repairs.map((r, idx) => {
                const status = r.Repair_Status || r.status || 'pending';
                const created = r.Created_At || r.created_at || '';
                const repairId = r.Repair_Order_ID || r.id;
                return (
                  <React.Fragment key={repairId || idx}>
                    <ListItem
                      disableGutters
                      secondaryAction={<Chip label={String(status).replace('_', ' ')} size="small" />}
                      sx={{
                        cursor: 'pointer',
                        '&:hover': {
                          backgroundColor: 'action.hover',
                        },
                        borderRadius: 1,
                        px: 1,
                      }}
                      onClick={() => navigate(`/repairs/${repairId}`)}
                    >
                      <ListItemText
                        primary={r.Device_Name || r.device_type || 'Device'}
                        secondary={
                          <>
                            <Typography variant="body2" color="text.secondary">
                              {r.Repair_Description || r.issue_description || ''}
                            </Typography>
                            {created && (
                              <Typography variant="caption" color="text.secondary">
                                Created: {String(created)}
                              </Typography>
                            )}
                          </>
                        }
                      />
                    </ListItem>
                    {idx < repairs.length - 1 && <Divider component="li" />}
                  </React.Fragment>
                );
              })}
            </List>
          </>
        )}
      </Paper>

      <Typography variant="h6" gutterBottom sx={{ mt: 4 }}>
        Your Appointments
      </Typography>
      <Paper sx={{ p: 2 }}>
        {loadingAppointments ? (
          <Box display="flex" justifyContent="center" alignItems="center" p={3}>
            <CircularProgress />
          </Box>
        ) : appointments.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            You have no appointments yet.
          </Typography>
        ) : (
          <>
            <List>
              {appointments.map((a, idx) => (
                <React.Fragment key={a.Appointment_id || idx}>
                  <ListItem disableGutters>
                    <ListItemText
                      primary={`${a.Appointment_Date}${a.Appointment_Time ? ` ${a.Appointment_Time}` : ''}`}
                      secondary={
                        <>
                          <Typography variant="body2" color="text.secondary">
                            {a.Reason_Description}
                          </Typography>
                          {(a.Customer_Name || a.Contact_Number) && (
                            <Typography variant="caption" color="text.secondary">
                              {a.Customer_Name || ''} {a.Contact_Number ? `• ${a.Contact_Number}` : ''}
                            </Typography>
                          )}
                        </>
                      }
                    />
                    <Chip label={a.Status || 'scheduled'} size="small" />
                  </ListItem>
                  {idx < appointments.length - 1 && <Divider component="li" />}
                </React.Fragment>
              ))}
            </List>
          </>
        )}
      </Paper>
    </Box>
  );
};

export default Repairs;
