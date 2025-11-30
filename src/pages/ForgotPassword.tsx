import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    TextField,
    Button,
    Typography,
    Alert,
    CircularProgress,
    Link,
    InputAdornment,
    LinearProgress,
    Stepper,
    Step,
    StepLabel,
} from '@mui/material';
import {
    Email,
    Lock,
    ArrowBack,
    CheckCircle,
} from '@mui/icons-material';
import { authAPI } from '../services/api';

const ForgotPassword: React.FC = () => {
    const navigate = useNavigate();

    // Step management
    const [activeStep, setActiveStep] = useState(0);
    const steps = ['Enter Email', 'Verify OTP', 'Reset Password'];

    // Form data
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // UI state
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [otpSent, setOtpSent] = useState(false);

    // Timer for OTP expiration
    const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
    const [timerActive, setTimerActive] = useState(false);

    // Start countdown timer
    React.useEffect(() => {
        if (timerActive && timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        } else if (timeLeft === 0) {
            setError('OTP has expired. Please request a new one.');
            setTimerActive(false);
        }
    }, [timerActive, timeLeft]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // Step 1: Send OTP
    const handleSendOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const response = await authAPI.forgotPassword(email);
            if (response.data.success) {
                setSuccess('OTP sent to your email! Please check your inbox.');
                setOtpSent(true);
                setActiveStep(1);
                setTimeLeft(600);
                setTimerActive(true);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Resend OTP
    const handleResendOTP = async () => {
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const response = await authAPI.forgotPassword(email);
            if (response.data.success) {
                setSuccess('New OTP sent to your email!');
                setTimeLeft(600);
                setTimerActive(true);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to resend OTP.');
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Verify OTP
    const handleVerifyOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP');
            return;
        }

        setLoading(true);

        try {
            const response = await authAPI.verifyOTP(email, otp);
            if (response.data.success) {
                setSuccess('OTP verified successfully!');
                setActiveStep(2);
                setTimerActive(false);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Step 3: Reset Password
    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const response = await authAPI.resetPassword(email, otp, newPassword);
            if (response.data.success) {
                setSuccess('Password reset successful! Redirecting to login...');
                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getPasswordStrength = (password: string) => {
        if (password.length === 0) return { strength: 0, label: '', color: 'error' };
        if (password.length < 6) return { strength: 25, label: 'Weak', color: 'error' };
        if (password.length < 10) return { strength: 50, label: 'Fair', color: 'warning' };
        if (password.length < 14) return { strength: 75, label: 'Good', color: 'info' };
        return { strength: 100, label: 'Strong', color: 'success' };
    };

    const passwordStrength = getPasswordStrength(newPassword);

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                py: 4,
            }}
        >
            <Card sx={{ maxWidth: 500, width: '100%', mx: 2 }}>
                <CardContent sx={{ p: 4 }}>
                    <Box sx={{ mb: 3 }}>
                        <Button
                            startIcon={<ArrowBack />}
                            onClick={() => navigate('/login')}
                            sx={{ mb: 2 }}
                        >
                            Back to Login
                        </Button>
                        <Typography variant="h4" fontWeight="bold" gutterBottom>
                            Reset Password
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            Follow the steps below to reset your password
                        </Typography>
                    </Box>

                    <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    {error && (
                        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
                            {error}
                        </Alert>
                    )}

                    {success && (
                        <Alert severity="success" sx={{ mb: 2 }} icon={<CheckCircle />}>
                            {success}
                        </Alert>
                    )}

                    {/* Step 1: Email Input */}
                    {activeStep === 0 && (
                        <form onSubmit={handleSendOTP}>
                            <TextField
                                fullWidth
                                label="Email Address"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                disabled={loading}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Email />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{ mb: 3 }}
                            />

                            <Button
                                type="submit"
                                variant="contained"
                                fullWidth
                                size="large"
                                disabled={loading || !email}
                                sx={{ py: 1.5 }}
                            >
                                {loading ? <CircularProgress size={24} /> : 'Send OTP'}
                            </Button>
                        </form>
                    )}

                    {/* Step 2: OTP Verification */}
                    {activeStep === 1 && (
                        <form onSubmit={handleVerifyOTP}>
                            <Alert severity="info" sx={{ mb: 3 }}>
                                We've sent a 6-digit OTP to <strong>{email}</strong>
                                {timerActive && (
                                    <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                                        Time remaining: <strong>{formatTime(timeLeft)}</strong>
                                    </Typography>
                                )}
                            </Alert>

                            <TextField
                                fullWidth
                                label="Enter OTP"
                                value={otp}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                                    setOtp(value);
                                }}
                                required
                                disabled={loading}
                                inputProps={{ maxLength: 6, style: { letterSpacing: '8px', textAlign: 'center', fontSize: '24px' } }}
                                sx={{ mb: 2 }}
                            />

                            <Button
                                type="submit"
                                variant="contained"
                                fullWidth
                                size="large"
                                disabled={loading || otp.length !== 6}
                                sx={{ py: 1.5, mb: 2 }}
                            >
                                {loading ? <CircularProgress size={24} /> : 'Verify OTP'}
                            </Button>

                            <Box textAlign="center">
                                <Typography variant="body2" color="text.secondary">
                                    Didn't receive the code?{' '}
                                    <Link
                                        component="button"
                                        type="button"
                                        onClick={handleResendOTP}
                                        disabled={loading}
                                        sx={{ cursor: 'pointer' }}
                                    >
                                        Resend OTP
                                    </Link>
                                </Typography>
                            </Box>
                        </form>
                    )}

                    {/* Step 3: New Password */}
                    {activeStep === 2 && (
                        <form onSubmit={handleResetPassword}>
                            <TextField
                                fullWidth
                                label="New Password"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                disabled={loading}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Lock />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{ mb: 2 }}
                            />

                            {newPassword && (
                                <Box sx={{ mb: 2 }}>
                                    <Box display="flex" justifyContent="space-between" mb={0.5}>
                                        <Typography variant="caption">Password Strength:</Typography>
                                        <Typography variant="caption" color={`${passwordStrength.color}.main`}>
                                            {passwordStrength.label}
                                        </Typography>
                                    </Box>
                                    <LinearProgress
                                        variant="determinate"
                                        value={passwordStrength.strength}
                                        color={passwordStrength.color as any}
                                    />
                                </Box>
                            )}

                            <TextField
                                fullWidth
                                label="Confirm Password"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                disabled={loading}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Lock />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{ mb: 3 }}
                            />

                            <Button
                                type="submit"
                                variant="contained"
                                fullWidth
                                size="large"
                                disabled={loading || !newPassword || !confirmPassword}
                                sx={{ py: 1.5 }}
                            >
                                {loading ? <CircularProgress size={24} /> : 'Reset Password'}
                            </Button>
                        </form>
                    )}
                </CardContent>
            </Card>
        </Box>
    );
};

export default ForgotPassword;
