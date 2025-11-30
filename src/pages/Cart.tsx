import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  TextField,
  IconButton,
  Divider,
  Paper,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import {
  Delete,
  Add,
  Remove,
  ShoppingCartCheckout,
  ShoppingCart,
  Receipt,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { useCart } from '../contexts/CartContext';
import { formatCurrency } from '../utils/currency';
import { useAuth } from '../contexts/AuthContext';

const Cart: React.FC = () => {
  const navigate = useNavigate();
  const { items, updateQuantity, removeFromCart, getTotalPrice, clearCart } = useCart();
  const { isAuthenticated, customer, user } = useAuth();
  const [quotationOpen, setQuotationOpen] = useState(false);

  const handleQuantityChange = (productId: number, newQuantity: number) => {
    updateQuantity(productId, newQuantity);
  };

  const handleRemoveItem = (productId: number) => {
    removeFromCart(productId);
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
      return;
    }
    navigate('/checkout');
  };

  const handleClearCart = () => {
    clearCart();
  };

  const handleGetQuotation = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/cart' } } });
      return;
    }
    setQuotationOpen(true);
  };

  if (items.length === 0) {
    return (
      <Box textAlign="center" py={8}>
        <ShoppingCart sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Your cart is empty
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Add some products to get started
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={() => navigate('/products')}
        >
          Continue Shopping
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Shopping Cart ({items.length} {items.length === 1 ? 'item' : 'items'})
        </Typography>
        <Button
          variant="outlined"
          color="error"
          onClick={handleClearCart}
        >
          Clear Cart
        </Button>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {items.map((item) => (
            <Card key={item.id} sx={{ mb: 2 }}>
              <CardContent>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={3}>
                    {item.product?.image_url && (
                      <CardMedia
                        component="img"
                        height="120"
                        image={item.product.image_url}
                        alt={item.product.name}
                        sx={{ objectFit: 'contain' }}
                      />
                    )}
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="h6" gutterBottom>
                      {item.product?.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      SKU: {item.product?.sku}
                    </Typography>
                    <Typography variant="h6" color="primary">
                      {formatCurrency(item.product?.price || 0)}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box display="flex" alignItems="center">
                        <IconButton
                          onClick={() => handleQuantityChange(item.product_id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          <Remove />
                        </IconButton>
                        <TextField
                          value={item.quantity}
                          onChange={(e) => {
                            const newQuantity = parseInt(e.target.value) || 1;
                            handleQuantityChange(item.product_id, newQuantity);
                          }}
                          inputProps={{ min: 1, style: { textAlign: 'center' } }}
                          sx={{ width: 60, mx: 1 }}
                          size="small"
                        />
                        <IconButton
                          onClick={() => handleQuantityChange(item.product_id, item.quantity + 1)}
                          disabled={item.quantity >= (item.product?.stock_quantity || 0)}
                        >
                          <Add />
                        </IconButton>
                      </Box>
                      <IconButton
                        color="error"
                        onClick={() => handleRemoveItem(item.product_id)}
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Stock: {item.product?.stock_quantity}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, position: 'sticky', top: 20 }}>
            <Typography variant="h6" gutterBottom>
              Order Summary
            </Typography>
            <Divider sx={{ my: 2 }} />

            <Box display="flex" justifyContent="space-between" mb={1}>
              <Typography>Subtotal:</Typography>
              <Typography>{formatCurrency(getTotalPrice())}</Typography>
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

            <Box display="flex" justifyContent="space-between" mb={3}>
              <Typography variant="h6">Total:</Typography>
              <Typography variant="h6">{formatCurrency(getTotalPrice())}</Typography>
            </Box>

            {!isAuthenticated && (
              <Alert severity="info" sx={{ mb: 2 }}>
                Please login to proceed with checkout
              </Alert>
            )}

            <Button
              variant="contained"
              size="large"
              fullWidth
              startIcon={<ShoppingCartCheckout />}
              onClick={handleCheckout}
              disabled={items.length === 0}
            >
              Proceed to Checkout
            </Button>

            <Button
              variant="outlined"
              size="large"
              fullWidth
              startIcon={<Receipt />}
              sx={{ mt: 2 }}
              onClick={handleGetQuotation}
              disabled={items.length === 0}
            >
              Get Quotation
            </Button>

            <Button
              variant="text"
              size="large"
              fullWidth
              sx={{ mt: 1 }}
              onClick={() => navigate('/products')}
            >
              Continue Shopping
            </Button>
          </Paper>
        </Grid>
      </Grid>

      {/* Quotation Dialog */}
      <Dialog open={quotationOpen} onClose={() => setQuotationOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">Quotation</Typography>
            <IconButton onClick={() => setQuotationOpen(false)}>
              <CancelIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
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
              <Typography variant="body1" fontWeight="bold">
                {customer ? `${customer.first_name} ${customer.last_name}` : 'Guest Customer'}
              </Typography>
              <Typography variant="body2">{user?.email}</Typography>
              <Typography variant="body2">{customer?.address}</Typography>
              <Typography variant="body2">{customer?.phone}</Typography>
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
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Typography variant="body2">{item.product?.name}</Typography>
                        <Typography variant="caption" color="text.secondary">SKU: {item.product?.sku}</Typography>
                        {(item.product?.warranty_year || item.product?.warranty_month) && (
                          <Typography variant="caption" display="block" color="text.secondary">
                            Warranty: {[
                              item.product?.warranty_year ? `${item.product.warranty_year} Year(s)` : '',
                              item.product?.warranty_month ? `${item.product.warranty_month} Month(s)` : ''
                            ].filter(Boolean).join(' ')}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell align="right">{item.quantity}</TableCell>
                      <TableCell align="right">{formatCurrency(item.product?.price || 0)}</TableCell>
                      <TableCell align="right">{formatCurrency((item.product?.price || 0) * item.quantity)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={3} align="right" sx={{ fontWeight: 'bold' }}>Total Amount:</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>{formatCurrency(getTotalPrice())}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            <Box mt={4} textAlign="center" color="text.secondary">
              <Typography variant="caption">This is a computer-generated quotation and is valid for 7 days.</Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => window.print()} startIcon={<Receipt />}>
            Print
          </Button>
          <Button onClick={() => setQuotationOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Cart;









