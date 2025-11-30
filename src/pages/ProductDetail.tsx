import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Button,
  Chip,
  Alert,
  CircularProgress,
  Paper,
  TextField,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Stack,
  Snackbar,
  IconButton,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import {
  ShoppingCart,
  ArrowBack,
  Memory,
  Storage,
  Laptop,
  Monitor,
  DeveloperBoard,
  VideoSettings,
  VerifiedUser,
  Close as CloseIcon,
} from '@mui/icons-material';
import { Product } from '../types';
import { productsAPI, reviewsAPI } from '../services/api';
import { formatCurrency } from '../utils/currency';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [submitting, setSubmitting] = useState(false);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Notification state
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  useEffect(() => {
    if (id) {
      fetchProduct();
    }
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productsAPI.getProduct(parseInt(id!));

      if (response.data.success) {
        setProduct(response.data.data);
      } else {
        setError(response.data.message || 'Product not found');
      }
      const rv = await reviewsAPI.getProductReviews(parseInt(id!));
      if (rv.data?.success) setReviews(rv.data.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch product');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (product) {
      console.log('Adding to cart:', product.name);
      addToCart(product, 1);
      console.log('Setting snackbar message...');
      setSnackbarMessage(`Added "${product.name}" to cart!`);
      setSnackbarOpen(true);
      console.log('Snackbar should be open now');
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  const handleViewCart = () => {
    setSnackbarOpen(false);
    navigate('/cart');
  };

  const renderSpecifications = () => {
    if (!product) return null;

    const specs: any = product.specifications || product;
    const productAny = product as any;
    const deviceType = specs.Device_Type || specs.device_type;
    const processor = specs.Processor || specs.processor;
    const ramGb = specs.RAM_GB || specs.ram_gb;
    const storageType = specs.Storage_Type || specs.storage_type;
    const storageCapacity = specs.Storage_Capacity_GB || specs.storage_capacity_gb;
    const graphicsCard = specs.Graphics_Card || specs.graphics_card;
    const screenSize = specs.Screen_Size || specs.screen_size;
    const operatingSystem = specs.Operating_System || specs.operating_system;
    const brand = productAny.brand || productAny.Brand;

    const hasSpecs = deviceType || processor || ramGb || storageCapacity || graphicsCard || screenSize || operatingSystem;

    if (!hasSpecs) return null;

    return (
      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Laptop /> Technical Specifications
        </Typography>
        <Divider sx={{ mb: 2 }} />
        <Table>
          <TableBody>
            {brand && (
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', width: '30%' }}>Brand</TableCell>
                <TableCell>{brand}</TableCell>
              </TableRow>
            )}
            {deviceType && (
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Device Type</TableCell>
                <TableCell sx={{ textTransform: 'capitalize' }}>{deviceType}</TableCell>
              </TableRow>
            )}
            {processor && (
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <DeveloperBoard /> Processor
                </TableCell>
                <TableCell>{processor}</TableCell>
              </TableRow>
            )}
            {ramGb && (
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Memory /> RAM
                </TableCell>
                <TableCell>{ramGb} GB</TableCell>
              </TableRow>
            )}
            {storageCapacity && (
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Storage /> Storage
                </TableCell>
                <TableCell>
                  {storageCapacity} GB {storageType && `(${storageType})`}
                </TableCell>
              </TableRow>
            )}
            {graphicsCard && (
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <VideoSettings /> Graphics Card
                </TableCell>
                <TableCell>{graphicsCard}</TableCell>
              </TableRow>
            )}
            {screenSize && (
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Monitor /> Screen Size
                </TableCell>
                <TableCell>{screenSize} inches</TableCell>
              </TableRow>
            )}
            {operatingSystem && (
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Operating System</TableCell>
                <TableCell>{operatingSystem}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    );
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !product) {
    return (
      <Box>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/products')}
          sx={{ mb: 2 }}
        >
          Back to Products
        </Button>
        <Alert severity="error">
          {error || 'Product not found'}
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/products')}
        sx={{ mb: 2 }}
      >
        Back to Products
      </Button>

      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Card>
            {product.image_url ? (
              <CardMedia
                component="img"
                height="400"
                image={product.image_url}
                alt={product.name}
                sx={{ objectFit: 'contain', p: 2 }}
              />
            ) : (
              <Box
                sx={{
                  height: 400,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: 'grey.100'
                }}
              >
                <Laptop sx={{ fontSize: 150, color: 'grey.400' }} />
              </Box>
            )}
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom fontWeight="bold">
              {product.name}
            </Typography>

            {product.category_name && (
              <Chip
                label={product.category_name}
                color="primary"
                variant="outlined"
                sx={{ mb: 2 }}
              />
            )}

            <Divider sx={{ my: 2 }} />

            <Typography variant="h3" color="primary" fontWeight="bold" gutterBottom>
              {formatCurrency(product.price || 0)}
            </Typography>

            <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
              {product.stock_quantity === 0 && (
                <Chip label="Out of Stock" color="error" />
              )}
              {product.stock_quantity > 0 && product.stock_quantity <= product.min_stock_level && (
                <Chip label="Low Stock" color="warning" />
              )}
              {product.stock_quantity > product.min_stock_level && (
                <Chip label="In Stock" color="success" />
              )}
              {product.stock_quantity > 0 && (
                <Chip
                  label={`${product.stock_quantity} units available`}
                  variant="outlined"
                />
              )}
            </Stack>

            {product.description && (
              <>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Description
                </Typography>
                <Typography variant="body1" paragraph color="text.secondary">
                  {product.description}
                </Typography>
              </>
            )}

            <Divider sx={{ my: 2 }} />

            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary">
                <strong>SKU:</strong> {product.sku}
              </Typography>
            </Box>

            {/* Warranty Information */}
            {(product.warranty_year || product.warranty_month || product.warranty_details) && (
              <Box sx={{ mb: 2, p: 2, bgcolor: 'primary.light', borderRadius: 1 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <VerifiedUser /> Warranty Information
                </Typography>
                <Stack spacing={1} sx={{ mt: 1 }}>
                  {(product.warranty_year || product.warranty_month) && (
                    <Typography variant="body1">
                      <strong>Warranty Period:</strong>{' '}
                      {product.warranty_year && product.warranty_year > 0 && `${product.warranty_year} year${product.warranty_year > 1 ? 's' : ''}`}
                      {product.warranty_year && product.warranty_year > 0 && product.warranty_month && product.warranty_month > 0 && ' and '}
                      {product.warranty_month && product.warranty_month > 0 && `${product.warranty_month} month${product.warranty_month > 1 ? 's' : ''}`}
                      {!product.warranty_year && !product.warranty_month && 'Not specified'}
                    </Typography>
                  )}
                  {product.warranty_details && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      <strong>Details:</strong> {product.warranty_details}
                    </Typography>
                  )}
                </Stack>
              </Box>
            )}

            <Button
              variant="contained"
              size="large"
              fullWidth
              startIcon={<ShoppingCart />}
              onClick={handleAddToCart}
              disabled={product.stock_quantity === 0}
              sx={{
                mt: 2,
                py: 1.5,
                fontSize: '1.1rem',
                fontWeight: 'bold'
              }}
            >
              {product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Button>
          </Paper>
        </Grid>
      </Grid>

      {/* Technical Specifications */}
      {renderSpecifications()}

      {/* Reviews */}
      <Box mt={6}>
        <Typography variant="h5" gutterBottom>Customer Reviews</Typography>
        {reviews.length === 0 ? (
          <Typography color="text.secondary">No reviews yet.</Typography>
        ) : (
          <Box mt={2}>
            {reviews.map((r) => (
              <Paper key={r.id} sx={{ p: 2, mb: 2 }}>
                <Typography fontWeight={600}>Rating: {r.Rating} / 5</Typography>
                <Typography variant="body2" color="text.secondary">
                  by {r.Customer_Name || 'Customer'} • {new Date(r.Created_At).toLocaleString()}
                </Typography>
                {r.Comment && <Typography mt={1}>{r.Comment}</Typography>}
              </Paper>
            ))}
          </Box>
        )}
      </Box>

      {/* Add a review */}
      {isAuthenticated && product && (
        <Box mt={4}>
          <Typography variant="h6" gutterBottom>Write a review</Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={2}>
              <TextField
                label="Rating (1-5)"
                type="number"
                value={rating}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setRating(Math.min(5, Math.max(1, parseInt(e.target.value) || 1)))
                }
                inputProps={{ min: 1, max: 5 }}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={8}>
              <TextField
                fullWidth
                label="Your review"
                value={reviewText}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setReviewText(e.target.value)}
                multiline
                minRows={2}
              />
            </Grid>
            <Grid item xs={12} sm={2} display="flex" alignItems="center">
              <Button
                variant="contained"
                onClick={async () => {
                  try {
                    setSubmitting(true);
                    await reviewsAPI.createReview({
                      Product_Id: product.id,
                      Rating: rating,
                      Comment: reviewText || undefined,
                    });
                    const rv = await reviewsAPI.getProductReviews(product.id);
                    if (rv.data?.success) setReviews(rv.data.data || []);
                    setReviewText('');
                  } catch (e: any) {
                    alert(e?.response?.data?.message || 'Failed to submit review');
                  } finally {
                    setSubmitting(false);
                  }
                }}
                disabled={submitting}
              >
                Submit
              </Button>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Notification Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        action={
          <>
            <Button color="inherit" size="small" onClick={handleViewCart}>
              View Cart
            </Button>
            <IconButton
              size="small"
              aria-label="close"
              color="inherit"
              onClick={handleCloseSnackbar}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </>
        }
      >
        <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProductDetail;
