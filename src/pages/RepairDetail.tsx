import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Divider,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Chip,
  Stack,
  IconButton,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import {
  ArrowBack,
  Print,
  Person,
  Phone,
  Email,
  Home,
  Build,
  AttachMoney,
  CalendarToday,
  CheckCircle,
} from '@mui/icons-material';
import { repairsAPI } from '../services/api';
import { formatCurrency } from '../utils/currency';

const RepairDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [repair, setRepair] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchRepairDetails();
    }
  }, [id]);

  const fetchRepairDetails = async () => {
    try {
      setLoading(true);
      const response = await repairsAPI.getRepair(parseInt(id!));

      if (response.data.success) {
        setRepair(response.data.data);
      } else {
        setError(response.data.message || 'Repair order not found');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch repair details');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'success';
      case 'in_progress':
        return 'info';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !repair) {
    return (
      <Box>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/repairs')}
          sx={{ mb: 2 }}
        >
          Back to Repairs
        </Button>
        <Alert severity="error">
          {error || 'Repair order not found'}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header - Hide on print */}
      <Box sx={{ mb: 3, '@media print': { display: 'none' } }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/repairs')}
          >
            Back to Repairs
          </Button>
          <Box sx={{ flexGrow: 1 }} />
          <Button
            variant="contained"
            startIcon={<Print />}
            onClick={handlePrint}
          >
            Print Receipt
          </Button>
        </Stack>
      </Box>

      {/* Receipt Content */}
      <Paper sx={{ p: 4, maxWidth: 900, mx: 'auto' }}>
        {/* Receipt Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Computer Shop & Repair
          </Typography>
          <Typography variant="h5" color="primary" gutterBottom>
            Repair Receipt
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Receipt #{repair.Repair_Order_ID}
          </Typography>
        </Box>

        <Divider sx={{ my: 3 }} />

        {/* Status Badge */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Chip
            label={String(repair.Repair_Status || 'pending').replace('_', ' ').toUpperCase()}
            color={getStatusColor(repair.Repair_Status)}
            size="medium"
            sx={{ fontSize: '1rem', py: 2.5, px: 2, fontWeight: 'bold' }}
          />
        </Box>

        <Grid container spacing={3}>
          {/* Customer Information */}
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Person color="primary" /> Customer Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Stack spacing={1}>
                <Typography variant="body2">
                  <strong>Name:</strong> {repair.Customer_Name || 'N/A'}
                </Typography>
                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Phone fontSize="small" />
                  {repair.Customer_Contact || 'N/A'}
                </Typography>
                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Email fontSize="small" />
                  {repair.Customer_Email || 'N/A'}
                </Typography>
                {repair.Customer_Address && (
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'start', gap: 1 }}>
                    <Home fontSize="small" sx={{ mt: 0.3 }} />
                    {repair.Customer_Address}
                  </Typography>
                )}
              </Stack>
            </Paper>
          </Grid>

          {/* Technician Information */}
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Build color="primary" /> Technician Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {repair.Technician_Name ? (
                <Stack spacing={1}>
                  <Typography variant="body2">
                    <strong>Name:</strong> {repair.Technician_Name}
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Phone fontSize="small" />
                    {repair.Technician_Contact || 'N/A'}
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Email fontSize="small" />
                    {repair.Technician_Email || 'N/A'}
                  </Typography>
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No technician assigned yet
                </Typography>
              )}
            </Paper>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        {/* Device & Repair Details */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Device & Repair Details
          </Typography>
          <Table>
            <TableBody>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', width: '30%' }}>Device Name</TableCell>
                <TableCell>{repair.Device_Name || 'N/A'}</TableCell>
              </TableRow>
              {repair.Device_Serial_No && (
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Serial Number</TableCell>
                  <TableCell>{repair.Device_Serial_No}</TableCell>
                </TableRow>
              )}
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Repair Description</TableCell>
                <TableCell>{repair.Repair_Description || 'N/A'}</TableCell>
              </TableRow>
              {repair.Status_Update && (
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Status Update</TableCell>
                  <TableCell>{repair.Status_Update}</TableCell>
                </TableRow>
              )}
              {repair.Warranty_Period && (
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Warranty Period</TableCell>
                  <TableCell>{repair.Warranty_Period} days</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>

        <Divider sx={{ my: 3 }} />

        {/* Cost Breakdown */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AttachMoney color="primary" /> Cost Breakdown
          </Typography>
          <Table>
            <TableBody>
              {repair.Estimated_Cost && (
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', width: '50%' }}>Estimated Cost</TableCell>
                  <TableCell sx={{ textAlign: 'right' }}>
                    {repair.Estimated_Cost_Formatted || formatCurrency(repair.Estimated_Cost)}
                  </TableCell>
                </TableRow>
              )}
              {repair.Actual_Cost && (
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold' }}>Actual Cost</TableCell>
                  <TableCell sx={{ textAlign: 'right', fontWeight: 'bold', fontSize: '1.1rem' }}>
                    {repair.Actual_Cost_Formatted || formatCurrency(repair.Actual_Cost)}
                  </TableCell>
                </TableRow>
              )}
              {!repair.Estimated_Cost && !repair.Actual_Cost && (
                <TableRow>
                  <TableCell colSpan={2} sx={{ textAlign: 'center', color: 'text.secondary' }}>
                    Cost information not available yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>

        {/* Repair Items */}
        {repair.repairItems && repair.repairItems.length > 0 && (
          <>
            <Divider sx={{ my: 3 }} />
            <Box sx={{ mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Parts & Products Used
              </Typography>
              <Table>
                <TableBody>
                  <TableRow sx={{ bgcolor: 'action.hover' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>Product</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Quantity</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', textAlign: 'right' }}>Unit Cost</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', textAlign: 'right' }}>Total</TableCell>
                  </TableRow>
                  {repair.repairItems.map((item: any, idx: number) => (
                    <TableRow key={idx}>
                      <TableCell>
                        {item.Product_Name || 'Product'}
                        {item.Brand && <Typography variant="caption" display="block" color="text.secondary">
                          {item.Brand}
                        </Typography>}
                      </TableCell>
                      <TableCell>{item.Quantity || 1}</TableCell>
                      <TableCell sx={{ textAlign: 'right' }}>
                        {item.Cost_Formatted || formatCurrency(item.Cost || 0)}
                      </TableCell>
                      <TableCell sx={{ textAlign: 'right', fontWeight: 'bold' }}>
                        {item.Total_Cost_Formatted || formatCurrency(item.Total_Cost || 0)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </>
        )}

        <Divider sx={{ my: 3 }} />

        {/* Timeline */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarToday color="primary" /> Timeline
          </Typography>
          <Stack spacing={1}>
            {repair.Created_At && (
              <Typography variant="body2">
                <strong>Created:</strong> {new Date(repair.Created_At).toLocaleString()}
              </Typography>
            )}
            {repair.Updated_At && repair.Updated_At !== repair.Created_At && (
              <Typography variant="body2">
                <strong>Last Updated:</strong> {new Date(repair.Updated_At).toLocaleString()}
              </Typography>
            )}
          </Stack>
        </Box>

        {/* Footer */}
        <Divider sx={{ my: 3 }} />
        <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>
          <Typography variant="body2">
            Thank you for choosing Computer Shop & Repair
          </Typography>
          <Typography variant="caption">
            For any queries, please contact us with your receipt number
          </Typography>
        </Box>
      </Paper>

      {/* Print Styles */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            #root, #root * {
              visibility: visible;
            }
            .MuiPaper-root {
              box-shadow: none !important;
              border: none !important;
            }
            button {
              display: none !important;
            }
          }
        `}
      </style>
    </Box>
  );
};

export default RepairDetail;
