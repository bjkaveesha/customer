import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  Container,
  Chip,
  TextField,
  InputAdornment,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import {
  Search,
  Computer,
  Build,
  Support,
  LocalShipping,
  Security,
  Star,
  Laptop,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { Product, Category } from '../types';
import { productsAPI } from '../services/api';
import { useCart } from '../contexts/CartContext';
import { formatCurrency } from '../utils/currency';

const Home: React.FC = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch featured products (first 6 products)
        const productsResponse = await productsAPI.getProducts({ limit: 6 });
        if (productsResponse.data.success) {
          setFeaturedProducts(productsResponse.data.data.products || []);
        }

        // Fetch categories
        const categoriesResponse = await productsAPI.getCategories();
        if (categoriesResponse.data.success) {
          setCategories(categoriesResponse.data.data || []);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  const handleSearch = () => {
    const term = searchTerm.trim();
    // If user typed something, go to Products with search filter
    if (term.length > 0) {
      navigate(`/products?search=${encodeURIComponent(term)}`);
      return;
    }
    // If empty, just open the Products page
    navigate('/products');
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product, 1);
  };

  const features = [
    {
      icon: <Computer />,
      title: 'Quality Products',
      description: 'Latest computers, laptops, and accessories from top brands',
    },
    {
      icon: <Build />,
      title: 'Expert Repair',
      description: 'Professional repair services for all computer issues',
    },
    {
      icon: <Support />,
      title: '24/7 Support',
      description: 'Round-the-clock customer support for all your needs',
    },
    {
      icon: <LocalShipping />,
      title: 'Fast Delivery',
      description: 'Quick and reliable delivery to your doorstep',
    },
    {
      icon: <Security />,
      title: 'Secure Payment',
      description: 'Safe and secure payment processing',
    },
    {
      icon: <Star />,
      title: 'Warranty',
      description: 'Comprehensive warranty on all products and services',
    },
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Paper
        sx={{
          background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
          color: 'white',
          py: 8,
          mb: 4,
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography variant="h2" component="h1" gutterBottom>
                Welcome to Computer Shop
              </Typography>
              <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
                Your one-stop destination for computers, accessories, and repair services
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  variant="contained"
                  color="secondary"
                  size="large"
                  onClick={() => navigate('/products')}
                >
                  Shop Now
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  size="large"
                  onClick={() => navigate('/repairs')}
                >
                  Book Repair
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <Computer sx={{ fontSize: 200, opacity: 0.3 }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Paper>

      {/* Search Section */}
      <Container maxWidth="lg" sx={{ mb: 4 }}>
        <Paper sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom align="center">
            Find What You're Looking For
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, maxWidth: 600, mx: 'auto' }}>
            <TextField
              fullWidth
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant="contained"
              onClick={handleSearch}
              sx={{ minWidth: 120 }}
            >
              Search
            </Button>
          </Box>
        </Paper>
      </Container>

      {/* Categories */}
      <Container maxWidth="lg" sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom align="center">
          Shop by Category
        </Typography>
        <Grid container spacing={2} justifyContent="center">
          {categories.slice(0, 6).map((category) => (
            <Grid item key={category.id}>
              <Chip
                label={category.name}
                onClick={() => navigate(`/products?category=${category.id}`)}
                sx={{ fontSize: '1rem', p: 2, height: 'auto' }}
              />
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Featured Products */}
      <Container maxWidth="lg" sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom align="center">
          Featured Products
        </Typography>
        <Grid container spacing={3}>
          {featuredProducts.map((product) => (
            <Grid item xs={12} sm={6} md={4} key={product.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                {product.image_url ? (
                  <CardMedia
                    component="img"
                    height="200"
                    image={product.image_url}
                    alt={product.name}
                    sx={{ objectFit: 'contain', p: 1 }}
                  />
                ) : (
                  <Box
                    sx={{
                      height: 200,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: 'grey.100',
                      p: 1
                    }}
                  >
                    <Laptop sx={{ fontSize: 80, color: 'grey.400' }} />
                  </Box>
                )}
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" component="h2" gutterBottom>
                    {product.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {product.description}
                  </Typography>
                  <Typography variant="h6" color="primary">
                    {formatCurrency(product.price || 0)}
                  </Typography>
                  {product.stock_quantity <= product.min_stock_level && (
                    <Chip
                      label="Low Stock"
                      color="warning"
                      size="small"
                      sx={{ mt: 1 }}
                    />
                  )}
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    onClick={() => navigate(`/products/${product.id}`)}
                  >
                    View Details
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock_quantity === 0}
                  >
                    Add to Cart
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/products')}
          >
            View All Products
          </Button>
        </Box>
      </Container>

      {/* Features */}
      <Container maxWidth="lg" sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom align="center">
          Why Choose Us?
        </Typography>
        <Grid container spacing={3}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                <Box sx={{ color: 'primary.main', mb: 2 }}>
                  {feature.icon}
                </Box>
                <Typography variant="h6" gutterBottom>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {feature.description}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Services */}
      <Container maxWidth="lg" sx={{ mb: 4 }}>
        <Paper sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom align="center">
            Our Services
          </Typography>
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <Computer color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Computer Sales"
                    secondary="Latest desktops, laptops, and accessories"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Build color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Repair Services"
                    secondary="Professional repair for all computer issues"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Support color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Technical Support"
                    secondary="Expert assistance and troubleshooting"
                  />
                </ListItem>
              </List>
            </Grid>
            <Grid item xs={12} md={6}>
              <List>
                <ListItem>
                  <ListItemIcon>
                    <LocalShipping color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Delivery & Installation"
                    secondary="Fast delivery and professional setup"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Security color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Warranty & Support"
                    secondary="Comprehensive warranty coverage"
                  />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <Star color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Custom Solutions"
                    secondary="Tailored solutions for your needs"
                  />
                </ListItem>
              </List>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
};

export default Home;
