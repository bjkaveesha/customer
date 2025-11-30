import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Pagination,
  Chip,
  InputAdornment,
  Alert,
  CircularProgress,
  Stack,
  Divider,
  ToggleButtonGroup,
  ToggleButton,
  Tooltip,
  FormControlLabel,
  Checkbox,
  Snackbar,
  IconButton,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import {
  Search,
  ShoppingCart,
  GridView,
  ViewList,
  Memory,
  Storage,
  Laptop,
  Monitor,
  DeveloperBoard,
  Close as CloseIcon,
} from '@mui/icons-material';
import { Product, Category, ProductFilters } from '../types';
import { formatCurrency } from '../utils/currency';
import { productsAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';

const Products: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0,
  });

  const [filters, setFilters] = useState<ProductFilters>({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') ? parseInt(searchParams.get('category')!) : undefined,
    min_price: searchParams.get('min_price') ? parseFloat(searchParams.get('min_price')!) : undefined,
    max_price: searchParams.get('max_price') ? parseFloat(searchParams.get('max_price')!) : undefined,
    in_stock: searchParams.get('in_stock') === 'true',
    page: 1,
    limit: 12,
  });

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [searchInput, setSearchInput] = useState(filters.search || '');

  // Notification state
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        handleFilterChange('search', searchInput);
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productsAPI.getProducts(filters);

      if (response.data.success) {
        setProducts(response.data.data.products || []);
        setPagination(response.data.data.pagination || pagination);
      } else {
        setError(response.data.message || 'Failed to fetch products');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await productsAPI.getCategories();
      if (response.data.success) {
        const rawCategories = response.data.data || [];
        // Map category fields to consistent format
        const mappedCategories = rawCategories.map((cat: any) => ({
          id: cat.id || cat.Category_ID || cat.Subcategory_ID,
          name: cat.name || cat.Category_Name || cat.Subcategory_Name,
          description: cat.description || cat.Description,
          parent_id: cat.parent_id || cat.Parent_Category_ID,
          is_active: cat.is_active || cat.Is_Active === 1,
          created_at: cat.created_at || cat.Created_At
        }));
        setCategories(mappedCategories);
      }
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  const handleFilterChange = (key: keyof ProductFilters, value: any) => {
    const newFilters = { ...filters, [key]: value, page: 1 };
    setFilters(newFilters);

    // Update URL params
    const newSearchParams = new URLSearchParams();
    Object.entries(newFilters).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== false) {
        newSearchParams.set(k, v.toString());
      }
    });
    setSearchParams(newSearchParams);
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, page: number) => {
    const newFilters = { ...filters, page };
    setFilters(newFilters);
  };

  const handleAddToCart = (product: Product) => {
    console.log('Adding to cart:', product.name);
    addToCart(product, 1);
    console.log('Setting snackbar message...');
    setSnackbarMessage(`Added "${product.name}" to cart!`);
    setSnackbarOpen(true);
    console.log('Snackbar should be open now');
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
  };

  const handleViewCart = () => {
    setSnackbarOpen(false);
    navigate('/cart');
  };

  const clearFilters = () => {
    setSearchInput('');
    setFilters({
      search: '',
      page: 1,
      limit: 12,
    });
    setSearchParams({});
  };

  const getSortedProducts = () => {
    const sorted = [...products];
    switch (sortBy) {
      case 'price_low':
        return sorted.sort((a, b) => (a.price || 0) - (b.price || 0));
      case 'price_high':
        return sorted.sort((a, b) => (b.price || 0) - (a.price || 0));
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'newest':
      default:
        return sorted.sort((a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.search && filters.search.trim()) count++;
    if (filters.category) count++;
    if (filters.min_price) count++;
    if (filters.max_price) count++;
    if (filters.in_stock) count++;
    return count;
  };

  const renderProductSpecs = (product: any) => {
    const specs: any = product.specifications || product;
    const deviceType = specs.Device_Type || specs.device_type;
    const processor = specs.Processor || specs.processor;
    const ramGb = specs.RAM_GB || specs.ram_gb;
    const storageType = specs.Storage_Type || specs.storage_type;
    const storageCapacity = specs.Storage_Capacity_GB || specs.storage_capacity_gb;
    const graphicsCard = specs.Graphics_Card || specs.graphics_card;
    const screenSize = specs.Screen_Size || specs.screen_size;

    return (
      <Stack spacing={0.5} sx={{ mt: 1 }}>
        {deviceType && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Laptop fontSize="small" /> {deviceType}
          </Typography>
        )}
        {processor && (
          <Typography variant="caption" color="text.secondary" noWrap>
            <strong>CPU:</strong> {processor}
          </Typography>
        )}
        {ramGb && storageCapacity && (
          <Typography variant="caption" color="text.secondary">
            <strong>Memory:</strong> {ramGb}GB RAM | {storageCapacity}GB {storageType || 'Storage'}
          </Typography>
        )}
        {graphicsCard && (
          <Typography variant="caption" color="text.secondary" noWrap>
            <strong>GPU:</strong> {graphicsCard}
          </Typography>
        )}
        {screenSize && (
          <Typography variant="caption" color="text.secondary">
            <Monitor fontSize="inherit" /> {screenSize}" Display
          </Typography>
        )}
      </Stack>
    );
  };

  if (loading && products.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Products
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Sort By</InputLabel>
            <Select
              value={sortBy}
              label="Sort By"
              onChange={(e) => setSortBy(e.target.value)}
            >
              <MenuItem value="newest">Newest</MenuItem>
              <MenuItem value="price_low">Price: Low to High</MenuItem>
              <MenuItem value="price_high">Price: High to Low</MenuItem>
              <MenuItem value="name">Name: A to Z</MenuItem>
            </Select>
          </FormControl>
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(e, newView) => newView && setViewMode(newView)}
            size="small"
          >
            <ToggleButton value="grid">
              <Tooltip title="Grid View">
                <GridView />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="list">
              <Tooltip title="List View">
                <ViewList />
              </Tooltip>
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      {/* Filters */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth
              placeholder="Search products..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={filters.category || ''}
                label="Category"
                onChange={(e) => handleFilterChange('category', e.target.value || undefined)}
              >
                <MenuItem value="">All Categories</MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Min Price"
              type="number"
              value={filters.min_price || ''}
              onChange={(e) => handleFilterChange('min_price', e.target.value ? parseFloat(e.target.value) : undefined)}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              fullWidth
              label="Max Price"
              type="number"
              value={filters.max_price || ''}
              onChange={(e) => handleFilterChange('max_price', e.target.value ? parseFloat(e.target.value) : undefined)}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={filters.in_stock || false}
                  onChange={(e) => handleFilterChange('in_stock', e.target.checked)}
                  color="primary"
                />
              }
              label="In Stock Only"
            />
          </Grid>
          <Grid item xs={12} md={1}>
            <Button
              variant="outlined"
              onClick={clearFilters}
              fullWidth
              disabled={getActiveFiltersCount() === 0}
            >
              Clear {getActiveFiltersCount() > 0 && `(${getActiveFiltersCount()})`}
            </Button>
          </Grid>
        </Grid>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* Active Filters Display */}
      {getActiveFiltersCount() > 0 && (
        <Box sx={{ mb: 2 }}>
          <Stack direction="row" spacing={1} flexWrap="wrap" gap={1}>
            <Typography variant="body2" color="text.secondary" sx={{ mr: 1 }}>
              Active Filters:
            </Typography>
            {filters.search && (
              <Chip
                label={`Search: "${filters.search}"`}
                onDelete={() => { setSearchInput(''); handleFilterChange('search', ''); }}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
            {filters.category && (
              <Chip
                label={`Category: ${categories.find(c => c.id === filters.category)?.name || 'Selected'}`}
                onDelete={() => handleFilterChange('category', undefined)}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
            {filters.min_price && (
              <Chip
                label={`Min: ${formatCurrency(filters.min_price)}`}
                onDelete={() => handleFilterChange('min_price', undefined)}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
            {filters.max_price && (
              <Chip
                label={`Max: ${formatCurrency(filters.max_price)}`}
                onDelete={() => handleFilterChange('max_price', undefined)}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
            {filters.in_stock && (
              <Chip
                label="In Stock Only"
                onDelete={() => handleFilterChange('in_stock', false)}
                size="small"
                color="primary"
                variant="outlined"
              />
            )}
          </Stack>
        </Box>
      )}

      {/* Results Count */}
      {!loading && (
        <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Showing {products.length} of {pagination.total} products
            {getActiveFiltersCount() > 0 && ' (filtered)'}
          </Typography>
          {loading && <CircularProgress size={20} />}
        </Box>
      )}

      {/* Products Grid/List */}
      {products.length === 0 ? (
        <Box textAlign="center" py={4}>
          <Typography variant="h6" color="text.secondary">
            {loading ? 'Loading...' : 'No products found'}
          </Typography>
          {getActiveFiltersCount() > 0 && !loading && (
            <Button variant="outlined" onClick={clearFilters} sx={{ mt: 2 }}>
              Clear Filters to See All Products
            </Button>
          )}
        </Box>
      ) : (
        <>
          <Grid container spacing={viewMode === 'grid' ? 3 : 2}>
            {getSortedProducts().map((product) => (
              <Grid
                item
                xs={12}
                sm={viewMode === 'grid' ? 6 : 12}
                md={viewMode === 'grid' ? 4 : 12}
                lg={viewMode === 'grid' ? 3 : 12}
                key={product.id}
              >
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: viewMode === 'grid' ? 'column' : 'row',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 4,
                    }
                  }}
                >
                  {product.image_url ? (
                    <CardMedia
                      component="img"
                      height={viewMode === 'grid' ? "200" : "150"}
                      image={product.image_url}
                      alt={product.name}
                      sx={{
                        objectFit: 'contain',
                        p: 2,
                        width: viewMode === 'grid' ? '100%' : '200px',
                        cursor: 'pointer'
                      }}
                      onClick={() => navigate(`/products/${product.id}`)}
                    />
                  ) : (
                    <Box
                      sx={{
                        height: viewMode === 'grid' ? 200 : 150,
                        width: viewMode === 'grid' ? '100%' : '200px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'grey.100',
                        cursor: 'pointer',
                        p: 2
                      }}
                      onClick={() => navigate(`/products/${product.id}`)}
                    >
                      <Laptop sx={{ fontSize: 80, color: 'grey.400' }} />
                    </Box>
                  )}
                  <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography
                        variant="h6"
                        component="h2"
                        gutterBottom
                        sx={{
                          cursor: 'pointer',
                          '&:hover': { color: 'primary.main' }
                        }}
                        onClick={() => navigate(`/products/${product.id}`)}
                      >
                        {product.name}
                      </Typography>

                      {product.category_name && (
                        <Chip
                          label={product.category_name}
                          size="small"
                          sx={{ mb: 1 }}
                          variant="outlined"
                        />
                      )}

                      {renderProductSpecs(product)}

                      {viewMode === 'list' && product.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                          {product.description.length > 150
                            ? `${product.description.substring(0, 150)}...`
                            : product.description}
                        </Typography>
                      )}

                      <Divider sx={{ my: 1 }} />

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                        <Typography variant="h5" color="primary" fontWeight="bold">
                          {formatCurrency(product.price || 0)}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          {product.stock_quantity === 0 && (
                            <Chip label="Out of Stock" color="error" size="small" />
                          )}
                          {product.stock_quantity > 0 && product.stock_quantity <= product.min_stock_level && (
                            <Chip label="Low Stock" color="warning" size="small" />
                          )}
                          {product.stock_quantity > product.min_stock_level && (
                            <Chip label="In Stock" color="success" size="small" />
                          )}
                        </Box>
                      </Box>
                    </CardContent>
                    <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                      <Button
                        size="small"
                        onClick={() => navigate(`/products/${product.id}`)}
                      >
                        View Details
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        startIcon={<ShoppingCart />}
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock_quantity === 0}
                      >
                        Add to Cart
                      </Button>
                    </CardActions>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <Box display="flex" justifyContent="center" mt={4}>
              <Pagination
                count={pagination.pages}
                page={pagination.page}
                onChange={handlePageChange}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </>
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

export default Products;
