import React from 'react';
import { Typography, Box, Paper, TextField, Button, Alert } from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import { formatCurrency } from '../utils/currency';

const Checkout: React.FC = () => {
  const { items, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [shipping, setShipping] = React.useState('');
  const [billing, setBilling] = React.useState('');
  const [paymentMethod, setPaymentMethod] = React.useState('Cash on Delivery');
  const [error, setError] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  const handlePlaceOrder = async () => {
    try {
      setSubmitting(true);
      setError('');

      // Prepare items array for API
      const orderItems = items.map(item => ({
        Product_Id: item.product_id,
        Quantity: item.quantity
      }));

      // Create single order with all items
      await ordersAPI.createOrder({
        items: orderItems,
        Shipping_Address: shipping || undefined,
        Billing_Address: billing || undefined,
        Payment_Method: paymentMethod || undefined,
      });

      clearCart();
      navigate('/orders');
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <Box>
        <Typography variant="h5">Your cart is empty</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Checkout
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Shipping & Billing</Typography>
            <TextField
              label="Shipping Address"
              fullWidth
              multiline
              minRows={2}
              value={shipping}
              onChange={(e) => setShipping(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              label="Billing Address"
              fullWidth
              multiline
              minRows={2}
              value={billing}
              onChange={(e) => setBilling(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              label="Payment Method"
              fullWidth
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            />
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Order Summary</Typography>
            {items.map((item) => (
              <Box key={item.id} display="flex" justifyContent="space-between" mb={1}>
                <Typography>{item.product?.name} x {item.quantity}</Typography>
                <Typography>{formatCurrency((item.product?.price || 0) * item.quantity)}</Typography>
              </Box>
            ))}
            <Box display="flex" justifyContent="space-between" mt={2}>
              <Typography variant="h6">Total:</Typography>
              <Typography variant="h6">{formatCurrency(getTotalPrice())}</Typography>
            </Box>
            <Button
              variant="contained"
              fullWidth
              sx={{ mt: 2 }}
              onClick={handlePlaceOrder}
              disabled={submitting}
            >
              Place Order
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Checkout;









