import React from 'react';
import { Typography, Box } from '@mui/material';

const Profile: React.FC = () => {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        My Profile
      </Typography>
      <Typography variant="body1">
        Profile management will be implemented here.
      </Typography>
    </Box>
  );
};

export default Profile;
