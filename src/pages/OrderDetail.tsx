import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  CircularProgress,
  Alert,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CardMedia,
  IconButton,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import {
  ArrowBack,
  Receipt,
  Cancel as CancelIcon,
  CheckCircle,
  LocalShipping,
  HourglassEmpty,
} from '@mui/icons-material';
import { ordersAPI } from '../services/api';
import { formatCurrency } from '../utils/currency';

interface OrderItem {
  orderDetail_id: number;
  Product_Id: number;
  Product_Name: string;
  Brand?: string;
  SKU?: string;
  Image_URL?: string;
  Unit_price: number;
  Quantity: number;
  Total_Price: number;
  Warranty_Year?: number;
  Warranty_Month?: number;
  Warranty_Details?: string;
}



interface OrderData {
  order_id: number;
  order_date: string;
  order_status: string;
  Total_amount: number;
  Shipping_Address?: string;
  Billing_Address?: string;
  Payment_Method?: string;
  Payment_Status?: string;
  Notes?: string;
  Customer_Name?: string;
  Customer_Email?: string;
  Customer_Contact?: string;
  Customer_Address?: string;
  Created_At: string;
  Updated_At: string;
  items: OrderItem[];
  invoice?: any;
}

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const fetchOrderDetail = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await ordersAPI.getOrder(Number(id));
      if (response.data.success) {
        setOrder(response.data.data);
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetail();
  }, [id]);

  const handleCancelOrder = async () => {
    try {
      setCancelling(true);
      await ordersAPI.cancelOrder(Number(id));
      setCancelDialogOpen(false);
      fetchOrderDetail(); // Refresh order data
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return 'warning';
      case 'confirmed':
        return 'info';
      case 'processing':
        return 'info';
      case 'shipped':
        return 'primary';
      case 'delivered':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return <HourglassEmpty />;
      case 'shipped':
        return <LocalShipping />;
      case 'delivered':
        return <CheckCircle />;
      case 'cancelled':
        return <CancelIcon />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !order) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || 'Order not found'}
        </Alert>
        <Button startIcon={<ArrowBack />} onClick={() => navigate('/orders')}>
          Back to Orders
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <Button startIcon={<ArrowBack />} onClick={() => navigate('/orders')}>
            Back
          </Button>
          <Typography variant="h4">
            Order #{order.order_id}
          </Typography>
        </Box>
        <Box display="flex" gap={2}>
          {order.invoice && (
            <Button
              variant="contained"
              startIcon={<Receipt />}
              onClick={() => setInvoiceDialogOpen(true)}
            >
              Get Quotation
            </Button>
          )}
          {order.order_status === 'pending' && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<CancelIcon />}
              onClick={() => setCancelDialogOpen(true)}
            >
              Cancel Order
            </Button>
          )}
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Order Status */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="h6" gutterBottom>
                    Order Status
                  </Typography>
                  <Chip
                    {...(getStatusIcon(order.order_status) && { icon: getStatusIcon(order.order_status)! })}
                    label={order.order_status}
                    color={getStatusColor(order.order_status)}
                    size="medium"
                  />
                </Box>
                <Box textAlign="right">
                  <Typography variant="body2" color="text.secondary">
                    Order Date
                  </Typography>
                  <Typography variant="body1">
                    {new Date(order.Created_At || order.order_date).toLocaleDateString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(order.Created_At || order.order_date).toLocaleTimeString()}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Order Items */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Order Items
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell align="right">Price</TableCell>
                      <TableCell align="right">Quantity</TableCell>
                      <TableCell align="right">Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.items.map((item) => (
                      <TableRow key={item.orderDetail_id}>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={2}>
                            {item.Image_URL && (
                              <CardMedia
                                component="img"
                                sx={{ width: 60, height: 60, objectFit: 'contain' }}
                                image={item.Image_URL}
                                alt={item.Product_Name}
                              />
                            )}
                            <Box>
                              <Typography variant="body2" fontWeight="bold">
                                {item.Product_Name}
                              </Typography>
                              {item.Brand && (
                                <Typography variant="caption" color="text.secondary">
                                  {item.Brand}
                                </Typography>
                              )}
                              {item.SKU && (
                                <Typography variant="caption" display="block" color="text.secondary">
                                  SKU: {item.SKU}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          {formatCurrency(item.Unit_price)}
                        </TableCell>
                        <TableCell align="right">
                          {item.Quantity}
                        </TableCell>
                        <TableCell align="right">
                          <Typography fontWeight="bold">
                            {formatCurrency(item.Total_Price)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Order Summary */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Order Summary
              </Typography>
              <Divider sx={{ my: 2 }} />

              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography>Subtotal:</Typography>
                <Typography>{formatCurrency(order.Total_amount)}</Typography>
              </Box>

              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography>Shipping:</Typography>
                <Typography>Free</Typography>
              </Box>

              <Box display="flex" justifyContent="space-between" mb={1}>
                <Typography>Tax:</Typography>
                <Typography>{formatCurrency(0)}</Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box display="flex" justifyContent="space-between" mb={2}>
                <Typography variant="h6">Total:</Typography>
                <Typography variant="h6">{formatCurrency(order.Total_amount)}</Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Typography variant="subtitle2" gutterBottom>
                Payment Method
              </Typography>
              <Typography variant="body2" mb={1}>
                {order.Payment_Method || 'N/A'}
              </Typography>

              <Typography variant="subtitle2" gutterBottom>
                Payment Status
              </Typography>
              <Chip
                label={order.Payment_Status || 'pending'}
                size="small"
                color={order.Payment_Status === 'paid' ? 'success' : 'warning'}
              />
            </CardContent>
          </Card>

          {/* Shipping & Billing */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Addresses
              </Typography>

              {order.Shipping_Address && (
                <>
                  <Typography variant="subtitle2" gutterBottom>
                    Shipping Address
                  </Typography>
                  <Typography variant="body2" mb={2}>
                    {order.Shipping_Address}
                  </Typography>
                </>
              )}

              {order.Billing_Address && (
                <>
                  <Typography variant="subtitle2" gutterBottom>
                    Billing Address
                  </Typography>
                  <Typography variant="body2">
                    {order.Billing_Address}
                  </Typography>
                </>
              )}

              {!order.Shipping_Address && !order.Billing_Address && (
                <Typography variant="body2" color="text.secondary">
                  No address information provided
                </Typography>
              )}
            </CardContent>
          </Card>

          {order.Notes && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Notes
                </Typography>
                <Typography variant="body2">
                  {order.Notes}
                </Typography>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Cancel Order Dialog */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)}>
        <DialogTitle>Cancel Order</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to cancel this order? This action cannot be undone.
            The stock will be restored for all items in this order.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)} disabled={cancelling}>
            No, Keep Order
          </Button>
          <Button
            onClick={handleCancelOrder}
            color="error"
            variant="contained"
            disabled={cancelling}
          >
            {cancelling ? 'Cancelling...' : 'Yes, Cancel Order'}
          </Button>
        </DialogActions>
      </Dialog>
      {/* Quotation Dialog */}
      <Dialog open={invoiceDialogOpen} onClose={() => setInvoiceDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Quotation #{order.order_id}</Typography>
            <IconButton onClick={() => setInvoiceDialogOpen(false)}>
              <CancelIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          {order.invoice && (
            <Box p={2}>
              <Box display="flex" justifyContent="space-between" mb={4}>
                <Box>
                  <Typography variant="h5" fontWeight="bold" color="primary" gutterBottom>
                    COMPUTER SHOP
                  </Typography>
                  <Typography variant="body2">123 Tech Street</Typography>
                  <Typography variant="body2">Colombo, Sri Lanka</Typography>
                  <Typography variant="body2">contact@computershop.com</Typography>
                </Box>
                <Box textAlign="right">
                  <Typography variant="h6">QUOTATION</Typography>
                  <Typography variant="body2">Date: {new Date().toLocaleDateString()}</Typography>
                  <Typography variant="body2">Valid Until: {new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}</Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 3 }} />

              <Box mb={4}>
                <Typography variant="subtitle2" gutterBottom>Quotation For:</Typography>
                <Typography variant="body1" fontWeight="bold">{order.Customer_Name}</Typography>
                <Typography variant="body2">{order.Customer_Email}</Typography>
                <Typography variant="body2">{order.Billing_Address || order.Customer_Address}</Typography>
              </Box>

              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                      <TableCell>Item</TableCell>
                      <TableCell align="right">Qty</TableCell>
                      <TableCell align="right">Unit Price</TableCell>
                      <TableCell align="right">Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {order.items.map((item) => (
                      <TableRow key={item.orderDetail_id}>
                        <TableCell>
                          <Typography variant="body2">{item.Product_Name}</Typography>
                          {(item.Warranty_Year || item.Warranty_Month) && (
                            <Typography variant="caption" display="block" color="text.secondary">
                              Warranty: {[
                                item.Warranty_Year ? `${item.Warranty_Year} Year(s)` : '',
                                item.Warranty_Month ? `${item.Warranty_Month} Month(s)` : ''
                              ].filter(Boolean).join(' ')}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="right">{item.Quantity}</TableCell>
                        <TableCell align="right">{formatCurrency(item.Unit_price)}</TableCell>
                        <TableCell align="right">{formatCurrency(item.Total_Price)}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={3} align="right" sx={{ fontWeight: 'bold' }}>Total Amount:</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 'bold' }}>{formatCurrency(order.invoice.Total_Amount)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>

              <Box mt={4} textAlign="center" color="text.secondary">
                <Typography variant="caption">Thank you for your business!</Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => window.print()} startIcon={<Receipt />}>
            Print
          </Button>
          <Button onClick={() => setInvoiceDialogOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OrderDetail;
